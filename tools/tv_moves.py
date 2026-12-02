"""Single programmes Jackie has moved from one channel to another, by hand. Run after tools/tv_lineup.py (with no_kids.py,
news_build.py and fold_music.py), so a rebuild keeps them. Channel numbers are the internal ones in movieroom/channels.json.
  (Jackie, Dec 2: "tales of tomorrow: ahead of its time should be in nexterday not space")"""
import json, os
P = os.path.join(os.path.dirname(__file__), '..', 'movieroom', 'channels.json')
# (item id, from channel, to channel). Tales of Tomorrow is speculative fiction, which is what Nexterday is for (Jackie, Dec 2: "Nextderday is
# like past predictions of the future or speculative fiction or visions of the future and future science"); the two episodes
# that are about space (The Crystal Egg, Ice from Space) stay on Space.
MOVES = [(i, 6, 4) for i in ('TOTAheadOfHisTime', 'TalesOfTomorrow-AChildIsCrying_607', 'tales_of_tomorrow_15_the_dune_roller_201805',
                              'Tales_of_Tomorrow--Youth_on_Tap', 'Tales_of_Tomorrow--Substance_X', 'TalesOfTomorrow-LostPlanet',
                              'TalesOfTomorrow-PastTensekarloff', 'Tales_of_Tomorrow--The_Spiders_Web')]
# NEXTERDAY IS ONLY THE FUTURE (Jackie, Dec 2: "Nextderday is like past predictions of the future or speculative fiction or visions of the
# future and future science. I feel like that is not really what's happening on that channel"; asked where the rest should go: "New channel").
# Nexterday keeps what matches a phrase in FUTURE; its factory, industry and how-it-works films go to a new channel, The Works (22).
WORKS = {'n': 22, 'name': 'Industry', 'about': 'How things are made and how they work: factories, railroads, telephones and big building jobs'}
NEXT_ABOUT = "Yesterday's ideas of the future: predictions, inventions, modern living and speculative fiction"
FUTURE = ('Tales of Tomorrow', 'Century 21', 'American Look', 'Once Upon a Honeymoon', 'Nation at Your Fingertips', 'Besler', 'Hear and Now', 'Dial D For Design',
          'Magic in the Air', 'Automobile Tomorrow', 'Triumph in Tape', 'Parade of Homes', 'Living Stereo', 'Remote Control', 'Levittown', 'Looking Ahead',
          'Experimental Car', 'Frigidaire', 'Home Electrical', 'Automatic Dishwashing', 'Magic Memory', 'Touch-a-Matic', 'Television Tomorrow',
          'Design for Dreaming', 'Our Shrinking World', 'Three to Get Ready', 'City, The', 'Information Machine', 'Match Your Mood', 'Futuramic',
          'New World of Fords', 'Shopping Can Be Fun', 'Roll-Oh', 'Streamlines', 'How to Listen', 'Mother Takes', 'Evoluon', 'motor sledge',
          'without petrol', 'water shoes', 'traffic-light', 'vest-pocket', 'climbs anything', 'autogiro', 'automatic calendar', 'Car show', 'scooter show',
          'caravans', 'efficiency fair', 'Remarkable inventions', 'Car-o-tel', 'Man and computer', 'white car', 'Energy Differently', 'Household fair',
          'Kasbah', 'cube houses', 'World Trade Center')
ELSEWHERE = {'Color Harmony': 11}  # decorating advice: How-to
def split(j):
    ch = {c['n']: c for c in j['channels']}; nx = ch[4]; nx['about'] = NEXT_ABOUT
    if 22 not in ch:
        w = dict(WORKS, list=[]); j['channels'].insert(j['channels'].index(nx) + 1, w); ch[22] = w
    ch[22].update(WORKS); keep = []
    for x in nx['list']:
        t = x.get('t', '')
        if x.get('ad') or t == 'Home' or any(k in t for k in FUTURE): keep.append(x); continue
        to = next((n for k, n in ELSEWHERE.items() if k in t), 22)
        if not any(y.get('id') == x.get('id') for y in ch[to]['list']): ch[to]['list'].append(x)
    nx['list'] = keep; print('Nexterday', len(keep), '| The Works', len(ch[22]['list']))
# ONE PERFORMANCE CHANNEL (Jackie, Dec 2: "Let's have one perforamnce channel - combine on set and stage, music videos and variety acts").
# Music Videos (15) and Variety Acts (21) are folded into On Set and Stage (17) and come off the dial. Nothing is added twice.
STAGE_ABOUT = 'Performances of every kind: music shows and single songs, ballet, opera and dance, jugglers, clowns, magic and the circus'
def one_stage(j):
    ch = {c['n']: c for c in j['channels']}; st = ch[17]; st['about'] = STAGE_ABOUT; have = {x.get('id') for x in st['list']}
    for n in ((15, 21) if not any(x.get('seg') for x in ch.get(15, {'list': []})['list']) else (21,)):
        c = ch.get(n)
        if not c: continue
        for x in c['list']:
            if x.get('id') not in have: st['list'].append(x); have.add(x.get('id'))
        ads = {a.get('id') for a in st.get('ads', [])}
        for a in c.get('ads', []):
            if a.get('id') not in ads: st.setdefault('ads', []).append(a); ads.add(a.get('id'))
        j['channels'].remove(c)
    print(st['name'], len(st['list']))
# MISFITS (Jackie, Dec 2: "Move anything that doesn't really fit anywhere to blind box"). Every channel's titles were read against what the
# channel says it is. What fits nowhere goes to Blind Box (19); what plainly belongs on another channel goes there. (from, to, words in the title)
MISFITS = [
 (17, 19, 'Five Artists'), (17, 19, 'Diego Rivera'), (17, 19, "Rembrandt's back"), (17, 19, 'Modern glass 1940'), (17, 19, 'Art academy outdoors'),
 (17, 19, 'Modern sculpture on the hill'),                                # painting and sculpture, not performances
 (16, 19, 'In the Street'), (16, 19, 'Morevna'), (16, 19, 'Just Imagine'),  # a street documentary, a new cartoon, a car advertisement
 (16, 17, 'Tholpavakoothu'), (16, 17, 'Harry Partch'), (16, 17, 'Jejune live'),  # shadow puppet theatre and concerts are performances
 (5, 19, 'Flying Businessman'),  # the Caltrans photolog stays on Travelogue (Jackie, Dec 2: "should be in travelogue imo")
 (5, 10, "Nature's Cameo"),
 (5, 22, 'Transportation: Bus'), (5, 22, 'Boats'), (5, 22, 'Air Transportation'),
 (6, 3, 'Lights Out: Just What Happened'),                                  # not a space story; the rest of Lights Out is on Rerun TV
 (7, 22, 'Down the Gasoline Trail'), (7, 19, 'Analyzing Sports With Film')]
def misfits(j):
    ch = {c['n']: c for c in j['channels']}; n = 0
    for a, b, words in MISFITS:
        got = [x for x in ch[a]['list'] if words in x.get('t', '') and (words != 'Boats' or x.get('t') == 'Boats')]
        ch[a]['list'] = [x for x in ch[a]['list'] if x not in got]
        for x in got:
            if not any(y.get('id') == x.get('id') or y.get('t') == x.get('t') for y in ch[b]['list']): ch[b]['list'].append(x)
            n += 1
    print('misfits moved', n, '| Blind Box', len(ch[19]['list']))
# VARIETY SHOWS (Jackie, Dec 2: "Move the variety song shows hosted by someone to reruns or start a new variety show channel with those kinds
# of shows with many different acts and a host"). A new channel, Variety Shows (23): whole hosted shows of ten minutes or more, taken from
# On Set and Stage (17) and from Rerun TV (3). Single songs and clips stay where they are.
VARIETY = {'n': 23, 'name': 'Variety Shows', 'about': 'Whole shows with a host and many acts: singers, bands, comedians and guests'}
import re
VAR17 = re.compile(r"Show\b|Showroom|Coke Time|Kraft Music Hall|Toast of the Town|Barn Dance|Grand Ole Opry|Polka Parade|Laine Time|Arnold Time|The Big Record|Arthur Murray Party|New Year's Eve Party|Make Mine Music|Jazz Party|Goodyear Frolics|The Music Hall|Super Circus")
VAR3 = re.compile(r"Colgate|Cavalcade of Stars|Ed Wynn Show|Texaco Star|^The Buick|Kraft Music Hall|Red Skelton|Liberace Show|Garry Moore|Jack Benny Hour|Pinky Lee|George Jessel")
def variety(j):
    ch = {c['n']: c for c in j['channels']}
    if 23 not in ch:
        v = dict(VARIETY, list=[]); j['channels'].insert(j['channels'].index(ch[17]) + 1, v); ch[23] = v
    ch[23].update(VARIETY)
    for n, rx in ((17, VAR17), (3, VAR3)):
        got = [x for x in ch[n]['list'] if not x.get('ad') and rx.search(x.get('t', '')) and (x.get('d') or 0) >= 600]
        ch[n]['list'] = [x for x in ch[n]['list'] if x not in got]
        for x in got:
            if not any(y.get('id') == x.get('id') for y in ch[23]['list']): ch[23]['list'].append(x)
    if ch[17].get('ads') and not ch[23].get('ads'): ch[23]['ads'] = list(ch[17]['ads'])
    print('Variety Shows', len(ch[23]['list']), '| On Set and Stage', len(ch[17]['list']), '| Rerun TV', len(ch[3]['list']))
# MUSIC VIDEOS AGAIN (Jackie, Dec 2: "Actually let's also have a music video channel with short segments on music and stuff after 5-10 music
# videos - music videos themselves sould be no longer than 5 minutes"). Channel 15 comes back holding the single songs of five minutes or
# less that were on it before the fold (WAS15), taken out of On Set and Stage. Short newsreel pieces about music are marked seg: the game
# plays one after every five to ten songs (mvChanPick in js/movieroom.js).
MV = {'n': 15, 'name': 'Music Videos', 'about': 'Songs one after another, five minutes or less each, with a short piece about music now and then'}
SEGS = ('National Youth Orchestra', 'Hootenanny promo', 'Spike Jones In Person', 'Bruno Walter rehearses Mahler', 'Open-air Strauss concert',
        'London Symphony Orchestra gala', 'Satchmo swings in Africa', 'Satchmo Swings in Congo', 'Student orchestra arrives in Bergen',
        'Paul Whiteman and his orchestra', 'Duke Ellington in the Netherlands', 'A New Note in Music')
def music_videos(j):
    import subprocess
    was = json.loads(subprocess.run(['git', '-C', os.path.dirname(P), 'show', '3a110c7^:movieroom/channels.json'], capture_output=True, text=True).stdout)
    WAS15 = {x.get('id') for c in was['channels'] if c['n'] == 15 for x in c['list']}
    ch = {c['n']: c for c in j['channels']}; st = ch[17]
    if 15 not in ch:
        m = dict(MV, list=[]); j['channels'].insert(j['channels'].index(st), m); ch[15] = m
        if st.get('ads'): m['ads'] = list(st['ads'])
    ch[15].update(MV); have = {x.get('id') for x in ch[15]['list']}; titles = {x.get('t') for x in ch[15]['list']}
    songs = [x for x in st['list'] if x.get('id') in WAS15 and (x.get('d') or 0) <= 300]
    segs = [x for x in st['list'] if any(x.get('t', '').startswith(k) for k in SEGS)]
    st['list'] = [x for x in st['list'] if x not in songs and x not in segs]
    for x in songs + segs:
        if x in segs: x['seg'] = 1
        if x.get('id') not in have and x.get('t') not in titles: ch[15]['list'].append(x); have.add(x.get('id')); titles.add(x.get('t'))
    for x in ch[15]['list']:
        if any(x.get('t', '').startswith(k) for k in SEGS): x['seg'] = 1
    print('Music Videos', sum(1 for x in ch[15]['list'] if not x.get('seg')), 'songs,', sum(1 for x in ch[15]['list'] if x.get('seg')), 'segments | On Set and Stage', len(st['list']))
SILENT = ['tv:0774_New_Stars_in_Stereo_Newsmakers_in_Sound_for_1960_M04451']  # the Archive's copy has an empty soundtrack (Jackie, Dec 2: "new stars in stereo has no audio")
def silent(j):
    for c in j['channels']:
        n = len(c['list']); c['list'] = [x for x in c['list'] if x.get('id') not in SILENT]
        if n != len(c['list']): print('taken off', c['name'], n - len(c['list']))
if __name__ == '__main__':
    j = json.load(open(P, encoding='utf-8')); ch = {c['n']: c for c in j['channels']}
    for i, a, b in MOVES:
        got = [x for x in ch[a]['list'] if x.get('id') == i]
        ch[a]['list'] = [x for x in ch[a]['list'] if x.get('id') != i]
        if got and not any(x.get('id') == i for x in ch[b]['list']): ch[b]['list'].append(got[0])
        print(i, 'moved' if got else 'already moved', ch[a]['name'], '->', ch[b]['name'])
    split(j)
    one_stage(j)
    misfits(j)
    variety(j)
    music_videos(j)
    silent(j)
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
