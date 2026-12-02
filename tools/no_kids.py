"""Take the Kids channel (8) out of movieroom/channels.json and share its items among the other channels.

Run from the repository root after tools/channels_build.py or tools/tv_lineup.py:  python3 tools/no_kids.py
(Jackie, Dec 2: "Get rid of the kids channel and redistribute the items".) Each item goes to the channel whose subject it
fits, by its title; anything unmatched goes to Odd Films. An item the other channel already has is not added twice. Running it
again when there is no channel 8 changes nothing."""
import json, re
P = 'movieroom/channels.json'
RULES = [  # (title pattern, channel number)
    (r'Mr\. Wizard|Johns Hopkins|Feather and Hammer', 7),                                   # Science Films
    (r'Excursion to the Moon', 6),                                                          # Space
    (r'Super Circus|Ding Dong School|Winky Dink|Captain Video|Magic Clown|Robin Hood', 3),  # Rerun TV
    (r'Felix the Cat|Krazy Kat|Koko|Bobby Bumps|Flip.s Circus', 2),                         # Cartoons
    (r'Zoo|puppies|Baby animals|Calf|seals|Safari|Squirrel|Doves|Dairy Farm', 10),          # Nature
    (r'Youth Orchestra', 17),                                                               # Culture
    (r'Cindy Goes|Jay Can Do It', 4),                                                       # Yesterday's Tomorrow
    (r'sale|Fair on the ice|aviation|Sandcastle|toy factory|kaleidoscope|unicycle|wallpaper|lanterns|Holiday fun|Swimming lessons|Book Week|cinema comes back|carnival|miniature town|Madurodam', 5),  # Travelogue
]
def main():
    j = json.load(open(P, encoding='utf-8')); L = j['channels']; kids = [c for c in L if c['n'] == 8]
    if not kids: print('no channel 8: nothing to do'); return
    by = {c['n']: c for c in L}; moved = {}
    for it in kids[0]['list']:
        n = next((n for pat, n in RULES if re.search(pat, it.get('t', ''), re.I)), 19)
        to = by[n]['list']
        if any((x.get('id') and x.get('id') == it.get('id')) or (x.get('t') == it.get('t') and x.get('d') == it.get('d')) for x in to): continue
        to.append(it); moved[n] = moved.get(n, 0) + 1
    j['channels'] = [c for c in L if c['n'] != 8]
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('moved', {by[n]['name']: k for n, k in sorted(moved.items())})
main()
