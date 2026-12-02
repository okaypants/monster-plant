"""The right number of suit objects on ten numbered cards (Jackie, Dec 2: "Not all of the tarot cards have the correct
representation of numbered things"). ChatGPT drew these ten with too few or too many: Nine of Cups 7, Six of Pentacles 5,
Seven of Pentacles 6, Nine of Pentacles 5, Ten of Pentacles 9, Six of Swords 5, Eight of Swords 6, Nine of Swords 8,
Ten of Swords 9, Seven of Wands 8. Each is put right with the card's own pixels: an object already drawn on the card is
copied to make up the number (re-spaced where the row or ring needs it), or one is painted out with the colours beside it.
Nothing is drawn new. tools/tarot_cut.py calls FIX[code](card pixels) for these cards before a card is saved; COUNTS says
tests/tarot_count_test.py counts the objects on all ten.
All positions are in the card's own 320 x 640 pixels."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd

def yellow(c):return (c[...,0]>215)&(c[...,1]>175)&(c[...,2]<125)
def cream(c):return (c[...,0]>236)&(c[...,1]>220)&(c[...,2]>170)&(c[...,2]<242)
def box(shape,x0,y0,x1,y1):
    m=np.zeros(shape[:2],bool);m[y0:y1,x0:x1]=True;return m
def near(c,mask,rows=False,grow=3,avoid=None):
    """Paints out mask with the colours beside it: the nearest pixel that is not in it (rows: the nearest in the same row,
    which keeps a sea's or a hill's level bands level). avoid: pixels never borrowed from and never painted (a figure in front)."""
    m=nd.binary_dilation(mask,iterations=grow)
    if avoid is not None:m&=~avoid
    src=m if avoid is None else m|avoid
    if not rows:
        i=nd.distance_transform_edt(src,return_distances=False,return_indices=True);c[m]=c[i[0][m],i[1][m]];return c
    for y in np.where(m.any(1))[0]:
        row=m[y];ok=np.where(~src[y])[0]
        if not len(ok):continue
        xs=np.where(row)[0];j=np.searchsorted(ok,xs);l=ok[np.clip(j-1,0,len(ok)-1)];r=ok[np.clip(j,0,len(ok)-1)]
        c[y,xs]=c[y,np.where(np.abs(xs-l)<=np.abs(r-xs),l,r)]
    return c
def things(mask,area):
    """The separate objects in mask, each as (its slice of the card, its own shape with holes filled), top to bottom."""
    lab,n=nd.label(mask);out=[]
    for i,s in enumerate(nd.find_objects(lab),1):
        m=lab[s]==i
        if area[0]<=m.sum()<=area[1]:out.append((s,nd.binary_fill_holes(m)))
    return out
def lift(c,s,m):return c[s].copy(),m.copy() # a copy of one object: its pixels and its shape
def scaled(rgb,m,k):
    """The copy made a little smaller (only the Nine of Cups needs it: nine cups do not fit across at the drawn size)."""
    h,w=m.shape;nw,nh=round(w*k),round(h*k);a=np.dstack([rgb*m[...,None],m*255]).astype(np.uint8)
    b=np.asarray(Image.fromarray(a,'RGBA').resize((nw,nh),Image.LANCZOS)).astype(float);al=b[...,3:]
    return np.where(al>0,b[...,:3]*255/np.maximum(al,1),0).clip(0,255).astype(int),al[...,0]>=128
def put(c,rgb,m,cx,top,where=None,done=None):
    """Sets a copy down with its middle at cx and its top at top. where: only on those pixels (so it goes behind what is in front)."""
    h,w=m.shape;x0=int(round(cx-w/2));y0=int(round(top));ys=slice(max(0,y0),min(c.shape[0],y0+h));xs=slice(max(0,x0),min(c.shape[1],x0+w))
    mm=m[ys.start-y0:ys.stop-y0,xs.start-x0:xs.stop-x0].copy()
    if where is not None:mm&=where[ys,xs]|(done[ys,xs] if done is not None else False)
    c[ys,xs][mm]=rgb[ys.start-y0:ys.stop-y0,xs.start-x0:xs.stop-x0][mm]
    if done is not None:done[ys,xs]|=mm
    return c
def coins(c,region):return things(yellow(c)&region,(1500,5000)) # a pentacle: a yellow disc (its star is a hole in the yellow, filled in)

def c09(c):
    """Nine of Cups: seven cups in the arch over the throne. All seven are lifted off the flat navy and nine go back, the middle cup
    copied, a little smaller so nine fit, on the same arch."""
    cups=[t for t in things(yellow(c)&box(c.shape,0,70,320,212),(900,3000)) if t[0][1].stop-t[0][1].start<60 and t[0][0].stop-t[0][0].start>40];assert len(cups)==7,len(cups) # not the throne's arch
    s,m=sorted(cups,key=lambda t:abs((t[0][1].start+t[0][1].stop)/2-160))[0];rgb,m=lift(c,s,m)
    allm=np.zeros(c.shape[:2],bool)
    for s2,m2 in cups:allm[s2]|=m2
    c[nd.binary_dilation(allm,iterations=3)]=c[66,160] # the navy behind them
    rgb,m=scaled(rgb,m,.72)
    for i in range(9):
        x=36+i*31;put(c,rgb,m,x,86+72*((x-160)/124)**2)
    return c
def p06(c):
    """Six of Pentacles: five pentacles over the badger. They are lifted off the flat pink and six go back in an arch."""
    cs=coins(c,box(c.shape,0,0,320,200));assert len(cs)==5,len(cs);rgb,m=lift(c,*cs[0]);allm=np.zeros(c.shape[:2],bool)
    for s2,m2 in cs:allm[s2]|=m2
    c[nd.binary_dilation(allm,iterations=3)]=c[230,20] # the pink behind them
    for x,y in [(50,170),(66,100),(118,48),(202,48),(254,100),(270,170)]:put(c,rgb,m,x,y-m.shape[0]/2)
    return c
def p07(c):
    """Seven of Pentacles: six on the bush. A seventh, a copy of one of them, goes low on the bush."""
    cs=coins(c,box(c.shape,180,170,320,450));assert len(cs)==6,len(cs);rgb,m=lift(c,*cs[0])
    return put(c,rgb,m,270,448-m.shape[0]/2)
def p09(c):
    """Nine of Pentacles: five in the vines overhead. Four more, copies of one of them, go among the vines: one by the badger's
    head and three in the leaves at the lower right."""
    cs=coins(c,box(c.shape,0,20,320,185));assert len(cs)==5,len(cs);rgb,m=lift(c,*cs[0])
    for x,y in [(30,236),(276,366),(224,430),(287,458)]:put(c,rgb,m,x,y-m.shape[0]/2)
    return c
def p10(c):
    """Ten of Pentacles: nine around the arch. They are lifted off, the arch behind them painted in with its own colours, and
    ten go back, five up each side."""
    cs=coins(c,box(c.shape,0,0,320,280));assert len(cs)==9,len(cs);rgb,m=lift(c,*cs[0]);allm=np.zeros(c.shape[:2],bool)
    for s2,m2 in cs:allm[s2]|=m2
    near(c,allm)
    L=[(30,245),(27,187),(40,128),(72,78),(121,44)]
    for x,y in [(x+2,y) for x,y in L]+[(318-x,y) for x,y in L]:put(c,rgb,m,x,y-m.shape[0]/2) # clear of the card's edges
    return c
def s06(c):
    """Six of Swords: five swords standing in the boat. They are lifted off the flat sky and six copies of the leftmost one go
    back, behind the boat's rim and the crows as before. (The leftmost is the only one nothing overlaps: its neighbour's
    crossguard sits higher and just beside it, and is left out of the copy.)"""
    reg=box(c.shape,190,215,320,352);sw=(yellow(c)|cream(c))&reg;sky=c[200,250].copy()
    one=sw&box(c.shape,190,240,226,352);one[:272,213:]=False;one[283:,219:]=False;lab,n=nd.label(one);one=lab==(np.bincount(lab.ravel())[1:].argmax()+1)
    ys,xs=np.where(one);sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));rgb,m=lift(c,sl,one[sl])
    rgb=np.concatenate([rgb,np.repeat(rgb[-1:],40,0)],0);m=np.concatenate([m,np.repeat(m[-1:],40,0)],0) # the blade runs on down into the boat
    front=((c[...,0]>170)&(c[...,1]<170)&(c[...,2]<110))|((c[...,0]<125)&(c[...,1]<95)) # the boat and the crows
    c[nd.binary_dilation(sw,iterations=4)&~front]=sky
    back=(np.abs(c-sky).sum(2)<40)&box(c.shape,0,0,320,349);done=np.zeros(c.shape[:2],bool) # never below the boat's rim
    for i,t in enumerate([254,243,234,234,243,254]):put(c,rgb,m,206+i*18.6,t,where=back,done=done)
    return c
def s08(c):
    """Eight of Swords: six swords around the crow. They are lifted off, the hills behind painted in, and eight copies of one of
    them go back, four each side, behind the crow."""
    reg=box(c.shape,0,235,86,548)|box(c.shape,86,300,126,548)|box(c.shape,200,238,320,548);sw=(yellow(c)|cream(c))&reg
    whole=[t for t in things(sw,(3000,5000)) if t[0][1].start>260];assert len(whole)==1,len(whole);rgb,m=lift(c,*whole[0]) # the one at the far right stands clear of the others
    crow=((c[...,0]<115)&(c[...,2]>85)&(c[...,1]<85))|((cream(c)|(c.min(2)>225))&box(c.shape,80,170,265,280));crow=nd.binary_dilation(nd.binary_closing(crow&box(c.shape,96,150,265,530),iterations=2),iterations=2)&~sw # the crow only, not the dark hollows in the ground
    near(c,sw,rows=True,avoid=crow,grow=5)
    done=np.zeros(c.shape[:2],bool);spots=[(17,284),(41,246),(65,268),(89,306),(232,306),(256,268),(280,246),(303,284)] # the two nearest the crow stand half behind it;done=np.zeros(c.shape[:2],bool)
    for x,t in sorted(spots,key=lambda p:p[1]):put(c,rgb,m,x,t,where=~crow,done=done) # the farthest first
    return c
def s09(c):
    """Nine of Swords: eight swords on the wall. They are lifted off the flat navy and nine copies of the top one go back, a
    little closer together, each second one set in as before."""
    reg=box(c.shape,25,5,305,283);sw=(yellow(c)|cream(c))&reg;rows=things(sw,(1500,9000));assert len(rows)==8,len(rows)
    rgb,m=lift(c,*rows[0]);x0=rows[0][0][1].start;top=rows[0][0][0].start
    c[nd.binary_dilation(sw,iterations=5)]=c[8,160] # the navy behind them
    for i in range(9):put(c,rgb,m,x0+(18 if i%2 else 0)+m.shape[1]/2,top+i*29.6)
    return c
def s10(c):
    """Ten of Swords: nine swords standing in the ground. They are lifted off, the sea and the shore behind painted in level, and
    ten copies of the leftmost one (the one that stands clear of the others) go back in the same staggered row."""
    reg=box(c.shape,0,266,320,504);sw=(yellow(c)|cream(c))&reg;whole=[t for t in things(sw,(2400,3300)) if t[0][1].start<20];assert len(whole)==1,len(whole)
    rgb,m=lift(c,*whole[0]);near(c,sw,rows=True,grow=2)
    for i,t in enumerate([308,294,280,292,277,277,292,280,294,308]):put(c,rgb,m,25+i*30,t)
    return c
def w07(c):
    """Seven of Wands: one in the fox's hands and seven below, eight in all. The one at the far right is painted out with the rock
    and the bush beside it, which leaves six below."""
    return near(c,yellow(c)&box(c.shape,278,462,320,582),grow=4)
FIX={'C09':c09,'P06':p06,'P07':p07,'P09':p09,'P10':p10,'S06':s06,'S08':s08,'S09':s09,'S10':s10,'W07':w07}
def fix(code,card):
    c=np.asarray(card.convert('RGB')).astype(int).copy();c=FIX[code](c);return Image.fromarray(c.clip(0,255).astype(np.uint8),'RGB').convert('RGBA')
