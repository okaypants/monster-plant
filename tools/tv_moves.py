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
if __name__ == '__main__':
    j = json.load(open(P, encoding='utf-8')); ch = {c['n']: c for c in j['channels']}
    for i, a, b in MOVES:
        got = [x for x in ch[a]['list'] if x.get('id') == i]
        ch[a]['list'] = [x for x in ch[a]['list'] if x.get('id') != i]
        if got and not any(x.get('id') == i for x in ch[b]['list']): ch[b]['list'].append(got[0])
        print(i, 'moved' if got else 'already moved', ch[a]['name'], '->', ch[b]['name'])
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
