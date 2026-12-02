"""Fold the Music channel (its own number 9) into Culture (17) in movieroom/channels.json.

Run from the repository root after tools/tv_lineup.py, with tools/no_kids.py and tools/news_build.py:  python3 tools/fold_music.py
(Jackie, Dec 2: "Fold Music into Culture or make it like PBS or something".) Culture becomes the public-television kind of
station: whole music shows beside the ballet, opera and dance. Items Culture already has are not added twice. Music Videos is a
separate channel and is not touched. Running it again when there is no channel 9 changes nothing."""
import json
P = 'movieroom/channels.json'
def main():
    j = json.load(open(P, encoding='utf-8')); L = j['channels']; by = {c['n']: c for c in L}
    if 9 not in by: print('no channel 9: nothing to do'); return
    cu = by[17]; have = {(x.get('id'), x.get('t')) for x in cu['list']}; add = [x for x in by[9]['list'] if (x.get('id'), x.get('t')) not in have]
    cu['list'] += add; cu['about'] = 'Music shows, jazz and big bands, ballet, opera and dance'
    j['channels'] = [c for c in L if c['n'] != 9]
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('moved', len(add), 'to Culture, now', len(cu['list']))
main()
