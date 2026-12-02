#!/usr/bin/env python3
"""Monster Plant's pictures as sheets to redraw on the iPad, and back again.

  python3 tools/ipad_art.py pack [out_folder]      make the sheets (default: ipad_art/)
  python3 tools/ipad_art.py unpack <folder>         put edited sheets back into the game

PACK puts every picture the game uses onto a few dozen sheets, grouped by what they are (the room, kids, Tofu, tarot...).
Each picture sits at its real size in its own cell on a see-through background. Around each cell, in the gaps only, is a thin
blue outline and the picture's name: they mark the edge, and anything drawn past the outline is cut off when the sheet comes back.
Each sheet also gets a manifest (sheets.json) saying where every picture sits.

UNPACK reads the sheets back (PNG, the same size as when packed), cuts each cell out at the same place and size, and writes it
over the game's picture only if it changed. Only the cells are read, so the outlines and names can stay visible when exporting.
A sheet whose background came back solid (the drawing app's background layer left on) is refused, since the pictures would
lose their see-through edges.

Left out on purpose: photographs and scans that are not drawings (the moon plates, the viewfinder's pictures), masks the code
uses, and pictures made by other tools from these ones (they are remade by running that tool again).
"""
import os,sys,json,re,glob,hashlib
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAXW,MAXH=4000,4000   # every sheet fits a large iPad drawing canvas
GAP=56                # the gap around each cell: room for its name and outline
LINE=(0,170,255,255)  # the outline and name colour (only ever in the gaps)
def P(*a):return os.path.join(ROOT,*a)
def g(pat):return sorted(os.path.relpath(f,ROOT) for f in glob.glob(P(pat)))
def nat(files):return sorted(files,key=lambda f:[int(t) if t.isdigit() else t for t in re.split(r'(\d+)',f)])
# the sheets, in order: a name and the pictures on it
def groups():
    tarot=g('tarot/*.png')
    G=[
     ('01 Room',['room2.png']),
     ('02 Room closed curtains',['curtains2.png']),
     ('03 Window views',g('view_*.png')),
     ('04 Room things',nat(g('obj_*.png')+g('carry_cup_*.png'))),
     ('05 Tofu',nat(g('house_cat/*.png'))),
     ('06 Tofu cupboard',nat(g('cub_*.png'))),
     ('07 Sloth and the windowsill',nat(g('sloth_paw_empty.png')+g('sloth_paw_envelope.png')+g('sloth_paw_seed.png')+['envelope.png','seed_packet.png'])),
     ('08 Seasons',nat(g('pumpkin*.png')+g('tree[0-9].png')+g('ornament_*.png')+g('leaf_*.png'))),
     ('09 Seedlings',nat(g('seedling_soil*.png')+g('seedling_sprout*.png')+g('seedling_bigsprout*.png'))),
     ('10 Kids',nat(g('baby_*.png'))),
     ('11 Teens',nat(g('teen_*.png'))),
     ('12 Adults',nat(g('adult_*.png'))),
     ('13 Elders',nat(g('elder_*.png'))),
     ('14 Faces',nat(g('eyes_*.png')+g('mouthB_*.png'))),
     ('15 Pots',nat(g('pot_*.png'))),
     ('16 Charms and treats',nat(g('charm_*.png')+g('treat_*.png'))),
     ('17 Effects',nat([f for f in g('fx_*.png') if not re.search(r'fx_(dust|thought)',f)])),
     ('18 Books',nat(g('books/*.png')+[])),
     ('19 Decor garlands',nat(g('decor/g_*.png'))),
     ('20 Decor lights',nat(g('decor/lights_*.png'))),
     ('21 Decor things',nat(g('decor/t_*.png'))),
     ('22 Tarot major and backs',nat([f for f in tarot if re.search(r'/(M\d|back)',f)])),
     ('23 Tarot cups',nat([f for f in tarot if '/C' in f])),
     ('24 Tarot pentacles',nat([f for f in tarot if '/P' in f])),
     ('25 Tarot swords',nat([f for f in tarot if '/S' in f])),
     ('26 Tarot wands',nat([f for f in tarot if '/W' in f])),
     ('27 Movie room',nat([f for f in g('movieroom/*.png') if 'mask' not in f])),
     ('28 Opening screen and app icon',nat(g('sky_*.png')+g('icon-*.png')+['apple-touch-icon.png'])),
    ]
    G=[(n,[f for f in fs if os.path.exists(P(f)) and not re.search(r'(_sheet|covers_sheet)',f)]) for n,fs in G]
    return [(n,fs) for n,fs in G if fs]
def font(sz):
    for f in ['/System/Library/Fonts/Supplemental/Arial Bold.ttf','/System/Library/Fonts/Supplemental/Arial.ttf','/Library/Fonts/Arial.ttf']:
        if os.path.exists(f):return ImageFont.truetype(f,sz)
    return ImageFont.load_default()
def layout(files):
    """Rows of cells, tallest first, each sheet at most MAXW x MAXH; returns a list of sheets, each a list of (file,x,y,w,h)."""
    items=[(f,)+Image.open(P(f)).size for f in files]
    order={f:i for i,f in enumerate(files)}
    sheets=[];cur=[];x=GAP;y=GAP;rowh=0;sw=0
    # keep the pictures in their natural order (kid 1, 2, 3...) so they are easy to find
    for f,w,h in sorted(items,key=lambda t:order[t[0]]):
        if x+w+GAP>MAXW and x>GAP:x=GAP;y+=rowh+GAP;rowh=0
        if y+h+GAP>MAXH and cur:sheets.append(cur);cur=[];x=GAP;y=GAP;rowh=0
        cur.append((f,x,y,w,h));x+=w+GAP;rowh=max(rowh,h);sw=max(sw,x)
    if cur:sheets.append(cur)
    return sheets
def norm(im):
    """A picture's pixels for comparing: RGBA, with the hidden colour of fully see-through pixels set to nothing."""
    im=im.convert('RGBA');px=bytearray(im.tobytes())
    for i in range(3,len(px),4):
        if px[i]==0:px[i-3]=px[i-2]=px[i-1]=0
    return bytes(px)
def pxhash(im):return hashlib.md5(norm(im)).hexdigest()
def pack(out):
    os.makedirs(out,exist_ok=True);man={};fs=font(22);n_pics=0
    for name,files in groups():
        parts=layout(files)
        for i,cells in enumerate(parts):
            sname=name+(' '+'ABCDEFGH'[i] if len(parts)>1 else '')
            W=max(x+w for _,x,y,w,h in cells)+GAP;H=max(y+h for _,x,y,w,h in cells)+GAP
            sh=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(sh)
            for f,x,y,w,h in cells:
                sh.alpha_composite(Image.open(P(f)).convert('RGBA'),(x,y))
                d.rectangle([x-3,y-3,x+w+2,y+h+2],outline=LINE,width=2)
                label=re.sub(r'\.png$','',f.split('/')[-1]);d.text((x-2,y-32),label,font=fs,fill=LINE)
            sh.save(os.path.join(out,sname+'.png'),optimize=True)
            man[sname]={'size':[W,H],'cells':[{'file':f,'x':x,'y':y,'w':w,'h':hh,'pixels':pxhash(Image.open(P(f))),'file_md5':hashlib.md5(open(P(f),'rb').read()).hexdigest()} for f,x,y,w,hh in cells]}
            n_pics+=len(cells);print(f'{sname}: {len(cells)} pictures, {W} x {H}')
    json.dump(man,open(os.path.join(out,'sheets.json'),'w'),indent=1)
    print(f'{len(man)} sheets, {n_pics} pictures, in {out}')
def unpack(folder):
    man=json.load(open(os.path.join(folder,'sheets.json')))
    done=[];skipped=[];conflict=[]
    for sname,m in man.items():
        path=os.path.join(folder,sname+'.png')
        if not os.path.exists(path):continue
        sh=Image.open(path).convert('RGBA')
        if list(sh.size)!=m['size']:skipped.append(f'{sname}: it is {sh.size[0]} x {sh.size[1]}, it should be {m["size"][0]} x {m["size"][1]}');continue
        # the very corner and the edges of the gaps should be see-through; solid means the background layer was left on
        corners=[sh.getpixel((2,2)),sh.getpixel((sh.width-3,2)),sh.getpixel((2,sh.height-3)),sh.getpixel((sh.width-3,sh.height-3))]
        if all(c[3]==255 for c in corners):skipped.append(f'{sname}: the background came back solid (turn off the Background colour layer and export again)');continue
        for c in m['cells']:
            pic=sh.crop((c['x'],c['y'],c['x']+c['w'],c['y']+c['h']))
            if pxhash(pic)==c['pixels']:continue # not touched on the iPad
            if hashlib.md5(open(P(c['file']),'rb').read()).hexdigest()!=c['file_md5']:conflict.append(c['file'])
            keep=Image.open(P(c['file'])).mode
            (pic.convert('RGB') if keep=='RGB' and pic.getextrema()[3][0]==255 else pic).save(P(c['file']),optimize=True);done.append(c['file'])
    for s in skipped:print('NOT READ',s)
    for f in conflict:print('NOTE',f,'was also changed in the game since the sheets were made; the iPad version was used')
    print(f'{len(done)} pictures changed'+(':' if done else '.'));[print('  ',f) for f in done]
if __name__=='__main__':
    if len(sys.argv)<2 or sys.argv[1] not in('pack','unpack'):print(__doc__);sys.exit(1)
    if sys.argv[1]=='pack':pack(sys.argv[2] if len(sys.argv)>2 else P('ipad_art'))
    else:unpack(sys.argv[2])
