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
WORKS = {'n': 22, 'name': 'The Works', 'about': 'How things are made and how they work: factories, railroads, telephones and big building jobs'}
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
if __name__ == '__main__':
    j = json.load(open(P, encoding='utf-8')); ch = {c['n']: c for c in j['channels']}
    for i, a, b in MOVES:
        got = [x for x in ch[a]['list'] if x.get('id') == i]
        ch[a]['list'] = [x for x in ch[a]['list'] if x.get('id') != i]
        if got and not any(x.get('id') == i for x in ch[b]['list']): ch[b]['list'].append(got[0])
        print(i, 'moved' if got else 'already moved', ch[a]['name'], '->', ch[b]['name'])
    split(j)
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
