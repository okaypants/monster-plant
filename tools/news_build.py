"""Add the News channel (its own number 20; 11 on the dial) to movieroom/channels.json: old Universal newsreels.

Run from the repository root:  python3 tools/news_build.py
(Jackie, Dec 2: "I've noticed we don't have a news channel".) Universal's newsreels, 1929 to 1967, were given to the public
domain by the studio and are kept on the Internet Archive (collection universal_newsreels). The lighter stories are taken:
anything about war, killing, disasters or executions is left out by its title, since this is a cozy room. Each item needs a
playable file and a known length. Running it again replaces the channel."""
import json, re, subprocess, urllib.parse
from concurrent.futures import ThreadPoolExecutor
P = 'movieroom/channels.json'; UA = {'User-Agent': 'Mozilla/5.0'}
GRIM = re.compile(r'war\b|nazi|hitler|assassin|bomb|execut|dead|death|dies|kill|crash|riot|vietnam|korea|atom|battle|invasion|invade|attack|murder|shot|shoot|disaster|quake|flood|fire\b|wreck|funeral|troops|army|navy|marines|soldier|missile|castro|crisis|strike|trial|prison|polio|hurricane|tornado|blast|explos|victims|tragedy|terror|japs?\b|red china|reds\b|communis|d-day|surrender|axis|allies|allied|front\b|raid|siege|rebel|revolt|massacre|lynch|klan|segregat|adolf|tirpitz|threat|blockade|domination|landings?|okinawa|cataclysm|probe|spy|spies|racial|wetback|airlift|liberation|gives up|smash|typhoon|armada|pact\b|seized|u-boat|carriers?\b|burma|defen[cs]e|armed forces|jet planes|pearl harbor|upheaval|saipan|uprising|crossroads|protest|lend-lease|universal newsreel volume|a-sub|air force|berlin|formosa|algeria|suez|congo|iran\b|russia|soviet|red\b|cuba|testif|convict|guilty|plague|epidemic|famine|refugee|evacu|wounded|casualt|torpedo|sunk|sinks|gas\b|draft|mobiliz|ration|blitz|fascis|mussolini|tojo|stalin|fuehrer|reich|missing title|no title|akron|falls\b|the wall|illness|risks life|blows up|bust\b', re.I)
def get(u):
    return json.loads(subprocess.run(['curl', '-s', '-A', UA['User-Agent'], '--max-time', '40', u], capture_output=True, text=True).stdout)
def item(doc):
    try: m = get('https://archive.org/metadata/' + doc['identifier'])
    except Exception: return None
    F = [f for f in m.get('files', []) if f.get('name', '').endswith('.mp4') and f.get('length')]
    if not F: return None
    f = sorted(F, key=lambda f: (0 if '512kb' in f['name'] else 1, int(f.get('size', 0) or 0)))[0]
    L = f['length']; d = sum(float(x) * 60 ** i for i, x in enumerate(reversed(L.split(':')))) if ':' in L else float(L)
    if not 40 <= d <= 900: return None
    t = re.sub(r',?\s*\d{4}/\d\d/\d\d.*$', '', doc.get('title', '')).strip(' .!') or doc['identifier']
    return {'id': doc['identifier'], 'f': f['name'], 't': t, 'y': str(doc.get('year', '') or doc['identifier'][:4]), 'd': round(d), 'by': 'Universal Newsreel, public domain, via Internet Archive'}
def main():
    q = urllib.parse.urlencode([('q', 'collection:universal_newsreels AND mediatype:movies'), ('fl[]', 'identifier'), ('fl[]', 'title'), ('fl[]', 'year'), ('sort[]', 'downloads desc'), ('rows', '700'), ('output', 'json')])
    docs = [d for d in get('https://archive.org/advancedsearch.php?' + q)['response']['docs'] if not GRIM.search(d.get('title', '') + ' ' + d['identifier'].replace('_', ' ')) and not '1939' <= d['identifier'][:4] <= '1945']  # the war years are left out whole
    with ThreadPoolExecutor(8) as ex: items = [x for x in ex.map(item, docs[:260]) if x]
    seen = set(); out = []
    for x in items:
        if x['t'].lower() in seen: continue
        seen.add(x['t'].lower()); out.append(x)
    out = out[:120]
    j = json.load(open(P, encoding='utf-8')); j['channels'] = [c for c in j['channels'] if c['n'] != 20]
    i = next(k for k, c in enumerate(j['channels']) if c['n'] in (13, 0))
    j['channels'].insert(i, {'n': 20, 'name': 'News', 'about': 'Old newsreels: the lighter stories of 1929 to 1967', 'list': out})
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(docs), 'light titles;', len(out), 'on the channel');[print('  ', x['y'], x['t'], x['d']) for x in out[:400]]
main()
