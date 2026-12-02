#!/usr/bin/env python3
"""More programmes and commercials for every channel (Jackie, Dec 2: "deep dive to find even more selections for every single channel
from commercials to content and mix them in with all the same rules").
Reads tools/tv_more.json, a list of finds from the Internet Archive ({ch, id, f, t, y, d, by, why, and for a commercial: for}), and adds
each one to its channel in movieroom/channels.json if it passes the same rules as the rest of the lineup:
  - not already on a channel, and not in the film library (the channels never show a library film);
  - its title and note name nothing the game leaves out (tobacco, war and the military, caricature, hunting and so on);
  - the file really is there, is H.264 video, and is under 400 MB (asked of the Archive: first bytes and headers only);
  - a music video is five minutes or less; a commercial is under three minutes; nothing is over an hour.
A commercial ("ch": 0) goes into the "ads" list of each channel it is aimed at ("for"), or of every channel when it is general.
Run after tools/tv_lineup.py and tools/tv_moves.py:   python3 tools/tv_more.py     (needs the internet)"""
import json, os, re, subprocess, unicodedata, urllib.parse
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'movieroom', 'channels.json'); MORE = os.path.join(ROOT, 'tools', 'tv_more.json')
CHECKS = os.path.join(ROOT, 'tools', 'tv_more_checks.json')  # what the Archive answered, kept so a second run asks nothing twice
CUT = re.compile(r'cigar|tobacco|smok|army|navy|air force|marine corps|recruit|soldier|troops|\bwar\b|wartime|combat|missile|bomb|weapon|\bguns?\b|rifle|'
                 r'hunt|whaling|trapping|bullfight|cockfight|blackface|minstrel|yellowface|caricature|savage|beer|whisk|liquor|\bwine\b|'
                 r'gospel|sermon|crusade|florida|nude|burlesque|striptease', re.I)
BIG = 400e6
def norm(t): t = unicodedata.normalize('NFKD', str(t).lower()); return re.sub(r'[^a-z0-9]', '', re.sub(r'\(.*?\)', '', t))
def key(i): return i['src'].split('?')[0] if i.get('src') else i['id'] + '/' + i['f']
def url(i):
    if i.get('src'): return i['src'].split('?')[0]  # a Wikimedia Commons file: it has no Archive item, only its own address
    return _url(i)
def _url(i): return 'https://archive.org/download/' + urllib.parse.quote(i['id']) + '/' + '/'.join(urllib.parse.quote(p) for p in i['f'].split('/'))
def ask(i):
    """[is it H.264 video, size in bytes] for one file; None for what could not be learned"""
    u = url(i)
    try:
        h = subprocess.run(['curl', '-s', '-I', '-L', '-m', '40', '-A', 'Mozilla/5.0', u], capture_output=True, timeout=60).stdout.decode('latin1')
        m = re.findall(r'(?im)^content-length:\s*(\d+)', h); st = re.findall(r'(?m)^HTTP/\S+ (\d+)', h)
        size = int(m[-1]) if m and st and st[-1] == '200' else None
        head = subprocess.run(['curl', '-s', '-L', '-m', '40', '-A', 'Mozilla/5.0', '-r', '0-262143', u], capture_output=True, timeout=60).stdout
        v = True if b'avc1' in head else (False if b'moov' in head else None)
        if u.lower().endswith('.webm'): v = head[:4] == b'\x1a\x45\xdf\xa3'  # WebM, as the Commons files already on the channels are
        if v is None and head and size:
            tail = subprocess.run(['curl', '-s', '-L', '-m', '40', '-A', 'Mozilla/5.0', '-r', '-1048576', u], capture_output=True, timeout=60).stdout
            v = True if b'avc1' in tail else (False if b'moov' in tail else None)
        return [v, size]
    except Exception:
        return [None, None]
if __name__ == '__main__':
    j = json.load(open(P, encoding='utf-8')); ch = {c['n']: c for c in j['channels']}
    finds = json.load(open(MORE, encoding='utf-8')); checks = json.load(open(CHECKS)) if os.path.exists(CHECKS) else {}
    js = open(os.path.join(ROOT, 'js', 'movieroom.js')).read(); js = js[js.index('const MV_SHELVES='):]; js = js[:js.index('];')]
    lib = json.load(open(os.path.join(ROOT, 'movieroom', 'library.json')))
    LIB_T = {norm(t) for t in re.findall(r"\bt:'((?:[^'\\]|\\.)*)'", js)} | {norm(f['t']) for sh in lib['shelves'] for f in sh['films']}
    LIB_ID = set(re.findall(r"\bid:'([^']+)'", js)) | {f['id'] for sh in lib['shelves'] for f in sh['films']}
    def have():
        ids, ts = set(), set()
        for c in j['channels']:
            for x in c['list'] + (c.get('ads') or []):
                ts.add(norm(x.get('t', '')))  # one Archive item can hold a whole series, so a repeat is the same file or the same title
                if x.get('src'): ids.add(urllib.parse.unquote(x['src'].split('/download/')[-1])); ids.add(x['src'])
                else: ids.add(str(x.get('id')) + '/' + str(x.get('f')))
                if str(x.get('id', '')).startswith('tv:'): ids.add(x['id'][3:])
        return ids, ts
    ids, ts = have(); why = {}; ok = []
    for i in finds:
        n = i.get('ch'); t = str(i.get('t', '')); d = i.get('d') or 0; r = None
        if not (i.get('id') and i.get('f') and t and d > 0): r = 'incomplete'
        elif n != 0 and n not in ch: r = 'no such channel'
        elif key(i) in ids or i['f'].split('/')[-1] in ids or url(i).rsplit('/', 1)[-1] in ids or norm(t) in ts: r = 'already on a channel'
        elif i['id'] in LIB_ID or norm(t) in LIB_T: r = 'in the film library'
        elif CUT.search(t + ' ' + str(i.get('why', '')) + ' ' + i['id']): r = 'names something the game leaves out'
        elif d > 3600 or (n == 0 and d > 180) or (n == 15 and not i.get('seg') and d > 300) or (i.get('seg') and d > 400): r = 'too long'
        elif not re.search(r'\.(mp4|m4v|webm)$', i['f'], re.I): r = 'not a file a browser plays'
        if r: why[r] = why.get(r, 0) + 1
        else: ok.append(i); ids.add(key(i)); ts.add(norm(t))
    todo = [i for i in ok if url(i) not in checks]
    com = [i for i in todo if i.get('src')]; todo = [i for i in todo if not i.get('src')]
    for k in range(0, len(com), 40):  # Commons files are asked about through its catalogue, forty at a time, not file by file
        part = com[k:k + 40]; q = urllib.parse.quote('|'.join('File:' + i['f'] for i in part))
        out = subprocess.run(['curl', '-s', '-m', '60', '-A', 'tv-lineup-check/1.0', 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=size|mime|url&titles=' + q],
                             capture_output=True, timeout=90).stdout
        try: pages = json.loads(out)['query']['pages'].values()
        except Exception: pages = []
        info = {str((pg.get('imageinfo') or [{}])[0].get('url')).split('?')[0]: pg['imageinfo'][0] for pg in pages if pg.get('imageinfo')}
        for i in part:
            ii = info.get(url(i))
            if ii and ii.get('size'): checks[url(i)] = [ii.get('mime') == 'video/webm', ii['size']]
    with ThreadPoolExecutor(3) as ex:
        for i, a in zip(todo, ex.map(ask, todo)):
            if a[0] is not None and a[1]: checks[url(i)] = a
    json.dump(checks, open(CHECKS, 'w'), indent=0); added = {}
    for i in ok:
        a = checks.get(url(i))
        if not a: why['the Archive did not answer'] = why.get('the Archive did not answer', 0) + 1; continue
        if not a[0]: why['not H.264 video'] = why.get('not H.264 video', 0) + 1; continue
        if a[1] > BIG: why['over 400 MB'] = why.get('over 400 MB', 0) + 1; continue
        e = {'id': i['id'], 'f': i['f'], 't': i['t'], 'y': str(i.get('y') or ''), 'd': int(round(float(i['d'])))}
        if i.get('src'): e = {'id': 'tv:' + url(i).rsplit('/', 1)[-1], 'src': url(i), 't': e['t'], 'y': e['y'], 'd': e['d']}
        if i.get('by'): e['by'] = i['by'] + ('. Wikimedia Commons. Public domain.' if i.get('src') else '')
        if i.get('seg'): e['seg'] = 1
        if i['ch'] == 0:
            aim = [n for n in (i.get('for') or []) if n in ch and n not in (0, 13)] or [c['n'] for c in j['channels'] if c['n'] not in (0, 13, 20)]
            for n in aim: ch[n].setdefault('ads', []).append(dict(e))
            added['commercials'] = added.get('commercials', 0) + 1
        else:
            ch[i['ch']]['list'].append(e); added[ch[i['ch']]['name']] = added.get(ch[i['ch']]['name'], 0) + 1
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('added', sum(added.values()), added); print('left out', sum(why.values()), why)
