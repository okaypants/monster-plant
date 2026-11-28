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
CUT=re.compile(r'cigarette|tobacco|army|recruit|must be watched|caricature|whaling|game bird|original 1966 commercials|combat',re.I)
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
def ok(i):return not CUT.search(i.get('flag') or '') and not CUT_T.search(i['t'])
def NEWF(fn):
    """the checked list in one of the newer research files, if it is there yet; only usable licences (public domain, CC0, CC BY, CC BY-SA)"""
    if not os.path.exists(os.path.join(TV,fn)):return []
    B=blocks(fn);L=[i for b in B for i in b if isinstance(i,dict) and i.get('src')]
    L=[i for i in L if not re.search(r'\bNC\b|non.?commercial|ND\b|no.?deriv',str(i.get('lic','')),re.I) and ok(i)]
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
CH=[(2,'Cartoons','Old cartoons, from the cinema and from early television',old(2)+by(KIDS,'kind','TV cartoon')),
 (3,'Comedy','Sitcoms, variety and quiz shows',[i for i in LATE if re.search(r'Lucy|Hillbillies|Bet Your Life|Mama',i['t'])]+[i for i in COM if ok(i)]),
 (4,'Mystery','Detectives and whodunits',[i for i in LATE if 'Sherlock' in i['t']]+by(MYST,'kind','detective')),
 (5,'Spooky','Strange tales and ghost stories',by(MYST,'kind','spooky')),
 (6,'Space','Space adventures and the real space age',[i for i in LATE if 'Tomorrow' in i['t']]+by(KIDS,'kind','space')+by(MYST,'kind','sci-fi')+[i for i in by(SCI,'group','science-space') if not SCI_KIDS.search(i['t']) and not SCI_HOW.search(i['t'])]),
 (7,'Westerns','Cowboys and cowgirls of the old West',[i for i in LATE if 'Cisco' in i['f']]+by(KIDS,'kind','western')),
 (8,'Kids','Puppets, circuses, magic and Mr. Wizard',[i for i in LATE if 'Robin_Hood' in i['id']]+by(KIDS,'kind','puppets-young')+by(KIDS,'kind','other')+[i for i in SCI if ok(i) and SCI_KIDS.search(i['t'])]),
 (9,'Music','Old music on television: swing, jazz, country and rock and roll',[i for i in MUS if ok(i)]),
 (10,'Nature','Animals, parks, forests and the sea',old(5)+by(SCI,'group','nature')),
 (11,'How-to','Cooking, gardening, crafts and how things are made',[i for i in by(SCI,'group','how-to') if not SCI_KIDS.search(i['t'])]+[i for i in by(SCI,'group','science-space') if SCI_HOW.search(i['t'])]),
 # the four channels Jackie asked for next (Nov 28): "an MTV kind of station", "a really really cool version of that with underground
 # art shit and weirdness and tons of music and performances" ("I almost want like 120 minutes but a channel"), "ballet. opera, that
 # sort of thing", "a food channel". These come from more places than the Internet Archive, so each item carries its own address.
 (15,'Music Videos','Songs back to back, from jukebox films to the 1990s',[i for i in NEWF('music_videos.md') if i.get('group') not in ('alt','culture') and oldmusic(i,True)]),
 (16,'Alt','Punk, art rock, video art and other strange things',[i for i in NEWF('music_videos.md') if i.get('group')=='alt' and oldmusic(i,True)]+[i for i in NEWF('underground_art.md') if oldmusic(i)]),
 (17,'Culture','Great old ballet, opera, music and dance, and sweet old dance films',[i for i in NEWF('music_videos.md') if i.get('group')=='culture']+[i for i in NEWF('culture.md') if oldculture(i)]),
 (18,'Food','Cooking, baking, markets and food from everywhere',NEWF('food.md')),
 (13,'One-Minute Films','The very first films, a minute or less each',old(11)),
 (0,'Commercials','Old advertisements, shown between the programmes',old(0))]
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
seen=set();out=[]
for n,name,about,items in CH:
    L=[]
    for i in OWN.get(n,[])+items:
        k=url(i)
        if k in seen:continue
        seen.add(k);L.append(i)
    out.append([n,name,about,L])
todo=[i for _,_,_,L in out for i in L]
with ThreadPoolExecutor(2) as ex:res=list(ex.map(h264,todo))
json.dump(cache,open(CACHE,'w'),indent=0)
good={url(i) for i,r in zip(todo,res) if r or (r is None and url(i).startswith('https://upload.wikimedia.org/'))} # Wikimedia Commons turns away quick repeats; its files were checked by the research itself
J={'made':'tools/tv_lineup.py','channels':[]}
for n,name,about,L in out:
    keep=[]
    for i in L:
        if url(i) not in good or not (i.get('d') or 0)>0:continue
        e={'id':i['id'],'f':i['f']} if not i.get('src') else {'id':'tv:'+i['src'].rsplit('/',1)[-1][:60],'src':i['src']}
        e.update({'t':i['t'],'y':str(i.get('y') or ''),'d':int(round(float(i.get('d') or 0)))})
        if i.get('credit') or i.get('by'):e['by']=i.get('credit') or i.get('by') # who made it, which a CC BY licence asks to be shown
        keep.append(e)
    J['channels'].append({'n':n,'name':name,'about':about,'list':keep})
    print(f"{n:>2} {name:<17} {len(keep):>4} kept of {len(L):>4}  {sum(x['d'] for x in keep)/3600:5.1f} h")
bad=[(i['t'],url(i),r) for i in todo for r in [None] if url(i) not in good]
print(len(bad),'files left out as not H.264 or not reachable');[print('  ',b) for b in bad[:40]]
json.dump(J,open(os.path.join(ROOT,'movieroom','channels.json'),'w'),ensure_ascii=False,indent=1)
