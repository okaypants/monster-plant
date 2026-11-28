#!/usr/bin/env python3
"""Stamps the game with a new version and joins its scripts into one file.
Run before every push: python3 tools/stamp.py

THE VERSION (Jackie, Nov 27: on her phone "none of the new microactions work", because it was still running a saved copy of the
scripts). The stamp goes to version.txt, to MP_VERSION at the top of index.html, and onto every local script and stylesheet
address in index.html as ?v=<stamp>, which makes each one a new address the phone has not saved. When the game starts it reads
version.txt fresh; if that differs from the page's own stamp, the page is old and it reloads itself at a new address.

ONE FILE (Jackie, Nov 28: "Yes, join them"). index.html lists the game's scripts, in the order they run, between /*FILES*/ and
/*END*/. This joins them in that order into game.js, which is what a published copy of the game fetches. game.js is made here
and nowhere else: never edit it by hand. If two people's changes collide in game.js, keep either copy and run this again.
A plain <script src="js/name.js"> tag found in index.html is moved into the list (at the end, with a note printed), so a script
added the old way is not left out."""
import os,re,time,json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.join(ROOT,'index.html')
LIST=re.compile(r"/\*FILES\*/(\[.*?\])/\*END\*/",re.S)
def files(s):
    m=LIST.search(s);assert m,'the list of scripts (/*FILES*/[...]/*END*/) was not found in index.html'
    return json.loads(m.group(1).replace("'",'"'))
def absorb(s):
    """Moves any plain script tag for a js/ file into the list."""
    F=files(s);extra=[]
    def take(m):
        n=m.group(1)
        if n not in F and n not in extra:extra.append(n)
        return ''
    s=re.sub(r'<script src="js/([a-z0-9_]+)\.js(?:\?v=\d+)?"></script>\n?',take,s)
    if extra:
        F+=extra;s=LIST.sub(lambda m:"/*FILES*/"+json.dumps(F,separators=(',',':')).replace('"',"'")+"/*END*/",s,1);print('moved into the list of scripts:',', '.join(extra),'(at the end; move them in index.html if they must run earlier)')
    return s
def bundle(s):
    """game.js: every listed script, whole, in order, each under a line naming it."""
    out=["'use strict';/* Made by tools/stamp.py from the files in js/, in the order index.html lists them. Do not edit: change the file in js/ and stamp again. */"]
    for n in files(s):
        out.append('\n;/* ======== js/%s.js ======== */\n'%n+open(os.path.join(ROOT,'js',n+'.js')).read())
    open(os.path.join(ROOT,'game.js'),'w').write(''.join(out)+'\n');return len(files(s))
def main():
    v=time.strftime('%Y%m%d%H%M%S');s=absorb(open(P).read())
    s=re.sub(r'(<script src="(?!https?:)[^"?]+)(\?v=\d+)?(")',r'\1?v='+v+r'\3',s)
    s=re.sub(r'(<link rel="stylesheet" href="(?!https?:)[^"?]+)(\?v=\d+)?(")',r'\1?v='+v+r'\3',s)
    s,n=re.subn(r"MP_VERSION='\d*'","MP_VERSION='"+v+"'",s);assert n==1,'MP_VERSION not found in index.html'
    open(P,'w').write(s);open(os.path.join(ROOT,'version.txt'),'w').write(v+'\n');k=bundle(s);print('stamped',v,'and joined',k,'scripts into game.js')
if __name__=='__main__':main()
