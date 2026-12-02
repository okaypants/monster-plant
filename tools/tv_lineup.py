#!/usr/bin/env python3
"""The movie room's television lineup (Jackie, Nov 28: "make sure that the channels that we have on the TV, like a deep in content",
"I want like plenty of TV", "dig deep for like old TV episodes", "with really deep programming"; she took the proposed lineup and
names with "Great").
Reads the checked episode lists in research_notes/movieroom/tv/ (five researches of public-domain television on the Internet
Archive), sorts them into channels, keeps what was already on the channels where it fits, drops what was flagged as unsuitable,
asks the Archive whether each file really is H.264 video (reads the start, and if need be the end, of each file), and writes
movieroom/channels.json. This replaces tools/channels_build.py, which searched the Archive afresh and would undo this lineup.
Channels 12 (weather) and 14 (test card) are added by the game itself (js/movieroom.js).
Run: python3 tools/tv_lineup.py   (needs the internet; sends nothing but requests for the files' first and last bytes)"""
import json,os,re,subprocess,sys,time,urllib.parse
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));TV=os.path.join(ROOT,'research_notes','movieroom','tv')
CACHE=os.path.join(TV,'codec_cache.json')
def blocks(fn):
    s=open(os.path.join(TV,fn)).read();return [json.loads(b) for b in re.findall(r'```json\s*(\[.*?\])\s*```',s,re.S)]
KIDS=blocks('kids_adventure.md')[0] # the second list there is the one held back for review (The Lone Ranger and others): left out
MYST=blocks('mystery_anthology.md')[0];COM=blocks('sitcoms_variety_quiz.md')[0];SCI=blocks('science_nature_howto.md')[0];MUS=blocks('music_dance.md')[0]
OLD={c['n']:c for c in json.loads(subprocess.run(['git','-C',ROOT,'show','329e425:movieroom/channels.json'],capture_output=True,text=True).stdout)['channels']} # the channels as they were before this lineup, so running this again gives the same result
# Left out because nobody has watched them yet and their notes say they may hold something the game does not show: cigarette
# sponsors, recruiting, caricature, whaling or game birds; and one modern show (The VIGA Show, 2009) that is not old television.
CUT=re.compile(r'cigarette|tobacco|army|recruit|must be watched|caricature|whaling|game bird|original 1966 commercials|combat|orientalist|stage-Japanese|losing a baby|asylum|under occupation|Tonto|Geronimo|licence not settled|exoticising|watch first|war-helmet|war talk|painted nudes|2026 upload|missile|destroyer|V-2|check content|fist-fight|trim or skip|too long for an ad|narration tone|religious message|military mentions|wartime|processed|Indigenous|chimp in clothes|may show anatomy|military band',re.I)
CUT_T=re.compile(r'VIGA|Big Picture|Mikado|Sauvages',re.I) # The Mikado (yellowface) and Rameau's Les Sauvages are left out unwatched
MUSICKIND=re.compile(r'music|song|band|concert|perform|punk|rock|video clip|live set|gig',re.I)
def oldculture(i):
    """Culture keeps only old pieces (Jackie, Nov 28: "I hate the culture section", "I want nice quality stuff old stuff I guess but
    only internationally top tier ballet opera etc or otherwise quaint but sweet old stuff"): made before 1975, and no lectures or
    second copies of the 1926 Vitaphone shorts"""
    m=re.search(r'(18|19|20)\d\d',str(i.get('y') or ''))
    return bool(m) and int(m.group(0))<1975 and not re.search(r'Spotlight on Opera|Musical Forms|^Giovanni Martinelli sings|^Marion Talley sings',i['t'])
def oldmusic(i,always=False):
    """music videos and band performances only from before 2000 (Jackie, Nov 28: "I mean no contemporary music videos")"""
    m=re.search(r'(19|20)\d\d',str(i.get('y') or ''));old=bool(m) and int(m.group(0))<2000
    return old or not (always or MUSICKIND.search(str(i.get('kind',''))))
# 1940s jukebox films of jazz and blues players whose notes said "must be watched": twelve still frames of each were looked at on
# Dec 2 and show the players simply performing, so these are let through (their sound has not been heard through)
FRAMES={'Minnie the Moocher','Caldonia',"I'm a Shy Guy","Who's Been Eating My Porridge?","Is You Is or Is You Ain't My Baby",'Buzz Me','Old Man Mose',"Ain't Misbehavin'",'Crawl, Red, Crawl','Dispossessed Blues','Zoot Suit','Low Down Dog','Beat Me Daddy, Eight to the Bar','The Skunk Song','The Frim Fram Sauce'}
# Left out of the two music channels: prints with a timecode burnt in, pieces whose licence or content the notes doubt most, and
# staging nobody has looked at
SKIP_MUS=re.compile(r"Linda Brown|Willie Willie|Southland Swing|^Peggy Lee|Night in Tunisia|Whistler and His Dog|Soldățelul|^Paris, 1997|Gypsy|^RUIN at|More Than Music|Live in Villasor|at the Summit|Kraft Music Hall, (Dec 14|Nov 2) 1960|American Composers|Liberace Show: San Francisco|Toot Toot|in Be-Bop|Sonny Howard")
def ok(i):return i['t'] in FRAMES or (not CUT.search(i.get('flag') or '') and not CUT_T.search(i['t']))
import unicodedata
def _norm(t):t=unicodedata.normalize('NFKD',str(t).lower());return re.sub(r'[^a-z0-9]','',re.sub(r'\(.*?\)','',t))
# every film in the film library, from its shelves in js/movieroom.js and movieroom/library.json: the channels never show one of them
# (Jackie, Nov 28: "none of the content on the channels crosses over the film library")
_js=open(os.path.join(ROOT,'js','movieroom.js')).read();_js=_js[_js.index('const MV_SHELVES='):]
LIB_T={_norm(t) for t in re.findall(r"\bt:'((?:[^'\\]|\\.)*)'",_js[:_js.index('];')])}|{_norm(f['t']) for sh in json.load(open(os.path.join(ROOT,'movieroom','library.json')))['shelves'] for f in sh['films']}
LIB_ID={m for m in re.findall(r"\bid:'([^']+)'",_js[:_js.index('];')])}|{f['id'] for sh in json.load(open(os.path.join(ROOT,'movieroom','library.json')))['shelves'] for f in sh['films']}
def inlib(i):
    n=_norm(i['t']);src=i.get('src') or ''
    return n in LIB_T or any(len(k)>7 and k in n for k in LIB_T) or any('/'+x+'/' in src for x in LIB_ID if len(x)>5) or i.get('id') in LIB_ID
def NEWF(fn):
    """the checked list in one of the newer research files, if it is there yet; only usable licences (public domain, CC0, CC BY, CC BY-SA)"""
    if not os.path.exists(os.path.join(TV,fn)):return []
    B=blocks(fn);L=[i for b in B for i in b if isinstance(i,dict) and i.get('src')]
    L=[i for i in L if not re.search(r'\bNC\b|non.?commercial|ND\b|no.?deriv',str(i.get('lic','')),re.I) and ok(i) and not inlib(i) and 'openbeelden.nl' not in i['src']] # the Dutch archive's own server takes about 18 seconds to start a file, so only its copies on the Internet Archive are used
    for i in L:
        i['t']=re.sub(r',\s*Orlando$','',i['t']) # the place is left off the title
        if not i.get('group') and re.match(r'alt\b',str(i.get('flag') or '')):i['group']='alt'
        if re.search(r'opera aria|classical',str(i.get('flag') or '')):i['group']='culture' # an aria or a sonata goes to Culture
    return L
by=lambda L,k,v:[i for i in L if i.get(k)==v and ok(i)]
SCI_KIDS=re.compile(r'Wizard|Johns Hopkins|Magic Clown|Ding Dong|Winky',re.I);SCI_HOW=re.compile(r'Industry on Parade|Progress Parade|White Magic',re.I)
old=lambda n,pat=None:[i for i in OLD.get(n,{'list':[]})['list'] if pat is None or re.search(pat,i['t'],re.I)]
LATE=OLD.get(4,{'list':[]})['list']
# four shows that were written into the game itself until now (js/movieroom.js, Nov 27)
OWN={3:[{'id':'pdburnsallen','f':'S01e01TheKleebobCardGame.mp4','t':'Burns and Allen: The Kleebob Card Game','y':'1950','d':1766}],
 4:[{'id':'SherlockHolmes1954','f':'Sherlock Holmes 35 The Case of the Haunted Gainsborough.mp4','t':'Sherlock Holmes: The Case of the Haunted Gainsborough','y':'1954','d':1600}],
 17:[{'id':'USAF-11086','f':'USAF-11086.mp4','t':'The Takarazuka Revue: folk dances in kimono','y':'1946','d':1075,'by':'US Air Force film, National Archives; public domain'},
    {'id':'USAF-11087','f':'USAF-11087.mp4','t':'The Takarazuka Revue: ballet','y':'1946','d':1240,'by':'US Air Force film, National Archives; public domain'}],
 6:[{'id':'tales_of_tomorrow_09_the_crystal_egg','f':'tales_of_tomorrow_9_the_crystal_egg.mp4','t':'Tales of Tomorrow: The Crystal Egg','y':'1951','d':1427},
    {'id':'CaptainZ-Ro','f':'Ep23-560520LeonardoDaVinci.mp4','t':'Captain Z-Ro: Leonardo da Vinci','y':'1956','d':1587}]}
# Music has the whole shows and Music Videos the single songs (Jackie, Dec 2: "Shows vs songs"): a piece under ten minutes is a
# song, unless it is a promo, a trailer or a handful of clips
SHOWBIT=re.compile(r'promo|trailer|^Clips from',re.I)
song=lambda i:(i.get('d') or 0)<600 and not SHOWBIT.search(i['t'])
MUSOK=[i for i in MUS if ok(i)]
SONGS=[i for i in NEWF('music_songs.md') if oldmusic(i,True) and not SKIP_MUS.search(i['t'])];SHOWS=[i for i in NEWF('music_shows.md') if not SKIP_MUS.search(i['t'])]
CUR=NEWF('curiosities.md') # the curiosity films (Nov 28); one may run on each channel it suits
CH=[(2,'Cartoons','Old cartoons, from the cinema and from early television',old(2)+by(KIDS,'kind','TV cartoon')),
 (3,'Rerun TV','Old television: comedy, quiz shows, detectives, strange tales and westerns',[i for i in LATE if re.search(r'Lucy|Hillbillies|Bet Your Life|Mama',i['t'])]+[i for i in COM if ok(i)]+[i for i in LATE if 'Sherlock' in i['t']]+by(MYST,'kind','detective')+by(MYST,'kind','spooky')+[i for i in LATE if 'Cisco' in i['f']]+by(KIDS,'kind','western')),
 (4,'Nexterday','Films about the future, the home and how things are made',old(3)+[i for i in CUR if 'tomorrow' in (i.get('for') or [])]),
 (5,'Travelogue','Old films of cities, trains and far places',old(7)+[i for i in CUR if 'travel' in (i.get('for') or [])]),
 (6,'Space','Space adventures and the real space age',[i for i in LATE if 'Tomorrow' in i['t']]+by(KIDS,'kind','space')+by(MYST,'kind','sci-fi')+[i for i in by(SCI,'group','science-space') if not SCI_KIDS.search(i['t']) and not SCI_HOW.search(i['t'])]),
 (7,'Science Films','Science shown and explained, with experiments, diagrams and machines',[i for i in CUR if 'science' in (i.get('for') or [])]),
 (8,'Kids','Puppets, circuses, magic and Mr. Wizard',[i for i in LATE if 'Robin_Hood' in i['id']]+by(KIDS,'kind','puppets-young')+by(KIDS,'kind','other')+[i for i in SCI if ok(i) and SCI_KIDS.search(i['t'])]),
 (9,'Music','Whole music shows: variety, big bands, jazz, country and concerts',[i for i in MUSOK if not song(i)]+[i for i in SHOWS+SONGS if not song(i)]),
 (10,'Nature','Animals, parks, forests and the sea',old(5)+by(SCI,'group','nature')),
 (11,'How-to','Cooking, gardening, crafts and how things are made',[i for i in by(SCI,'group','how-to') if not SCI_KIDS.search(i['t'])]+[i for i in by(SCI,'group','science-space') if SCI_HOW.search(i['t'])]),
 # the four channels Jackie asked for next (Nov 28): "an MTV kind of station", "a really really cool version of that with underground
 # art shit and weirdness and tons of music and performances" ("I almost want like 120 minutes but a channel"), "ballet. opera, that
 # sort of thing", "a food channel". These come from more places than the Internet Archive, so each item carries its own address.
 (15,'Music Videos','Songs back to back, one at a time',[i for i in SONGS if song(i)]+[i for i in MUSOK if song(i)]+[i for i in NEWF('music_videos.md') if i.get('group') not in ('alt','culture') and oldmusic(i,True)]),
 (16,'Video Art','Video art, glitches, trick films and other experiments',[i for i in NEWF('music_videos.md') if i.get('group')=='alt' and oldmusic(i,True)]+[i for i in NEWF('underground_art.md') if oldmusic(i)]),
 (17,'On Set and Stage','Great old ballet, opera, music and dance, and sweet old dance films',[i for i in NEWF('music_videos.md') if i.get('group')=='culture']+[i for i in NEWF('culture.md') if oldculture(i)]+[i for i in NEWF('culture_extras.md') if i.get('group') in ('short','newsreel')]),
 (18,'Food','Cooking, baking, markets and food from everywhere',NEWF('food.md')),
 (19,'Blind Box','Strange and wonderful films that fit nowhere else',[i for i in CUR if 'odd' in (i.get('for') or [])]),
 (13,'One-Minute Films','The very first films, a minute or less each',old(11)),
 (0,'Commercials','Old advertisements, shown between the programmes',old(0)),
 (-17,'Culture ads','Old ads for records, pianos and the like, shown between programmes on Culture only',[i for i in NEWF('culture_extras.md') if i.get('group')=='ad'])]
cache=json.load(open(CACHE)) if os.path.exists(CACHE) else {}
def url(i):
    if i.get('src'):return i['src']
    return 'https://archive.org/download/'+urllib.parse.quote(i['id'])+'/'+'/'.join(urllib.parse.quote(p) for p in i['f'].split('/'))
def rng(u,r):
    p=subprocess.run(['curl','-s','-L','-m','40','-A','Mozilla/5.0','-r',r,u],capture_output=True,timeout=60);return p.stdout
def h264(i):
    """'avc1' in the file's index means H.264 video, which every browser plays; the index is at the start or at the end"""
    u=url(i)
    if u in cache:return cache[u]
    head=rng(u,'0-262143');v=None
    if b'avc1' in head or head[:4]==b'\x1aE\xdf\xa3':v=True # H.264, or a webm file
    elif b'moov' in head:v=False
    elif head:
        tail=rng(u,'-1048576');v=True if b'avc1' in tail else (False if b'moov' in tail else None)
    if v is not None:cache[u]=v # an unanswered request (Wikimedia Commons turns away quick repeats) is asked again next time
    return v
# NEWSREELS AND AIMED ADS (Jackie, Nov 28: "I want related news reels and only related ads and everything else too, like all the other
# channels", "just pepper around the ones that kind of could apply to anything cause they're just general ads", "target those ads to
# channels the way real advertising people"). A newsreel joins the programmes of each channel it suits; an ad is shown on the
# channels it is aimed at, and a general ad anywhere.
ADS0=NEWF('ads.md')
NEWS=NEWF('newsreels.md')+NEWF('shorts.md') # fun shorts for every channel too (Jackie, Nov 28: "fun shorts for every single channel and ensuring that they're either related to them or, you know, fun or appropriate at least")
# Comedy, Mystery, Spooky and Westerns became Rerun TV (3) on Nov 28; shorts, newsreels and ads aimed at them go there
FOLD={4:3,5:3,7:3}
for i in NEWS+ADS0:i['for']=sorted({FOLD.get(n,n) for n in (i.get('for') or [])},key=str)
CH=[(n,name,about,items+[i for i in NEWS if n in (i.get('for') or [])]) for n,name,about,items in CH]
ADS=ADS0
def adtag():
    """the channels each of the old ads already in use is aimed at, from the second list in ads.md"""
    if not os.path.exists(os.path.join(TV,'ads.md')):return {}
    B=blocks('ads.md');T={}
    for b in B[1:]:
        for i in b:
            if isinstance(i,dict) and i.get('src_or_id'):T[i['src_or_id']]=i.get('for') or ['general']
    return T
seen=set();out=[]
for n,name,about,items in CH:
    L=[]
    for i in OWN.get(n,[])+items:
        k=url(i);extra=any(i is x for x in NEWS+CUR) # a short or a newsreel may run on every channel it suits
        if (k in seen and not extra) or any(url(x)==k for x in L):continue
        if not extra:seen.add(k)
        L.append(i)
    out.append([n,name,about,L])
todo=[i for _,_,_,L in out for i in L]+ADS # the ads are checked too
with ThreadPoolExecutor(2) as ex:res=list(ex.map(h264,todo))
json.dump(cache,open(CACHE,'w'),indent=0)
# NOTHING HUGE. A channel plays whatever comes next without asking, so one enormous file can use up a phone's data for the month. Each file's
# size is asked for once (its headers only) and kept in tools/tv_sizes.json, which is in the repository so every copy of the project has it; anything over BIG is left out. A file whose size could not be learned stays.
SIZES=os.path.join(ROOT,'tools','tv_sizes.json');sizes=json.load(open(SIZES)) if os.path.exists(SIZES) else {};BIG=400e6
def size(i):
    u=url(i)
    if u in sizes:return sizes[u]
    try:
        h=subprocess.run(['curl','-s','-I','-L','-m','40','-A','Mozilla/5.0',u],capture_output=True,timeout=60).stdout.decode('latin1')
        m=re.findall(r'(?im)^content-length:\s*(\d+)',h);st=re.findall(r'(?m)^HTTP/\S+ (\d+)',h)
        if m and st and st[-1]=='200':sizes[u]=int(m[-1])
    except Exception:pass
    return sizes.get(u)
with ThreadPoolExecutor(3) as ex:list(ex.map(size,todo))
json.dump(sizes,open(SIZES,'w'),indent=0)
huge=sorted({(sizes[url(i)],i['t']) for i in todo if sizes.get(url(i),0)>BIG},reverse=True)
print(len(huge),'files left out as over',int(BIG/1e6),'MB');[print('  ',round(n/1e6),'MB',t) for n,t in huge]
good={url(i) for i,r in zip(todo,res) if sizes.get(url(i),0)<=BIG and (r or (r is None and url(i).startswith('https://upload.wikimedia.org/')))} # Wikimedia Commons turns away quick repeats; its files were checked by the research itself
J={'made':'tools/tv_lineup.py','channels':[]}
for n,name,about,L in out:
    keep=[]
    for i in L:
        if url(i) not in good or not (i.get('d') or 0)>0:continue
        e={'id':i['id'],'f':i['f']} if not i.get('src') else {'id':'tv:'+i['src'].rsplit('/',1)[-1][:60],'src':i['src']}
        e.update({'t':i['t'],'y':str(i.get('y') or ''),'d':int(round(float(i.get('d') or 0)))})
        if i.get('credit') or i.get('by'):e['by']=i.get('credit') or i.get('by') # who made it, which a CC BY licence asks to be shown
        keep.append(e)
    if n<0:
        for c in J['channels']:
            if c['n']==-n and keep:c['ads']=keep # a channel's own commercials
    else:J['channels'].append({'n':n,'name':name,'about':about,'list':keep})
    print(f"{n:>2} {name:<17} {len(keep):>4} kept of {len(L):>4}  {sum(x['d'] for x in keep)/3600:5.1f} h")
bad=[(i['t'],url(i),r) for i in todo for r in [None] if url(i) not in good]
print(len(bad),'files left out as not H.264 or not reachable');[print('  ',b) for b in bad[:40]]
T=adtag();base=[c for c in J['channels'] if c['n']==0][0]['list'] if any(c['n']==0 for c in J['channels']) else []
def aim(e):
    """the channels an ad is for: its tag in ads.md, looked up by its address or Archive identifier"""
    for k in (e.get('src'),e.get('id'),'https://archive.org/download/'+str(e.get('id'))+'/'+str(e.get('f'))):
        if k in T:return [FOLD.get(n,n) for n in T[k]]
    return ['general']
pool=[(e,aim(e)) for e in base]
for i in ADS:
    if url(i) in good and (i.get('d') or 0)>0:
        pool.append(({'id':'tv:'+i['src'].rsplit('/',1)[-1][:60],'src':i['src'],'t':i['t'],'y':str(i.get('y') or ''),'d':int(round(float(i['d'])))},i.get('for') or ['general']))
if ADS:
    for c in J['channels']:
        if c['n'] in (0,13):continue
        mine=[e for e,f in pool if c['n'] in f];gen=[e for e,f in pool if 'general' in f]
        own=c.get('ads') or []
        aimed=own+[e for e in mine if e not in own]
        seq=[];n=max(len(aimed),(len(gen)+2)//3)*4 if aimed else len(gen) # three aimed ads to every general one, as an ad buyer would place them
        for k in range(n):seq.append(gen[(k//4)%len(gen)] if (k%4==3 or not aimed) else aimed[(k-k//4)%len(aimed)])
        c['ads']=seq
        print(f"   ads on {c['n']:>2}: {len(aimed)} aimed, {len(gen)} general, {len(seq)} slots")
json.dump(J,open(os.path.join(ROOT,'movieroom','channels.json'),'w'),ensure_ascii=False,indent=1)
