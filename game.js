'use strict';/* Made by tools/stamp.py from the files in js/, in the order index.html lists them. Do not edit: change the file in js/ and stamp again. */
;/* ======== js/core.js ======== */
'use strict';
/* Core: canvas + screen fitting, image loading, errors, palette, helpers, captions/bubbles, effects, shared frame state, full screen. */
const W=1670,H=942; // book room v2 (Jackie's curated room)
const cv=document.getElementById('c'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
const wrap=document.getElementById('wrap'),ui=document.getElementById('ui');
const TOP_CUT=36; /* the ceiling trim, the top 36 rows of the room's picture, is not shown (Jackie, Nov 26: "Can we zoom the room slightly and get rid of the upper border"): the room is sized to fit without it, so it comes out a little larger on a wide screen, and the rows are clipped away */
let S=1,FIT_RIGHT=0; // FIT_RIGHT: screen width the debug drawer takes on the right; the room fits beside it instead of under it
/* THE ROOM ALWAYS SITS SQUARE ON THE SCREEN (Jackie, Nov 28: "sometimes when I open the game, the actual image, the frame, doesn't fill
   the entire screen. It's sort of offset, if I restart it, then it will fix itself"). Three things could leave it off, and each
   is closed:
   1. A phone opened sideways can report the size it had upright for a moment, or for good, with no word that it changed.
      viewSize() notices when the reported shape disagrees with the way the phone is held and takes the screen's own
      measurements turned the right way.
   2. The page could be left scrolled a little (it is a touch taller than the screen on purpose, for a strip at the bottom of
      upright iPhones), and the room was placed relative to the page. The room is now placed relative to the screen itself
      (position:fixed in index.html), and any scroll is put back to the top.
   3. The room was only re-fitted when the window said it had changed size, plus once a second. It is now also re-fitted
      when the page is shown again, comes back to the front, or the phone reports a new visible area, and a few times in the
      first seconds after opening, when a phone is still settling. */
function viewSize(){const de=document.documentElement;let w=de.clientWidth||innerWidth,h=de.clientHeight||innerHeight;
 try{const land=matchMedia('(orientation:landscape)').matches,sw=screen.width,sh=screen.height;if(sw&&sh&&w&&h&&(w>h)!==land&&Math.abs(w-h)>40){const a=Math.max(sw,sh),b=Math.min(sw,sh);w=land?a:b;h=land?b:a;}}catch(e){}
 /* 4. On a phone held sideways the browser's bars slide away a moment after the page opens, and the screen gets taller. The page's
      own height (clientHeight) does not always follow, so the room stayed sized for the shorter screen and sat at the top with a
      dark strip under it (Jackie, Dec 2: "on landscape the game is not full screen but pushed smaller and up a little"). The
      window's height does follow, so the taller of the two is used. A window height far above the page's is a stale reading
      from before a turn of the phone and is ignored, as is one whose shape disagrees with the way the phone is held. */
 try{const iw=innerWidth,ih=innerHeight;if(iw&&ih&&(iw>ih)===(w>h)){if(ih>h&&ih<=h*1.45)h=ih;if(iw>w&&iw<=w*1.2)w=iw;}}catch(e){}
 return [w,h];}
function fit(){if(window.scrollX||window.scrollY)try{window.scrollTo(0,0);}catch(e){}const V=viewSize(),vw=V[0]-FIT_RIGHT,vh=V[1];S=Math.min(vw/W,vh/(H-TOP_CUT));wrap.style.setProperty('--cut',TOP_CUT*S+'px');wrap.style.top=(vh-TOP_CUT*S)/2+'px';wrap.style.setProperty('--S',S);wrap.style.setProperty('--u',Math.max(3,Math.round(5*S))+'px');/* --u: one outline 'pixel' of the caption bubble */cv.style.width=W*S+'px';cv.style.height=H*S+'px';wrap.style.width=W*S+'px';wrap.style.height=H*S+'px';wrap.style.left=vw/2+'px';}
addEventListener('resize',fit);addEventListener('orientationchange',()=>{fit();setTimeout(fit,300);setTimeout(fit,900);});addEventListener('load',fit);addEventListener('pageshow',fit);addEventListener('focus',fit);document.addEventListener('visibilitychange',()=>{if(!document.hidden){fit();setTimeout(fit,300);}});if(window.visualViewport)visualViewport.addEventListener('resize',fit);for(const ms of [60,250,600,1500,3000])setTimeout(fit,ms);setInterval(fit,1000);fit(); // keep the whole room on screen on iPad/phones
// LOADING SCREEN (Jackie, Nov 10): every picture asked for while the game's code loads is counted; the loading screen (#loading in index.html)
// covers the room until each one has arrived (or failed, so it can never wait forever), then main.js starts the game.
let LOAD_LEFT=0,LOAD_GO=null,LOADED=false;
function loadDone(){if(LOADED||!LOAD_GO||LOAD_LEFT>0)return;LOADED=true;const go=LOAD_GO;LOAD_GO=null;go();const l=document.getElementById('loading');if(l)l.remove();}
/* SO THE ROOM COMES UP PROMPTLY (Jackie, Nov 27: "sometimes monster plant doesn't load screen right away anymore"). The game had come
   to ask for several hundred pictures before it would show the room, 160 of them decorations that are not needed to draw it. Two
   things now: the decorations' pictures are fetched without being waited for, and the loading screen never waits more than
   LOAD_MAX_MS; anything still on its way then simply appears when it arrives, as every drawing already checks its picture is in. */
/* THE LOADING SCREEN HOLDS UNTIL THE PICTURES ARE IN (Jackie, Dec 2: "I just loaded monster plant after deleting my temp files and cache
   and it was like blanking out while loading images so the load screen really didn't work"). With nothing saved on the phone every
   picture has to be fetched, which takes longer than the seven seconds the loading screen used to wait, so the room came up with
   pictures still missing; and the page's own start-up check (index.html) took a slow first load for a failed one and loaded the page
   again, which blanked the screen. Now: the loading screen stays as long as pictures keep arriving, and says how far along it is;
   it gives up only if nothing at all has arrived for LOAD_STALL_MS, or after LOAD_MAX_MS in all; and the start-up check is told the
   game's code is running as soon as it is, so a slow fetch of pictures is never mistaken for a failed start. */
const LOAD_MAX_MS=90000,LOAD_STALL_MS=12000,LOAD_LAZY=/^decor\//;let LOAD_ALL=0,LOAD_T=0,LOAD_T0=0;
function loadGiveUp(){if(!LOADED){LOAD_LEFT=0;loadDone();}}
function loadWatch(){clearTimeout(LOAD_T);if(LOADED||!LOAD_GO||(typeof TESTING!=='undefined'&&TESTING))return;LOAD_T=setTimeout(loadGiveUp,Math.max(0,Math.min(LOAD_STALL_MS,LOAD_T0+LOAD_MAX_MS-performance.now())));}
function loadShow(){const e=document.querySelector('#loading .lpct');if(e&&LOAD_ALL)e.textContent=Math.min(100,Math.round((LOAD_ALL-LOAD_LEFT)/LOAD_ALL*100))+'%';}
function whenLoaded(go){LOAD_GO=go;LOAD_T0=performance.now();if(window.MP_BOOT_OK)MP_BOOT_OK();loadShow();loadDone();loadWatch();}
function img(src){const i=new Image();i._src=src;imgWake(i);return i;}
/* PICTURES FETCHED WHEN THEY ARE WANTED (Jackie, Dec 2, after the phone review: "Whatever is best"). The drawings of all sixteen kinds
   of monster at every age, about 24 MB, were fetched before the game began, though a player has two monsters at most. imgLater
   makes a picture that is not fetched until imgWake is called on it, and lazyPics wraps a list so that reading one of its
   pictures wakes it. A picture woken while the game is still loading is waited for like any other. js/plants.js uses these for
   the kid, teen, adult and elder drawings, and wakes the ones for the monsters in the save as it starts. */
function imgLater(src){const i=new Image();i._src=src;return i;}
function imgWake(i){if(!i||!i._src)return i;const src=i._src;i._src='';if(!LOADED&&!LOAD_LAZY.test(src)){LOAD_LEFT++;LOAD_ALL++;const d=()=>{LOAD_LEFT--;loadShow();loadDone();loadWatch();};i.addEventListener('load',d,{once:true});i.addEventListener('error',d,{once:true});}i.onerror=()=>showErr('could not load '+src);i.src=src;return i;}
function lazyPics(a){return new Proxy(a,{get(t,k){const v=t[k];if(v&&v._src)imgWake(v);return v;}});}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
// REAL BOTTOM (Nov 3): empty rows under a picture's lowest solid pixel (the pot's bottom, the cat's paws), measured once per picture.
// Plants and the cat are placed so that pixel sits exactly on the spot's surface line, not the picture's edge.
const padCache=new Map();
function bottomPad(im){if(!ok(im))return 0;let p=padCache.get(im.src);if(p!=null)return p;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
 let d;try{d=x.getImageData(0,0,c.width,c.height).data;}catch(e){return 0;}p=0;rows:for(let y=c.height-1;y>=0;y--){for(let i=y*c.width*4+3;i<(y+1)*c.width*4;i+=4)if(d[i]>40)break rows;p++;}padCache.set(im.src,p);return p;}
const padPx=(im,h)=>Math.round(bottomPad(im)*h/im.naturalHeight); // those empty rows at the size it's drawn
let errShown=0;function showErr(t){if(errShown>4)return;errShown++;let d=document.getElementById('errbox');if(!d){d=document.createElement('div');d.id='errbox';d.style.cssText='position:fixed;left:8px;bottom:8px;max-width:70vw;background:#341839;color:#fdebc9;font:12px monospace;padding:6px 8px;z-index:99;white-space:pre-wrap;opacity:.9';document.body.appendChild(d);}d.textContent+=(d.textContent?'\n':'')+t;}
addEventListener('error',e=>{if(!e.filename&&!e.lineno)return; // "Script error." with no file = someone else's script (a browser extension or the app showing the page), not the game
 showErr('error: '+e.message+' (line '+e.lineno+')');});
const FX={};for(const n of['flames','zzz','rumble','dust','thought','puddle','drops','hearts','sparkles','sweat'])FX[n]=[img('fx_'+n+'_1.png'),img('fx_'+n+'_2.png')];
const FX_SCALE=.7; // all reactions a little smaller (Jackie)
// ZZZ (Jackie, calm-down): one single Zzz drifts slowly up from a sleeper every 12-20 s and fades out gently. Never two at once in the room.
// Each sleeper calls sleepZ(id,x,y,sc) every frame it's asleep, with the spot the Zzz starts from.
const ZZ_LIFE=4.5,ZZ_RISE=40;let zzNow=null;const zzNext={};
function sleepZ(id,x,y,sc){if(FX_OFF.has('zzz'))return;if(zzNow&&T-zzNow.t0>ZZ_LIFE)zzNow=null;
 if(zzNext[id]==null||zzNext[id]<T-30)zzNext[id]=T+rnd(4,12); // just fell asleep: the first one comes after a little while
 if(!zzNow&&T>=zzNext[id]){zzNow={id,t0:T};zzNext[id]=T+rnd(12,20);}
 else if(zzNow&&zzNow.id!==id&&T>=zzNext[id])zzNext[id]=T+rnd(2,5); // someone else's Zzz is up: wait a bit, never two at once
 if(!zzNow||zzNow.id!==id)return;const f=FX.zzz[1];if(!ok(f))return;const u=(T-zzNow.t0)/ZZ_LIFE;
 const w=Math.round(f.naturalWidth*sc),h=Math.round(f.naturalHeight*sc),a=u<.15?u/.15:u<.5?1:.5+.5*Math.cos((u-.5)/.5*Math.PI); // fades in, holds, then fades out gently
 g.save();g.globalAlpha=Math.max(0,a);g.drawImage(f,Math.round(x-w/2),Math.round(y-h/2-u*ZZ_RISE),w,h);g.restore();} // whole-pixel drift up
// debug (test mode only): effects switched off, and paused time
const FX_OFF=new Set();let PAUSED=false;function gameSpeed(){return PAUSED?0:st.speed;}
function fx(n,x,y,rate=3,ph=0,sc=FX_SCALE){if(FX_OFF.has(n))return;const f=FX[n][(Math.floor(T*rate+ph))%2];if(!ok(f))return;const w=Math.round(f.naturalWidth*sc),h=Math.round(f.naturalHeight*sc);g.drawImage(f,Math.round(x-w/2),Math.round(y-h/2),w,h);}
/* ---------- palette ---------- */
const C={out:'#341839',wine:'#833343',plum:'#490d40',brick:'#b8594d',rust:'#d37259',coral:'#eb905d',peach:'#f5ab6b',sand:'#fbbe7b',cream:'#fcd6a5',ivory:'#fdebc9',lav:'#8d8bb5',vio:'#6c61a4',navy:'#1f3f8f',g1:'#4f7a16',g2:'#70a71c',g3:'#b8d725',g4:'#f2ec6a',fl1:'#d33d3b',fl2:'#f88c26',fl3:'#fcc93f',blue:'#3c9ab4'};
/* TAMAGOTCHI TIME (Jackie, Nov 8): monsters grow on the real clock, not at Good morning. Seconds in each age at normal speed
   (2x), full rate while cared for: seed 5 min, sprout 1 hour, kid 1 day, teen 2 days. Missing care (thirsty, lonely, wrong light)
   only slows it to half, the same as being away, so keeping the game open never does worse than closing it. Away: half rate,
   at most one age per absence. Nothing ever dies or gets sick. */
const GROW_FOR={0:300,1:3600,4:86400,6:172800},GROW_SLOW=.5;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const rnd=(a,b)=>a+Math.random()*(b-a);
const P=6; // comic-mark pixel size
/* ---------- ui helpers ---------- */
/* ---------- CAPTIONS (Jackie): a cream rounded pill at the top centre ----------
   tell(text,{kind,key,who}):
     important : always shows (welcome back, a new seed, a new age, a bloom, a title...); bumps a chatty line that's up
     teach     : a teaching tip, shown ONCE EVER (remembered in the save under st.taught[key])
     info      : a reply to something you just did
     ambient   : chatter (voice lines, quirks, friends and bickering): at most one every 45-90 s, never while you're busy
   Nothing but important lines repeats within 10 minutes (by its text, or by key: one event, however it's worded). who = a plant id or 'cat': the bubble gets a little tail pointing at them.
   Shows 2 s + 0.3 s a word: short lines 3-5 s, the longest 6-8 s (never more). It appears in three stepped pops (just appears with reduce-motion) and goes
   without a fade. A line nobody speaks is a cream pill; a spoken one is a bubble in the speaker's tint (js/textstyle.js). Names are bold in their color, with their symbol.
   One message at a time: a caption waits while a choice card (bubble) or a letter is open. */
const cap=document.getElementById('caption'),capText=cap.querySelector('.ct'),capTail=cap.querySelector('.tail');
const CAP_REPEAT=10*60*1000,CAP={q:[],cur:null,until:0,nextAt:0,lastAmb:-1e9,ambGap:45+Math.random()*45,seen:new Map(),log:[]};
function capBusy(){return !!document.querySelector('.story')||!!(typeof held!=='undefined'&&held.tool)||!!(typeof drag!=='undefined'&&(drag.on||drag.down))||!!bubble||!!document.querySelector('.screen')||(typeof pointerHeld!=='undefined'&&pointerHeld)||!!(typeof feed!=='undefined'&&feed.item);} // carrying, dragging, holding a tap, or reading (treat jar, books, journal)
function capRecent(t){const at=CAP.seen.get(t);return at!=null&&performance.now()-at<CAP_REPEAT;}
function tell(t,o={}){if(!t)return false;const kind=o.kind||'info',now=performance.now();
 if(kind==='teach'){const k=o.key||t;st.taught=st.taught||{};if(st.taught[k])return false;st.taught[k]=1;}
 /* AN ANSWER TO A TAP (o.now; Jackie, Nov 25: the crystal ball's reading "isn't clear"). A line that answers something you just did, such as the
    crystal ball or the moon dial, is shown at once and every time: it takes the place of whatever caption is up, and it is not held back for
    having been said in the last ten minutes, as other lines are. Before this the ball answered once and then said nothing for ten minutes. */
 if(o.now){CAP.q=CAP.q.filter(x=>x.kind==='important');CAP.cur=null;CAP.until=0;CAP.nextAt=now;cap.classList.remove('show');CAP.q.unshift({t,rk:o.key||t,kind,who:o.who??null,dur:clamp(2+t.trim().split(/\s+/).length*.3,3,o.long?16:8)});return true;} // o.long: a long line, such as one of the crystal ball's visions, stays up long enough to read
 const rk=kind==='teach'?t:(o.key||t);if(kind!=='important'&&(capRecent(rk)||capRecent(t)))return false;
 if(CAP.q.some(i=>i.t===t)||(CAP.cur&&CAP.cur.t===t))return false;
 if(kind==='ambient'){if(!ambientOK())return false;CAP.lastAmb=now;CAP.ambGap=rnd(45,90);}
 const item={t,rk,kind,who:o.who??null,at:now,dur:clamp(2+t.trim().split(/\s+/).length*.3,3,8)};
 capHurry(now);
 if(kind==='important'){const i=CAP.q.findIndex(x=>x.kind!=='important');CAP.q.splice(i<0?CAP.q.length:i,0,item);if(CAP.cur&&CAP.cur.kind==='ambient')CAP.until=now;} // jumps the queue; a chatty line steps aside
 else{CAP.q=CAP.q.filter(x=>x.kind!=='ambient');let i=0;for(let j=0;j<CAP.q.length;j++)if(CAP.q[j].at!=null&&now-CAP.q[j].at<CAP_BURST)i=j+1;CAP.q.splice(i,0,item);if(CAP.q.length>4){let k=-1;for(let j=CAP.q.length-1;j>=0;j--)if(CAP.q[j].kind!=='important'&&CAP.q[j]!==item){k=j;break;}if(k>=0)CAP.q.splice(k,1);}} // the newest reply first; when too many wait, the one furthest back goes
 return true;}
/* TEXT KEEPS UP WITH WHAT HAPPENS (Jackie, Dec 2: "Sometimes text boxes lag behind the event - how can we correct that"). Lines were shown
   strictly one after another, each for its full 3 to 8 seconds, so with a few waiting a line could come up half a minute after the thing it
   was about. Now a new line hurries the one on screen: the line showing is cut to a short minimum (CAP_MIN, longer for a teaching tip or an
   important line, which are still given time to be read) and the next follows almost at once. And a reply to something you just did
   goes to the front of the line, ahead of older lines still waiting (lines from the same moment, within CAP_BURST, keep their order).
   Nothing is thrown away to do this: the older lines follow after. */
const CAP_MIN={ambient:900,info:1500,teach:3200,important:3200},CAP_BURST=400;
function capHurry(now){if(CAP.cur)CAP.until=Math.min(CAP.until,Math.max(now,(CAP.cur.shown||now)+(CAP_MIN[CAP.cur.kind]||1500)));}
function ambientOK(){return !capBusy()&&!CAP.cur&&!CAP.q.length&&performance.now()-CAP.lastAmb>=CAP.ambGap*1000;}
function say(t,sec,lock){return tell(t,{kind:lock?'important':'info'});} // older calls; new ones say what kind of line they are
function quiet(){return !CAP.cur&&!CAP.q.length;}
function capClear(){CAP.q=[];CAP.cur=null;cap.classList.remove('show');capText.textContent='';}
const cardOpen=()=>!!bubble||!!document.querySelector('.screen.letter'); // a choice card or a letter: captions wait their turn
function capTick(){const now=performance.now();
 if(CAP.cur&&now>=CAP.until){CAP.cur=null;cap.classList.remove('show');CAP.nextAt=now+(CAP.q.length?140:450);}
 if(CAP.cur&&cardOpen()){CAP.q.unshift(CAP.cur);CAP.cur=null;cap.classList.remove('show');} // it comes back once the card closes
 if(!CAP.cur&&CAP.q.length&&now>=CAP.nextAt&&!cardOpen()){const it=CAP.q.shift();CAP.cur=it;it.shown=now;CAP.until=now+it.dur*1000;if(CAP.q.length)capHurry(now);CAP.seen.set(it.t,now);CAP.seen.set(it.rk,now);CAP.log.push({t:it.t,kind:it.kind,at:now});if(CAP.log.length>200)CAP.log.shift();
  capText.textContent=it.t;tsNamify(capText);const lk=it.who==null?null:it.who==='cat'?CAT_LOOK:lookOf(allRaw().find(q=>q.id===it.who));cap.style.setProperty('--tint',lk?lk.tint:TS.paper);
  cap.classList.toggle('talk',it.who!=null);cap.classList.add('show');capPlace(true);tsPop(cap.querySelector('.ci'));}
 if(CAP.cur)capPlace(false);}
// where it sits: top centre, unless that would cover a plant's face; the tail points at whoever is talking
function capSpeakerX(w){try{if(w==='cat'){const b=catBox();return b?b.x+b.w/2:null;}let x=null;withPlant(w,()=>{if(st.stage>=0){const b=plantBox();x=b.x+b.w/2;}});return x;}catch(e){return null;}}
function capFaces(){const F=[];try{eachPlant(()=>{if(st.stage<0)return;const b=plantBox();F.push({x0:b.x+b.w*.2,x1:b.x+b.w*.8,y0:b.y+b.h*.2,y1:b.y+b.h*.65});});}catch(e){}return F;}
let capPlaceT=0;
function capRight(){const fb=document.getElementById('fsBtn'),r=fb&&fb.getBoundingClientRect(),c=cv.getBoundingClientRect();return r&&r.width?(r.left-c.left)/S-12:W-8;} // keep clear of the buttons at the top right
function capLeft(){const b=document.getElementById('leaveBtn'),r=b&&b.getBoundingClientRect(),c=cv.getBoundingClientRect();return r&&r.width?(r.right-c.left)/S+12:8;} // and of the Rooms button at the top left, which the words used to run under (Jackie, Nov 27: "the rooms button covers some text")
function capPlace(force){const now=performance.now(),R=capRight(),L0=capLeft();if(force)cap.style.maxWidth=Math.round(Math.min(W*.8,R-L0-8)*S)+'px';const bw=cap.offsetWidth/S,bh=cap.offsetHeight/S;if(!bw)return;const top=Math.round(TOP_CUT+H*.02);
 if(force||now-capPlaceT>=400){capPlaceT=now;const F=capFaces();let best=Math.max(L0+bw/2,Math.min(W/2,R-bw/2)); // top centre, or the nearest place along the top that leaves every plant's face clear
  for(const c of[W/2,W*.36,W*.64,W*.25,W*.75]){const x0=c-bw/2,x1=c+bw/2;if(x0<L0||x1>R)continue;if(!F.some(f=>f.x1>x0&&f.x0<x1&&f.y0<top+bh+20)){best=c;break;}}cap.dataset.cx=best;}
 const cx=+cap.dataset.cx||W/2;cap.style.left=Math.round((cx-bw/2)*S)+'px';cap.style.top=Math.round(top*S)+'px';
 if(CAP.cur&&CAP.cur.who!=null){const sx=capSpeakerX(CAP.cur.who);if(sx==null){capTail.style.display='none';return;}capTail.style.display='';
  capTail.style.left=Math.round(clamp((sx-(cx-bw/2))*S-10,16,bw*S-37))+'px';}} // the tail is 21px wide; it stays clear of the round corners
let bubble=null;
function closeBubble(){if(bubble){bubble.remove();bubble=null;}}
function openBubble(x,y,html,binds,cls=''){closeBubble();const b=document.createElement('div');b.className='bubble tsb '+cls;b.innerHTML=html;tsNamify(b);b.style.left=(x*S)+'px';b.style.top=(y*S)+'px';ui.appendChild(b);bubble=b;b.style.left=clamp(x*S,4,Math.max(4,W*S-b.offsetWidth-4))+'px';b.style.top=clamp(y*S,4,Math.max(4,H*S-b.offsetHeight-4))+'px'; /* kept inside the room */
 const r=b.getBoundingClientRect(),wr=wrap.getBoundingClientRect();if(r.right>wr.right)b.style.left=(wr.width-r.width-6)+'px';if(r.bottom>wr.bottom)b.style.top=(wr.height-r.height-6)+'px';if(r.left<wr.left)b.style.left='6px';if(r.top<wr.top)b.style.top='6px';
 b.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',ev=>{ev.stopPropagation();binds[btn.dataset.k]&&binds[btn.dataset.k]();}));const f=b.querySelector('button');f&&f.focus();tsPop(b);}
function screen(html,binds){const d=document.createElement('div');d.className='screen';d.innerHTML='<div class="tsb tsscreen">'+html+'</div>';d.querySelectorAll('button').forEach(b=>b.classList.add('tsb'));tsPop(d.firstChild);ui.appendChild(d);d.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{binds[b.dataset.k](d);}));const f=d.querySelector('button');f&&f.focus();return d;}
/* ---------- comic marks ---------- */
function blocks(map,x,y,c,p=P){x=Math.round(x);y=Math.round(y);g.fillStyle=C.out;map.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')g.fillRect(x+i*p-2,y+j*p-2,p+4,p+4);}));g.fillStyle=c;map.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')g.fillRect(x+i*p,y+j*p,p,p);}));}
const GL={z:['1111','0010','0100','1111'],star:['10101','01110','11111','01110','10101']};
function flame(x,y,t){const f=Math.sin(t*20+x)>0?P:0;g.fillStyle=C.out;g.fillRect(x-P*1.5-2,y-P*4-f-2,P*3+4,P*5+f+4);g.fillStyle=C.fl1;g.fillRect(x-P*1.5,y-P*2,P*3,P*2);g.fillStyle=C.fl2;g.fillRect(x-P,y-P*3-f,P*2,P*2);g.fillStyle=C.fl3;g.fillRect(x-P/2,y-P*4-f,P,P*1.5);}
function heart(x,y){blocks(['1101','1111','0110'],x,y,C.fl1,4);}
let last=performance.now(),T=0,blink=0;const parts=[];const held={tool:null,item:null};let mx=-99,my=-99; // no hints on objects (RULES.md 10): needs show only on the plant
function burst(k,x,y,n,c){for(let i=0;i<n;i++)parts.push({k,x:x+rnd(-30,30),y:y+rnd(-20,20),vx:rnd(-40,40),vy:k==='heart'?rnd(-110,-60):k==='spark'?rnd(-70,-20):rnd(-50,50),g:k==='heart'||k==='spark'?0:k==='drop'?700:300,t:k==='heart'?1.1:k==='spark'?.9:.7,c});} // 'spark': the sparkle effect, once (growing up)
// FULL SCREEN (Jackie): works where the browser allows it (desktop, Android, iPad). iPhones don't let a web page go full screen inside the viewer.
document.getElementById('fsBtn').addEventListener('click',e=>{e.stopPropagation();const d=document,el=d.documentElement;
 const on=d.fullscreenElement||d.webkitFullscreenElement;
 try{if(on){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return;}
  const req=el.requestFullscreen||el.webkitRequestFullscreen;if(!req)throw 0;const r=req.call(el,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>fsNo());}catch(err){fsNo();}
 setTimeout(fit,300);});
const IPHONE=/iPhone|iPod/.test(navigator.userAgent),HOMESCREEN=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(HOMESCREEN)document.getElementById('fsBtn').style.display='none'; // opened from the Home Screen icon: already full screen
function fsNo(){tell(IPHONE?'iPhone doesn\'t let web pages go full screen. For full screen: open the game in Safari, tap Share, then Add to Home Screen, and play from that icon.':'This browser won\'t let the game go full screen here.',{kind:'important'});}
document.addEventListener('fullscreenchange',()=>setTimeout(fit,100));document.addEventListener('webkitfullscreenchange',()=>setTimeout(fit,100));

;/* ======== js/textstyle.js ======== */
'use strict';
/* TEXT STYLE (Jackie, Nov 10): one look for every word in the game. The colors and shapes are here and in css/textstyle.css;
   everything else (captions, speech bubbles, notes, Sloth's letters, the FILES drawer, journal pages, name tags, buttons,
   the FILES placard) uses them. Cream paper, cocoa ink, 3px cocoa outline, big round corners, a hard cocoa shadow (rounded Nov 15).
   Every text color is at least 4.5:1 on its paper and every icon at least 3:1 (tests/textstyle_shots.py checks). */
const TS={paper:'#FFF4E0',ink:'#5B3A2E',rust:'#A84B26',sage:'#CFE3C2',mint:'#E4F4EA',mintInk:'#2F6B57',toffee:'#B98C66',brass:'#E2B04A',brassInk:'#3A2406'};

/* Each monster's look: a soft tint (its speech bubbles and name tag), a deep name color and a pixel symbol, so a name is never
   told apart by color alone. Given at birth, in this order, skipping any a monster in the room already has. Muted and calm. */
const LOOKS=[
 {k:'greyblue',tint:'#E7EDF3',name:'#3F5468',rib:'#8FA3B8',sym:'star'},
 {k:'butter',  tint:'#FFF3C4',name:'#6B500A',rib:'#E2B93B',sym:'drop'},
 {k:'sage',    tint:'#E5F0DC',name:'#3D5A30',rib:'#9CBB88',sym:'leaf'},
 {k:'clay',    tint:'#F7E4DA',name:'#7A3B26',rib:'#D39A80',sym:'triangle'},
 {k:'mist',    tint:'#ECE9F5',name:'#4C4470',rib:'#A9A0CC',sym:'moon'},
 {k:'sand',    tint:'#F3EBDC',name:'#5E4A2C',rib:'#C9B38E',sym:'diamond'},
 {k:'pond',    tint:'#E0EFEC',name:'#2E5B56',rib:'#8DBDB5',sym:'ring'}];
const CAT_LOOK={k:'cat',tint:'#ECE7E1',name:'#4A3F37',rib:'#BFB3A6',sym:'paw'};
function lookOf(p){return p==='cat'?CAT_LOOK:(p&&LOOKS[p.look])||LOOKS[0];}
// gives every monster in the room a look, never two the same (old saves and new seeds get theirs the first time they're seen)
function looksTick(){const used=new Set();for(const q of allRaw()){if(LOOKS[q.look]&&!used.has(q.look)){used.add(q.look);continue;}
  const i=LOOKS.findIndex((_,j)=>!used.has(j));q.look=i<0?0:i;used.add(q.look);}}

/* tiny pixel symbols, one flat color, no outline */
const TS_GLYPH={
 star:['...#...','..###..','#######','.#####.','..###..','.##.##.','.#...#.'],
 drop:['...#...','..###..','..###..','.#####.','.#####.','.#####.','..###..'],
 leaf:['....###','..#####','.######','.#####.','.####..','.#.....','#......'],
 triangle:['...#...','...#...','..###..','..###..','.#####.','.#####.','#######'],
 moon:['..###..','.###...','###....','###....','###....','.###...','..###..'],
 diamond:['...#...','..###..','.#####.','#######','.#####.','..###..','...#...'],
 ring:['..###..','.#####.','##...##','##...##','##...##','.#####.','..###..'],
 paw:['.#.#.#.','.#.#.#.','#.....#','..###..','.#####.','.#####.','..###..'],
 sun:['...#...','.#...#.','..###..','#.###.#','..###..','.#...#.','...#...'],
 heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],
 check:['......#','.....##','#...##.','##.##..','.###...','..#....'],
 hourglass:['#######','.#...#.','..#.#..','...#...','..###..','.#####.','#######'],
 plane:['#......','###....','.#####.','..#####','.#####.','###....','#......'],
 lock:['..###..','.#...#.','.#...#.','#######','###.###','###.###','#######']};
const tsGlyphCache=new Map();
// a glyph (or any ICONS-style map: every mark becomes one color) as a data URL, each map cell px pixels
function tsGlyphURL(name,color,px=2){const key=name+color+px;if(tsGlyphCache.has(key))return tsGlyphCache.get(key);
 const m=TS_GLYPH[name]||(typeof ICONS!=='undefined'&&ICONS[name]);if(!m)return '';const c=document.createElement('canvas');c.width=m[0].length*px;c.height=m.length*px;const x=c.getContext('2d');x.fillStyle=color;
 m.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='.')x.fillRect(i*px,j*px,px,px);}));const u=c.toDataURL();tsGlyphCache.set(key,u);return u;}
/* IN THE JOURNAL THE SIGNS ARE REAL EMOJI (Jackie, Nov 27: "i need good emojis in the monsters journals too like the clouds and
   stuff nd the stars are lame in there"). Each pixel sign has an emoji that stands for it in the journal: a monster's own sign
   beside its name and on its ribbon, the cat's paw, and the small signs over the sections. Everywhere else (captions, name tags)
   the pixel sign stays, because it has to be told apart at a very small size. No stars. */
const TS_EMO={star:'☁️',drop:'🌼',leaf:'🌿',triangle:'🍄',moon:'🌙',diamond:'🐚',ring:'🫧',paw:'🐾',sun:'☀️',heart:'💞',lock:'🔒',plane:'✈️',quirk:'🌀',like:'👍'};
function tsEmo(name,cls='tsemo'){const s=document.createElement('span');s.className=cls;s.dataset.e=TS_EMO[name]||''; /* drawn by the style sheet, so the words around it read the same to everything else */s.setAttribute('aria-hidden','true');return s;}
function tsGlyph(name,color,cls='tssym',px=2){const im=document.createElement('img');im.className=cls;im.alt='';im.src=tsGlyphURL(name,color,px);im.setAttribute('aria-hidden','true');return im;}

/* names: bold, in their name color, with their symbol in front. Works on any text: captions, bubbles, letters. */
function tsNamesKnown(){const out=[],add=(n,l)=>{if(n&&n.length>1)out.push([n,l]);};
 try{for(const q of allRaw()){add(q.name,lookOf(q));add(firstName(q),lookOf(q));}
  for(const e of st.archive||[]){add(e.name,lookOf(e.snap));add(firstName(e.snap),lookOf(e.snap));}
  if(st.catName)add(st.catName,CAT_LOOK);}catch(e){}
 return out.sort((a,b)=>b[0].length-a[0].length);}
function tsNameEl(text,look){const b=document.createElement('b');b.className='tsname';b.style.color=look.name;b.appendChild(tsGlyph(look.sym,look.name));b.appendChild(tsEmo(look.sym));b.appendChild(document.createTextNode(text));return b;}
function tsNamify(el){const known=tsNamesKnown();if(!known.length)return tsKeepName(el);
 const re=new RegExp('\\b('+known.map(([n])=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','g'),look=new Map(known);
 const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const t=c.nodeValue;re.lastIndex=0;if(!re.test(t))continue;re.lastIndex=0;const f=document.createDocumentFragment();let at=0,m;
   while((m=re.exec(t))){if(m.index>at)f.appendChild(document.createTextNode(t.slice(at,m.index)));f.appendChild(tsNameEl(m[0],look.get(m[0])));at=m.index+m[0].length;}
   if(at<t.length)f.appendChild(document.createTextNode(t.slice(at)));c.replaceWith(f);}
  else if(c.nodeType===1&&!c.classList.contains('tsname')&&c.tagName!=='BUTTON'&&c.tagName!=='INPUT')walk(c);}};
 walk(el);return tsKeepName(el);}
// "Sloth, PhD" never breaks across two lines (Jackie, Nov 10): wrapped in a no-wrap span, the words themselves unchanged
const SLOTH_NAME='Sloth, PhD';
function tsKeepName(el){const w=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3&&c.nodeValue.includes(SLOTH_NAME)&&!(c.parentElement&&c.parentElement.classList.contains('tsnowrap'))){const f=document.createDocumentFragment();c.nodeValue.split(SLOTH_NAME).forEach((t,i)=>{if(i){const sp=document.createElement('span');sp.className='tsnowrap';sp.textContent=SLOTH_NAME;f.appendChild(sp);}if(t)f.appendChild(document.createTextNode(t));});c.replaceWith(f);}else if(c.nodeType===1)w(c);}};w(el);return el;}

/* choice buttons: the same size side by side, a pixel icon and a word each (never color alone), one short line under each saying
   what happens. kind 'yes' = sage with a check; 'wait' = cream with an hourglass. Returns HTML for a bubble or card. */
function tsChoices(list){list=list.map(([k,l,...r])=>[k,l.split(SLOTH_NAME).join('<span class="tsnowrap">'+SLOTH_NAME+'</span>'),...r]);return '<div class="tschoices">'+list.map(([k,label,sub,kind,icon])=>'<div class="tschoice"><button type="button" data-k="'+k+'" class="tsb tsbtn ts'+kind+'"><img class="tsicon" alt="" aria-hidden="true" src="'+
  tsGlyphURL(icon||(kind==='yes'?'check':'hourglass'),TS.ink)+'"><span>'+label+'</span></button>'+(sub?'<div class="tssub">'+sub+'</div>':'')+'</div>').join('')+'</div>';}

/* words appear in 2-3 stepped pops (never a fade, never a typewriter); with the phone's reduce-motion setting they just appear */
const tsCalm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
// Sloth's postage stamp: a paw print (Jackie, Nov 10)
function tsStampHTML(px=4){return '<span class="jlstamp"><img class="jpix" alt="" aria-hidden="true" src="'+tsGlyphURL('paw',TS.mintInk,px)+'"></span>';}
function tsPop(el){if(!el)return;el.classList.remove('tspop');void el.offsetWidth;el.classList.add('tspop');}

;/* ======== js/audio.js ======== */
'use strict';
/* Audio: real recorded sounds (REC, in sounds/) and the old synth sounds (sfx, all muted). Sound slots for Garry are fplay() in fidgets.js. */
/* ---------- audio ----------
   Soft on purpose (Jackie, Nov 16: a lot of the sounds were abrasive). Everything goes through one quiet bus with a gentle
   low-pass, so nothing is sharp or hissy: sine and triangle tones only (no sawtooth or square buzz), noise only low or
   mid (no high hiss), and no attack faster than 8 ms (no clicks). The tap 'tick' is a tiny soft knock. */
/* EVERY SOUND IS CALM ENOUGH TO HEAR A HUNDRED TIMES (Jackie, Nov 28: "All sounds should be like super ASMR, even if they're like
   repetitive, and you hear it a lot. It should be very chill. Use some academic research into technically chill sounds that we can
   hear a lot"). The research and its sources are in research_notes/sound/chill_sounds.md. The rules it gives, and CHILL below:
     top    nothing above about 1,900 Hz: sounds are rated unpleasant when their energy is at 2,500 to 5,500 Hz (Kumar 2008),
            and sharpness adds to annoyance (Zwicker and Fastl)
     rise   every sound swells in over at least 20 ms: a sound startles only if it reaches full strength within about 15 ms
     rate   recordings play a little slower and lower: higher pitch reads as urgent (Edworthy 1991); low, complex sounds are
            what people with ASMR report working best (Barratt 2017)
     level  quieter: loudness is the first term of annoyance
     vary   each play differs a little in pitch and loudness, so a sound heard often is never exactly the same twice (craft
            practice; not from those papers)
     gap    the same sound cannot start twice within 50 ms: fast repetition reads as urgent, and quick taps would rattle */
const CHILL={top:1900,rise:.02,rate:.93,level:.6,pitchVary:.03,levelVary:.1,gap:.05},chillLast={};
function chillOk(n){const t=AC.currentTime;if(t-(chillLast[n]||-1)<CHILL.gap)return false;chillLast[n]=t;return true;}
const chillVary=v=>1+(Math.random()*2-1)*v;
let AC=null,NB=null,BUS=null;
const SFX_VOL=.5,SFX_TOP=1900; // the bus: overall loudness, and the brightest any sound gets (Hz)
function audioInit(){try{AC=new (window.AudioContext||window.webkitAudioContext)();NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=SFX_TOP;lp.Q.value=.5;BUS=AC.createGain();BUS.gain.value=SFX_VOL;BUS.connect(lp).connect(AC.destination);recLoad();acWake();}catch(e){AC=null;}}
function env(gn,t0,a,peak,dur){a=Math.max(a,CHILL.rise);gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(peak,t0+a);gn.gain.exponentialRampToValueAtTime(0.0001,t0+Math.max(dur,a+.02));}
function noise(t0,dur,type,f,q,peak,a=0.02){const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=AC.createGain();env(gn,t0,a,peak,dur);s.connect(fl).connect(gn).connect(BUS);s.start(t0,Math.random());s.stop(t0+dur+.05);return {s,fl,gn};}
function tone(t0,dur,type,f0,f1,peak,a=0.02){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t0+dur);const gn=AC.createGain();env(gn,t0,a,peak,dur);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2000;o.connect(lp).connect(gn).connect(BUS);o.start(t0);o.stop(t0+dur+.05);return o;}
// All off (Jackie, Nov 16: "I dislike them period"). The made-up synth sounds stay silent until Garry's real sounds
// arrive; the radio and the sampler play real recordings and are not affected. The debug drawer's Sounds group can still
// play each one. To bring one back, take it out of SFX_OFF.
// The five Jackie picked as real recordings (REC below) play anyway. 'paper' is every other paper or book moment
// (pulling out a book, a letter landing, the curtain): silent, as Jackie chose no sound for pulling out a book.
const SFX_OFF=new Set(['tick','page','pop','chime','boing','purr','giggle','hmm','hum','sigh','pour','blub','slurp','burp','crunch','crinkle','fsss','soil','rumble','paper']);
const SFX_ALL=['tick','page','letter','paper','pop','chime','boing','purr','giggle','hmm','hum','sigh','pour','blub','slurp','burp','crunch','crinkle','fsss','soil','rumble'];
// Real recordings Jackie picked (Nov 16), all CC0 from Freesound, trimmed and evened out (see sounds/CREDITS.md).
// These play instead of the synth sound of the same name. v is how loud each one plays.
const REC={page:{f:'page',v:.5},letter:{f:'letter',v:.5},tick:{f:'tap',v:.13,lp:850,rate:.9},pop:{f:'pop',v:.4},rumble:{f:'tummy',v:.45}};
const REC_BUF={};
function recLoad(){for(const [n,r] of Object.entries(REC))fetch('sounds/'+r.f+'.m4a').then(x=>x.ok?x.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(b=>{REC_BUF[n]=b;}).catch(()=>{});}
/* THE TAP IS GENTLE (Jackie, Nov 28: "the click that goes off every time you click something is kind of a harsh sound. Maybe we need to
   chill that out a little bit"). The same recording, played softer: about a third as loud, a touch lower, with its sharp top taken
   off (lp, a low-pass in Hz) and its first few thousandths of a second eased in (ease) so it has no hard edge. The other
   recordings play as they did. */
function recPlay(n){const b=REC_BUF[n];if(!b||!chillOk(n))return;const r=REC[n],s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),t=AC.currentTime,v=r.v*CHILL.level*chillVary(CHILL.levelVary);
 s.buffer=b;s.playbackRate.value=(r.rate||CHILL.rate)*chillVary(CHILL.pitchVary);f.type='lowpass';f.frequency.value=r.lp||CHILL.top;f.Q.value=.4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+CHILL.rise);s.connect(f).connect(g).connect(AC.destination);s.start();}
/* A SOFT FINGERTIP BOOP (Jackie, Nov 28, after the recorded tap was played softer: "the quality still sounds like banging or something,
   chopping, not a little soft fingertip boop"). The recording is a knock however quietly it is played, so the tap is no longer
   the recording: it is one round, low note that swells in over a fiftieth of a second, dips a little in pitch and fades inside
   a sixth of a second. No noise in it and no hard start, so nothing to bang. This is the one made-up sound that plays; on
   Nov 16 she turned the made-up sounds off, and the rest of them stay off. sounds/tap.m4a is kept but not used. */
const BOOP={f0:370,f1:294,dur:.18,peak:.06,rise:.024};let boopAt=0;
function boop(){const t=AC.currentTime+.005;if(t-boopAt<CHILL.gap)return;boopAt=t;const pv=chillVary(CHILL.pitchVary),lv=chillVary(CHILL.levelVary);const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='sine';o.frequency.setValueAtTime(BOOP.f0*pv,t);o.frequency.exponentialRampToValueAtTime(BOOP.f1*pv,t+BOOP.dur);
 lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(BOOP.peak*lv,t+BOOP.rise);g.gain.exponentialRampToValueAtTime(.0008,t+BOOP.dur);g.gain.linearRampToValueAtTime(0,t+BOOP.dur+.02);
 o.connect(lp).connect(g).connect(AC.destination);o.start(t);o.stop(t+BOOP.dur+.05);}
/* THE SOUND RESTS ONLY WHILE THE GAME IS HIDDEN. For an hour on Dec 2 it also rested four seconds after the last sound and was woken by
   the next one. A phone only lets a sound system be woken from inside a tap, and most of the game's sounds come from timers, so once it had
   rested it stayed silent (Jackie, Dec 2: "I noticed there are no sounds at all in-game anymore. Is that on purpose?"). Now it sleeps when
   the game is hidden, to save battery there, and wakes when the game is back and on every tap or key. */
function acBusy(){return typeof radio!=='undefined'&&radio.on;}
function acRest(){if(AC&&AC.state==='running'&&!acBusy())try{AC.suspend();}catch(e){}}
function acWake(){if(!AC)return;if(AC.state!=='running'&&AC.state!=='closed'&&!document.hidden)try{AC.resume();}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)acRest();else acWake();});
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,acWake,{capture:true,passive:true}));
function sfx(n,force){if(!AC||!BUS)return;acWake();if(n==='tick'){boop();return;}if(REC[n]){recPlay(n);return;}if(SFX_OFF.has(n)&&!force)return;const t=AC.currentTime+.01;switch(n){
case'pour':{const x=noise(t,1.4,'bandpass',900,.9,.09,.2);const l=AC.createOscillator();l.frequency.value=7;const lg=AC.createGain();lg.gain.value=180;l.connect(lg).connect(x.fl.frequency);l.start(t);l.stop(t+1.5);break;}
case'crinkle':for(let i=0;i<5;i++)noise(t+i*rnd(.04,.08),.05,'bandpass',1600,1.2,.025,.01);break;
case'rumble':{const o=tone(t,.9,'sine',70,55,.22,.12);const l=AC.createOscillator();l.frequency.value=6;const lg=AC.createGain();lg.gain.value=8;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+1);break;}
case'hmm':tone(t,.55,'triangle',240,190,.08,.1);break;
case'hum':tone(t,1.1,'sine',392,370,.06,.25);break;
case'purr':{const x=noise(t,1.2,'lowpass',320,.8,.16,.15);const l=AC.createOscillator();l.frequency.value=22;const lg=AC.createGain();lg.gain.value=.12;l.connect(lg).connect(x.gn.gain);l.start(t);l.stop(t+1.3);break;}
case'crunch':for(let i=0;i<4;i++)noise(t+i*.1,.07,'lowpass',1200,.8,.1,.01);break;
case'slurp':tone(t,.4,'triangle',240,520,.05,.06);break;
case'burp':tone(t,.35,'triangle',110,70,.09,.04);break;
case'boing':tone(t,.18,'sine',220,520,.09,.015);tone(t+.16,.25,'sine',520,300,.07,.015);break;
case'fsss':noise(t,.5,'bandpass',1800,.6,.03,.08);break;
case'sigh':noise(t,.9,'bandpass',600,1,.08,.3);break;
case'page':case'paper':noise(t,.22,'bandpass',1100,.7,.045,.04);noise(t+.17,.2,'bandpass',1300,.7,.03,.04);break;
case'chime':[523,659,784,1047].forEach((f,i)=>tone(t+i*.13,.8,'sine',f,0,.05,.015));break;
case'giggle':[480,560,500,600].forEach((f,i)=>tone(t+i*.1,.1,'triangle',f,0,.03,.01));break;
case'blub':tone(t,.15,'sine',300,130,.09,.01);tone(t+.18,.15,'sine',270,115,.07,.01);break;
case'tick':tone(t,.07,'sine',440,360,.012,.012);break; // every tap: a tiny soft knock, not a hiss
case'soil':noise(t,.3,'lowpass',700,.8,.1,.03);break;
case'pop':tone(t,.12,'sine',440,720,.07,.01);break;
}}

;/* ======== js/saving.js ======== */
'use strict';
/* Saving: the save (st), shared room keys (GLOBAL), swapping plants in and out, loading old saves. */
/* ---------- state ---------- */
const KEY='mp-proto-v2';
function fresh(){return {id:1,/* every plant has an id from the start: Start over used to leave the new seed without one until the next reload, which broke its journal (Jackie, Nov 17) */started:false,species:0,stage:-1,timer:0,day:1,dayT:0,night:false,curtain:'open',needs:{thirst:0,hunger:0,attention:0},light:0,lightBad:0,lightState:'ok',ge:0,lc:0,pref:['sun','shade','night'][Math.floor(Math.random()*3)],eye:Math.floor(Math.random()*16),parch:0,credit:0,met:{},over:0,overType:'',nap:0,listen:0,pets:[],hunch:0,hint:{thirst:0,hunger:0,attention:0,light:0},taught:{},speed:2,mode:'visit',hints:'auto',youUsed:-9,archive:[]};}
let st=fresh();
// MORE THAN ONE PLANT (Jackie, Nov 3): 'st' always holds the ACTIVE plant's fields + shared room state; the other plants wait in st.others.
// eachPlant() swaps each one in, so every existing plant function just works on whichever plant is swapped in.
const GLOBAL=new Set(['decor','mvBlanket','noLights','lightsDark','lightsKind','mvCurt','mvDecor','mvLights','ballMet','you','catBornAt','home','started','day','dayT','night','curtain','lamp','desk','speed','mode','hints','taught','hint','lastSeen','lastMorning','goldenSaid','catTrust','catGain','catDayN','others','pots','youUsed','nextId','breedDay','giftSeed','bloomT','leftHand','giftAskDay','slothNote','slothJournal','slothSend','catNaps','catSeen','catName','catBond','archive','goNext','goRolled','seedOffer','seedKeep','seedsSent','letterNote','letterFor','letterJournal','letterAgain','letterRolled','sillItem','pawWait','sendSeed','shelf','shelfLast','shelfHist']);
function freshPlant(){const f=fresh(),o={};for(const k in f)if(!GLOBAL.has(k))o[k]=f[k];o.id=(st.nextId=(st.nextId||1)+1);o.stage=0;giveNature(o);return o;}
function giveNature(o){const r=()=>{const v=rnd(.36,.6);return Math.random()<.5?v:-v;};o.nge=r();o.nlc=r();if(Math.random()<.25)(Math.random()<.5?o.nge=0:o.nlc=0);o.ge=o.nge;o.lc=o.nlc;} // most seeds lean two ways; some only one
function swapIn(i){const a={};for(const k of Object.keys(st))if(!GLOBAL.has(k)){a[k]=st[k];delete st[k];}Object.assign(st,st.others[i]);st.others[i]=a;}
function eachPlant(f){f(-1);const n=(st.others||[]).length;for(let i=0;i<n;i++){swapIn(i);try{f(i);}finally{swapIn(i);}}}
const MAX_PLANTS=2; // never more than two plants in the room at once (Jackie, Nov 4)
function plantCount(){return (st.started&&st.stage>=0?1:0)+(st.others||[]).length;}
function allRaw(){return [st].concat(st.others||[]);}
function otherPos(){return allRaw().filter(p=>p.id!==st.id&&p._pos).map(p=>p._pos);}
/* SLOTH, PhD (Jackie, Nov 10): old saves keep the note on the sill, the note in the journal and the seedling
   on its way (saved as bugNote, bugJournal, bugSend), and a keepsake's or a leaving monster's destination reads with the new name. The old names appear only on the next lines (tests/old_names_test.py allows them here). */
function migrateSave(s){if(!s)return s;for(const[a,b]of[['bugNote','slothNote'],['bugJournal','slothJournal'],['bugSend','slothSend']])if(a in s){if(s[b]==null)s[b]=s[a];delete s[a];}
 const fix=v=>typeof v==='string'?v.replace(/Slowmallow|Doctor Bug/g,'Sloth, PhD'):v; // OLD NAMES OK
 for(const e of s.archive||[]){e.dest=fix(e.dest);if(e.snap)e.snap.goDest=fix(e.snap.goDest);if(typeof archTrim==='function')archTrim(e);}
 for(const q of [s].concat(s.others||[]))if(q.goDest)q.goDest=fix(q.goDest);
 if((s.slothNote==='sill'||s.letterNote==='sill')&&!s.sillItem)s.sillItem='envelope'; // a note that was on the sill before the paw is an envelope there now (Nov 10)
 return s;}
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.started)st=Object.assign(fresh(),migrateSave(s));}catch(e){}
st.stage={2:1,3:1,5:6,7:8}[st.stage]??st.stage;for(const q of [st].concat(st.others||[]))if(q.credit){if(GROW_FOR[q.stage])q.timer=Math.max(q.timer||0,Math.max(.5,q.credit)*GROW_FOR[q.stage]);delete q.credit;} // old saves: a night of credit becomes at least half the age grown
if(st.id==null)st.id=1;if(st.nge==null&&st.started){st.nge=Math.abs(st.ge)>.15?st.ge*.8:(Math.random()<.5?.4:-.4);st.nlc=Math.abs(st.lc)>.15?st.lc*.8:(Math.random()<.5?.4:-.4);}st.others=(st.others||[]).map(o=>{const f=fresh(),q={};for(const k in f)if(!GLOBAL.has(k))q[k]=f[k];Object.assign(q,o);if(q.nge==null){q.nge=Math.abs(q.ge)>.15?q.ge*.8:.4*(Math.random()<.5?1:-1);q.nlc=Math.abs(q.lc)>.15?q.lc*.8:.4*(Math.random()<.5?1:-1);}return q;});if(st.speed===1)st.speed=2; // old saves -> the five ages
// TEST MODE (debug): while the debug drawer is open the game plays a copy; saves go to TEST_KEY and the real save (KEY) is never touched.
let TESTING=false;const TEST_KEY='mp-test';
/* A SAVE THAT FAILS SAYS SO (Jackie, Dec 2, after the phone review: "A, B and D"). When the phone would not take the save (its
   storage is full, or the browser is in a private window) the game played on and said nothing, and the progress was gone on the
   next visit. It now says so once each visit, and points to the backup page. */
let saveFailed=false,saveLast=null; // saveLast: the words of the last save this page wrote, so it can tell when something else has written since (js/main.js)
function save(){st.lastSeen=Date.now();try{const j=JSON.stringify(st);localStorage.setItem(TESTING?TEST_KEY:KEY,j);saveLast=j;}catch(e){if(!TESTING&&!saveFailed){saveFailed=true;try{tell('This phone would not save the game just now, so progress may be lost when the game closes. The last page of the journal, Keep it safe, can save a backup file.',{kind:'important',key:'savefail'});}catch(e2){}}}if(!TESTING&&typeof ksMaybeCopy==='function')ksMaybeCopy();} // copies on the phone: js/keepsafe.js
function withPlant(id,f){if(st.id===id)return f();const i=(st.others||[]).findIndex(q=>q.id===id);if(i<0)return;swapIn(i);try{f();}finally{swapIn(i);}}
const LOADED_LAST_SEEN=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}').lastSeen||0;}catch(e){return 0;}})();

;/* ======== js/nudges.js ======== */
'use strict';
/* Nudges: small per-species and per-frame position fixes, on top of placing every picture by its real bottom (see SURFACE in room.js). Set them with the debug Nudge tool. */
// plants: 'species|age|spot' -> [dx, dy] in room pixels (+dy = down). species 1-16; age seed/sprout/kid/teen/adult; spot sill/desk/crate/books/rug/chair.
// cat: 'pose|spot' -> [dx, dy]. pose curl/loaf/side/sit/pet/belly/walk/yawn; spot bed/rug/chair/sill/crate/books/byplant/floor (walking).
const NUDGE={plant:{},cat:{}};
// nudges saved with the debug tool on this device are added on top (Copy table puts them here for good)
try{const s=JSON.parse(localStorage.getItem('mp-nudges'));if(s){Object.assign(NUDGE.plant,s.plant||{});Object.assign(NUDGE.cat,s.cat||{});}}catch(e){}

;/* ======== js/names.js ======== */
'use strict';
/* NAMES (Jackie, Nov 4): every monster gets a silly, cute two-part name when its eyes open (when it becomes a kid).
   Edit these lists freely: short first names, silly last names, all easy to say out loud, nothing mean, no real brands or characters.
   The plant's nature flavors the sound (its strongest lean: good / evil / lawful / chaotic); an easygoing plant mixes them all.
   Two plants never share a first name. You can rename a plant by tapping its name in the journal. */
/* WHERE A GROWN MONSTER MIGHT WANT TO GO (Jackie, Nov 8): edit freely. Each line: [how the ask reads after the monster's name, what its keepsake says on "Out in the world"].
   The monster picks from its own nature (both, if it's two things); an easygoing one uses neutral. */
const GO_REASONS={
 good:[["wants to help out at a friend's garden down the road","Helping out at a friend's garden down the road"],["has heard the community garden needs a welcoming committee","Welcoming everyone at the community garden"],["has a friend by the pond who could use some company","Keeping a friend company by the pond"]],
 lawful:[["has been offered a spot in a very tidy greenhouse","In a very tidy greenhouse"],["has heard the botanical garden needs someone to keep the labels straight","Keeping the labels straight at the botanical garden"]],
 chaotic:[["wants to see the ocean","Off to see the ocean"],["has heard about a kite festival by the sea","Following a kite festival by the sea"],["has spotted a parade that could use one more","Marching with a parade"]],
 evil:[["has heard a big spooky conservatory needs a new resident","Living in a big spooky conservatory"],["has been invited to a very old, very drafty castle greenhouse","Lurking in a drafty castle greenhouse"]],
 neutral:[["is curious what's out there","Finding out what's out there"],["has been wondering what's over the next hill","Somewhere over the next hill"]]};
// Sloth's letter asking to have a monster come stay (Jackie, Nov 8): placeholder wording, edit freely. n = the monster's name.
const slothLetter=n=>'Dear friend, I would love to have '+n+' come stay with me for a while. May '+n+' come?';
const NAME_FIRST={
 good:['Pip','Mallow','Bun','Lulu','Honey','Posy','Tuffet','Mimi'],
 evil:['Grimble','Mortie','Hex','Vexy','Murkle','Nox','Skritch'],
 lawful:['Bartholomew','Penny','Percy','Mabel','Clementine','Rupert','Hettie'],
 chaotic:['Zib','Wonky','Boop','Ziggy','Bonk','Fizz','Kazoo','Tumble']};
const NAME_LAST={
 good:['Puddingtoes','Dewdrop','Wobblebean','Snugglepuff','Butterbloom','Honeyfluff','Mossmuffin','Peachpetal'],
 evil:['Gloomsnack','Nibblethorn','Grumbleroot','Shadowpip','Mudgrin','Crookleaf','Spookspore'],
 lawful:['Buttonworth','Tidyroot','Primblossom','Neatleaf','Teacup','Pennywhistle','Doilybottom'],
 chaotic:['Wigglebottom','Flapdoodle','Bumblesnort','Zigzagger','Noodlewump','Fumblesprout','Boingleton','Splatworth']};

// the cat's name (one word, cozy); picked once, rename it on his journal page
const CAT_NAMES=['Biscuit','Mochi','Pumpkin','Noodle','Waffles','Socks','Toast','Pickles','Marmalade','Butterscotch','Fig','Crumpet','Muffin','Tofu','Pudding'];
function catName(cap=true){if(!st.catName)st.catName=CAT_NAMES[Math.floor(Math.random()*CAT_NAMES.length)];return st.catName;} // captions say his name, never "it"
function nameFlavor(p){const g=p.nge||0,l=p.nlc||0;if(Math.max(Math.abs(g),Math.abs(l))<=.15)return null; // easygoing: a mix of everything
 return Math.abs(g)>=Math.abs(l)?(g>0?'good':'evil'):(l>0?'lawful':'chaotic');}
function firstName(p=st){return p&&p.name?String(p.name).trim().split(/\s+/)[0]:'';}
function makeName(p){const f=nameFlavor(p),pool=L=>f?L[f]:Object.values(L).flat(),pick=a=>a[Math.floor(Math.random()*a.length)];
 const taken=new Set(allRaw().filter(q=>q!==p&&q.id!==p.id).map(q=>firstName(q).toLowerCase()).filter(Boolean));
 let firsts=pool(NAME_FIRST).filter(n=>!taken.has(n.toLowerCase()));if(!firsts.length)firsts=Object.values(NAME_FIRST).flat().filter(n=>!taken.has(n.toLowerCase())); // never two plants with the same first name
 return pick(firsts)+' '+pick(pool(NAME_LAST));}
// every plant whose eyes are open has a name (old saves, debug ages, a second plant): named quietly; the hello caption is only for eyes opening
// the little name tags at the bottom left: one per named monster; hidden on menus and the journal
let tagKey='';
function nameTagsDraw(){const el=document.getElementById('nameTags');if(!el)return;const show=st.started&&!document.querySelector('.screen');
 const P=show?allRaw().filter(q=>q.stage>=0&&q.name):[],key=P.map(q=>q.id+':'+q.name+':'+q.look).join('|');if(key===tagKey)return;tagKey=key;el.innerHTML='';
 for(const q of P){const b=document.createElement('button'),lk=lookOf(q);b.type='button';b.className='tsb';b.style.setProperty('--tint',lk.tint);b.style.setProperty('--nm',lk.name); // its tint, name color and symbol (js/textstyle.js)
  b.appendChild(tsGlyph(lk.sym,lk.name));b.appendChild(document.createTextNode(q.name));b.addEventListener('click',e=>{e.stopPropagation();openJournal('p'+q.id);});el.appendChild(b);}}
function namesTick(){looksTick();nameTagsDraw();if(st.started)catName();eachPlant(()=>{if(st.stage>=4&&!st.name)st.name=makeName(st);});}

/* THE CHOICES (Jackie, Nov 10): every two-way choice in the room, in one place to edit: [key, button word, one short line under it
   saying what happens, 'yes' (sage, check) or 'wait' (cream, hourglass), and a different icon when an hourglass doesn't fit] */
const CHOICES={
 sloth:[['y','Yes, please','arrives in the morning','yes'],['n','Not yet','waits in the journal','wait']],
 go:[['y','Yes','leaves tomorrow morning','yes'],['n','Not yet','asks again in a few days','wait']],
 letter:[['y','Yes','sets off in the morning','yes'],['n','Not yet','waits in the journal','wait']],
 seed:[['s','Send it to Sloth, PhD','the paw comes for it','yes'],['k','Keep it here','both parents head off in the morning','wait','heart']],
 night:[['y','Goodnight','sleep until morning','yes'],['n','Not yet','stay up a while','wait']],
 wake:[['y','Good morning','start a new day','yes'],['n','Let it sleep','stay in the night','wait','moon']]};
const SLOTH_CHOICES=CHOICES.sloth;
/* THE JOURNAL'S GROWTH LINE AND DAY (Jackie, Nov 10): edit freely; never a number. {name} = the monster's first name, {age} = its next age with "a"/"an".
   The time words go by when it will really grow (at full speed): soon = within a quarter of an hour, today = later today, tomorrow = tomorrow, days = after that.
   A reason line shows instead while something is slowing its growing (the same reasons the debug drawer shows). */
const GROW_WORDS={
 soon:'{name} will be {age} any time now.',
 today:'{name} will be {age} in a while.',
 tomorrow:'{name} will be {age} tomorrow.',
 days:'{name} will be {age} in a few days.',
 grown:'{name} is all grown up.',
 thirst:'{name} could use a drink.',
 lonely:'{name} would love a little company.',
 'too dim':'{name} is waiting for the right light.',
 'too bright':'{name} would like a little shade.'};
// the top corner of every journal page: today in words, e.g. "Tuesday evening · autumn" (the device's own clock and the real season)
const DAY_WORDS={line:'{weekday} {part} · {season}',parts:[[0,'night'],[5,'morning'],[12,'afternoon'],[17,'evening'],[21,'night']],
 weekdays:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};

;/* ======== js/stories.js ======== */
'use strict';
/* THE BOOKS (Jackie, Nov 15): each of the twelve books holds many reads, and all of them are real.
   THE BAR (Jackie, Nov 17): for clever older kids through adults. No nursery material and nothing a Western reader already
   knows. Uncommon, real, and short: cut hard, but keep the voice and the heart of the thing. Words in another language appear
   only as the original text, copied from a named source, with English made from that original (never from another translation).
   Poems and old texts are word for word (spelling and punctuation as printed), free to use (published before 1931).
   Sloth's Almanac is true facts told by Sloth, PhD; the grimoire is real folklore, with the place it comes from named.
   Folktales, facts and old texts that can't be quoted word for word are written for the game in plain words: the title page names
   where they come from ("told in …", "retold from …"), and src says where to check them.
   A book goes through all of its reads in a shuffled order before any comes round again (nextRead below).

   To add a read, add an entry to its book:
     t    the title, shown on the first page          by   the author and year, or where it's told (shown under the title)
     p    the pages, in order: about 12 words each so they fit on a phone; \n starts a new line (poems keep their lines)
     src  for facts and folklore: where to check it (never shown in the game)
   A page can also be {o, l, e} (Jackie, Nov 16): o = the words in their original script, l = the language, e = the English.
   The book shows these as facing pages, the original on the left and the English on the right (readPages below).
   Only where a real source text exists, copied exactly; the comment by the read says where it is from.
   A read can carry rec, a real record to play: see THE SONG BOOK below.
   "from" in a title means it's a part of a longer piece. The open book shows two pages at a time; the title is the first page. */
const STORIES={
 fairy:[
  {t:'The Sun and the Moon',by:'told in Korea',src:'해와 달이 된 오누이 (the brother and sister who became the sun and the moon), a Korean folktale; the tiger’s line "떡 하나 주면 안 잡아먹지" is its best-known sentence; the red sorghum stalks are the tale’s ending.',p:[
   'A mother was walking home over the hills at night with a basket of rice cakes.',
   'A tiger stepped onto the path.',
   {o:'떡 하나 주면 안 잡아먹지.',l:'ko',e:'“Give me one rice cake and I won’t eat you.”'},
   'It said so at every hill, until the basket was empty. Then it ate her, put on her clothes and went to her house.',
   'Her two children saw the tail under the skirt. They climbed a tree and begged the sky for a rope.',
   'A strong rope came down, and they climbed up. The tiger asked too, and got a rotten one.',
   'It fell into a field of sorghum. That is why sorghum stalks are stained red.',
   'The brother became the moon. The sister became the sun.']},
  {t:'Why the Sky Is High',by:'told in the Philippines',src:'A Bukidnon tale from Mindanao, in Mabel Cook Cole, Philippine Folk Tales (1916), "How the Moon and the Stars Came to Be"; retold.',p:[
   'Long ago the sky hung so low you could reach up and touch it.',
   'One day a woman went out to pound rice.',
   'She took off her beads and her comb and hung them on the sky to keep them out of the way.',
   'Each time she lifted her pestle, it knocked against the sky.',
   'She lifted it higher, and hit harder. The sky began to rise.',
   'It rose so far that she never got her things back.',
   'Her comb became the moon. Her beads scattered and became the stars.']},
  {t:'The Toad Who Sued Heaven',by:'told in Vietnam',src:'Cóc kiện Trời, a Vietnamese folktale; the saying "Con cóc là cậu ông Trời, hễ ai đánh nó thì trời đánh cho" comes from it.',p:[
   'It had not rained for three years. Toad decided to go up and complain to Heaven.',
   'On the way Toad was joined by Crab, Bear, Tiger, Fox and a swarm of bees.',
   'At the gate of Heaven stood a great drum. Toad beat it.',
   'Heaven sent a rooster to peck Toad. Fox caught it. Heaven sent a dog. Bear dealt with the dog.',
   'Heaven sent the god of thunder. The bees stung him, Crab pinched him and Tiger sat on him.',
   'So Heaven listened. “Uncle Toad,” Heaven said, “next time just grind your teeth, and I will send rain.”',
   {o:'Con cóc là cậu ông Trời.',l:'vi',e:'The toad is Heaven’s uncle. People in Vietnam still say it, and toads still croak before rain.'}]},
  {t:'The Smell of Soup',by:'told from Turkey to Central Asia',src:'A Nasreddin Hodja tale (Nasreddin, Molla Nasreddin, Afandi), told across Turkey, Iran, the Caucasus and Central Asia.',p:[
   'A poor man had only a piece of dry bread. He held it over the steam of a cook’s soup pot to soften it.',
   'The cook grabbed him. “You took the smell of my soup. Pay for it.”',
   'They went before the judge, who that day was Nasreddin.',
   'Nasreddin listened. Then he took out his own purse and shook it next to the cook’s ear.',
   '“Did you hear the coins?”\n“Yes,” said the cook.',
   '“Then you are paid. The sound of money is the price of the smell of soup.”']},
  {t:'The Tea-Kettle',by:'told in Japan',src:'Bunbuku Chagama (分福茶釜), a folktale attached to Morin-ji temple in Tatebayashi, Gunma, where a kettle said to be the one is kept.',p:[
   'A priest bought an old iron tea-kettle and set it on the fire.',
   'The kettle shouted “Hot!” It grew a head, four legs and a bushy tail, and ran around the room.',
   'It was a tanuki, a raccoon dog, and tanuki can change their shape.',
   'The frightened priest sold it to a tinker for almost nothing.',
   'That night the kettle spoke. “Feed me well and never put me on a fire, and I will make you rich.”',
   'The tinker put up a tent. Crowds paid to watch a tea-kettle walk a tightrope with a fan and a parasol.',
   'When the tinker had enough money, the kettle went home to the temple. The temple says it is still there.']},
  {t:'The Bird Who Raised a King',by:'told in Iran',src:'The story of Zal and the Simurgh in Ferdowsi’s Shahnameh (about 1010); retold.',p:[
   'A baby was born with hair as white as snow. The baby’s name was Zal.',
   'Zal’s father, a great warrior, was ashamed. He left the baby on a mountain.',
   'On that mountain lived the Simurgh, a bird so old it had seen the world end three times.',
   'It carried the baby to its nest and raised Zal with its own chicks.',
   'Years later the father came back, sorry, to look for his child.',
   'The Simurgh let Zal go, and gave a parting gift of its own feathers.',
   '“Burn one if you are ever in trouble,” it said, “and I will come.”',
   'Zal grew up to rule a kingdom. Twice in his life he burned a feather, and both times the bird came.']}],
 nonsense:[
  {t:'Khichuri',by:'Sukumar Ray, 1923',src:'সুকুমার রায়, খিচুড়ি, the first poem of আবোল তাবোল (Abol Tabol, 1923); Bengali as printed in সুকুমার রায় রচনাবলী vol. 1, from Bengali Wikisource (proofread page 27), lines 1-4 and 13-14. English from the Bengali.',p:[
   'In 1923 a Bengali writer, Sukumar Ray, published a book of nonsense poems. It is still one of the best-loved children’s books in Bengal.',
   'The first poem is named after khichuri, a dish of rice and lentils cooked into one mush. In it, animals get mixed the same way.',
   {o:'হাঁস ছিল, সজারু, (ব্যাকরণ মানি না),\nহয়ে গেলে ‘হাঁসজারু’ কেমনে তা জানি না।',l:'bn'},
   'There was a duck, and a porcupine (I don’t obey grammar). They became a duckupine. How, I don’t know.',
   {o:'বক কহে কচ্ছপে—“বাহবা কি ফুর্তি!\nঅতি খাসা আমাদের বকচ্ছপ মূর্তি।”',l:'bn'},
   'The stork says to the turtle, “Bravo, what fun! Our storkturtle shape is very fine.”',
   {o:'হাতিমির দশা দেখ-তিমি ভাবে জলে যাই,\nহাতি বলে, “এই বেলা জঙ্গলে চল ভাই।”',l:'bn'},
   'Look at the poor elewhale. The whale thinks, “To the water.” The elephant says, “Time for the jungle, brother.”']},
  {t:'Das große Lalulā',by:'Christian Morgenstern, 1905',src:'Christian Morgenstern, Galgenlieder (1905); text as on German Wikisource (Alle Galgenlieder, p. 19), first stanza and refrain. The words are invented, so there is nothing to translate.',p:[
   'A German poet wrote this in 1905. It is not in German, or in any other language.',
   'Kroklokwafzi? Semememi!\nSeiokrontro – prafriplo:',
   'Bifzi, bafzi; hulalemi:\nquasti basti bo...',
   'Lalu, lalu lalu lalu la!',
   'He once said, joking, that it was the record of a chess game. Read it out loud and decide for yourself.']},
  {t:'Karawane',by:'Hugo Ball, 1917',src:'Hugo Ball, Karawane, performed at the Cabaret Voltaire, Zurich, June 1916; printed in Dada Almanach (Berlin, 1920), p. 53; text as on German Wikisource, lines 1-9.',p:[
   'In 1916, in a café in Zurich, a man walked on stage dressed in a tall cardboard tube and recited a poem with no words in it.',
   'He said he wanted to get away from language that newspapers had worn out.',
   'jolifanto bambla ô falli bambla\ngrossiga m’pfa habla horem',
   'égiga goramen\nhigo bloiko russula huju\nhollaka hollala',
   'anlogo bung\nblago bung\nblago bung\nbosso fataka',
   'The title means “caravan”. Some people hear elephants walking.']},
  {t:'The Great Panjandrum',by:'Samuel Foote, 1755',src:'Attributed to Samuel Foote, 1755, written to test the memory of the actor Charles Macklin, who claimed he could repeat anything after hearing it once; first printed in Maria Edgeworth, Harry and Lucy Concluded (1825).',p:[
   'An actor boasted that he could repeat any speech after hearing it once. A rival wrote this to test him. The actor gave up.',
   'So she went into the garden to cut a cabbage-leaf to make an apple-pie;',
   'and at the same time a great she-bear, coming up the street, pops its head into the shop.',
   '“What! no soap?” So he died, and she very imprudently married the barber;',
   'and there were present the Picninnies, and the Joblillies, and the Garyulies,',
   'and the great Panjandrum himself, with the little round button at top.']}],
 almanac:[
  {t:'On Sloths',by:'Sloth’s Almanac',src:'Three-toed sloths (Bradypus): weekly descent and fur algae, Pauli et al. 2014, Proc. R. Soc. B; digestion about 6 to 30 days, averaging about 16 (Cliffe et al. 2015, PeerJ; Foley et al. 1995); swimming, Smithsonian National Zoo sloth fact sheet',p:[
   'Ah, sloths. A subject I know from the inside.',
   'A three-toed sloth climbs down from its tree about once a week.',
   'The rest of the week is spent up high, mostly holding still.',
   'Green algae grows in a sloth’s fur. It may help a sloth hide among the leaves.',
   'One leafy meal can take a sloth weeks to digest, sometimes up to a month.',
   'Sloths are fine swimmers, and quicker in water than on land.',
   'I mention the swimming to anyone who calls me slow.']},
  {t:'On Leaves with Holes',by:'Sloth’s Almanac',src:'Monstera deliciosa: name from Latin monstrum; leaf holes (fenestration) appear as the plant matures; light-capture idea, Muir 2013, The American Naturalist; edible ripe fruit, Kew Plants of the World Online and Missouri Botanical Garden',p:[
   'Some plants grow leaves with holes in them, on purpose.',
   'The best known is the monstera. The name probably comes from the Latin for “monster”.',
   'A young monstera leaf is whole. The holes arrive as the plant grows up.',
   'Nobody is sure why. Botanists are still arguing, politely.',
   'One idea: a leaf with holes can spread wider and catch more scattered sunlight.',
   'Another: wind and rain slip through instead of tearing the leaf.',
   'The fully ripe fruit is said to taste of pineapple and banana. Unripe, it stings the mouth. I shall wait.']},
  {t:'On the Flytrap That Counts',by:'Sloth’s Almanac',src:'Venus flytrap (Dionaea muscipula): two touches within about 20-30 seconds close the trap, about five start digestion, Böhm et al. 2016, Current Biology; native range, the Carolinas, USA',p:[
   'The Venus flytrap can count. I would not joke about arithmetic.',
   'Inside each trap are tiny trigger hairs.',
   'One touch does nothing. It might be a raindrop.',
   'A second touch within about half a minute, and the trap snaps shut.',
   'Around five touches, and the plant begins its dinner.',
   'So a flytrap rarely wastes a meal on a false alarm.',
   'Flytraps are native to just one small corner of the world: the Carolinas.']},
  {t:'On Flowers That Listen',by:'Sloth’s Almanac',src:'Evening primrose (Oenothera drummondii): within three minutes of the sound of a flying bee, or a recording at the same pitch, nectar sugar rose by about 20 percent; higher-pitched sound did nothing (Veits et al., Ecology Letters, 2019).',p:[
   'Some flowers can hear. I did not believe it either.',
   'The beach evening primrose is a yellow flower shaped like a small bowl.',
   'When a bee buzzes nearby, the petals shake very slightly at the same pitch.',
   'Within three minutes, the flower makes its nectar about a fifth sweeter.',
   'Scientists played it recordings to be sure. Bee sounds worked. Higher sounds did nothing.',
   'Sweeter nectar means the bee stays longer and comes back.']},
  {t:'On the Plant That Learns',by:'Sloth’s Almanac',src:'Mimosa pudica: leaves fold when touched or dropped; plants dropped repeatedly from 15 cm stopped folding within one session and still did not fold a month later, while folding normally when shaken (Gagliano et al., Oecologia, 2014).',p:[
   'The sensitive plant folds its leaves shut the moment anything touches it.',
   'A scientist in Australia wondered if it could learn to stop.',
   'She dropped potted plants a short way onto soft foam, again and again. It gave them a fright and did them no harm.',
   'At first they folded up every time. After a few dozen drops, they stopped bothering.',
   'They still folded when they were shaken, so they were not just tired.',
   'A month later she dropped them again. They remembered, and stayed open.',
   'A plant has no brain. Nobody yet knows where it keeps the memory.']}],
 grimoire:[
  {t:'Abracadabra',by:'a Roman cure, about the year 200',src:'Quintus Serenus Sammonicus, Liber Medicinalis, chapter 51 (2nd-3rd century): the first known record of the word, written out losing a letter each line and worn around the neck against fever.',p:[
   'The oldest book that mentions this word is a Roman doctor’s, from about 1,800 years ago. It was medicine.',
   'For a fever, he says, write the word on a slip of paper. Under it write it again with the last letter gone, and go on to the end.',
   'ABRACADABRA\nABRACADABR\nABRACADAB\nABRACADA\nABRACAD\nABRACA',
   'ABRAC\nABRA\nABR\nAB\nA',
   'Tie the paper round the neck with a linen thread and wear it for nine days.',
   'As the word shrinks to nothing, the fever is supposed to shrink with it.']},
  {t:'The Square',by:'a charm found at Pompeii',src:'The Sator (Rotas) square: the oldest examples were scratched on walls at Pompeii before the eruption of AD 79; later used across Europe and Ethiopia as a charm against fire, fever and mad dogs. AREPO appears nowhere else in Latin.',p:[
   'Five Latin words, five letters each.',
   'SATOR\nAREPO\nTENET\nOPERA\nROTAS',
   'Read it left to right, right to left, top to bottom or bottom to top. It says the same thing every way.',
   'Someone scratched it on a wall in Pompeii before the volcano buried the town in the year 79.',
   'For the next 1,800 years people wrote it on houses to stop fires and on bread to cure dog bites.',
   'Nobody can say for sure what it means. One of the five words, AREPO, has never been found anywhere else.']},
  {t:'A Scroll as Tall as You',by:'made in Ethiopia',src:'Ethiopian healing (protective) scrolls in Ge’ez, made by a dabtara from the hide of an animal chosen for the patient and cut to the patient’s height, with prayers, names and talismanic drawings, often of eyes (see J. Mercier, Ethiopian Magic Scrolls, 1979).',p:[
   'In the highlands of Ethiopia, a person who is ill or unlucky can have a scroll made.',
   'A scholar called a dabtara makes it from the skin of a sheep or goat chosen for that one person.',
   'The strip is cut exactly as long as the person is tall, so it protects them from head to foot.',
   'It is filled with prayers in Ge’ez, an old church language, and with drawings.',
   'Many of the drawings are faces with wide-open eyes. They stare back at whatever is causing the trouble.',
   'The owner keeps the scroll rolled in a leather case and wears it, sometimes for life.']},
  {t:'Shine, Shine, Monk',by:'a weather charm from Japan',src:'Teru teru bōzu (てるてる坊主): a doll of white paper or cloth hung under the eaves for fine weather; a face is drawn on it only after the wish comes true; hung upside down to ask for rain.',p:[
   'In Japan, on the night before a picnic or a sports day, children make a small ghost-shaped doll from white paper or cloth.',
   {o:'てるてる坊主',l:'ja',e:'It is called a teru teru bōzu. The name means “shine, shine, monk”.'},
   'They hang it by the window and ask it for a sunny day.',
   'It has no face yet. If the sun comes out, it gets one drawn on as a thank-you.',
   'Hang it upside down, and you are asking for rain.']},
  {t:'The Mandrake',by:'told across Europe and the Middle East',src:'Mandragora officinarum, nightshade family (Solanaceae, with tomato and potato); root shape and the shriek legend from medieval herbals; pulling it up with a dog from Josephus, The Jewish War 7.6.3 (a root he calls baaras).',p:[
   'The mandrake is a real plant, a cousin of the tomato and the potato.',
   'Its root often forks in two, like a little person with legs.',
   'So people said the root was alive, and that it screamed when it was pulled up.',
   'The scream was supposed to kill whoever heard it.',
   'Old books give the method. Stop your ears with wax, tie a hungry dog to the plant, and throw the dog some food from far away.']}],
 /* THE SONG BOOK (Jackie, Nov 17): the true story of a real song, told in plain words, and the song itself. Every one is a record
    in the crates (the same library of old free 78s the radio and the sampler use), so the open book has a Play the record
    button that streams it (js/care.js). rec = {id: the record at archive.org, f: its sound file, by: who plays it and the year}.
    Only songs with a record there, published 101 or more years ago, go in this book. */
 songs:[
  {t:'Yes! We Have No Bananas',by:'Frank Silver and Irving Cohn, 1923',rec:{id:'78_yes-we-have-no-bananas_billy-west-frank-silver-and-irving-cohn_gbia0099334a',f:'Yes! We Have No Bananas - Billy West - Frank Silver and Irving Cohn.mp3',by:'Billy West, 1923'},
   src:'Written by Frank Silver and Irving Cohn for the revue Make It Snappy; number one in the US for five weeks in 1923. Silver said the line came from a Greek fruit seller on Long Island. Sung by Belfast dock workers on strike in 1932.',p:[
   'In 1923 this was the biggest song in America for five weeks.',
   'One of its writers said he got the title from a fruit seller on Long Island.',
   'The man started every answer with “yes”, even when the answer was no.',
   'So when he ran out of bananas, that is what he said.',
   'The shop in the song has beans, onions, cabbages and scallions. It has every kind of fruit except the one you asked for.',
   'Nine years later, workers on strike in Belfast marched to it. It was the one song both sides of the city knew.']},
  {t:'Ain’t We Got Fun',by:'Richard Whiting, Raymond Egan and Gus Kahn, 1921',rec:{id:'78_aint-we-got-fun_billy-jones-kahn-egan-whiting_gbia0332266a',f:'AIN\'T WE GOT FUN - BILLY JONES - Kahn - Egan.mp3',by:'Billy Jones, 1921'},
   src:'Music Richard A. Whiting, words Raymond B. Egan and Gus Kahn, 1921. Played by Klipspringer in The Great Gatsby (1925), chapter 5.',p:[
   'This is a cheerful song about having no money at all.',
   'The rent is not paid. The landlord is at the door. The couple in the song are having a lovely time anyway.',
   'It came out in 1921, when a lot of people were broke and tired of being sad about it.',
   'Four years later it turned up in a famous novel, The Great Gatsby.',
   'A house guest plays it on the piano in a millionaire’s mansion.']},
  {t:'St. Louis Blues',by:'W. C. Handy, 1914',rec:{id:'78_st-louis-blues_lieut-jim-europes-369th-u-s-inf-hell-fighters-band-handy_gbia0298608b',f:'ST. LOUIS BLUES - Lieut. JIM EUROPE\'S 369th U. S. Inf. ("Hell Fighters") Band.mp3',by:'the 369th Infantry “Hell Fighters” Band, 1919'},
   src:'W. C. Handy, 1914; in Father of the Blues (1941) he says the line came from a woman he heard in St. Louis in 1892. The 369th Infantry Regiment band under James Reese Europe played in France in 1918 and recorded for Pathé in March 1919.',p:[
   'W. C. Handy wrote this in 1914. It became one of the most recorded songs there is.',
   'Years before, broke and sleeping outdoors in St. Louis, he heard a woman talking to herself in the street.',
   'She said her man had a heart like a rock cast in the sea.',
   'Handy never forgot it, and he put it in the song.',
   'The band on this record were soldiers. They were a Black regiment from New York who fought in France in 1918.',
   'Their band played for French towns that had never heard music like it. They made this record a few weeks after coming home.']},
  {t:'Aloha ʻOe',by:'Liliʻuokalani, 1878',rec:{id:'78_aloha-oe-farewell-to-thee_royal-hawaiian-troubadours_gbia0301530a',f:'ALOHA OE. (Farewell to Thee.) - Royal Hawaiian Troubadours..mp3',by:'the Royal Hawaiian Troubadours, 1904'},
   src:'Written in 1878 by Princess Liliʻuokalani (queen 1891-1893, the last monarch of the Hawaiian Kingdom) after a visit to Maunawili ranch on Oʻahu, where she saw a farewell embrace. Aloha ʻoe = farewell to you.',p:[
   'A princess wrote this song on a horseback ride home.',
   'In 1878 Liliʻuokalani visited a ranch on the island of Oʻahu.',
   'As her party left, she saw two people hug goodbye at the gate.',
   'She hummed a tune all the way back over the mountains, and the song was finished soon after.',
   'The title means “farewell to you”.',
   'She became queen of Hawaiʻi in 1891. She was its last monarch, and she wrote more than a hundred songs.']},
  {t:'Cielito Lindo',by:'Quirino Mendoza y Cortés, Mexico, 1882',rec:{id:'edison-60038_01_9582',f:'cusb_ed_60038_01_9582_0a.mp3',by:'María Luisa Escobar, 1924'},
   src:'Written in 1882 by Quirino Mendoza y Cortés. Chorus: "Ay, ay, ay, ay, canta y no llores" (sing and don’t cry). Sung by Mexico supporters at football matches.',p:[
   'If you have heard a stadium full of people sing “ay, ay, ay, ay”, you have heard this song.',
   'A Mexican songwriter wrote it in 1882.',
   'The title is a pet name. It means something like “lovely little sky”, or “sweetheart”.',
   'The chorus says to sing and not cry, because singing cheers up the heart.',
   'Mexico’s football fans sing it when their team is winning. They also sing it when their team is losing.']},
  {t:'ʻO Sole Mio',by:'Giovanni Capurro and Eduardo di Capua, Naples, 1898',rec:{id:'78_o-sole-mio-my-sunshine_enrico-caruso-g-capurro-e-di-capua_gbia0566091a',f:'O sole mio (My Sunshine) - Enrico Caruso.mp3',by:'Enrico Caruso'},
   src:'Words Giovanni Capurro, music Eduardo di Capua, 1898, in Neapolitan; di Capua wrote the tune while on tour in Odessa. The 1920 Antwerp Olympics story is widely told. Recorded by Enrico Caruso in 1916.',p:[
   'This is a song about the sun in Naples, in the south of Italy.',
   'The man who wrote the tune was not in Naples at the time. He was on tour in Odessa, by the Black Sea, far from home.',
   'The words are in Neapolitan, the language of Naples. The title means “my sun”.',
   'The story goes that at the 1920 Olympics the band could not find the music for Italy’s anthem.',
   'So they played this instead, and the crowd sang along.',
   'The singer on this record is Enrico Caruso, who grew up in Naples.']}],
 stars:[
  {t:'The Weaver and the Cowherd',by:'told in China, Japan and Korea',src:'Qixi (China), Tanabata (Japan), Chilseok (Korea), the 7th day of the 7th month; Vega (Zhinü, Orihime) and Altair (Niulang, Hikoboshi) on either side of the Milky Way; the magpie bridge (crows and magpies in Korea, Ojakgyo); wishes on paper strips (tanzaku) hung on bamboo.',p:[
   'On summer nights, look for two bright stars, one on each side of the Milky Way.',
   'In China, Japan and Korea, they are the Weaver and the Cowherd.',
   'The Weaver wove the clouds. The Cowherd minded the cows. They fell in love and stopped working.',
   'So the Milky Way, a river of stars, was put between them.',
   'Once a year, on the seventh night of the seventh month, magpies fly up and make a bridge with their wings.',
   'In Korea, people say magpies look bald after that night, from being stepped on.',
   'The stars are real. Vega is the Weaver, and Altair is the Cowherd.']},
  {t:'The Rabbit in the Moon',by:'told in China, Japan, Korea and Mexico',src:'Jade Rabbit and Chang’e (Mid-Autumn Festival, China); tsuki no usagi pounding mochi (Japan); daltokki (Korea); the rabbit on the moon in Aztec legend (Florentine Codex, Sahagún, book 7).',p:[
   'Look at the full moon. Some people see a face. Many more see a rabbit.',
   'In China, the Jade Rabbit lives on the moon with Chang’e, the moon goddess, and pounds the medicine of long life in a mortar.',
   'In Japan and Korea, the rabbit is pounding rice into soft rice cakes.',
   'The Aztecs of Mexico saw a rabbit too, with no way of having heard it from Asia.',
   'In their story, the moon was once as bright as the sun. One of the gods threw a rabbit at its face to dim it.']},
  {t:'The Emu in the Sky',by:'told in Australia',src:'The Emu in the Sky (Gawarrgay in Kamilaroi and Euahlayi tradition): a dark constellation from the Coalsack beside the Southern Cross along the Milky Way’s dust lanes toward Scorpius; its changing posture through autumn and winter marks emu egg season (Fuller et al., Journal of Astronomical History and Heritage, 2014).',p:[
   'Most star pictures are made by joining bright stars. This one is made of the dark.',
   'Along the Milky Way there are black patches, where clouds of dust hide the stars behind them.',
   'Aboriginal Australians see an emu in those patches. Its head is the dark spot beside the Southern Cross.',
   'Its neck, body and legs stretch out along the Milky Way.',
   'Through the year the emu changes. In autumn it looks as if it is running. That is when real emus lay their eggs.',
   'In winter its legs disappear and it seems to sit. Then it is time to go and collect the eggs.']},
  {t:'Stars with Arabic Names',by:'a true fact about star names',src:'Arabic star names passed into Latin through medieval translations of Arabic astronomy: Aldebaran (al-dabarān), Vega (an-nasr al-wāqiʿ), Altair (an-nasr aṭ-ṭāʾir), Deneb (dhanab ad-dajāja), Betelgeuse (yad al-jawzāʾ, misread) (Kunitzsch and Smart, A Dictionary of Modern Star Names).',p:[
   'Most of the bright stars have Arabic names. Astronomers writing in Arabic kept the best star lists for hundreds of years.',
   {o:'الدبران',l:'ar',e:'Aldebaran means “the follower”. It rises just after the Pleiades and follows them across the sky.'},
   {o:'النسر الواقع',l:'ar',e:'Vega comes from the end of this name, “the swooping eagle”.'},
   {o:'النسر الطائر',l:'ar',e:'Altair is “the flying eagle”.'},
   {o:'يد الجوزاء',l:'ar',e:'Betelgeuse was “the hand of al-Jawza”. A translator misread the first letter, and the mistake stuck.'}]},
  {t:'The Star Compass',by:'from the islands of the Pacific',src:'Pacific wayfinding: the Carolinian star compass (rising and setting points of stars around the horizon), taught with stones or shells laid in a circle; Mau Piailug of Satawal navigated Hōkūleʻa from Hawaiʻi to Tahiti in 1976 without instruments.',p:[
   'The people of the Pacific found islands thousands of miles apart with no compass and no map.',
   'A star always rises at the same point on the horizon and sets at the same point on the other side.',
   'A navigator learned those points for dozens of stars. As one star climbed too high to steer by, the next rose in its place.',
   'Children learned it on the ground, with stones laid in a circle around a canoe made of leaves.',
   'In 1976 a navigator from the island of Satawal, Mau Piailug, guided a canoe from Hawaiʻi to Tahiti this way. It took a month.']},
  {t:'Matariki',by:'told in Aotearoa New Zealand and Japan',src:'The Pleiades (M45): about 440 light-years away, over 1,000 stars; Matariki, whose rising before dawn in midwinter marks the Māori new year, a public holiday in New Zealand since 2022; Subaru (昴) in Japan, the six-star badge.',p:[
   'There is a tiny cluster of stars that people everywhere have noticed.',
   'In New Zealand, it is Matariki. When it rises before dawn in midwinter, it is the Māori new year, and the whole country has the day off.',
   'People look at how bright each star is to guess how the year’s food will grow.',
   'In Japan, the cluster is Subaru. It is the six stars on the front of the cars.',
   'Most people can count six or seven stars there. Astronomers have counted more than a thousand.']}],
 /* CATS (Jackie, Nov 17: "replace riddles with something else entirely, maybe more nonfiction", "fun facts related to something
    specific -- a book", "cats but like all cat history and facts"). One subject, like a real nonfiction book. Every read is true,
    told in plain words, and src says where to check it. Old texts are in their original language, copied from the printed
    source named beside them. The book keeps the id 'riddles' so old saves and its place on the shelves still work. */
 riddles:[
  {t:'How Cats Moved In',by:'Cats, chapter 1',src:'Driscoll et al., Science 2007 (all domestic cats descend from Felis lybica, Near East, about 10,000 years ago); Vigne et al., Science 2004 (cat buried with a human at Shillourokambos, Cyprus, about 9,500 years ago); Ottoni et al., Nature Ecology & Evolution 2017 (spread by ship; an Egyptian lineage at the Viking-age port of Ralswiek).',p:[
   'Nobody tamed the cat. Cats moved in by themselves.',
   'About ten thousand years ago, people in the Middle East began storing grain. The grain brought mice, and the mice brought wildcats.',
   'The bold ones stayed. Every house cat alive comes from that one kind of small desert wildcat.',
   'On Cyprus, someone was buried beside a cat 9,500 years ago. No cats are native to the island, so that cat came by boat.',
   'Cats kept taking boats. Sailors wanted them for the rats.',
   'A cat from an Egyptian family line has been dug up at a Viking port on the Baltic Sea.']},
  {t:'The Hidden Cry',by:'Cats, chapter 2',src:'McComb et al., Current Biology 2009 ("The cry embedded within the purr"): solicitation purrs carry a high-frequency voiced component (about 220-520 Hz) that people rate as more urgent. Cats also purr when injured or frightened.',p:[
   'A purr does not always mean a cat is happy. Cats also purr when they are hurt or scared.',
   'They have a special purr for breakfast.',
   'When a cat wants food, it tucks a small, high cry inside the low rumble.',
   'The cry is pitched close to a human baby’s.',
   'In tests, people who had never owned a cat still found that purr harder to ignore.',
   'The cat has worked out the one sound you can’t sleep through.']},
  {t:'A Word Just for You',by:'Cats, chapter 3',src:'Adult cats rarely meow at one another; meowing is directed mostly at people (Bradshaw, Cat Sense, 2013; Yeon et al. 2011 on feral versus house cats). Slow blinking: Humphrey et al., Scientific Reports 2020.',p:[
   'Grown cats almost never meow at each other.',
   'Kittens meow for their mothers, then grow out of it. Cats who live wild stay mostly quiet.',
   'The meow is kept for people. Each cat and its person end up with their own set of meows.',
   'Cats have a slower way to say something friendly. They narrow their eyes and blink, very slowly.',
   'In 2020 scientists tested it. Cats blinked back at people who slow-blinked at them, and walked up to them more often.',
   'Try it on a cat you know.']},
  {t:'Pangur Bán',by:'an Irish monk, about the year 850',src:'Old Irish poem of about the 9th century in the Reichenau Primer (St. Paul im Lavanttal, Cod. 86b/1, f. 1v); text and translation in Stokes and Strachan, Thesaurus Palaeohibernicus vol. 2 (1903), p. 293.',p:[
   'About 1,200 years ago, an Irish monk at an abbey in what is now Germany wrote a poem in the corner of his notebook.',
   'It was about his white cat, Pangur.',
   {o:'Messe ocus Pangur Bán,\ncechtar nathar fria saindan',l:'sga',e:'I and Pangur Bán, each of us two at his special art:'},
   {o:'bíth a menmasam fri seilgg,\nmu menma céin im saincheirdd.',l:'sga',e:'his mind is at hunting, my own mind is in my special craft.'},
   'The cat hunts mice. The monk hunts the meaning of hard words. Neither gets in the other’s way.',
   'It is the oldest poem we have that someone wrote about their own pet.']}, // Old Irish as printed in Stokes and Strachan, Thesaurus Palaeohibernicus vol. 2 (1903), p. 293, verse 1 (from Wikisource's proofread page); the English is their translation, same page, without "(mice)". Reichenau Primer, St. Paul im Lavanttal, Cod. 86b/1.
  {t:'The Scribe’s Curse',by:'a scribe in Deventer, about 1420',src:'Cologne, Historisches Archiv, G.B. quarto 249, f. 68r (the Deventer scribe, about 1420); Dubrovnik State Archives, Lettere e commissioni di Levante vol. 13, 1445, found by Emir O. Filipović in 2011.',p:[
   'Before printing, every book was written by hand. Cats lived in the writing rooms to keep mice off the pages.',
   'In 1445, in Dubrovnik, a cat stepped in the ink and walked across an open book. The four paw prints are still there.',
   'A scribe in the Dutch town of Deventer had it worse. A cat peed on his book in the night.',
   'He drew a cat on the ruined page and wrote a curse beside it, in Latin.',
   {o:'Confundatur pessimus cattus qui minxit super librum istum in nocte Daventrie.',l:'la',e:'Curses on the wicked cat that peed on this book in the night at Deventer.'},
   {o:'Et cavendum valde ne permittantur libri aperti per noctem ubi cattie venire possunt.',l:'la',e:'And take great care not to leave books open at night where cats can get at them.'}]}, // Latin as transcribed by Thijs Porck, "Paws, Pee and Mice: Cats among Medieval Manuscripts" (medievalfragments, 2013); English from the Latin
  {t:'The Palace Cats',by:'Cats, chapter 6',src:'Hermitage cats: decree of Empress Elizabeth, 1745, ordering cats from Kazan for the Winter Palace; several dozen cats live in the museum basement today, with their own press secretary and an annual day in their honor.',p:[
   'In 1745 the Winter Palace in Saint Petersburg was full of mice.',
   'Empress Elizabeth of Russia sent an order to Kazan, a city famous for its mousers. She wanted its best cats.',
   'Their descendants never left. The palace is now the Hermitage, one of the biggest art museums in the world.',
   'A few dozen cats live in its basement, on duty against mice.',
   'They have their own kitchen, a small hospital and a press secretary.',
   'The cats are not allowed in the galleries upstairs.']},
  {t:'Why Orange Cats Are Boys',by:'Cats, chapter 7',src:'The orange gene is on the X chromosome: roughly 80% of orange cats are male, and calico and tortoiseshell cats are almost always female (X inactivation). The mutation itself, a deletion near ARHGAP36, was identified in 2025 (Kaelin et al.; Toh et al., Current Biology).',p:[
   'About four out of five orange cats are male.',
   'A cat with patches of orange and black is almost always female.',
   'The reason is where the orange gene sits. It is on the X chromosome.',
   'A male has one X. If it carries orange, he is orange all over.',
   'A female has two. In each patch of her skin, one X is switched off at random, so she can be orange here and black there.',
   'People knew the pattern for a hundred years. The gene itself was only found in 2025.']},
  {t:'Silver Vine',by:'Cats, chapter 8',src:'About a third of cats do not respond to catnip (inherited); most of those respond to silver vine, Actinidia polygama, matatabi in Japan (Bol et al., BMC Veterinary Research 2017). Rubbing transfers nepetalactol to the fur and repels Aedes albopictus mosquitoes (Uenoyama et al., Science Advances 2021).',p:[
   'About one cat in three does not care about catnip. It runs in families.',
   'Most of those cats go wild for a different plant, silver vine. In Japan it is called matatabi, and cats have been given it for centuries.',
   'For a long time nobody knew why cats roll in these plants.',
   'In 2021 scientists in Japan found a reason. The leaves hold a chemical that mosquitoes hate.',
   'A cat that has rubbed its face and head in the leaves gets far fewer bites.',
   'So the rolling is fun, and it is also bug spray.']},
  {t:'The Cat-Book Poems',by:'Cats, chapter 9',src:'Tamra Maew (ตำราแมว), Thai folding-book manuscripts believed to go back to the Ayutthaya period, most surviving copies 19th century: painted cats with verses, typically seventeen auspicious kinds and sometimes six inauspicious ones; includes the wichianmat (Siamese) and the korat.',p:[
   'In old Thailand there were books made only to describe cats.',
   'They were long folded books of dark paper, painted by hand, with a poem beside each cat.',
   'Each poem says what the cat looks like and what luck it brings its owner.',
   'There are seventeen lucky kinds. One is pale with a dark face, ears, feet and tail. We call it the Siamese.',
   'Another is silver-gray all over with green eyes, and is said to bring rain.',
   'Some copies add six unlucky kinds at the back, as a warning.']},
  {t:'Tobermory',by:'Saki, 1911',src:'Saki (H. H. Munro), "Tobermory", in The Chronicles of Clovis (London: John Lane, 1911); Project Gutenberg ebook 3688.',p:[
   'At a country house party a guest announces that the family cat, Tobermory, has been taught to talk. Tobermory is sent for.',
   '“Will you have some milk, Tobermory?” asked Lady Blemley in a rather strained voice.',
   '“I don’t mind if I do,” was the response, couched in a tone of even indifference.',
   '“I’m afraid I’ve spilt a good deal of it,” she said apologetically.',
   '“After all, it’s not my Axminster,” was Tobermory’s rejoinder.',
   'An Axminster is an expensive carpet. Tobermory then starts repeating what the guests have said about each other when they thought only a cat was listening.']},
  {t:'Mr Bloom’s Cat',by:'James Joyce, 1922',src:'James Joyce, Ulysses (Paris: Shakespeare and Company, 1922), episode 4; Project Gutenberg ebook 4300.',p:[
   'Ulysses is a very long novel about one day in Dublin. Early that morning Leopold Bloom is making breakfast, and the cat comes in. Joyce spells what the cat says three different ways.',
   '—Mkgnao!\n—O, there you are, Mr Bloom said, turning from the fire.',
   'Mr Bloom watched curiously, kindly the lithe black form. Clean to see: the gloss of her sleek hide, the white button under the butt of her tail, the green flashing eyes.',
   '—Milk for the pussens, he said.\n—Mrkgnao! the cat cried.',
   'They call them stupid. They understand what we say better than we understand them.',
   'Wonder what I look like to her. Height of a tower? No, she can jump me.']},
  {t:'Black Cat',by:'Rainer Maria Rilke, 1908',src:'Rainer Maria Rilke, "Schwarze Katze", in Der neuen Gedichte anderer Teil (Leipzig: Insel-Verlag, 1908), p. 53 of the 1918 printing; German as on German Wikisource. English made for the game from the German, line for line, without the rhyme.',p:[
   'A poem about what happens when you look at a black cat, and then the cat looks at you.',
   {o:'Ein Gespenst ist noch wie eine Stelle,\ndran dein Blick mit einem Klange stößt;',l:'de',e:'Even a ghost is like a place\nyour look bumps into with a sound;'},
   {o:'aber da an diesem schwarzen Felle\nwird dein stärkstes Schauen aufgelöst:',l:'de',e:'but there, on this black fur,\nyour hardest looking is dissolved:'},
   {o:'Doch auf einmal kehrt sie, wie geweckt,\nihr Gesicht und mitten in das deine:',l:'de',e:'But all at once, as if woken, she turns\nher face, and straight into yours:'},
   {o:'und da triffst du deinen Blick im geelen\nAmber ihrer runden Augensteine',l:'de',e:'and there you meet your own look,\nin the yellow amber of her round eye-stones,'},
   {o:'unerwartet wieder: eingeschlossen\nwie ein ausgestorbenes Insekt.',l:'de',e:'again, unexpected: shut inside\nlike an insect that died out long ago.'}]},
  {t:'I Am a Cat',by:'Natsume Sōseki, 1905',src:'Natsume Sōseki, Wagahai wa neko de aru (吾輩は猫である), serialised in Hototogisu from January 1905, opening lines; Japanese as on Aozora Bunko (card 789). English made for the game from the Japanese.',p:[
   'One of the most famous novels in Japan is told by a house cat with a very high opinion of itself and a low one of people. It begins like this.',
   {o:'吾輩は猫である。名前はまだ無い。',l:'ja',e:'I am a cat. As yet I have no name.'},
   {o:'どこで生れたかとんと見当がつかぬ。',l:'ja',e:'Where I was born, I have not the faintest idea.'},
   {o:'何でも薄暗いじめじめした所でニャーニャー泣いていた事だけは記憶している。',l:'ja',e:'All I remember is crying “nyaa, nyaa” in some dim, damp place.'},
   {o:'吾輩はここで始めて人間というものを見た。',l:'ja',e:'It was here that I first saw the thing called a human being.'},
   'The cat uses a grand old word for “I”, the kind a lord would use. The cat never does get a name.']}],
 proverbs:[
  {t:'Wasted on Them',by:'sayings from Japan, China and India',src:'Japanese: 猫に小判 (neko ni koban); Chinese: 對牛彈琴 (duì niú tán qín), from the Mouzi Lihuolun; Hindi: बंदर क्या जाने अदरक का स्वाद.',p:[
   {o:'猫に小判',l:'ja',e:'Gold coins to a cat.\n— Japan'},
   {o:'對牛彈琴',l:'zh-Hant',e:'Playing the lute to a cow.\n— China'},
   {o:'बंदर क्या जाने अदरक का स्वाद',l:'hi',e:'What does a monkey know of the taste of ginger?\n— India'}]},
  {t:'When the Big Ones Fight',by:'sayings from Korea and East Africa',src:'Korean: 고래 싸움에 새우 등 터진다; Swahili: Wapiganapo tembo, nyasi huumia.',p:[
   {o:'고래 싸움에 새우 등 터진다',l:'ko',e:'When whales fight, the shrimp’s back bursts.\n— Korea'},
   {o:'Wapiganapo tembo, nyasi huumia.',l:'sw',e:'When elephants fight, it is the grass that gets hurt.\n— Swahili'}]},
  {t:'Food First',by:'sayings from Japan, the Philippines and Turkey',src:'Japanese: 花より団子 (hana yori dango); Tagalog: Kapag may tiyaga, may nilaga; Turkish: Bir fincan kahvenin kırk yıl hatırı vardır.',p:[
   {o:'花より団子',l:'ja',e:'Dumplings over flowers. Said of people at a blossom-viewing picnic who came for the snacks.\n— Japan'},
   {o:'Kapag may tiyaga, may nilaga.',l:'tl',e:'Where there is patience, there is stew.\n— Tagalog, the Philippines'},
   {o:'Bir fincan kahvenin kırk yıl hatırı vardır.',l:'tr',e:'One cup of coffee is remembered for forty years.\n— Turkey'}]},
  {t:'The Old Man’s Horse',by:'a saying from China, with its story',src:'塞翁失馬，焉知非福, from the Huainanzi (2nd century BC), chapter 18 (人間訓).',p:[
   'An old man on the border lost his horse. The neighbors were sorry. “How do you know this isn’t good luck?” he said.',
   'The horse came back with a second, finer horse. The neighbors were glad. “How do you know this isn’t bad luck?”',
   'His son rode the new horse, fell and broke a leg. The neighbors were sorry again.',
   'Then war came, and every young man was sent to fight. The son, with his bad leg, stayed home.',
   {o:'塞翁失馬，焉知非福',l:'zh-Hant',e:'The old man on the border lost his horse. Who can say it isn’t good fortune?'}]},
  {t:'How It Looks from Here',by:'sayings from Arabic, Persian and Akan',src:'Arabic: القرد في عين أمه غزال; Persian: هر که بامش بیش، برفش بیشتر; Akan (Ghana): Sankofa, "Sɛ wo werɛ firi na wosan kɔfa a, yɛnkyiri".',p:[
   {o:'القرد في عين أمه غزال',l:'ar',e:'In its mother’s eye, the monkey is a gazelle.\n— Arabic'},
   {o:'هر که بامش بیش، برفش بیشتر',l:'fa',e:'The bigger your roof, the more snow on it.\n— Persian'},
   {o:'Sɛ wo werɛ firi na wosan kɔfa a, yɛnkyiri.',l:'ak',e:'It is not wrong to go back for what you forgot.\n— Akan, Ghana'}]}],
 letters:[
  {t:'Lovely Things',by:'retold from The Pillow Book, Japan, about 1000',src:'Sei Shōnagon, Makura no Sōshi: section 1 ("In spring, the dawn"); "Adorable things" (a child’s face drawn on a melon, a sparrow hopping closer when you chirp at it, tiny lotus leaves from a pond, and "anything small is lovely")',p:[
   'About a thousand years ago, Sei Shōnagon filled a notebook called a pillow book.',
   'It was full of lists: lovely things, annoying things, things that make the heart beat faster.',
   {o:'春はあけぼの。',l:'ja',e:'In spring, the notebook says, the dawn is best.'},
   {o:'夏は夜。秋は夕暮れ。冬はつとめて。',l:'ja',e:'In summer, the night. In autumn, the evening. In winter, the early morning.'},
   {o:'雀の子の、ねずなきするにをどりくる。',l:'ja',e:'Some lovely things: a sparrow hopping closer when you chirp at it.'},
   {o:'瓜にかきたるちごの顔。',l:'ja',e:'A child’s face drawn on a melon.'},
   {o:'蓮の浮葉のいとちひさきを、池よりとりあげたる。',l:'ja',e:'Tiny lotus leaves pulled from a pond.'},
   {o:'なにもなにも、ちひさきものはみなうつくし。',l:'ja',e:'Anything small, the notebook says, is lovely.'}]}, // Japanese: the 三巻本 text, in its old kana, as on manapedia.jp (うつくしきもの) and houkagonojisyushitsu.jp
  {t:'A Birthday Invitation',by:'Claudia Severa, about the year 100',src:'Vindolanda Tablet 291 (British Museum): Claudia Severa to Sulpicia Lepidina, about AD 100, at a Roman fort in northern Britain; most of it in a scribe’s hand, the closing lines in her own. Latin as transcribed in Tab. Vindol. II 291 (accent marks and brackets left out). English from the Latin.',p:[
   'This is a party invitation, written in ink on a slice of wood as thin as a postcard. It is 1,900 years old.',
   'It was found at a Roman army fort in the north of Britain. The commander’s wife at one fort is writing to her friend at the next.',
   {o:'iii Idus Septembres, soror, ad diem sollemnem natalem meum',l:'la',e:'On 11 September, sister, for my birthday party,'},
   {o:'rogo libenter facias ut venias ad nos',l:'la',e:'I ask you warmly to come to us.'},
   'A scribe wrote that part. Then she took the pen and added the ending herself.',
   {o:'sperabo te soror\nvale soror anima mea',l:'la',e:'I will be expecting you, sister. Goodbye, sister, my soul.'},
   'Those lines are some of the oldest handwriting by a woman in Latin that still exists.']},
  {t:'The Copper Complaint',by:'Nanni, about 1750 BC',src:'Clay tablet from Ur, about 1750 BC (British Museum 131236): Nanni to the merchant Ea-nasir, complaining about the grade of copper ingots and the treatment of his messenger; found with other letters of complaint in the house thought to be Ea-nasir’s.',p:[
   'The oldest complaint letter we have is about 3,750 years old. It is pressed into a lump of clay small enough to hold in one hand.',
   'A man named Nanni is writing to a copper merchant named Ea-nasir, in the city of Ur.',
   'Nanni had paid in advance for good copper. What arrived was poor, and Ea-nasir was rude to the messenger sent to fetch it.',
   'Nanni says he will not accept copper that is not fine quality, and that from now on he will pick out each bar himself, in his own yard.',
   'The letter was dug up in what seems to be Ea-nasir’s own house.',
   'It was not the only one. Other customers had written to complain too, and he had kept them all.']},
  {t:'Onfim’s Homework',by:'Onfim, about 1260',src:'Birch-bark documents nos. 199-210 and 331 from Novgorod, about 1240-1260, by a boy named Onfim, aged about six or seven: alphabet and syllable exercises, psalm phrases, drawings of riders and battles, a beast labeled "I am a wild beast", and "Greetings from Onfim to Danilo".',p:[
   'In the Russian city of Novgorod, people used to write notes on strips of birch bark, scratching the letters in with a point.',
   'The wet ground there kept hundreds of them from rotting. Seventeen belong to one boy, Onfim, who was about seven.',
   'They are his schoolwork from about the year 1260. He practiced his alphabet, forward, then in syllables.',
   'Then he got bored and drew on them: knights on horses, battles, himself as a hero with a spear.',
   'On one he drew a creature with a long neck and a curly tail and wrote beside it, “I am a wild beast.”',
   'Next to the beast he wrote, “Greetings from Onfim to Danilo.” Danilo was probably the boy at the next desk.']},
  {t:'Sorry About Last Night',by:'a model letter from Dunhuang, China, 856',src:'A manuscript of model letters from the Dunhuang caves dated 856 (British Library, Stein collection), with a letter of apology for drunken behavior and the host’s polite reply; retold, not quoted.',p:[
   'In a cave in western China, sealed up for nine hundred years, there was a book of letters to copy.',
   'It gave the correct words for every occasion. One of them is for the morning after you got drunk at someone’s dinner.',
   'The writer says that he drank too much yesterday and went past all limits, and that he did not know what he was saying.',
   'He says that when friends told him this morning what he had said, he wished the ground would swallow him.',
   'He promises to come and apologize in person.',
   'The book also has the host’s answer, to copy if you need it. It says, more or less, don’t worry about it.']}],
 recipes:[
  {t:'Moon-Viewing Dumplings',by:'a recipe from Japan',src:'Tsukimi dango: shiratamako (sweet rice flour) and water, rolled, boiled until they float, cooled in water; stacked in a pyramid for the autumn full moon (jūgoya) with susuki pampas grass',p:[
   'In Japan, on the autumn full moon, people make tsukimi dango to share with the moon.',
   'Mix sweet rice flour with water, a little at a time, until it feels as soft as an earlobe.',
   'Roll it into little balls, as round as the moon.',
   'Drop them into boiling water. When they float, give them two minutes more.',
   'Cool them in a bowl of cold water.',
   'Stack them in a little pyramid by the window, with a few stalks of pampas grass.',
   'Then look up and eat them slowly. The rabbit in the moon is making some too.']},
  {t:'Mint Tea',by:'a recipe from Morocco',src:'Moroccan mint tea (atay): green gunpowder tea rinsed first, fresh spearmint, sugar; poured from a height to make foam; offered to guests in small glasses, often three',p:[
   'In Morocco, a pot of mint tea is how you say welcome.',
   'Rinse a spoonful of green tea in the pot with a splash of hot water. Pour that out.',
   'Add boiling water, a big handful of fresh mint, and sugar.',
   'Let it steep for a few minutes.',
   'Now pour it into small glasses from high up, so it bubbles.',
   'The foam on top shows it was poured with care.',
   'A guest who can stay gets three glasses.']},
  {t:'Fairy Floss',by:'a recipe and a true story, 1897',src:'Cotton candy machine invented 1897 by William Morrison, a dentist, and John C. Wharton, a candy maker, in Nashville; sold as Fairy Floss at the 1904 St. Louis World’s Fair (about 68,000 boxes)',p:[
   'Machine-spun cotton candy began with a candy maker and, of all people, a dentist.',
   'In 1897, the two built a machine that spun hot sugar out through tiny holes.',
   'The sugar cooled in the air into threads finer than hair.',
   'They called it Fairy Floss.',
   'At the 1904 World’s Fair, they sold tens of thousands of boxes.',
   'The recipe is just sugar, and maybe a drop of color.',
   'The secret is the spinning.']},
  {t:'Mix-Mix',by:'a recipe from the Philippines',src:'Halo-halo ("mix-mix"): shaved ice and evaporated milk over sweetened beans, coconut gel, jackfruit, purple yam and more; traced to Japanese migrants’ mong-ya (sweet mung beans on shaved ice) stalls in Manila before the Second World War.',p:[
   'Halo-halo means “mix-mix”, which is also the only instruction.',
   'Into a tall glass go sweet red beans, chewy cubes of coconut jelly, strips of jackfruit and whatever else is in the house.',
   'Pack the glass to the top with shaved ice. Pour evaporated milk over it.',
   'On top goes a spoon of purple yam jam, a slice of caramel custard, or both.',
   'It began with Japanese shopkeepers in Manila about a hundred years ago, who sold sweet beans on shaved ice. Filipinos kept adding things.',
   'Now mix it all into a purple mess and eat it with a long spoon.']},
  {t:'Three Cups',by:'a custom from Ethiopia',src:'The Ethiopian and Eritrean coffee ceremony (buna): green beans roasted in a pan, the smoke wafted to guests, ground by hand, brewed in a clay jebena; three rounds, abol, tona and baraka; often served with popcorn.',p:[
   'Coffee comes from Ethiopia, and there it is not something you grab on the way out.',
   'The host starts with green beans and roasts them in a flat pan over coals while everyone talks.',
   'When they smoke, the pan is carried around so each guest can wave the smell toward their face.',
   'The beans are pounded and boiled in a round clay pot with a long neck.',
   'There are three rounds from the same grounds, each one weaker. They have names: abol, tona and baraka.',
   'The third is the blessing. It is rude to leave before it. There is usually popcorn.']},
  {t:'The Oldest Stew',by:'a recipe from Babylon, about 1750 BC',src:'Yale Babylonian Collection tablets YBC 4644, 8958 and 4648, about 1750 BC: about 25 stew recipes in Akkadian; tuh’u, a stew of lamb and beets with onion, leek, garlic, cumin, coriander and beer (Bottéro; Barjamovic et al., 2019).',p:[
   'The oldest recipes in the world are on three clay tablets from Babylon. They are about 3,750 years old.',
   'Most of them are stews. They are short, because they were written for cooks who already knew how.',
   'One is for a lamb and beet stew, as red as it sounds.',
   'Brown the lamb in fat. Add salt, beer, onion, and a leafy green.',
   'Add cumin and beets, and let it cook.',
   'At the end, crush leek and garlic together and stir them in. Scatter fresh coriander on top.',
   'People have cooked it from the tablet. They say it is good.']}],
 ghost:[
  {t:'The House Child',by:'told in Japan',src:'Zashiki-warashi, a house spirit of Iwate in northern Japan; Kunio Yanagita, Tōno Monogatari (1910), tales 17-18 (old houses have one; a house with one prospers; luck leaves when it is seen leaving); the footprints in the ashes are wider folk tradition.',p:[
   'In the north of Japan, some old houses have a zashiki-warashi.',
   'It is a house spirit that looks like a child of five or six.',
   'It patters about the guest room at night and leaves small footprints in the ashes of the fire.',
   'Nobody minds. A house with a zashiki-warashi has good luck.',
   'If it is ever seen leaving, the luck goes with it, and the family is soon poor.',
   'So people keep the guest room comfortable and leave out sweets.']},
  {t:'The Kapre',by:'told in the Philippines',src:'The kapre of Philippine folklore: a tall, dark, hairy giant that sits in large trees (balete, acacia, mango) smoking; it leads travelers astray, and turning one’s shirt inside out breaks the spell.',p:[
   'In the Philippines, if you see a small red glow high in a big old tree at night, do not go and look.',
   'It is the end of a cigar. The one smoking it is a kapre.',
   'A kapre is a giant, taller than the house, dark and hairy, who sits in the branches of balete and mango trees.',
   'Mostly a kapre just sits and smokes. Sometimes it takes a liking to a person and follows them through life.',
   'Its favorite trick is to make travelers walk in circles on a path they know well.',
   'If that happens, take off your shirt and put it back on inside out. Then you will find your way home.']},
  {t:'A Hundred Years Old',by:'told in Japan',src:'Tsukumogami (付喪神): tools that reach a hundred years gain a spirit (Tsukumogami-ki, Muromachi period); the year-end cleaning (susuharai) and memorial services for used needles (hari-kuyō) and dolls; kasa-obake, the umbrella with one eye and one leg.',p:[
   'In Japan, people say a tool that reaches its hundredth birthday comes alive.',
   'An old paper umbrella grows one eye and one leg, and hops. An old sandal runs about the house at night.',
   'A thing that was looked after turns out friendly. A thing that was thrown in a corner comes back to complain.',
   'So for centuries, households cleared out their old tools at the end of each year, before any could turn ninety-nine.',
   'Some things are still given a proper goodbye. Every February, tailors take their bent and broken needles to a temple.',
   'They stick them into a block of soft tofu, to thank them and let them rest.']},
  {t:'Dokkaebi',by:'told in Korea',src:'Dokkaebi (도깨비) of Korean folklore: not spirits of the dead; said to form from discarded household objects such as brooms; fond of buckwheat jelly (memil-muk), wrestling (ssireum) and tricks; carry a club (bangmangi) that produces what is asked for.',p:[
   'A dokkaebi is a Korean goblin. It was never a person. It starts out as some old thing thrown away, like a worn broom.',
   'Dokkaebi come out at night and stop travelers on the road. What they want is a wrestling match.',
   'They are very strong and not very clever. In the stories, people usually win by a trick.',
   'They love buckwheat jelly, songs and bets, and they cannot stand to owe anyone.',
   'Each one carries a club. Tap it on the ground and ask, and gold or dinner appears.',
   'In the morning, the traveler finds an arm wrapped tight around an old broomstick.']},
  {t:'The Hopping Ghost',by:'told in China',src:'Jiangshi (殭屍), the "stiff corpse" of Chinese folklore: hops with arms outstretched; stopped by a paper talisman on the forehead, sticky rice, or holding one’s breath; often linked to accounts of "corpse-driving" in western Hunan (Xiangxi).',p:[
   'The Chinese ghost called a jiangshi cannot walk. Its body is too stiff to bend.',
   'So it hops, with both arms held straight out in front.',
   'It finds people by their breath. If one comes close, hold yours.',
   'A strip of yellow paper with the right words on it, stuck to its forehead, stops it where it stands.',
   'Sticky rice thrown on the ground will also slow it down.',
   'One old explanation: families paid to have a relative who died far away carried home.',
   'The carriers walked at night with the body upright between bamboo poles. From a distance, it bobbed.']},
  {t:'Foxfire',by:'told in Japan',src:'Kitsunebi (狐火) and the fox’s wedding procession (kitsune no yomeiri); explanations: marsh gas burning in the air, and glowing fungi in rotting wood (the "foxfire" of Armillaria).',p:[
   'On damp nights, people have seen rows of small lights floating over the fields.',
   'In Japan they are kitsunebi, foxfire. They are lanterns carried by foxes walking to a wedding.',
   'A fox wedding is also why rain sometimes falls while the sun is shining.',
   'Follow the lights and they go out. Then they light again farther off.',
   'Some were probably swamp gas, which can catch and flicker in the air.',
   'Some may have been fungi. There are mushrooms that grow in rotting wood and glow green in the dark.']}],
 field:[
  {t:'The Garden Snail',by:'Field guide',src:'Cornu aspersum: eyes at the tips of the upper tentacles, which roll in when touched; the radula, with thousands of tiny teeth; mucus to glide on; an epiphragm of dried mucus to wait out dry weather',p:[
   'The garden snail carries its house wherever it goes.',
   'Its eyes are at the tips of its two long tentacles. Touch one, and it rolls back inside.',
   'A snail’s tongue is covered in thousands of tiny teeth, for scraping leaves.',
   'It glides on a ribbon of slime, which keeps it from getting scratched.',
   'In dry weather, it seals its doorway with a lid of dried slime and waits for rain.',
   'Look for snails after rain, on cool, gray mornings.']},
  {t:'The Dandelion',by:'Field guide',src:'Taraxacum officinale: from French dent de lion; a flower head of many small florets; closes at night and in dull weather; each seed has a pappus whose air flow forms a ring vortex above it (Cummins et al. 2018, Nature); seeds can travel many miles',p:[
   'The name dandelion comes from the French dent de lion: lion’s tooth, for its jagged leaves.',
   'Each yellow flower is really a crowd of tiny flowers packed together.',
   'It opens in the sun, and closes at night and on rainy days.',
   'Then it turns into a puffball of seeds, each with its own little parachute.',
   'Above each parachute, the air spins in a tiny ring that slows its fall.',
   'A good breeze can carry a seed a mile or more.']},
  {t:'Moss',by:'Field guide',src:'Mosses (Bryophyta): no true roots (rhizoids), no flowers or seeds, spread by spores; can dry out and revive within hours of wetting; Sphagnum peat moss holds up to about 20 times its dry weight in water; found on every continent, including Antarctica',p:[
   'Moss has no roots, no flowers and no seeds.',
   'It holds on with tiny threads and spreads by spores, as fine as dust.',
   'Many mosses can dry out completely and look dead.',
   'Add water, and within hours it turns green again.',
   'Peat moss can soak up about twenty times its own weight in water.',
   'Moss grows on every continent, even Antarctica.',
   'Look for it on the shady side of rocks and trees, wherever it stays damp.']},
  {t:'The Banana Slug',by:'Field guide',src:'Ariolimax (Pacific banana slug), coastal forests from California to Alaska: up to about 25 cm; breathes through a pneumostome on the right side of the mantle; mucus contains an anesthetic; feeds on fungi and leaf litter and spreads spores and seeds.',p:[
   'The banana slug lives in the wet forests of the Pacific coast, from California to Alaska.',
   'It is bright yellow, sometimes spotted like an old banana, and can grow as long as a pencil.',
   'It breathes through a single hole in its right side, which opens and closes.',
   'Its slime numbs the mouth of anything that tries to eat it. Raccoons roll them in dirt first.',
   'It eats mushrooms and dead leaves and leaves rich soil behind it.',
   'Look for one on the forest floor on a damp morning.']},
  {t:'The Slime Mold',by:'Field guide',src:'Physarum polycephalum: a single giant cell with many nuclei, no brain or nerves; finds the shortest path through a maze (Nakagaki et al., Nature, 2000); connected oat flakes laid out as cities around Tokyo with a network like the rail system (Tero et al., Science, 2010).',p:[
   'A slime mold is a yellow smear on a rotting log. It is not a plant, an animal or a fungus.',
   'The whole thing is one single cell, sometimes as big as a dinner plate.',
   'It creeps along at about a thumb’s width an hour, looking for food.',
   'It has no brain. Scientists put one in a maze with food at both ends, and it found the shortest way through.',
   'Others laid out oat flakes on a map where the cities around Tokyo are.',
   'The slime mold joined them up with a web of tubes. It looked very much like the real Tokyo train map.']},
  {t:'The Pill Bug',by:'Field guide',src:'Armadillidium vulgare: a land-living crustacean (isopod); breathes with gill-like pleopods that must stay moist; conglobation; females carry eggs in a brood pouch; individuals infected with an iridovirus turn blue.',p:[
   'The pill bug under your flowerpot is not an insect. It is a crustacean, a cousin of crabs and shrimp.',
   'It still breathes with gills, so it has to stay damp. That is why it hides under things.',
   'When it is scared it rolls into a ball, armor out.',
   'A mother carries her eggs in a pouch on her belly, like a kangaroo.',
   'Once in a while you may find a bright blue one. It has caught a virus that forms tiny crystals under the shell.',
   'Turn over a stone or a log, and put it back the way you found it.']}],
 /* TWO MORE BOOKS, New poems and Small strange things. Five were made; three (The moderns, Detective stories, Odd novels) were taken out the same day: "forget most of the new books. they are formatted poorly and they don't read very well", "i like the old ones better". They were excerpts from longer works; these two hold whole short pieces. (Jackie, Nov 27: "i feel like our library is missing sooo much good stuff esp stuff that's recently public domain
    the modernists and detective stories virginia woolf and stuff i don't even know about"; shown a list of six, "All six").
    These are well-known writers, which the first twelve books avoid; she asked for them. Every quoted page is word for word from
    the edition named in src (a Project Gutenberg transcription of it, read on Nov 27, 2026), with the printer's italics dropped.
    Everything here was first published in 1930 or earlier, so it is free to use in the United States. Several of these writers
    died after 1955 and are still in copyright in Britain and Europe. */
 poems:[
  {t:'The Negro Speaks of Rivers',by:'Langston Hughes, 1921',src:'Langston Hughes, "The Negro Speaks of Rivers" (The Crisis, June 1921), as printed in The Weary Blues (New York: Alfred A. Knopf, 1926); Project Gutenberg ebook 74745.',p:[
   'Langston Hughes was eighteen, on a train crossing the Mississippi at sunset, when he wrote this on the back of an envelope.',
   'I’ve known rivers:\nI’ve known rivers ancient as the world and older than the flow of human blood in human veins.',
   'My soul has grown deep like the rivers.',
   'I bathed in the Euphrates when dawns were young.\nI built my hut near the Congo and it lulled me to sleep.',
   'I looked upon the Nile and raised the pyramids above it.',
   'I’ve known rivers:\nAncient, dusky rivers.']},
  {t:'Thirteen Ways of Looking at a Blackbird',by:'Wallace Stevens, 1917',src:'Wallace Stevens, "Thirteen Ways of Looking at a Blackbird" (Others, 1917), as printed in Harmonium (New York: Alfred A. Knopf, 1923), sections I, II, V and XIII; Project Gutenberg ebook 78743.',p:[
   'Wallace Stevens worked at an insurance company all his life and made up poems on the walk to the office. This one has thirteen parts. Here are four.',
   'Among twenty snowy mountains,\nThe only moving thing\nWas the eye of the black bird.',
   'I was of three minds,\nLike a tree\nIn which there are three blackbirds.',
   'I do not know which to prefer,\nThe beauty of inflections\nOr the beauty of innuendoes,\nThe blackbird whistling\nOr just after.',
   'It was evening all afternoon.\nIt was snowing\nAnd it was going to snow.\nThe blackbird sat\nIn the cedar-limbs.']},
  {t:'Oread',by:'H. D., 1914',src:'H. D. (Hilda Doolittle), "Oread" (first printed 1914), as printed in Some Imagist Poets: An Anthology (Boston: Houghton Mifflin, 1915); Project Gutenberg ebook 30276.',p:[
   'An oread is a mountain spirit. This one is talking to the sea, and cannot tell the waves from the pine trees. That is the whole poem.',
   'Whirl up, sea—\nWhirl your pointed pines,\nSplash your great pines\nOn our rocks,',
   'Hurl your green over us,\nCover us with your pools of fir.',
   'Hilda Doolittle signed her poems with her initials. Six lines made her famous.']},
  {t:'Poetry',by:'Marianne Moore, 1919',src:'Marianne Moore, "Poetry" (Others, July 1919), as printed in Poems (London: The Egoist Press, 1921); Project Gutenberg ebook 62833.',p:[
   'A poem about poetry, by a poet who begins by saying she does not care for it either.',
   'I too, dislike it: there are things that are important beyond all this fiddle.',
   'Reading it, however, with a perfect contempt for it, one discovers that there is in it after all, a place for the genuine.',
   'Hands that can grasp, eyes\nthat can dilate, hair that can rise\nif it must,',
   'Marianne Moore kept rewriting this poem for fifty years. The last version is three lines long.']},
  {t:'First Fig',by:'Edna St. Vincent Millay, 1920',src:'Edna St. Vincent Millay, "First Fig" and "Second Fig", in A Few Figs from Thistles (New York: Frank Shay, 1920); Project Gutenberg ebook 4399.',p:[
   'Two very short poems that open the same book. Half of New York could recite the first one.',
   'My candle burns at both ends;\nIt will not last the night;\nBut ah, my foes, and oh, my friends—\nIt gives a lovely light!',
   'Safe upon the solid rock the ugly houses stand:\nCome and see my shining palace built upon the sand!',
   'The saying “burning the candle at both ends” was already old. After this poem it sounded like a good idea.']},
  {t:'The Panther',by:'Rainer Maria Rilke, 1907',src:'Rainer Maria Rilke, "Der Panther. Im Jardin des Plantes, Paris", in Neue Gedichte (Leipzig: Insel-Verlag, 1907), p. 37; German as proofread on German Wikisource from that edition. English made for the game from the German, line for line, without the rhyme.',p:[
   'The sculptor Rodin told the young poet Rilke to go to the zoo in Paris and look at one animal until he could really see it. Rilke went and looked at the panther.',
   {o:'Sein Blick ist vom Vorübergehn der Stäbe\nso müd geworden, daß er nichts mehr hält.',l:'de',e:'His gaze, from the bars going past,\nhas grown so tired that it holds nothing any more.'},
   {o:'Ihm ist, als ob es tausend Stäbe gäbe\nund hinter tausend Stäben keine Welt.',l:'de',e:'To him it is as if there were a thousand bars\nand behind a thousand bars no world.'},
   {o:'Nur manchmal schiebt der Vorhang der Pupille\nsich lautlos auf –. Dann geht ein Bild hinein,',l:'de',e:'Only sometimes the curtain of the pupil\nslides open without a sound. Then a picture goes in,'},
   {o:'geht durch der Glieder angespannte Stille –\nund hört im Herzen auf zu sein.',l:'de',e:'goes through the tensed stillness of the limbs\nand in the heart stops being.'}]},
  {t:'Ithaka',by:'C. P. Cavafy, 1911',src:'C. P. Cavafy, "Ιθάκη", written 1910, first printed 1911 (Grammata, Alexandria); Greek as on Greek Wikisource. English made for the game from the Greek.',p:[
   'Odysseus took ten years to sail home to the island of Ithaka. Cavafy, a Greek poet who lived in Egypt, wrote this to anyone setting out for anywhere.',
   {o:'Σα βγεις στον πηγαιμό για την Ιθάκη,\nνα εύχεσαι νάναι μακρύς ο δρόμος,',l:'el',e:'When you set out on the way to Ithaka,\nwish for the road to be long,'},
   {o:'γεμάτος περιπέτειες, γεμάτος γνώσεις.',l:'el',e:'full of adventures, full of things to learn.'},
   {o:'Πάντα στον νου σου νάχεις την Ιθάκη.\nΤο φθάσιμον εκεί είν\' ο προορισμός σου.',l:'el',e:'Keep Ithaka always in your mind.\nArriving there is what you are bound for.'},
   {o:'Αλλά μη βιάζεις το ταξίδι διόλου.',l:'el',e:'But do not hurry the journey at all.'},
   {o:'Η Ιθάκη σ\' έδωσε το ωραίο ταξίδι.\nΧωρίς αυτήν δεν θάβγαινες στον δρόμο.',l:'el',e:'Ithaka gave you the beautiful journey.\nWithout her you would not have set out.'},
   {o:'Αλλο δεν έχει να σε δώσει πια.',l:'el',e:'She has nothing else to give you now.'}]}],
 /* SMALL STRANGE THINGS, the fifth of the new books (Nov 27): very short forms. */
 small:[
  {t:'Stray Birds',by:'Rabindranath Tagore, 1916',src:'Rabindranath Tagore, Stray Birds (New York: Macmillan, 1916), numbers 1, 6, 18 and 43, written in English by the author; Project Gutenberg ebook 6524.',p:[
   'Rabindranath Tagore wrote in Bengali and won the Nobel Prize. In Japan people kept asking him to write something on their fans.',
   'These short sayings came of it. He wrote them in English himself.',
   'Stray birds of summer come to my window to sing and fly away.',
   'And yellow leaves of autumn, which have no songs, flutter and fall there with a sigh.',
   'If you shed tears when you miss the sun, you also miss the stars.',
   'What you are you do not see, what you see is your shadow.',
   'The fish in the water is silent, the animal on the earth is noisy, the bird in the air is singing,',
   'But Man has in him the silence of the sea, the noise of the earth and the music of the air.']},
  {t:'Natural Histories',by:'Jules Renard, 1896',src:'Jules Renard, Histoires naturelles (first edition Paris: Flammarion, 1896; these pieces from the enlarged editions of 1899 to 1904); French as in Project Gutenberg ebook 44255. English made for the game from the French.',p:[
   'Jules Renard grew up on a farm in France. He described animals in as few words as he could, sometimes one line each.',
   {o:'LE PAPILLON\nCe billet doux plié en deux cherche une adresse de fleurs.',l:'fr',e:'THE BUTTERFLY\nThis love letter folded in two is looking for a flower’s address.'},
   {o:'LA PUCE\nUn grain de tabac à ressort.',l:'fr',e:'THE FLEA\nA grain of tobacco on a spring.'},
   {o:'LE VER\nEn voilà un qui s\'allonge comme une belle nouille.',l:'fr',e:'THE WORM\nNow here is one who stretches out like a fine noodle.'},
   {o:'LES FOURMIS\nChacune d\'elle ressemble au chiffre 3.\nEt il y en a! il y en a!',l:'fr',e:'THE ANTS\nEach of them looks like the number 3.\nAnd there are so many! so many!'},
   {o:'LA PIE\nElle était toute noire; mais elle a passé l\'hiver dernier aux champs et il lui reste de la neige.',l:'fr',e:'THE MAGPIE\nShe was all black; but she spent last winter in the fields and still has some snow on her.'}]},
  {t:'Incantation by Laughter',by:'Velimir Khlebnikov, 1910',src:'Velimir Khlebnikov, "Заклятие смехом", written 1908 to 1909, first printed in Studiya impressionistov (St Petersburg, 1910); Russian as on Russian Wikisource (from Tvoreniya, Moscow, 1986). The English is an explanation, not a translation.',p:[
   'A Russian poet took one word, “smekh”, which means laughter, and built a whole poem by adding beginnings and endings to it. Most of these words had never existed before.',
   {o:'О, рассмейтесь, смехачи!\nО, засмейтесь, смехачи!',l:'ru',e:'O, laugh it out, you laughers!\nO, laugh it up, you laughers!'},
   {o:'Смейево, смейево,\nУсмей, осмей, смешики, смешики,\nСмеюнчики, смеюнчики.',l:'ru',e:'Laughdom, laughdom,\nlaugh off, laugh at, laughlets, laughlets,\nlaugherlings, laugherlings.'},
   'It cannot really be translated. Read the left-hand page aloud: smey, smey, smey. It sounds like what it is about.']}]};

// the pages of a read as the open book shows them: the title page first
/* FACING PAGES (Jackie, Nov 27: "for books we read; have translations be like, the original language on the left page and the
   translation on the right"). The open book shows two pages at a time, the title on the first left page. A page that carries
   its original words becomes two: the original alone on a left page, with the name of its language at the foot, and the English
   alone on the right page facing it. Where that would start on a right page, a printer's flower fills the right page first,
   as a book does to bring a new piece onto a fresh opening. The same flower closes a read that ends on a left page. */
const LANG_NAMES={ko:'Korean',vi:'Vietnamese',bn:'Bengali',ja:'Japanese',ar:'Arabic',sga:'Old Irish',la:'Latin',hi:'Hindi',ak:'Akan',fa:'Persian','zh-Hant':'Chinese',sw:'Swahili',tl:'Tagalog',tr:'Turkish',fr:'French',de:'German',ru:'Russian',el:'Greek'};
function readPages(s){if(!s)return [];const P=[{t:s.t,by:s.by}],L=s.p;for(let i=0;i<L.length;i++){const pg=L[i];if(pg&&typeof pg==='object'&&pg.o){if(P.length%2)P.push({orn:1});P.push({o:pg.o,l:pg.l});
  if(pg.e)P.push({e:pg.e,l:pg.l});else if(typeof L[i+1]==='string')P.push(L[++i]);else P.push({orn:1});}else P.push(pg);}if(P.length%2)P.push({orn:1}); /* a read that ends on a left page has the flower on the last right page, so no page is left bare */return P;} // an original with no English of its own (Khichuri) is faced by the page that follows it, which is its English
/* Which read comes next for a book. st.shelf[book] is the order still to come (saved); when it runs out it is shuffled again,
   never starting with the one just read. */
function nextRead(book){const all=STORIES[book]||[];if(!all.length)return null;st.shelf=st.shelf||{};st.shelfLast=st.shelfLast||{};
 let q=(st.shelf[book]||[]).filter(i=>i>=0&&i<all.length);
 if(!q.length){q=all.map((_,i)=>i);for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}
  if(q.length>1&&q[0]===st.shelfLast[book])q.push(q.shift());}
 const i=q.shift();st.shelf[book]=q;st.shelfLast[book]=i;
 st.shelfHist=st.shelfHist||{};const h=st.shelfHist[book]=(st.shelfHist[book]||[]).concat(i).slice(-30);return all[i];} // the last 30, for flipping back
// the read that came before this one in its book (flipping back from a title page), or null at the very first
function prevRead(book,s){const all=STORIES[book]||[],h=((st.shelfHist||{})[book]||[]).filter(i=>i>=0&&i<all.length),at=h.lastIndexOf(all.indexOf(s));return at>0?all[h[at-1]]:null;}

;/* ======== js/room.js ======== */
'use strict';
/* Room: room pictures, seasons, curtains, lamps, light & time of day, spots, hotspots, and drawing each frame. */
/* THE ROOM (Jackie, Nov 18): one picture of the room, drawn once in daylight with every lamp off (room2.png; its window panes are
   see-through). Each thing you can touch is its own picture (obj_*.png), placed on top. Golden hour, night, the lamps and shut
   curtains are light worked out here from that one picture (RULES 1: light itself may blend), so every thing in the room is lit the
   same way whatever state it is in. tools/room_build.py makes the pictures from art_src/room2/. */
const ROOM2=img('room2.png'),CURT2=img('curtains2.png');
const OBJ={};'frame frame_tilt frame_blink frame_glow cup coin trunk_open ball1 ball2 ball3 ball4 ball5 moon1 moon2 moon3 moon4 moon5 moon3w moon4w nocrate bass bass_bed cup_open'.split(' ').forEach(n=>OBJ[n]=img('obj_'+n+'.png'));
/* Almost everything is painted into the room (Jackie, Nov 18). These few are their own pictures, drawn on top: the cat's framed picture in the bookcase (the wind-up cat
   painted into the room is taken out of its cubby, and the frame stands there), the cup you carry, and the faces that change: the moon dial's phase, the crystal
   ball's mist, the trunk's lifted lid. Each has its name, the picture it shows right now (none = nothing drawn), and where the
   middle of its bottom edge rests. */
/* THE CRYSTAL BALL AND THE FRAMED CAT TRADED PLACES (Jackie, Nov 27: "i do want the crystal ball and framed cat to trade places"): the frame stands on the right-hand bookcase's top shelf and the ball in the left-hand bookcase's cubby. The ball used to be painted into the room's picture; tools/ball_swap.py lifted it out as obj_ball1.png */
const THINGS=[{n:'frame',x:1561,y:300,pic:()=>typeof decorInCubby==='function'&&decorInCubby()?null:typeof framePic==='function'?framePic():'frame'},{n:'cup',x:982,y:620,pic:()=>null}, /* no cup stands under the taps: it appears in your hand when you tap the water cooler (Jackie, Nov 25) */
 
 {n:'moon',x:1355,y:367,pic:()=>moonDialPic()},{n:'ball',x:97,y:438,pic:()=>ballPic()},{n:'trunk',x:1562,y:479,pic:()=>thingOpen('trunk')?'trunk_open':null},
 {n:'cupboard',x:1563,y:738,pic:()=>typeof cubIsOpen==='function'&&cubIsOpen()?'cup_open':null},
 {n:'nocrate',x:338,y:786,pic:()=>bassinetOut()?'nocrate':null},{n:'bass',x:338,y:778,pic:()=>bassinetOut()?(bassAsleep()?'bass_bed':'bass'):null}];
const thingBy=n=>THINGS.find(t=>t.n===n);
/* THE BASSINET (Jackie, Nov 23): while a monster is young (a seed, a sprout or a kid) the bassinet stands where the milk crate does, and
   the crate comes back when nobody is young any more. It is seen from the front, its hood at the back, so whoever sits in it is framed by the hood. A young one sits in it as it would on the crate; when the one in it is asleep
   its blanket is up. A teen or adult already sitting on the crate keeps the crate, and so does the cat asleep on it. */
const isYoung=q=>q.stage>=0&&q.stage<6;
function bassinetOut(){if(typeof st==='undefined'||!st.started)return false;const P=allRaw();if(!P.some(isYoung))return false;
 if(P.some(q=>q.stage>=6&&q.perch==='crate'))return false;return !(typeof cat!=='undefined'&&cat.spot==='crate'&&cat.state==='sleep');}
const bassIn=q=>isYoung(q)&&(q.stage<4?(q.place||{}).seed==='crate':q.perch==='crate')&&!(drag.on&&drag.id===q.id); // sitting in it right now
function bassAsleep(){return allRaw().some(q=>bassIn(q)&&(q.nap>0||st.night));}
const CAT_BED_FRONT=[1462,838,208,98],CAT_BED_HOLLOW=[1562,838,64,22]; // the cat bed's front rim: the lower half of the bed, outside the oval of its hollow
const BASS_FRONT=[[236,619,206,159]],BASS_FRONT_BED=[[236,619,206,159]]; /* from the dark line along the top of the cream mattress down (Jackie: "the black line above the cream in the bassinet should be where the monster pops up from"; it was from the rail down): a monster in the bassinet is behind the mattress, under the hood, with just its face showing (Jackie, Nov 27: "deep behind the white part but below the lowest arch of the bassinet like just a little face poking up") */ // its front rail (and the blanket's top edge), drawn again over whoever sits in it
// a thing that opens (the jar's lid, the lockbox, the trunk, the viewer's lever) stays open for a moment after a tap
const thingOpenT={};function thingOpen(n){return (thingOpenT[n]||0)>performance.now();}function openThing(n,ms=900){thingOpenT[n]=performance.now()+ms;}
function thingMoving(n){const p=typeof FP!=='undefined'&&FP.find(q=>q.thing===n);return !!(p&&(Math.round(p.ox)||Math.round(p.oy)));} // bouncing: its own picture is drawn moved (js/fidgets.js)
function moonDialPic(){const ahead=typeof moonDialAt==='function'?moonDialAt():null,f=typeof moonAge==='function'?moonAge(ahead??undefined)/MOON_MONTH:0; // tonight's moon, or the night the dial has been turned on to (js/fidgets.js) // the five drawn faces: waning crescent, full, gibbous, quarter, waxing crescent
 /* Jackie, Nov 26: "the moon in the window should match the moon in the spinning thing". The window's moon is the true one (lit on the
    right while it grows, on the left while it shrinks). The dial's faces were handed out without regard to side, so a growing moon
    could show lit on the left. Now each face is used for the side it is drawn lit on: moon1 the young crescent (lit right), moon5
    the old crescent (lit left), moon4 and moon3 the last quarter and shrinking gibbous as drawn (lit left), and their mirror
    images moon4w and moon3w for the first quarter and growing gibbous. */
 return f<.2?'moon1':f<.32?'moon4w':f<.44?'moon3w':f<.56?'moon2':f<.7?'moon3':f<.82?'moon4':'moon5';}
function ballPic(){const f=typeof ballFrame==='function'?ballFrame():1;if(f<=1)return 'ball1';if(typeof ballEyesOn==='function'&&ballEyesOn())return ballEyesPic();const t=typeof ballTint==='function'?ballTint():null;return t?ballTinted(f,t):'ball'+f;} // the crystal ball's mist (js/fidgets.js); clear = the ball as painted
function thingBox(t){const n=t.pic(),im=n&&OBJ[n];if(!im||!ok(im))return null;return {x:t.x-Math.round(im.naturalWidth/2),y:t.y-im.naturalHeight,w:im.naturalWidth,h:im.naturalHeight,im};}
const roomReady=()=>ok(ROOM2);
const mkCv=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return c;};
// the room in daylight with everything in its place: redrawn only when a thing changes its picture
let dayCv=null,dayKey='';
function sceneDay(){if(!roomReady())return null;const key=THINGS.map(t=>thingMoving(t.n)?'~':t.pic()||'-').join(',')+'|'+Object.values(OBJ).filter(ok).length;if(dayCv&&key===dayKey)return dayCv;
 dayCv=dayCv||mkCv();dayKey=key;const x=dayCv.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(ROOM2,0,0);
 for(const t of THINGS){if(thingMoving(t.n))continue;const b=thingBox(t);if(b)x.drawImage(b.im,b.x,b.y);}dayCv.src='day|'+key;return dayCv;}
/* THE LIGHT. Each time of day is one flat tint over the whole room. A lamp that is on gives back the daytime colours, a little
   warmer: strongest by the lamp and fading smoothly away, and a little over the whole room; its shade glows. Shut curtains dim the daytime enough that a lamp shows. */
const GRADE={day:null,golden:'rgb(255,206,158)',night:'rgb(92,104,178)'},GRADE_SHUT={day:'rgb(200,194,190)',golden:'rgb(232,190,150)',night:'rgb(86,98,170)'};
const LAMP_K={day:.0,golden:.55,night:1}; // how much a lamp's glow shows: nothing to add in daylight
const LAMP_K_SHUT={day:.8,golden:.75,night:1}; // with the curtains shut the room is dimmer by day, so a lamp shows then too (Jackie, Nov 26: "When I turn on lights during the day and with blinds closed ... They turn on but don't change anything")
const LAMP_ROOM=.2,LAMP_ROOM_MAX=.5,LAMP_REACH=2.1,LAMP_FALL=[[0,.95],[.18,.86],[.4,.56],[.65,.26],[.85,.08],[1,0]],LAMP_WARM='rgb(255,240,214)',lampCv=[]; // each lamp's lift to the whole room and its cap; how far its own light reaches (times its radius) and how it fades; the warmth of lamp light
const GLOWS={lamp:{x:236,y:600,r:400,shade:[231,360,97,112],seed:[230,360]},desk:{x:1320,y:610,r:350,shade:[1318,446,50,44]},wall:{x:980,y:400,r:300,shade:[980,207,58,37],seed:[980,205]}}; // key = the lamp's on/off field in the save
function lampsKey(){return LAMPS.map(p=>lampOn(p)?'1':'0').join('');}
const litCvs=new Map();
// any whole-room layer (the room itself, the closed curtains) lit for right now
function litLayer(name,src,srcKey){if(!src)return null;const tk=timeKey(),shut=st.curtain==='closed'&&curK>.5,key=srcKey+'|'+tk+'|'+lampsKey()+'|'+(shut?1:0);let e=litCvs.get(name);
 if(e&&e.key===key)return e.c;const c=e?e.c:mkCv(),x=c.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);x.drawImage(src,0,0);
 const tint=(shut?GRADE_SHUT:GRADE)[tk];if(tint){x.globalCompositeOperation='multiply';x.fillStyle=tint;x.fillRect(0,0,W,H);}
 /* LAMP LIGHT (Jackie, Nov 25: "Lighting is not smooth and looks super weird. Entire room is not lit at night at all"). A lamp that is on
    does two things. It lifts the whole room a little toward its daytime colours, and more with each lamp, so a room with its lamps on is a
    lit room. And around the lamp itself the light is strongest and fades away smoothly with distance (RULES 1: light itself may blend):
    no rings and no edge. The light is a mask (how lit each bit of the room is) and the warm daytime room is laid over the night room through it. */
 const k=(shut?LAMP_K_SHUT:LAMP_K)[tk],on=LAMPS.filter(p=>lampOn(p)&&GLOWS[p.key]);
 if(k>0&&on.length){const mk=lampCv[0]=lampCv[0]||mkCv(),mx=mk.getContext('2d');mx.globalCompositeOperation='source-over';mx.clearRect(0,0,W,H);
  mx.globalAlpha=1;mx.fillStyle='rgba(255,255,255,'+(k*Math.min(LAMP_ROOM_MAX,LAMP_ROOM*on.length)).toFixed(3)+')';mx.fillRect(0,0,W,H);
  for(const p of on){const G=GLOWS[p.key],R=G.r*LAMP_REACH,gr=mx.createRadialGradient(G.x,G.y,0,G.x,G.y,R);
   for(const[at,a]of LAMP_FALL)gr.addColorStop(at,'rgba(255,255,255,'+(a*k).toFixed(3)+')');mx.fillStyle=gr;mx.fillRect(G.x-R,G.y-R,R*2,R*2);}
  const wm=lampCv[1]=lampCv[1]||mkCv(),wx=wm.getContext('2d');wx.globalCompositeOperation='source-over';wx.globalAlpha=1;wx.clearRect(0,0,W,H);wx.drawImage(src,0,0);
  wx.globalCompositeOperation='multiply';wx.fillStyle=LAMP_WARM;wx.fillRect(0,0,W,H);wx.globalCompositeOperation='destination-in';wx.drawImage(mk,0,0);wx.globalCompositeOperation='source-over';
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(wm,0,0);}
 for(const p of on){const G=GLOWS[p.key],sm=name==='room'?shadeMask(p.key,src):null;if(sm){const[sx,sy,sw,sh]=G.shade;x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(sm.day,sx-sw,sy-sh);
   x.globalCompositeOperation='lighter';x.globalAlpha=tk==='day'?.14:.24;x.drawImage(sm.warm,sx-sw,sy-sh);x.globalAlpha=1;}}
 x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(src,0,0);x.globalCompositeOperation='source-over'; // only the layer's own pixels: the window panes stay see-through
 c.src=name+'|'+key;litCvs.set(name,{key,c});return c;}
// a lamp's shade alone (its pale pixels inside GLOWS.shade), in daylight colours and as a flat warm shape to brighten it with: made once per lamp
const shadeMasks={};
function shadeMask(k,src){if(shadeMasks[k])return shadeMasks[k];const G=GLOWS[k],[sx,sy,sw,sh]=G.shade,w=sw*2,h=sh*2,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const day=mk(),dx=day.getContext('2d');dx.drawImage(src,sx-sw,sy-sh,w,h,0,0,w,h);let d;try{d=dx.getImageData(0,0,w,h);}catch(e){return null;}const D=d.data;
 /* WHICH PIXELS ARE THE SHADE (Jackie, Nov 25: the floor lamp's glow ran onto the curtain beside it, and the wall lamp's lower corners stayed dim).
    Where a lamp names a point inside its shade (seed), the shade is everything reached from there without crossing its dark outline, so it is
    the whole shade whatever its shape and never what is next to it. Without one (or if that spills out), it is the oval, as before. */
 let inside=null;if(G.seed){const open=o=>D[o+3]>0&&D[o]+D[o+1]+D[o+2]>300,m=new Uint8Array(w*h),q=[(G.seed[1]-(sy-sh))*w+(G.seed[0]-(sx-sw))];let n=0;
  while(q.length){const i=q.pop();if(i<0||i>=w*h||m[i]||!open(i*4))continue;m[i]=1;n++;const xx=i%w;if(xx>0)q.push(i-1);if(xx<w-1)q.push(i+1);q.push(i-w,i+w);}
  if(n>50&&n<w*h*.8)inside=m;}
 let whole=null;if(inside){whole=mk();const hx=whole.getContext('2d'),hd=hx.createImageData(w,h);for(let i=0;i<w*h;i++){let on=0;const xx=i%w,yy=(i-xx)/w;for(let b=-3;b<=3&&!on;b++)for(let a=-3;a<=3;a++){const x2=xx+a,y2=yy+b;if(x2>=0&&x2<w&&y2>=0&&y2<h&&inside[y2*w+x2]){on=1;break;}}hd.data[i*4+3]=on?255:0;}hx.putImageData(hd,0,0);} // the shade with its outline: everything within 3 px of its inside
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,inS=inside?inside[j*w+i]:((i-sw)/sw)**2+((j-sh)/sh)**2<=1,pale=D[o]>200&&D[o+1]>170&&D[o+2]>90;if(!(inS&&pale))D[o+3]=0;}
 dx.putImageData(d,0,0);const warm=mk(),wx=warm.getContext('2d');wx.drawImage(day,0,0);wx.globalCompositeOperation='source-in';wx.fillStyle='rgb(255,214,140)';wx.fillRect(0,0,w,h);
 return shadeMasks[k]={day,warm,whole};}
// a lamp's whole shade cut out of the room as it is lit now, for its idle nudge (js/fidgets.js): {c, x, y}
const shadePieces=new Map();
function shadePiece(k,src){const d=sceneDay(),sm=d&&shadeMask(k,d);if(!sm||!sm.whole)return null;const key=k+'|'+src.src;let p=shadePieces.get(key);if(p)return p;const[sx,sy,sw,sh]=GLOWS[k].shade,c=document.createElement('canvas');c.width=sw*2;c.height=sh*2;
 const x=c.getContext('2d');x.drawImage(sm.whole,0,0);x.globalCompositeOperation='source-in';x.drawImage(src,sx-sw,sy-sh,sw*2,sh*2,0,0,sw*2,sh*2);if(shadePieces.size>40)shadePieces.clear();p={c,x:sx-sw,y:sy-sh};shadePieces.set(key,p);return p;}
function sceneLit(){const d=sceneDay();return d?litLayer('room',d,dayKey):null;}
/* THE WINDOW: what is outside is drawn first, the room goes over it, and the view shows through the panes. One daytime picture per
   season (view_*.png, Jackie's, Nov 18). At golden hour and at night the sky is a flat sunset or night colour and the tree is
   tinted to match; at night tonight's moon is drawn in the clear sky to the right of the tree (js/moon.js). */
const PANES={x:316,y:170,w:256,h:334},SKY={day:'#8fc8ee',golden:'#f6a65c',night:'#0b1640'},VIEW_TINT={golden:'rgb(255,196,140)',night:'rgb(92,104,176)'};
const VIEWS_OUT={},VIEWS_FG={};['spring','summer','autumn','winter'].forEach(n=>{VIEWS_OUT[n]=img('view_'+n+'.png');VIEWS_FG[n]=img('viewfg_'+n+'.png');}); // viewfg: the same view with its sky taken out (tools/room_build.py)
const viewCvs=new Map();
// the tree (and any clouds) tinted for golden hour or night: only its own pixels, made once per season and time
function viewTinted(season,tk){const im=VIEWS_FG[season];if(!ok(im))return null;const key=season+tk;let c=viewCvs.get(key);if(c)return c;c=document.createElement('canvas');c.width=PANES.w;c.height=PANES.h;const x=c.getContext('2d');
 x.drawImage(im,0,0);x.globalCompositeOperation='multiply';x.fillStyle=VIEW_TINT[tk];x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);viewCvs.set(key,c);return c;}
function drawWindowView(tk){const s=seasonNow(),v=VIEWS_OUT[s];g.fillStyle=SKY[tk];g.fillRect(PANES.x,PANES.y,PANES.w,PANES.h);
 if(tk==='day'){if(ok(v))g.drawImage(v,PANES.x,PANES.y);return;} // daytime: the picture as drawn, its own sky
 if(tk==='night')drawMoon(tk,s); // the moon is behind the tree
 const t=viewTinted(s,tk);if(t)g.drawImage(t,PANES.x,PANES.y);}
function timeKey(){if(st.night)return 'night';const p=phase(st.dayT);return p==='golden hour'||p==='dusk'?'golden':p==='night'?'night':'day';}
let SEASON_OVERRIDE=null; // debug: force a season (window and seasonal items); null = from the calendar
function seasonNow(){if(SEASON_OVERRIDE)return SEASON_OVERRIDE;const m=nowDate().getMonth();return m>=2&&m<=4?'spring':m>=5&&m<=7?'summer':m>=8&&m<=10?'autumn':'winter';}
const CURT_L=244,CURT_R=648,CURT_MID=446; // the closed curtains (curtains2.png, a whole-room layer): each side sweeps to the middle
/* ---------- world ---------- */
// spots in native room coordinates (base = where the pot bottom sits)
// placement (Jackie): seedlings on the windowsill or desk; babies on the milk crate or book stack; grown plants on the floor. Drag the plant to move it.
// SURFACE LINES (Nov 3, from the positioning audit): the row a pot's (or the cat's) lowest solid pixel rests on, read from the room art.
// windowsill front edge, front of the desk top, front of the book on the milk crate, front of the top book's cover, the armchair seat, the cat bed's rim, the floor in front of the rug.
// On the rug any y is floor (back 790 to front 918). Small per-species and per-frame fixes live in NUDGE (js/nudges.js).
const SURFACE={sill:530/* the windowsill ledge (room art: the orange ledge, y 508-535) */,desk:550/* on the desktop, just behind its front edge (room art: top y 535-562) */,crate:660/* the crate's flat top (y 628-668) */,books:800/* on the floor in front of the mini fridge; the key is still 'books' from when a book stack stood by the desk, so old saves keep their place */,chair:640/* was 653, the seat's front edge */,bed:868/* down in the bed's hollow, on its cushion; the bed's front rim is drawn again over the cat (CAT_BED_FRONT) */,floor:925};
const SPOT={sill:{x:400,y:SURFACE.sill}/* the open middle of the ledge; the armchair covers it right of x 478 */,desk:{x:1268,y:SURFACE.desk}/* between the radio and the desk lamp, in its pool of light */,crate:{x:336,get y(){return bassinetOut()?654:SURFACE.crate}}/* in the bassinet the pot sits a little way down behind the front rail, and further back: higher and smaller (Jackie, Nov 27: "it looks tucked behind the wicker front") */,books:{x:832,y:SURFACE.books,name:'by the fridge'},rugL:{x:300,y:918,name:'by the window'},rugC:{x:545,y:918,name:'by the armchair'},rugR:{x:1250,y:918,name:'by the desk'}}; // grown spots sit at the front edges so the carafe, books, snacks and curtains stay reachable
const GROUPS={get seed(){return bassinetOut()?['sill','desk','crate']:['sill','desk']}/* a seed or sprout may go in the bassinet too */,baby:['crate','books'],grown:['rugL','rugC','rugR']};
SPOT.chair={x:628,y:SURFACE.chair,name:'in the armchair'};
// WHERE EACH AGE FITS (Jackie, Nov 4): kids and teens can stand on the floor too, or sit on the crate or the book stack; adults are too big
// for those and stand on the floor. Teens and adults can also sit in the armchair awake (any age can nap there). st.perch = the furniture, or null = the floor.
const PERCH={kid:['crate','books','chair'],teen:['crate','books','chair'],adult:['chair']}; // Nov 7: kids may sit in the armchair too
/* ---------- light & time ---------- */
function phase(t){return t<.25?'morning':t<.5?'midday':t<.7?'golden hour':t<.85?'dusk':'night';}
/* THE REAL CLOCK (Jackie, Nov 10): the time of day is the device's own local time, read every frame, never saved as a game clock.
   Sunrise and sunset follow the month (a cozy northern town, daylight saving included). Golden hour = the last hour and a half
   before sunset, dusk = the hour after it, night until sunrise. Debug (test mode) and the tests can hold the clock: st.mode 'actions'. */
const SUN_TIMES=[[7.9,16.9],[7.3,17.6],[7.2,19.2],[6.4,19.9],[5.6,20.6],[5.2,21.1],[5.4,21],[6.1,20.3],[6.8,19.3],[7.5,18.3],[7.1,16.7],[7.8,16.3]]; // [sunrise, sunset] in clock hours, January to December
const GOLDEN_H=1.5,DUSK_H=1;
const nowDate=()=>new Date(Date.now());
function clockLive(){return st.mode!=='actions';}
function sunOf(d){const[r,s]=SUN_TIMES[d.getMonth()];return {rise:r,set:s,gold:s-GOLDEN_H,dusk:s+DUSK_H,mid:r+(s-GOLDEN_H-r)*.3};}
function clockDayT(d=nowDate()){const h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600,u=sunOf(d),nightLen=u.rise+24-u.dusk;
 if(h<u.rise)return .85+.15*(h+24-u.dusk)/nightLen;if(h<u.mid)return .25*(h-u.rise)/(u.mid-u.rise);if(h<u.gold)return .25+.25*(h-u.mid)/(u.gold-u.mid);
 if(h<u.set)return .5+.2*(h-u.gold)/GOLDEN_H;if(h<u.dusk)return .7+.15*(h-u.set)/DUSK_H;return Math.min(.999,.85+.15*(h-u.dusk)/nightLen);}
function riseAt(d,add=0){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+add),r=sunOf(x).rise;x.setHours(Math.floor(r),Math.round(r%1*60));return x.getTime();}
// the latest sunrise that has already happened
function lastRise(ms=Date.now()){const d=new Date(ms),t=riseAt(d);return t<=ms?t:riseAt(d,-1);}
// the sunrise a morning at this moment belongs to: today's in the daytime, the coming one in the evening or the night
function morningOf(ms=Date.now()){const d=new Date(ms),h=d.getHours()+d.getMinutes()/60,u=sunOf(d);return h>=u.dusk?riseAt(d,1):riseAt(d);}
// bright hours = morning and midday; golden hour, dusk and night are dim for everyone, so nobody withers or slows down for the evening
function brightHours(t=st.dayT){const p=phase(t);return p==='morning'||p==='midday';}
// each frame: the clock sets the time of day, and once a real sunrise passes, the morning comes by itself (one new day, however long you were away)
function clockTick(){if(!clockLive()||PAUSED)return; // debug's Pause time stops it too (test mode only)
 st.dayT=clockDayT();if(st.lastMorning==null){st.lastMorning=lastRise();return;}
 if(bubble||document.querySelector('.screen'))return;
 if(lastRise()>st.lastMorning){wake();return;}
 /* NIGHT NEVER OUTLASTS THE NIGHT (Jackie, Dec 2: "I just refreshed and it says it's night but rn it's actually daytime"). Saying goodnight
    in the evening, after that day's morning had already been counted, left the room asleep through the next sunrise and all the
    next day, because that sunrise was taken as already used. Now a sunrise that has passed since goodnight was said always brings
    the morning. And a goodnight said in the daytime lasts NAP_NIGHT_MS at most: after that, in daylight, everyone simply wakes, with
    no new day counted. (st.nightAt = when goodnight was said.) */
 if(st.night){if(!st.nightAt)st.nightAt=navigator.webdriver?Date.now():Math.min(st.lastMorning||Date.now(),Date.now())-1; /* a save from before bedtimes were recorded: taken as put to bed at its last morning, so one stuck asleep in the daytime wakes; under the tests it was just now */const at=st.nightAt||0;if(lastRise()>at){wake();return;}if(st.dayT<.7&&Date.now()-at>NAP_NIGHT_MS){st.night=false;st.nightAt=0;tell('Everyone is awake again.',{kind:'info',key:'napWake'});}}}
const NAP_NIGHT_MS=60*60*1000;
function daylight(t){if(t<.25)return .55+t*1.6;if(t<.5)return .95;if(t<.7)return .95-(t-.5)*1.5;if(t<.85)return .65-(t-.7)*3.4;return .06;}
const SPARKLE_SC=.35; // half the old size
const FLOOR_BACK=790,FLOOR_FRONT=918,FLOOR_X0=200,FLOOR_X1=1460;
/* PERSPECTIVE (Nov 4): ONE scale curve for everything. A spot's depth is the row where its furniture touches the floor
   (the armchair's feet, the book stack's bottom...), not the surface the plant sits on; on the rug it's the plant's own row.
   Scale falls in a straight line toward the horizon: 100% at the front of the rug (918), smallest at the back wall (748).
   HORIZON is set so the armchair (766) comes out at the 66% Jackie OK'd for plants asleep in it. Measured from room_day.png. */
const HORIZON=464,DEPTH_FRONT=918,DEPTH_BACK=748;
const DEPTH={sill:748/* the wall under the windowsill */,desk:766/* desk legs */,crate:777/* crate bottom */,books:766/* sized like the armchair and the desk beside it, as the book stack was */,chair:750/* a little behind the armchair's feet: whoever sits in it sits back in the seat (Jackie, Nov 27: "a little further back into the chair rn now it looks on the edge") */,bed:927/* cat bed bottom */,floor:925/* floor in front of the rug */};
function depthK(d){return clamp((d-HORIZON)/(DEPTH_FRONT-HORIZON),(DEPTH_BACK-HORIZON)/(DEPTH_FRONT-HORIZON),1);}
const BASS_DEPTH=726,BASS_K=.6,BASS_TOP=589; // in the bassinet a monster is small enough to fit inside the hood, and the top of its head is BASS_TOP, just under the hood's arch; the rest of it is behind the mattress (594 at first; Jackie, Nov 27: "lift the baby up just a tiny tiny bit")
function spotDepth(k){if(k==='crate'&&bassinetOut())return BASS_DEPTH;return DEPTH[k]??(SPOT[k]?SPOT[k].y:DEPTH_FRONT);} // rug spots ('free', rugL/C/R): their own floor row
/* NEVER SHARING A SPACE (Jackie, Nov 4): "I never want them sharing a space or on top of each other." A plant may only go where its sprite
   wouldn't overlap any other plant's (the side 15% of each box is mostly empty leaves, so it doesn't count). */
function boxAt(perch,x,y){const p0=st.perch,f0=st.free;st.perch=perch;if(!perch)st.free={x,y};
 try{return plantBoxRaw();}finally{st.perch=p0;st.free=f0;if(f0)SPOT.free={x:f0.x,y:f0.y,name:''};}} // where this plant's sprite would be on that perch (null = the floor at x,y)
function boxesOverlap(a,b){const ia=a.w*.15,ib=b.w*.15;return a.x+ia<b.x+b.w-ib&&b.x+ib<a.x+a.w-ia&&a.y<b.y+b.h&&b.y<a.y+a.h;}
function spaceFree(perch,x,y){const me=boxAt(perch,x,y);return otherPos().every(q=>!q.box||!boxesOverlap(me,q.box));}
function freeClear(x,y){return spaceFree(null,x,y);} // a clear bit of floor: side by side, never in front of or behind another plant
// the clear floor spot nearest (x,y), searching the whole rug; null if there's none
function nearestClearFloor(x,y){const c=[];for(let fx=FLOOR_X0;fx<=FLOOR_X1;fx+=20)for(let fy=FLOOR_BACK;fy<=FLOOR_FRONT;fy+=16)c.push([fx,fy,Math.hypot(fx-x,(fy-y)*2)]);
 c.push([Math.round(clamp(x,FLOOR_X0,FLOOR_X1)),Math.round(clamp(y,FLOOR_BACK,FLOOR_FRONT)),-1]);c.sort((a,b)=>a[2]-b[2]);
 for(const[fx,fy]of c)if(freeClear(fx,fy))return {x:fx,y:fy};return null;}
function defaultFree(){const r=st.place&&SPOT[st.place.grown]?st.place.grown:({sun:'rugL',shade:'rugR',night:'rugR'}[st.pref]||'rugC');
 const c=[r,'rugL','rugC','rugR'].map(k=>[SPOT[k].x,SPOT[k].y]).concat([[400,800],[700,800],[1300,800],[1000,860]]);for(const[x,y]of c)if(freeClear(x,y))return {x,y};return {x:c[0][0],y:c[0][1]};}
function perchTaken(k){return otherPos().some(q=>q.k===k)||(k==='crate'&&st.stage>=6&&bassinetOut())/* the bassinet is for the young */||(k==='chair'&&chairId!=null&&chairId!==st.id);} // one plant per piece of furniture (a napper in the armchair counts)
function spotKey(){const gp=stageGroup();st.place=st.place||{};
 if(gp!=='seed'){const a=ageName();
  if(st.perch===undefined)st.perch=a==='kid'?kidDefault():null; // old saves and new kids: a kid starts on the crate or book stack, a teen or adult on the floor
  if(st.perch&&!PERCH[a].includes(st.perch))st.perch=null; // grew too big for it: down to the floor
  if(st.perch)return st.perch;
  if(!st.free)st.free=defaultFree();SPOT.free={x:st.free.x,y:st.free.y,name:''};return 'free';}
 const k=st.place[gp];if(GROUPS[gp].includes(k))return k;
 const hid=k=>otherPos().some(q=>q.k==='free'&&Math.abs(q.x-SPOT[k].x)<260); // a plant standing on the floor in front would hide a new seed
 const def={seed:hid('sill')&&!hid('desk')?'desk':'sill',baby:'books'}[gp],taken=otherPos().filter(q=>q.g===gp).map(q=>q.k),pick=taken.includes(def)?(GROUPS[gp].find(x=>!taken.includes(x))||def):def;st.place[gp]=pick;return pick;}
function kidDefault(){const k=st.place.baby;if(GROUPS.baby.includes(k)&&!perchTaken(k))return k;if(bassinetOut()&&!perchTaken('crate'))return 'crate'; /* a new kid goes in the bassinet if it is free */return GROUPS.baby.find(x=>!perchTaken(x))||null;} // the book stack or crate, whichever is free (else the floor)
function spotLight(){return spotInfo(spotKey()).L;} // light zones live in light.js
function nudgeSun(){if(st.night||clockLive())return;st.dayT=Math.min(.7,st.dayT+.055);}
/* ---------- props (code placeholders) ---------- */
// hotspots on the v2 room art: carafe on the stool = water; SNACKS box = all treats; gummies + peat moss on the shelf = those treats
const CAN={x:940,y:530,w:86,h:96}/* the cup under the water cooler's taps: pick it up to water */,COOLER={x:922,y:375,w:124,h:392},JAR={x:760,y:556,w:146,h:210}/* the mini fridge: all the treats */,GUMMY={x:-99,y:-99,w:1,h:1},PEAT={x:-99,y:-99,w:1,h:1},
 BASS_NIGHT={x:236,y:590,w:206,h:190}/* the bassinet; goodnight used to be said here, and is only in the journal now */,LAMP={x:1268,y:400,w:176,h:148},FLOOR={x:138,y:255,w:186,h:198}/* the floor lamp's shade */,FLOOR_POLE={x:204,y:453,w:56,h:376},WALL_LAMP={x:926,y:156,w:108,h:168},SHELF={x:1480,y:314,w:160,h:80},CHAIR={x:445,y:470,w:312,h:296},WIN={x:250,y:100,w:400,h:410},
 CUPBOARD={x:1484,y:582,w:158,h:156}/* the star door at the bottom of the right bookcase: Tofu's cupboard */;
function drawCarafe(x,y){ // carried glass carafe (code stand-in until the carried version is drawn)
 g.save();g.translate(x,y);g.rotate(-.5);g.scale(1.6,1.6);const o=C.out;
 g.fillStyle=o;g.fillRect(-16,-46,32,10);g.fillRect(-26,-36,52,62);g.fillRect(-10,-58,20,14);
 g.fillStyle='#e6f1f4';g.fillRect(-22,-32,44,54);g.fillRect(-6,-54,12,10);g.fillRect(-12,-44,24,10);
 g.fillStyle='#9fd0e0';g.fillRect(-22,-6,44,28);g.fillStyle='#fff';g.fillRect(-18,-28,6,18);g.restore();}
function drawCan(x,y,rot){g.save();g.translate(x+45,y+70);g.rotate(rot);g.translate(-45,-70);
 g.fillStyle=C.out;g.fillRect(10,22,56,48);g.fillStyle=C.blue;g.fillRect(14,26,48,40);g.fillStyle='#81c290';g.fillRect(16,28,12,36);g.fillStyle='#225783';g.fillRect(52,28,8,38);
 g.fillStyle=C.out;g.fillRect(64,34,22,8);g.fillRect(80,24,8,14);g.fillRect(20,8,36,6);g.fillRect(20,8,6,18);g.fillRect(50,8,6,18);g.restore();}
function drawJar(x,y,lid){g.fillStyle=C.out;g.fillRect(x,y+16,60,64);g.fillStyle='#c8e0e8';g.fillRect(x+4,y+20,52,56);g.fillStyle=C.wine;g.fillRect(x+8,y+44,44,30);g.fillStyle=C.brick;g.fillRect(x+12,y+48,10,10);g.fillRect(x+30,y+56,8,8);g.fillStyle='#fff';g.fillRect(x+8,y+24,6,14);
 g.fillStyle=C.out;g.fillRect(x-4,y+2+lid,68,16);g.fillStyle=C.fl2;g.fillRect(x,y+6+lid,60,8);}
let curK=0; // 0 open .. 1 closed, eased
function drawCurtains(k){if(k<.01||!ok(CURT2))return;const CURT=litLayer('curt',CURT2,'c');if(!CURT)return;const e=Math.round(k*12)/12; // eased; each side's leading edge sweeps to the middle like the fabric drawing shut
 const lw=(CURT_MID-CURT_L)*e,rw=(CURT_R-CURT_MID)*e;
 g.save();g.beginPath();g.rect(CURT_L-8,0,lw+8,H);g.rect(CURT_R-rw,0,rw+8,H);g.clip();g.drawImage(CURT,0,0);g.restore();}
/* BEHIND THE CURTAINS (Jackie, Nov 8): a seedling on the windowsill is hidden when the curtains are closed. The closed curtains hang
   down past the ledge, so the fabric sweeps over it as they close (whole curtain pixels, the same sweep as drawCurtains), and once
   they're shut it isn't drawn or tappable at all; tapping there works the curtains. Opening them shows it again. */
function behindCurtain(){return st.stage>=0&&st.stage<4&&st.curtain==='closed'&&spotKey()==='sill'&&!(drag.on&&drag.id===st.id);}
function curtainOver(b){if(curK<.01)return;g.save();g.beginPath();g.rect(b.x-4,b.y-4,b.w+8,b.h+8);g.clip();drawCurtains(curK);g.restore();}
let dtDraw=.016,lastDraw=performance.now();
function draw(){const nowD=performance.now();dtDraw=Math.min(.1,(nowD-lastDraw)/1000);lastDraw=nowD;g.clearRect(0,0,W,H);const tk=timeKey(),lk=lampsKey(),shut=st.curtain==='closed'&&curK>.98;
 if(!shut){drawWindowView(tk);drawFallingLeaves(tk);} // the sky, tonight's moon, autumn leaves drifting past (js/seasonal.js): all behind the glass
 if(st.started&&typeof sashGrab==='function')sashGrab(); // the view through the bottom row, before the room covers it (js/paw.js)
 const rm=sceneLit();if(rm)g.drawImage(rm,0,0);
 if(st.started&&typeof drawSash==='function')drawSash(tk+lk,rm); // the lower sash slides up for Sloth's paw (js/paw.js)
 fidgetDrawProps(rm);
 drawSeasonItem(); // the pumpkin (autumn) or the tree (winter) on the book stack (js/seasonal.js)
 drawPlacard(tk+'|'+lk+'|'+Math.round(curK*4)); // the FILES sign on the desk drawers, lit like the wood around it
 if(typeof drawDecorWall==='function')drawDecorWall(); // the same garland on the bare wall above the right-hand shelves (js/decor.js)
 if(typeof drawDecorWindow==='function')drawDecorWindow(); // a garland inside the window, behind the curtains (js/decor.js)
 curK+=((st.curtain==='closed'?1:0)-curK)*Math.min(1,dtDraw*5);if(curK>.01)drawCurtains(curK);
 if(typeof drawDecor==='function')drawDecor(); // holiday decorations (js/decor.js), in front of the curtains
 lightMapUpdate(tk+'|'+lk+'|'+Math.round(curK*8)+'|'+seasonNow()+'|'+dayKey); // what the room's light is now, for the monsters, the cat and the rest (js/light.js)
 
 const dl=daylight(st.dayT);
 if(lightMap&&st.started)drawLightMap(); // debug only: under the plants and cat
 // SIMPLE RULE (Jackie: web + DS friendly): frame swaps and whole-pixel moves only; no fades, rotation, gradients or smooth scaling
 let b=null;
 if(drag.on){const gp=stageGroup();for(const k of gp==='seed'?GROUPS.seed:PERCH[ageName()].filter(k=>!perchTaken(k))){const sp=SPOT[k],pulse=Math.floor(T*2)%2?.35:.22;g.fillStyle=`rgba(255,240,200,${pulse})`;g.beginPath();g.ellipse(sp.x,sp.y-4,k==='chair'?110:gp==='seed'?44:70,12,0,0,Math.PI*2);g.fill();}}
 drawSill(); // what Sloth's paw brought, and the paw itself, behind plants and the cat (js/paw.js)
 if(st.started){for(const q of parts)if(q.k==='drop')fx('drops',q.x,q.y,6);
  const L=[];eachPlant(i=>{if(st.stage>=0)L.push({i,y:baseY()});});L.sort((p,q)=>p.y-q.y);let catDone=false;
  const drawCat=()=>{window.drawCat();if(rm&&cat.spot==='bed'&&cat.state!=='walk'&&cat.state!=='away'&&Math.abs(cat.y-SURFACE.bed)<2){const[x,y,w,h]=CAT_BED_FRONT,[ex,ey,rx,ry]=CAT_BED_HOLLOW;g.save();g.beginPath();g.rect(x,y,w,h);g.ellipse(ex,ey,rx,ry,0,0,Math.PI*2);g.clip('evenodd');g.drawImage(rm,x,y,w,h,x,y,w,h);g.restore();}}; // in its bed the cat is behind the front rim
  for(const e of L){if(!catDone&&cat.y<e.y){drawCat();catDone=true;}if(e.i<0)drawOnePlant();else{swapIn(e.i);try{drawOnePlant();}finally{swapIn(e.i);}}}
  if(!catDone)drawCat();}
 function drawOnePlant(){let b;const pb=plantBox();
  const sill=st.stage<4&&spotKey()==='sill'&&!(drag.on&&drag.id===st.id);if(sill&&st.curtain==='closed'&&curK>.98)return; // shut curtains: the seedling is behind them

  if(st.puddleLv)fx('puddle',pb.x+pb.w/2,baseY()-12,1.5,0,FX_SCALE*clamp(pb.w/220,.5,1.7)*[0,.55,.8,1][st.puddleLv]); // too much water: a puddle under the pot that dries in 3 steps
  b=drawPlant();if(sill)curtainOver(b); // the fabric sweeping over it as the curtains close (or back as they open)
  if(inChair()&&rm)for(const[x,y,w,h]of CHAIR_FRONT)g.drawImage(rm,x,y,w,h,x,y,w,h);
  if(rm&&bassinetOut()&&bassIn(st)&&!onChair())for(const[x,y,w,h]of bassAsleep()?BASS_FRONT_BED:BASS_FRONT)g.drawImage(rm,x,y,w,h,x,y,w,h);
  const cx=b.x+b.w/2,top=b.y;
  // each reaction has its own slot around the plant, outside its outline (Jackie: no overlaps, more space)
  const base=baseY(),M=34,vh=inChair()?b.h:Math.max(b.h,440),vt=base-vh; // small plants get a taller virtual box so slots never stack
  const sz=n=>{const f=FX[n][0];return ok(f)?[f.naturalWidth*FX_SCALE,f.naturalHeight*FX_SCALE]:[0,0];};
  const slot=(n,where,rate,ph=0,sc)=>{const[w,h]=sc?[sz(n)[0]/FX_SCALE*sc,sz(n)[1]/FX_SCALE*sc]:sz(n);let x,y;
   if(where==='ul'){x=b.x-M-w/2;y=vt+h/2;}else if(where==='ur'){x=b.x+b.w+M+w/2;y=vt+h/2;}
   else if(where==='ml'){x=b.x-M-w/2;y=vt+vh*.5;}else if(where==='mr'){x=b.x+b.w+M+w/2;y=vt+vh*.5;}
   else if(where==='ll'){x=b.x-M*.5-w/2;y=base-h/2;}else if(where==='lr'){x=b.x+b.w+M*.5+w/2;y=base-h/2;}
   else if(where==='think'){x=b.x+b.w+w*.32;y=Math.min(top,vt+40)+h*.15;}
   else if(where==='zzz'){x=b.x+b.w+w*.2;y=Math.min(top,vt+40)+h*1.4;}
   else if(where==='side'){x=b.x+b.w-w*.1;y=b.y+b.h*.3;} // tucked against its upper right side, half on the plant
   else if(where==='topL'){x=cx-w*.75;y=top-M*.6-h/2;}else if(where==='topR'){x=cx+w*.75;y=top-M*.6-h/2;}
   fx(n,x,y,rate,ph,sc);};
  if(st.glare===2||(typeof tantrumMad==='function'&&tantrumMad(st.id))){fx('flames',cx,top-14-sz('flames')[1]/FX_SCALE*.27/2,5,0,.27);}
  if((st.nap>0||st.night)&&st.stage>=4){const[w,h]=[sz('zzz')[0]/FX_SCALE*.5,sz('zzz')[1]/FX_SCALE*.5];sleepZ('p'+st.id,b.x+b.w+w*.2,Math.min(top,vt+40)+h*1.4,.5);} // only plants whose eyes can close (elders' face kit); babies have their eyes drawn in // Zzz only when actually asleep (eyes closed); too dark = hunching smaller only
  if(st.listen>0)slot('sparkles','side',3,0,SPARKLE_SC); // smaller and close in (Jackie): it was as big as a kid's face and drifted onto the next plant
  if(st.over>0&&st.overType!=='water'&&!(st.listen>0))slot('sweat','mr',2);
  // thirst = fading to gray only (Jackie: no dust/crack marks)
 }
 if(typeof dbgFxDraw==='function')dbgFxDraw(); // debug: effect previews
 fidgetDrawTop();
 for(const q of parts){if(q.k==='heart')fx('hearts',q.x,q.y,3,0,.5);else if(q.k==='spark')fx('sparkles',q.x,q.y,3,0,SPARKLE_SC);else if(q.k==='drop'){}else{g.fillStyle=q.c;g.fillRect(q.x|0,q.y|0,6,6);}}
 if(lightMap&&st.started)drawLightTags(); // debug only: labels and legend on top
 if(typeof depthLines!=='undefined'&&depthLines&&st.started)drawDepthLines(); // debug only: each spot's depth and size
 const ph=phase(st.dayT);
 if(held.tool){const x=mx|0,y=my|0;
  if(held.tool==='can'){drawCarafeHeld(x,y);canHover(x,y);} // held over a plant, it pours by itself (js/care.js)
  else{const k=overK(x,y),R=(a,b,c,d)=>g.fillRect(Math.round(x+a*k),Math.round(y+b*k),Math.round(c*k),Math.round(d*k)); // a book, sized for the depth it's held at
   g.fillStyle=C.out;R(-28,-36,56,72);g.fillStyle=(BOOK_LOOK[held.item&&held.item.id]||{c:C.out}).c;R(-24,-32,48,64);g.fillStyle=C.ivory;R(-16,-20,32,4);}}
 drawFeed(); // a treat being dragged to a monster (care.js)
 drawCub(); // a toy from Tofu's cupboard being dragged to the cat (cupboard.js)
 drawReading(); // a monster reading, a book hopping home, a book being dragged (care.js)
}

;/* ======== js/moon.js ======== */
'use strict';
/* THE MOON IN THE WINDOW (Jackie, Nov 16): at night the moon outside the window shows tonight's real phase, worked out from
   the phone's date (no internet, no new pictures, nothing extra to load). Each season's night window picture has its own
   painted moon (a crescent in spring, a full moon in summer and autumn, none in winter); at night that one is painted over
   with the sky around it and a pixel moon is drawn in its place, lit like the real one. Seen from the northern half of the
   world: a waxing moon is lit on the right. It's behind the glass, so the curtains close over it like the rest of the view.
   moonAge(), moonLit() and moonName() are here for anything else that wants tonight's moon (the astrology box, later). */
const MOON_MONTH=29.530588853,MOON_NEW0=Date.UTC(2000,0,6,18,14); // the length of a lunar month (days) and a known new moon
// where the moon sits in each season's night window (picture pixels; the picture is drawn at 318,88), its color, and how
// much sky to paint over the painted moon first (enough to hide its whole shape)
const MOON_AT=(()=>{const m=(lit)=>({x:212,y:146,r:12,cover:0,sky:'#0b1640',lit});return {spring:m([253,226,130]),summer:m([253,226,142]),autumn:m([254,211,86]),winter:m([236,236,214])};})(); // in the right-hand pane of the second row, clear of the tree in every season and above a monster asleep in the armchair (Nov 18: the new room's window)
const MOON_PX=2; // its pixels, in room units: chunky, like the rest of the room's pixel art
let MOON_TEST=null; // the debug drawer and the tests can set a moon age (days) to see any phase
function moonAge(t){if(MOON_TEST!=null)return MOON_TEST;const d=((t??Date.now())-MOON_NEW0)/864e5;return ((d%MOON_MONTH)+MOON_MONTH)%MOON_MONTH}
function moonLit(t){return (1-Math.cos(2*Math.PI*moonAge(t)/MOON_MONTH))/2} // how much of it is lit, 0 to 1
function moonName(t){const a=moonAge(t),f=a/MOON_MONTH;
  return f<.0339||f>.9661?'new moon':f<.2161?'waxing crescent':f<.2839?'first quarter':f<.4661?'waxing gibbous':f<.5339?'full moon':f<.7161?'waning gibbous':f<.7839?'last quarter':'waning crescent'}
const moonCache=new Map();
// the moon as a little picture: lit pixels in its color, the dark part a shade lighter than the sky so the round shape still
// reads (except at new moon, when there's nothing to see), a softer rim on the lit edge like the painted moons had
function moonPic(season,age){const M=MOON_AT[season],key=season+'|'+Math.round(age*4);if(moonCache.has(key))return moonCache.get(key);
  const n=Math.ceil(M.r*2/MOON_PX)+1,c=document.createElement('canvas');c.width=c.height=n*MOON_PX;const x=c.getContext('2d');
  const th=2*Math.PI*age/MOON_MONTH,waxing=th<=Math.PI,cs=Math.cos(th),R=M.r/MOON_PX,mid=(n-1)/2,lit=moonLit(MOON_NEW0+age*864e5);
  const [lr,lg,lb]=M.lit;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=(i-mid)/R,dy=(j-mid)/R,d2=dx*dx+dy*dy;if(d2>1)continue;
    const e=Math.sqrt(Math.max(0,1-dy*dy)),on=waxing?dx>e*cs+.04:dx<-e*cs-.04,rim=d2>.72;
    if(on)x.fillStyle=rim?`rgb(${lr*.9|0},${lg*.88|0},${lb*.8|0})`:`rgb(${lr},${lg},${lb})`;
    else if(lit>.02)x.fillStyle='rgba(120,140,190,.16)';else continue;
    x.fillRect(i*MOON_PX,j*MOON_PX,MOON_PX,MOON_PX)}
  moonCache.set(key,c);return c}
function drawMoon(tk,season){if(tk!=='night')return;const M=MOON_AT[season];if(!M)return;const ox=PANES.x,oy=PANES.y;
  if(M.cover){g.fillStyle=M.sky;g.beginPath();g.arc(ox+M.x,oy+M.y,M.cover,0,Math.PI*2);g.fill()}
  const p=moonPic(season,moonAge());g.drawImage(p,Math.round(ox+M.x-p.width/2),Math.round(oy+M.y-p.height/2))}

;/* ======== js/sky.js ======== */
'use strict';
/* THE SKY (Jackie, Nov 16): where the sun, the moon and the five planets you can see by eye (Mercury, Venus, Mars, Jupiter,
   Saturn) are in the zodiac at any moment, and the rising sign for a place, worked out on the phone with no internet.
   The method is Paul Schlyter's "How to compute planetary positions" (orbital elements of date, the moon's twelve biggest
   wobbles, Jupiter's and Saturn's pull on each other); good to well under a degree, plenty for signs and aspects.
   Longitudes are tropical (from the spring equinox), as astrologers use. Used by the birth charts (js/charts.js). */
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const SIGN_GLYPH=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'].map(g=>g+'\uFE0E'); // as plain symbols, not emoji tiles
const SIGN_ELEMENT=['fire','earth','air','water','fire','earth','air','water','fire','earth','air','water'];
const SKY_BODIES=['sun','moon','mercury','venus','mars','jupiter','saturn'];
const RAD=Math.PI/180,rev=x=>((x%360)+360)%360,sind=x=>Math.sin(x*RAD),cosd=x=>Math.cos(x*RAD),atan2d=(y,x)=>Math.atan2(y,x)/RAD;
function skyDay(t){return t/864e5+2440587.5-2451543.5} // days since 1999 Dec 31, 0h UT (Schlyter's day 0)
const ELEMENTS={ // N, i, w, a, e, M (each [value, change per day])
  sun:[[0,0],[0,0],[282.9404,4.70935e-5],[1,0],[.016709,-1.151e-9],[356.0470,.9856002585]],
  moon:[[125.1228,-.0529538083],[5.1454,0],[318.0634,.1643573223],[60.2666,0],[.0549,0],[115.3654,13.0649929509]],
  mercury:[[48.3313,3.24587e-5],[7.0047,5e-8],[29.1241,1.01444e-5],[.387098,0],[.205635,5.59e-10],[168.6562,4.0923344368]],
  venus:[[76.6799,2.4659e-5],[3.3946,2.75e-8],[54.891,1.38374e-5],[.72333,0],[.006773,-1.302e-9],[48.0052,1.6021302244]],
  mars:[[49.5574,2.11081e-5],[1.8497,-1.78e-8],[286.5016,2.92961e-5],[1.523688,0],[.093405,2.516e-9],[18.6021,.5240207766]],
  jupiter:[[100.4542,2.76854e-5],[1.303,-1.557e-7],[273.8777,1.64505e-5],[5.20256,0],[.048498,4.469e-9],[19.895,.0830853001]],
  saturn:[[113.6634,2.3898e-5],[2.4886,-1.081e-7],[339.3939,2.97661e-5],[9.55475,0],[.055546,-9.499e-9],[316.967,.0334442282]]};
function skyEl(b,d){return ELEMENTS[b].map(([v,k])=>v+k*d)}
function skyKepler(M,e){let E=M+e/RAD*sind(M)*(1+e*cosd(M));for(let k=0;k<6;k++)E=E-(E-e/RAD*sind(E)-M)/(1-e*cosd(E));return E}
function skyOrbit(b,d){const [N,i,w,a,e,M]=skyEl(b,d),Mr=rev(M),E=skyKepler(Mr,e),xv=a*(cosd(E)-e),yv=a*Math.sqrt(1-e*e)*sind(E),v=atan2d(yv,xv),r=Math.hypot(xv,yv);
  const x=r*(cosd(N)*cosd(v+w)-sind(N)*sind(v+w)*cosd(i)),y=r*(sind(N)*cosd(v+w)+cosd(N)*sind(v+w)*cosd(i)),z=r*sind(v+w)*sind(i);return {x,y,z,r,v,w,N,M:Mr}}
// geocentric ecliptic longitude of a body, in degrees, at time t (ms)
function skyLon(b,t){const d=skyDay(t),S=skyOrbit('sun',d),lonSun=rev(S.v+S.w);
  if(b==='sun')return lonSun;
  if(b==='moon'){const m=skyOrbit('moon',d);let lon=rev(atan2d(m.y,m.x));const Ms=S.M,Mm=m.M,Ls=rev(Ms+S.w),Lm=rev(Mm+m.w+m.N),D=Lm-Ls,F=Lm-m.N;
    lon+=-1.274*sind(Mm-2*D)+.658*sind(2*D)-.186*sind(Ms)-.059*sind(2*Mm-2*D)-.057*sind(Mm-2*D+Ms)+.053*sind(Mm+2*D)+.046*sind(2*D-Ms)+.041*sind(Mm-Ms)-.035*sind(D)-.031*sind(Mm+Ms)-.015*sind(2*F-2*D)+.011*sind(Mm-4*D);
    return rev(lon)}
  const p=skyOrbit(b,d);let x=p.x,y=p.y,z=p.z;
  if(b==='jupiter'||b==='saturn'){const Mj=skyEl('jupiter',d)[5],Msa=skyEl('saturn',d)[5];let lon=atan2d(y,x),lat=atan2d(z,Math.hypot(x,y));const r=p.r;
    lon+=b==='jupiter'?-.332*sind(2*Mj-5*Msa-67.6)-.056*sind(2*Mj-2*Msa+21)+.042*sind(3*Mj-5*Msa+21)-.036*sind(Mj-2*Msa)+.022*cosd(Mj-Msa)+.023*sind(2*Mj-3*Msa+52)-.016*sind(Mj-5*Msa-69)
      :.812*sind(2*Mj-5*Msa-67.6)-.229*cosd(2*Mj-4*Msa-2)+.119*sind(Mj-2*Msa-3)+.046*sind(2*Mj-6*Msa-69)+.014*sind(Mj-3*Msa+32);
    x=r*cosd(lon)*cosd(lat);y=r*sind(lon)*cosd(lat);z=r*sind(lat)}
  return rev(atan2d(y+S.r*sind(lonSun),x+S.r*cosd(lonSun)))}
// the rising sign's degree for a place (latitude, longitude east positive) at time t
function skyAsc(t,lat,lon){const d=skyDay(t),S=skyEl('sun',d),Ls=rev(S[5]+S[2]),ut=((t/36e5)%24+24)%24,ramc=rev(Ls+180+ut*15+lon),ecl=23.4393-3.563e-7*d;
  return rev(atan2d(cosd(ramc),-(sind(ramc)*cosd(ecl)+Math.tan(lat*RAD)*sind(ecl))))}
function skySign(lon){const i=Math.floor(rev(lon)/30);return {i,name:SIGNS[i],glyph:SIGN_GLYPH[i],deg:Math.floor(rev(lon)%30),element:SIGN_ELEMENT[i]}}
// the whole chart: each body's longitude and sign, whether it's moving backward (retrograde), and the rising sign if a place is known
function skyChart(t,place){const out={t};for(const b of SKY_BODIES){const l=skyLon(b,t),l0=skyLon(b,t-864e5),mv=((l-l0+540)%360)-180;out[b]={lon:l,...skySign(l),rx:b!=='sun'&&b!=='moon'&&mv<0}}
  if(place&&place.lat!=null){const a=skyAsc(t,place.lat,place.lon);out.asc={lon:a,...skySign(a)}}return out}
// the angle between two longitudes and which classic aspect it makes (within its orb), if any
const ASPECTS=[{n:'conjunct',a:0,orb:8},{n:'sextile',a:60,orb:4},{n:'square',a:90,orb:6},{n:'trine',a:120,orb:6},{n:'opposite',a:180,orb:8}];
function skyAspect(l1,l2,tight){const d=Math.abs(((l1-l2+540)%360)-180);for(const A of ASPECTS){const o=Math.abs(d-A.a);if(o<=(tight?A.orb/2:A.orb))return {...A,off:o}}return null}

;/* ======== js/light.js ======== */
'use strict';
/* Light: the window's sun patch, lamp glows (every lamp is a grow light) and soft room light. One list of light sources for what the player sees and what plants feel. */
/* ---------- light zones (Jackie, Nov 3) ----------
   window: a sun patch on the rug + the windowsill, then window light fading across the room. Time of day and curtains set how strong (closed = soft and dim).
   lamps: every lamp that's on is a grow light with a soft circle around its pool, so sun-lovers can grow with the curtains closed or after dark.
          Add a lamp to LAMPS and it lights plants too (key = its on/off field in the save).
   room: soft light everywhere else; never too bright.
   Too bright (shade and night plants only, and only after a while): the sun patch at midday with the curtains open, or right under a lamp.
   The coming code lighting (base room + time-of-day grade + window patch + lamp glows) should draw from lightSources(), so the glow you see is the light a plant gets. */
const WINDOW_LIGHT={x:450,y:700,reach:1000,patch:{x:470,y:852,rx:205,ry:66},sill:'sill'};
const LAMPS=[{key:'lamp',name:'floor lamp',x:240,y:700,r:230},{key:'desk',name:'desk lamp',x:1300,y:540,r:220},{key:'wall',name:'wall lamp',x:930,y:520,r:210}]; // the milk crate sits in the floor lamp's circle, the desk in the desk lamp's
const LAMP_CORE=.45; // inside this share of a lamp's circle = right under it
const NEED={sun:.55,shade:.22,night:0}; // the least light each kind is happy with
function lampOn(p){return st[p.key]!==false;}
function inSunPatch(x,y){const p=WINDOW_LIGHT.patch;return y>=FLOOR_BACK-40&&((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<=1;}
// everything about the light at one point: total (L), its parts, which zone, and whether it's the harsh kind
function lightInfo(x,y,onSill=false,t=st.dayT,open=st.curtain==='open'){const dl=daylight(t),patch=onSill||inSunPatch(x,y),
  fade=clamp(1-Math.hypot(x-WINDOW_LIGHT.x,(y-WINDOW_LIGHT.y)*.5)/WINDOW_LIGHT.reach,0,1),
  win=dl*(open?1:.35)*(patch&&open?1:.12+.48*fade),room=.12+.14*dl;let lamp=0,under=null,core=false;
 for(const p of LAMPS){const d=Math.hypot(x-p.x,y-p.y);if(!lampOn(p)||d>=p.r)continue;const v=.2+.15*(1-d/p.r);if(v>lamp){lamp=v;under=p;core=d<p.r*LAMP_CORE;}}
 return {L:win+room+lamp,win,lamp,room,fade,patch,under,core,sun:patch&&open&&phase(t)==='midday',zone:patch?'sun patch':under?'lamp':'room'};}
function spotInfo(k,t,open){const s=k==='free'?SPOT.free:SPOT[k];return lightInfo(s.x,s.y,k===WINDOW_LIGHT.sill,t,open);}
// 'hi' only in midday sun or right under a lamp (not for sun-lovers); 'lo' when there's less than it needs
function lightFeel(i,pref){if(pref!=='sun'&&(i.sun||i.core))return 'hi';return i.L<NEED[pref]?'lo':'ok';}
// placement captions: what the spot is like in the daytime with the curtains open (lamps as they are now)
function lightFitText(i,pref){const who=pref+'-lover';
 if(i.patch)return pref==='sun'?'In the window\'s sun patch: a sun-lover\'s favorite spot.':'In the window\'s sun patch: cozy most of the day, but midday sun with the curtains open gets too much for a '+who+' after a while.';
 if(i.under)return 'Under the '+i.under.name+': cozy grow light.'+(pref!=='sun'&&i.core?' Right under it can get too warm for a '+who+' after a while.':'');
 if(pref==='sun')return i.L>=NEED.sun?'Bright window light: good for a sun-lover.':'Soft room light: a bit dim for a sun-lover. The window\'s sun patch or a lamp would help.';
 return (i.fade>.55?'Gentle window light':'Soft room light')+': just right for a '+who+'.';}
// the light sources as shapes to draw (the Light map now; the code lighting later)
function lightSources(t=st.dayT,open=st.curtain==='open'){const dl=daylight(t),p=WINDOW_LIGHT.patch;
 return [{kind:'patch',id:'window',x:p.x,y:p.y,rx:p.rx,ry:p.ry,strength:dl*(open?1:.35),harsh:open&&phase(t)==='midday'}]
  .concat(LAMPS.filter(lampOn).map(q=>({kind:'glow',id:q.key,name:q.name,x:q.x,y:q.y,r:q.r,core:q.r*LAMP_CORE,strength:.35})));}

/* ---------- things in the room are lit like the room (Jackie, Nov 16) ----------
   The monsters, the cat, Sloth's paw and what it brings, and the pumpkin or tree used to be drawn at full daylight
   all the time. Now each is tinted by the room picture where it stands: the room's colour just below its feet right
   now, against the daytime room. So they dim at golden hour and night, stay warm under a lamp, and darken a little with
   the curtains shut, always matching the art. One flat tint per sprite, changing only when the light does (RULES 1:
   light may blend). FLOOR keeps faces and colours readable at night; SOFT keeps them a touch brighter than the walls. */
const SPRITE_LIGHT={on:true,floor:.42,soft:.85};
const LM=10; // the light map samples the room every 10 pixels
let lmKey='',lmCur=null,lmRef=null,lmRefKey='';
function lmSample(src){const w=Math.ceil(W/LM),h=Math.ceil(H/LM),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;x.drawImage(src,0,0,w,h);return x.getImageData(0,0,w,h).data;}
// called by draw() once the room (lamps, curtains) is on the canvas and before anything stands in it
function lightMapUpdate(key){if(!SPRITE_LIGHT.on)return;const dayNow=sceneDay();if(!dayNow)return;if(!lmRef||lmRefKey!==dayKey){lmRef=lmSample(dayNow);lmRefKey=dayKey;}
  if(key===lmKey&&lmCur)return;lmKey=key;try{lmCur=lmSample(cv);}catch(e){lmCur=null;}}
const LIT_FULL={f:[1,1,1],key:'1,1,1',dim:false};
// the tint for something whose feet are at x,y: the room just below and around its feet, now against daytime
function lightAt(x,y){if(!SPRITE_LIGHT.on||!lmCur||!lmRef)return LIT_FULL;const w=Math.ceil(W/LM),h=Math.ceil(H/LM);
  const x0=clamp(Math.floor((x-45)/LM),0,w-1),x1=clamp(Math.floor((x+45)/LM),0,w-1),y0=clamp(Math.floor((y-8)/LM),0,h-1),y1=clamp(Math.floor((y+30)/LM),0,h-1);
  const c=[0,0,0],r=[0,0,0];for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=(j*w+i)*4;for(let q=0;q<3;q++){c[q]+=lmCur[k+q];r[q]+=lmRef[k+q];}}
  const f=c.map((v,q)=>{const raw=clamp(v/Math.max(1,r[q]),0,1),soft=1-(1-raw)*SPRITE_LIGHT.soft;return Math.round(Math.max(SPRITE_LIGHT.floor,soft)*64)/64;}); // in 64 steps, so pictures are re-tinted only when the light really changes
  const dim=f.some(v=>v<1);return {f,key:f.join(','),dim,css:`rgb(${f.map(v=>Math.round(v*255)).join(',')})`};}
// a picture (image or canvas) tinted by L, kept until the light at it changes
const litCache=new WeakMap();
function litPic(im,L){if(!L||!L.dim||!im)return im;const wd=im.naturalWidth||im.width,ht=im.naturalHeight||im.height;if(!wd||!ht)return im;
  let e=litCache.get(im);if(e&&e.key===L.key)return e.c;
  const c=e?e.c:document.createElement('canvas');c.width=wd;c.height=ht;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.drawImage(im,0,0);x.globalCompositeOperation='multiply';x.fillStyle=L.css;x.fillRect(0,0,wd,ht);
  x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);x.globalCompositeOperation='source-over'; // only the picture's own pixels
  litCache.set(im,{key:L.key,c});return c;}
// tint what is already drawn on a sprite's own canvas (the monster's, which is redrawn every frame), keeping its outline
const litMask=document.createElement('canvas');
function litOver(x,cw,ch,L){if(!L||!L.dim)return;const m=litMask;m.width=cw;m.height=ch;const mx=m.getContext('2d');mx.drawImage(x.canvas,0,0);
  x.globalCompositeOperation='multiply';x.fillStyle=L.css;x.fillRect(0,0,cw,ch);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);x.globalCompositeOperation='source-over';}

;/* ======== js/plants.js ======== */
'use strict';
/* Plants: ages, sprites, faces, charms, pots (paused), needs and light, scooting, personality, friends, titles, seeds and breeding. */
const BABY0=[],ELDER0=[];for(let i=1;i<=16;i++){const n=String(i).padStart(2,'0');BABY0.push(imgLater('baby_'+n+'.png'));ELDER0.push(imgLater('elder_'+n+'.png'));}const BABY=lazyPics(BABY0),ELDER=lazyPics(ELDER0); // each kind's drawings are fetched when first wanted (js/core.js)
// seedling pot (Jackie's sheet, 2 frames per stage): soil, first sprout, then the bigger sprout halfway through the sprout stage.
// Drawn at half size in code (never resized): the sheet's pot is 238 px across, baby_01's is 140, so it lands a bit smaller, and halving stays crisp.
const SEEDLING={soil:[img('seedling_soil1.png'),img('seedling_soil2.png')],sprout:[img('seedling_sprout1.png'),img('seedling_sprout2.png')],bigsprout:[img('seedling_bigsprout1.png'),img('seedling_bigsprout2.png')]},SEED_K=.42,SEED_SIT={sill:-8,desk:-10,crate:-20}; /* the small pot sits back on its surface, not at the front edge: the middle of the window ledge, the back of the desk top (clear of the chair in front of the desk), up on the bassinet's mattress (Jackie, Nov 25) */ // at the front of the rug; depthK makes it ~.43 on the desk
function seedFrame(){const k=st.stage<1?'soil':st.timer<GROW_FOR[1]/2?'sprout':'bigsprout';return SEEDLING[k][Math.floor(T*.6)%2];} // slow 2-frame swap
const BABY_SLEEP0=[];for(let i=1;i<=16;i++)BABY_SLEEP0.push(imgLater('baby_'+String(i).padStart(2,'0')+'_sleep.png'));const BABY_SLEEP=lazyPics(BABY_SLEEP0);
const BABY_EAT0=[];for(let i=1;i<=16;i++)BABY_EAT0.push(imgLater('baby_'+String(i).padStart(2,'0')+'_eat.png'));const BABY_EAT=lazyPics(BABY_EAT0); // the same kid with its mouth open (tools/kid_eat.py)
const SLEEP_OFF=[[0, 0], [-4, -1], [-1, 3], [-4, 11], [-1, 3], [-2, 2], [-2, 3], [1, 3], [0, 4], [0, 4], [-2, 4], [-1, 5], [1, -2], [0, 2], [2, 3], [0, 2]]; // sleeping baby offset vs awake; only x is used now (the bottom is anchored by the real bottom)
const EYE_O=[],EYE_C=[],MOUTH=[];for(let i=1;i<=16;i++){const n=String(i).padStart(2,'0');EYE_O.push(img('eyes_'+n+'_open.png'));EYE_C.push(img('eyes_'+n+'_blink.png'));if(i<=12)MOUTH.push(img('mouthB_'+n+'.png'));}
const EYE_NAMES=['big round','small dot','sparkle','sly cat','square','flower','tall oval','lashed','sleepy','swirl','sinister','slit','three-shine','pink lids','startled','blushing'];
const NAMES=['curl-sprout bun','lobed bun','stacked cone','leafy mop','bulb','rounded crown','pineapple tuft','floppy ears','sprout-ears','spiral','tentacle star','willow mop','octopus','diamond','lobed cloud','cradle lobes'];
function lightFit(k){return lightFitText(spotInfo(k,.37,true),st.pref);} // the spot by day, curtains open
function stageGroup(){return st.stage<4?'seed':st.stage===4?'baby':'grown';}
const STAGES=['seed','sprout','sprout','sprout','kid','teen','teen','adult','adult'];
const TEACH={thirst:'Someone\'s thirsty -- try bringing over a cup of water from the cooler or enjoy your new living rock sculptures.',attention:'A little frown: it\'s lonely. Pet it or read to it.'};
/* ---------- plant sprite ---------- */
// returns {img|null, x, y, w, h, scale} in room coords for the current stage
// FEWER AGES (Jackie): seed -> sprout -> baby -> teen -> adult, each clearly bigger. Internal stage numbers kept: 0 seed, 1 sprout, 4 baby, 6 teen, 8 elder
const NEXT={0:1,1:4,4:6,6:8},AGES=[0,1,4,6,8];
const ELDER_SCALE={6:.62,7:.62,8:.82}; // shown smaller so elder pixels match the room's (Jackie OK'd); swap to 1 when finer-pixel redraws arrive
const FACE=[[0.531, 0.511], [0.505, 0.403], [0.487, 0.493], [0.509, 0.409], [0.525, 0.47], [0.508, 0.377], [0.536, 0.435], [0.503, 0.364], [0.51, 0.461], [0.417, 0.516], [0.5, 0.488], [0.497, 0.375], [0.505, 0.376], [0.5, 0.413], [0.506, 0.406], [0.494, 0.456]]; // per-elder face point (fraction of sprite), from blank body area
function plantBox(){const pb=plantBoxRaw();if(drag.on&&mx>-50&&st.id===drag.id){ /* only the plant you grabbed follows your finger */const dx=mx-(pb.x+pb.w/2),dy=my-(pb.y+pb.h*.85);return {...pb,x:pb.x+dx,y:pb.y+dy};}
 const q=quirkOff(),go=growOff();q[0]+=go[0];q[1]+=go[1];return q[0]||q[1]?{...pb,x:pb.x+q[0],y:pb.y+q[1]}:pb;} // growOff: the hop before it grows up (js/growup.js)
/* SEEING ITS NATURE (Jackie, Nov 7): the quirks happen on screen, not just in a caption. All moves are whole steps of 5 (one art pixel).
   moon  : a really chaotic monster (lawful-chaotic at -0.6 or wilder) sometimes floats up and bounces slowly around the room in
           moon gravity, and keeps at it until you drag it back down to earth.
   bonk  : it hops over toward the thing it bonks, then back.   tidy: a quick, neat little shuffle in place.
   boo   : a shark-grin spooky face at the cat (teens and adults), with a hop toward the cat. */
const MOON_G=140,R5=v=>Math.round(v/5)*5;
function quirkOff(){let x=0,y=0;if(st.float)y-=R5(st.float.h);
 if(st.bonkT>0){const t=st.bonkT,d=st.bonkDir||1;if(t>.38){x+=d*20;y-=15;}else if(t>.25){x+=d*30;y-=5;}else if(t>.12)x+=d*15;}
 if(st.tidyT>0)x+=Math.floor(st.tidyT*8)%2?5:-5;if(st.nodT>0)y+=st.nodT>.15?5:0;return [x,y];} // nod: dips one art pixel, then back
function quirkMotion(dt){if(st.bonkT>0)st.bonkT-=dt;if(st.nodT>0)st.nodT-=dt;if(st.tidyT>0)st.tidyT-=dt;if(st.spookT>0)st.spookT-=dt;
 const f=st.float;if(!f)return;if(drag.on&&st.id===drag.id){st.float=null;return;} // grabbed: back to earth
 f.vh-=MOON_G*dt;f.h+=f.vh*dt;
 if(f.h<=0){f.h=0;if(st.night||st.nap>0){st.float=null;return;} // bedtime: it lands and stays
  f.vh=rnd(250,330);sfx('boing');}
 st.free=st.free||{x:SPOT.rugC.x,y:SPOT.rugC.y};st.free.x+=f.vx*dt;
 if(st.free.x<FLOOR_X0+60){st.free.x=FLOOR_X0+60;f.vx=Math.abs(f.vx);}if(st.free.x>FLOOR_X1-60){st.free.x=FLOOR_X1-60;f.vx=-Math.abs(f.vx);}}
// NEW teen/adult art per species (from Jackie), shown at target heights: teen 45%, adult 60% of the room
const NEWART0={1:{teen:imgLater('teen_01.png'),adult:imgLater('adult_01.png'),face:{teen:[0.494, 0.398],adult:[0.491, 0.511]}},2:{teen:imgLater('teen_02.png'),adult:imgLater('adult_02.png'),face:{teen:[0.499, 0.363],adult:[0.493, 0.375]}},3:{teen:imgLater('teen_03.png'),adult:imgLater('adult_03.png'),face:{teen:[0.493, 0.477],adult:[0.498, 0.532]}},4:{teen:imgLater('teen_04.png'),adult:imgLater('adult_04.png'),face:{teen:[0.5, 0.503],adult:[0.486, 0.523]}},5:{teen:imgLater('teen_05.png'),adult:imgLater('adult_05.png'),face:{teen:[0.494, 0.414],adult:[0.503, 0.497]}},6:{teen:imgLater('teen_06.png'),adult:imgLater('adult_06.png'),face:{teen:[0.492, 0.401],adult:[0.507, 0.364]}},7:{teen:imgLater('teen_07.png'),adult:imgLater('adult_07.png'),face:{teen:[0.501, 0.445],adult:[0.5, 0.491]}},8:{teen:imgLater('teen_08.png'),adult:imgLater('adult_08.png'),face:{teen:[0.497, 0.352],adult:[0.499, 0.414]}},9:{teen:imgLater('teen_09.png'),adult:imgLater('adult_09.png'),face:{teen:[0.495, 0.42],adult:[0.509, 0.465]}},10:{teen:imgLater('teen_10.png'),adult:imgLater('adult_10.png'),face:{teen:[0.542, 0.48],adult:[0.491, 0.532]}},11:{teen:imgLater('teen_11.png'),adult:imgLater('adult_11.png'),face:{teen:[0.491, 0.53],adult:[0.469, 0.528]}},12:{teen:imgLater('teen_12.png'),adult:imgLater('adult_12.png'),face:{teen:[0.503, 0.431],adult:[0.495, 0.385]}},13:{teen:imgLater('teen_13.png'),adult:imgLater('adult_13.png'),face:{teen:[0.499, 0.242],adult:[0.505, 0.267]}},14:{teen:imgLater('teen_14.png'),adult:imgLater('adult_14.png'),face:{teen:[0.499, 0.289],adult:[0.503, 0.318]}},15:{teen:imgLater('teen_15.png'),adult:imgLater('adult_15.png'),face:{teen:[0.499, 0.368],adult:[0.499, 0.419]}},16:{teen:imgLater('teen_16.png'),adult:imgLater('adult_16.png'),face:{teen:[0.5, 0.419],adult:[0.498, 0.422]}}};
const NEWART=new Proxy(NEWART0,{get(t,k){const v=t[k];if(v&&v.teen&&(v.teen._src||v.adult._src)){imgWake(v.teen);imgWake(v.adult);}return v;}});
// the drawings for the monsters in the save are fetched now, so they are in before the room shows; a kind that arrives later is fetched when it is first drawn
function artPics(sp){const n=NEWART0[sp+1];return [BABY0[sp],ELDER0[sp],BABY_SLEEP0[sp],BABY_EAT0[sp]].concat(n?[n.teen,n.adult]:[]);}
function artWake(sp){if(sp==null||sp<0||sp>15)return;artPics(sp).forEach(imgWake);}
// whether a kind's drawings are in, and a call back once they are (the journal draws a portrait again when its pictures arrive)
function artReady(sp){return sp==null||sp<0||sp>15||artPics(sp).every(i=>!i._src&&i.complete);}
function artThen(sp,f){if(artReady(sp))return;artWake(sp);const P=artPics(sp).filter(i=>!i.complete);let n=P.length;if(!n){f();return;}const d=()=>{if(--n===0)f();};P.forEach(i=>{i.addEventListener('load',d,{once:true});i.addEventListener('error',d,{once:true});});}
if(/[?&]test\b/.test(location.search))for(let i=0;i<16;i++)artWake(i); // the tests change a monster's kind on the spot and look at once, so they have every kind ready
else if(st.started)for(const q of [st].concat(st.others||[]))artWake(q.species);
// AGE SIZES at the front of the rug (100%); depthK shrinks them farther back. A teen is 1.45x a kid, an adult 1.9x (adult = 60% of the room, as Jackie set).
// Every kid is the same height (they only ever sit around 2/3 depth, so none is drawn bigger than its PNG). A teen or adult drawing
// shorter than AGE_REF isn't blown up to full height (squat ones stay squat, as Jackie decided), so those come out a little under 1.45x / 1.9x.
const KID_DIV=2.9,TEEN_X=1.5; /* Jackie, later on Nov 25: "the kid is a little too big", then "Shrink the teen too". A tenth smaller again, and the teen is one and a half kids as before */ /* Jackie, Nov 25: "kids should be smaller, and teens relative to them". A kid was the adult's height over 1.9 and is now over 2.4 (about a fifth smaller); a teen is one and a half kids, so it shrank with them. Adults are unchanged. */
const AGE_H={kid:.60*942/KID_DIV,teen:.60*942*TEEN_X/KID_DIV,adult:.60*942},AGE_REF={kid:229,teen:460,adult:740},TARGET_H={teen:AGE_H.teen,adult:AGE_H.adult};
function plantDepth(){return onChair()?DEPTH.chair:spotDepth(spotKey());}
function ageArt(){const n=NEWART[st.species+1];if(!n||st.stage<6)return null;const k=st.stage>=8?'adult':'teen';return ok(n[k])?{im:n[k],k,face:n.face[k]}:null;}
function plantBoxRaw(){const sp=SPOT[spotKey()];
 if(st.stage<4){const [nx,ny]=plantNudge(),f=seedFrame();if(!ok(f))return {img:null,x:sp.x-60+nx,y:sp.y-80+ny,w:120,h:80};const k=SEED_K*depthK(plantDepth()),w=f.naturalWidth*k,h=f.naturalHeight*k;
  return {img:null,seed:f,seedK:k,x:Math.round(sp.x-w/2)+nx,y:Math.round(sp.y-h+bottomPad(f)*k)+ny+(SEED_SIT[spotKey()]||0),w,h};} // the pot's real bottom on the spot's surface line, set back from its front edge
 let im,sc=1;const aa=ageArt(),age=st.stage<=5?'kid':st.stage>=8?'adult':'teen';if(st.stage<=5){im=BABY[st.species];sc=AGE_H.kid/(im.naturalHeight||AGE_REF.kid);}else if(aa){im=aa.im;sc=AGE_H[age]/Math.max(im.naturalHeight,AGE_REF[age]);} /* squat drawings aren't blown up */else{im=ELDER[st.species];sc=AGE_H[age]/(im.naturalHeight||601);} /* stand-in */
 const wl=st.witherLv||0;let w=im.naturalWidth*sc*(1-.05*wl),h=im.naturalHeight*sc*(1-.07*wl); // withering: hunches and curls in, one clear step per level
 const dk=depthK(plantDepth())*growK()*(!onChair()&&spotKey()==='crate'&&bassinetOut()?BASS_K:1)/* mid grow-up: part of the way to its new size, face and all; a little smaller in the bassinet, to sit inside its hood */,at=onChair()?CHAIR_SEAT:sp;w*=dk;h*=dk;sc*=dk; // the armchair is just another spot: its depth, like any other
 const [nx,ny]=plantNudge(),inBass=!onChair()&&spotKey()==='crate'&&bassinetOut();return {img:im,x:at.x-w/2+nx,y:inBass?BASS_TOP+ny:at.y-h+padPx(im,h)+ny,w,h,scale:sc,dk};} // in the bassinet it is placed by the top of its head (js/room.js) // pot bottom on the surface line
function ageName(s=st.stage){return s<1?'seed':s<4?'sprout':s<6?'kid':s<8?'teen':'adult';}
function plantSpotName(){if(onChair())return 'chair';const k=spotKey();return k==='free'?'rug':k;}
function plantNudge(){return NUDGE.plant[(st.species+1)+'|'+ageName()+'|'+plantSpotName()]||[0,0];}
// SLEEPING IN THE ARMCHAIR (Jackie): asleep plants sit on the seat, sized by the chair's depth like any spot
const CHAIR_SEAT={x:628,y:SURFACE.chair}; // on the clear part of the seat, right of the throw
// the chair's arms and seat front are redrawn over the sleeping plant so it nestles INTO the seat
const CHAIR_FRONT=[[440,598,84,160],[686,598,76,160],[520,650,170,104]]; /* the arms, and the seat from its front lip down: a pot sits back on the seat, so the lip hides its bottom edge (Jackie, Nov 25: "the kid should sit on the chair better") */
let chairId=null,ACT=null;function onChair(){return st.stage>=4&&(st.nap>0||st.night)&&!(drag.on&&st.id===drag.id)&&st.id===chairId;} // only the plant you're dragging leaves the chair
function inChair(){return onChair()||(!(drag.on&&st.id===drag.id)&&st.stage>=4&&spotKey()==='chair');} // napping there, or sitting there awake
function pickChair(){const p=allRaw().find(q=>q.perch==='chair'&&q.stage>=6&&q.stage>=0);if(p){chairId=p.id;return;} /* someone sits in it awake: it's theirs */const c=allRaw().filter(p=>p.stage>=4&&(p.nap>0||st.night)&&!(p.perch==='crate'&&bassinetOut()));/* a kid in the bassinet sleeps there */c.sort((a,b)=>(b.nap>0)-(a.nap>0)||a.id-b.id);chairId=c.length?c[0].id:null;}
function baseY(){return onChair()?CHAIR_SEAT.y:SPOT[spotKey()].y;}
// NEEDS SHOW ONLY ON THE PLANT (Jackie, Nov 3; RULES.md 10): never on tools, curtains or the room. Each in a few clear steps, and back in steps once the need is met.
//  not enough water: fades to gray (dryLv 0-4, gradually: 16 tiny levels)            too much water: sits in a puddle, a bit soggy and droopy (puddleLv 0-3, dries over time)
//  not enough light: withers (witherLv 0-3: droops, hunches, curls in, colors a little dull)
//  too much light: burns (burnLv 0-3: squints, leans away, toasty scorched edges and tips; the tiny flame only in the extreme case)
// The looks are pre-made per image and level and cached; nothing blends live.
const DRY_FROM=.45,DRY_FULL=.9,DRY_FINE=4,DRY_HEAL=2,NEED_STEP=.5; // gray starts at thirst .45 and is full at .9, in quarter-steps (16 tiny levels, so it comes on gradually); watering brings the color back over 2 s; seconds per step back for the other looks
const LIGHT_OK_FOR=30,HI_WAIT=40,HI_FLAME=80,WITHER_AT=[6,30,60],BURN_AT=[40,60,80],PUDDLE_T=30; // light timings in game seconds x speed (lightBad); a puddle dries in 30 s
function stepLv(k,target,dt){st[k]=st[k]||0;if(target>=st[k]){st[k]=target;st[k+'T']=0;return;}st[k+'T']=(st[k+'T']||0)+dt;if(st[k+'T']>=NEED_STEP){st[k+'T']=0;st[k]--;}} // worse as it happens, better one step at a time
function needTick(dt){const dry=st.stage<0?0:Math.floor(clamp((st.needs.thirst-DRY_FROM)/(DRY_FULL-DRY_FROM),0,1)*4*DRY_FINE)/DRY_FINE; // 0-4 in quarter steps
 st.dryRaw=dry>=(st.dryRaw??st.dryLv??0)?dry:Math.max(dry,(st.dryRaw??st.dryLv??0)-dt*4/DRY_HEAL);st.dryLv=Math.ceil(st.dryRaw*DRY_FINE-1e-9)/DRY_FINE; // grays as thirst rises; color returns smoothly
 stepLv('witherLv',st.lightState==='lo'?WITHER_AT.filter(v=>st.lightBad>=v).length:0,dt);
 stepLv('burnLv',st.lightState==='hi'?BURN_AT.filter(v=>st.lightBad>=v).length:0,dt);
 st.puddleLv=st.over>0&&st.overType==='water'?Math.ceil(st.over/PUDDLE_T*3):0;}
function needK(){return Math.min(1,(st.dryLv||0)/4+(st.witherLv||0)*.1);} // how far colors drain: thirst grays, withering dulls a little
const TOASTY=[150,78,32],toastK=burn=>burn>0?.3+.15*burn:0;
const lookCache=new Map();
// one pre-made look per image + level: colors drained by k, and a crisp toasty band along the edges (wider at the top tips) when burned. The whole sprite, pot too (keep it simple); outlines stay black.
function needLook(im,k,burn){if(k<=0&&burn<=0)return im;const key=im.src+'|'+k.toFixed(2)+'|'+burn;let c=lookCache.get(key);if(c)return c;
 const W2=im.naturalWidth,H2=im.naturalHeight;c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');x.drawImage(im,0,0);
 let d;try{d=x.getImageData(0,0,W2,H2);}catch(e){return im;}const a=d.data,tipY=H2*.45,R=Math.max(2,Math.round(H2*.008*burn)),Rt=Math.round(R*1.6),t=toastK(burn);
 let edge=null;if(burn>0){edge=new Uint8Array(W2*H2).fill(255);const q=[],N=W2*H2,dark=p=>a[p*4+3]>40&&a[p*4]+a[p*4+1]+a[p*4+2]<170;for(let p=0;p<N;p++)if(a[p*4+3]<=40){edge[p]=0;q.push(p);} // steps in from the outside and from the outline, so leaf edges toast inside the black line
  // the outline is the dark line that touches the outside. Dark marks inside the body (a baby's eyes and mouth are part of its drawing) are not outline: they used to toast a brown ring round themselves (Jackie, Nov 27: the baby in the bassinet "looks weird")
  for(let h=0;h<q.length;h++){const p=q[h],px=p%W2;for(const n of[px>0?p-1:-1,px<W2-1?p+1:-1,p-W2,p+W2])if(n>=0&&n<N&&edge[n]===255&&dark(n)){edge[n]=0;q.push(n);}}
  for(let h=0;h<q.length;h++){const p=q[h],dd=edge[p];if(dd>=Rt)continue;const px=p%W2;for(const n of[px>0?p-1:-1,px<W2-1?p+1:-1,p-W2,p+W2])if(n>=0&&n<W2*H2&&edge[n]>dd+1){edge[n]=dd+1;q.push(n);}}}
 for(let p=0,i=0;p<W2*H2;p++,i+=4){if(a[i+3]===0)continue;const r=a[i],g=a[i+1],b=a[i+2];if(r+g+b<170)continue; // black outlines stay black
  const y=(p/W2)|0;
  let R1=r,G1=g,B1=b;if(k>0){const L=.3*r+.59*g+.11*b;R1+=(L-r)*k;G1+=(L-g)*k;B1+=(L-b)*k;}
  if(edge&&edge[p]<=(y<tipY?Rt:R)){R1+=(TOASTY[0]-R1)*t;G1+=(TOASTY[1]-G1)*t;B1+=(TOASTY[2]-B1)*t;}
  a[i]=Math.round(R1);a[i+1]=Math.round(G1);a[i+2]=Math.round(B1);}
 x.putImageData(d,0,0);if(lookCache.size>24)lookCache.clear();lookCache.set(key,c);return c;}
function needHex(hex,k,burn){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const L=.3*r+.59*g+.11*b,t=toastK(burn);r+=(L-r)*k;g+=(L-g)*k;b+=(L-b)*k;
 r+=(TOASTY[0]-r)*t;g+=(TOASTY[1]-g)*t;b+=(TOASTY[2]-b)*t;return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;} // the same steps for the code-drawn sprouts
function droopOff(){const n=Math.max(st.witherLv||0,Math.min(2,st.puddleLv||0));return (n?Math.round(plantBoxRaw().h*.04*n):0)+growDip();} // whole pixels: withering or soggy, the top sags; growDip: the crouch before it grows up
// petrifying: stony grey creeps in and cracks spread across the body (not the pot). seeded per species so cracks stay put
function drawCracks(b){const p=st.parch,W2=tintCv.width,H2=tintCv.height,body=H2*.72;
 tg.save();tg.globalCompositeOperation='source-atop';tg.beginPath();tg.rect(0,0,W2,body);tg.clip();
 tg.fillStyle=`rgba(150,140,130,${p*.45})`;tg.fillRect(0,0,W2,body);
 let seed=(st.species+1)*9301;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const n=Math.ceil(p*9),U=Math.max(3,Math.round(W2/75));
 for(let c=0;c<9;c++){let x=W2*(.2+R()*.6),y=body*(.15+R()*.75);const len=10+Math.floor(R()*14);let dx=R()<.5?-1:1;
  if(c>=n){for(let i=0;i<len*3;i++)R();continue;}
  for(let i=0;i<len*Math.min(1,p*3);i++){tg.fillStyle='rgba(52,24,57,.85)';tg.fillRect(Math.round(x),Math.round(y),U,U);tg.fillStyle='rgba(255,240,210,.35)';tg.fillRect(Math.round(x)+U,Math.round(y),Math.max(1,U/2),U);
   const r=R();if(r<.45)y+=U;else if(r<.8)x+=dx*U;else{x+=dx*U;y+=U;}if(R()<.12)dx=-dx;}}
 tg.restore();}
const tintCv=document.createElement('canvas'),tg=tintCv.getContext('2d');
// TOPPERS = traits earned from treats (Jackie: cute, not scary). Worn on top of the head; journal lets you switch.
const TOPPER_IMG={'Orbiting sun':img('charm_sun.png'),'Moss sprout':img('charm_moss.png'),'Sugar crystal':img('charm_crystal.png'),'Pizza bow':img('charm_pizza.png'),'Lily-of-the-valley':img('charm_lily.png'),'Dino-skull clip':img('charm_skull.png'),'Heart-charm bow':img('charm_heart.png')}; // treat charms (Jackie's sheet)
const headCache=new Map();
// head top = climb straight up from the face until the body ends (so toppers sit on the head, not on leaf tips or curls)
function headTop(im,fu,fv){const key=im.src+'|'+fu+'|'+fv;let h=headCache.get(key);if(h)return h;const W2=im.naturalWidth,H2=im.naturalHeight;
 const u=Math.round(fu*W2);let v=Math.round(fv*H2);while(v>0&&(alphaAt(im,u,v-1)>60||alphaAt(im,u-4,v-1)>60||alphaAt(im,u+4,v-1)>60))v--;
 h={u:fu,v:v/H2};headCache.set(key,h);return h;}
function drawTopper(b,bob){const t=st.wear||((st.traits||[]).slice(-1)[0]);const ti=TOPPER_IMG[t];if(!ti||!ok(ti)||!b.img||st.stage<4)return;
 const aa=ageArt(),fp=st.stage>=6?(aa?aa.face:FACE[st.species]):[.5,.6],ht=headTop(b.img,fp[0],fp[1]),w=Math.round(b.w*(st.stage>=6?.26:.34)),h=Math.round(ti.naturalHeight*w/ti.naturalWidth);
 const x=Math.round(b.x+b.w*(ht.u+.14)-w/2),y=Math.round(b.y+b.h*ht.v-h*.45+bob);g.drawImage(ti,x,y,w,h);}
// POTS (Jackie): earned by doing things; swap in the journal. A new pot replaces only the old pot's pixels, so leaves draped over the rim stay in front.
const POTS=[
 {id:'drip',name:'Sunny drip pot',how:'grow up to a teen'},
 {id:'speckle',name:'Speckled stoneware',how:'grow up to an adult'},
 {id:'moon',name:'Moon-and-stars pot',how:'first night asleep in the armchair'},
 {id:'candy',name:'Candy-stripe pot',how:'read 10 fairy tales'},
 {id:'plaid',name:'Plaid pot',how:'read the almanac 10 times'},
 {id:'rainbow',name:'Rainbow pot',how:'read 10 nonsense poems'},
 {id:'eye',name:'All-seeing pot',how:'read the grimoire 10 times'},
 {id:'frost',name:'Frosted pot',how:'look into the crystal ball 30 times'},
 {id:'gold',name:'Gold-dot pot',how:'cover all its needs on 5 days'},
 {id:'kintsugi',name:'Mended pot',how:'nurse it back after it got very thirsty'},
 {id:'basket',name:'Basket pot',how:'pet it 25 times'},
 {id:'lavender',name:'Lavender scallop pot',how:'give it 10 treats'}];
const POTS_ON=false; // pots paused (Jackie, Nov 3): every plant keeps its own starter pot
const POT_IMG={};POTS.forEach(p=>POT_IMG[p.id]=img('pot_'+p.id+'.png'));
function earnPot(id){if(!POTS_ON)return;st.pots=st.pots||[];if(st.pots.includes(id))return;st.pots.push(id);st.potOn=id;const p=POTS.find(q=>q.id===id);setTimeout(()=>{sfx('chime');burst('heart',plantBox().x+plantBox().w/2,plantBox().y+plantBox().h-40,3);say('A new pot: '+p.name+'! It\'s in the journal.',5);},700);save();}
function bump(k,n=1){st.cnt=st.cnt||{};st.cnt[k]=(st.cnt[k]||0)+n;return st.cnt[k];}
const potCache=new Map();
function rowSpan(data,W,y){let l=-1,r=-1;for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]>40){if(l<0)l=x;r=x;}return [l,r];}
function lastRow(data,W,H){for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]>40)return y;return H-1;}
// pot shape: walk up from the bottom; the widest non-leaf row is the rim. Fit new pot rim-to-bottom onto old rim-to-bottom.
function isLeaf(D,i){return D[i+3]>40&&D[i+1]>D[i]+15&&D[i+1]>D[i+2]+25;}
function potShape(D,W,H){const sb=lastRow(D,W,H);const [l0,r0]=rowSpan(D,W,Math.max(0,sb-4));const cx=Math.round((l0+r0)/2);let best={w:r0-l0+1,y:sb-4,l:l0,r:r0};
 for(let y=sb-4;y>Math.max(0,sb-H*.6);y--){let l=cx,r=cx;if(D[(y*W+cx)*4+3]<=40||isLeaf(D,(y*W+cx)*4))break;while(l>0&&D[(y*W+l-1)*4+3]>40&&!isLeaf(D,(y*W+l-1)*4))l--;while(r<W-1&&D[(y*W+r+1)*4+3]>40&&!isLeaf(D,(y*W+r+1)*4))r++;
  if(r-l+1>=best.w){best={w:r-l+1,y,l,r};}}
 return {sb,rimY:best.y,l:best.l,r:best.r};}
function firstRow(D,W,H){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(D[(y*W+x)*4+3]>40)return y;return 0;}
// POT AS ITS OWN PIECE (Jackie): split the sprite into plant (above the rim top), the old pot (dropped), and leaves draping below the rim top (kept in front).
// New pot: scaled evenly to the old rim width, its rim top on the old rim top; then everything shifts so the new pot's bottom sits on the floor.
function rimTop(D,W,o){let best=o.rimY;for(const x0 of[o.l+3,o.l+8,o.r-3,o.r-8]){let y=o.rimY;while(y>0&&D[((y-1)*W+x0)*4+3]>40&&!isLeaf(D,((y-1)*W+x0)*4))y--;best=Math.min(best,y);}return best;}
function potted(im,pim){const key=im.src+'|'+pim.src;let c=potCache.get(key);if(c)return c;
 const W2=im.naturalWidth,H2=im.naturalHeight;
 const sc0=document.createElement('canvas');sc0.width=W2;sc0.height=H2;const s0=sc0.getContext('2d');s0.drawImage(im,0,0);let D0;try{D0=s0.getImageData(0,0,W2,H2).data;}catch(e){return im;}
 const pc=document.createElement('canvas');pc.width=pim.naturalWidth;pc.height=pim.naturalHeight;const px=pc.getContext('2d');px.drawImage(pim,0,0);const pd=px.getImageData(0,0,pc.width,pc.height),P=pd.data;
 for(let i=0;i<P.length;i+=4)if(P[i]>180&&P[i+2]>150&&P[i+1]<120)P[i+3]=0;px.putImageData(pd,0,0);
 const o0=potShape(D0,W2,H2),n=potShape(P,pc.width,pc.height),nTop=firstRow(P,pc.width,pc.height);
 // size from the pot's BOTTOM row (never hidden by draping leaves/tentacles), then rim top = bottom minus the new pot's height
 const [bl,br]=rowSpan(D0,W2,Math.max(0,o0.sb-4)),[nbl,nbr]=rowSpan(P,pc.width,Math.max(0,n.sb-4));
 const k=(br-bl+1)/(nbr-nbl+1),rt=Math.round(o0.sb-(n.sb-nTop)*k),cx0=(bl+br)/2;
 const o={sb:o0.sb,rimY:rt,l:Math.round(cx0-(n.r-n.l+1)*k/2),r:Math.round(cx0+(n.r-n.l+1)*k/2)};
 const pw=Math.round(pc.width*k),ph=Math.round(pc.height*k),ox=Math.round(o.l-n.l*k),oy=Math.round(rt-nTop*k);
 // where the plant's base sat on the OLD pot (rim top); fall back to the typical starter-pot proportion if leaves hide it
 const bw=br-bl+1;let oldRt=rimTop(D0,W2,o0);const rr=(o0.sb-oldRt)/bw;if(!(rr>.85&&rr<1.35))oldRt=Math.round(o0.sb-1.05*bw);
 const delta=0; // >0: new pot is taller, everything lifts
 const band=Math.round((o.r-o.l)*.12),sink0=-Math.round(band*.6),shiftP=rt-oldRt+sink0; // move the plant so its base meets the NEW rim top
 const up=Math.max(0,-shiftP),down=0,H3=H2+up;
 c=document.createElement('canvas');c.width=W2;c.height=H3;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const dark=i=>D0[i+3]>40&&D0[i]+D0[i+1]+D0[i+2]<230&&!(D0[i+2]>D0[i]+40); // not the old pot's blue checks // keep the plant's dark outlines: a dark pixel touching leaf green counts as plant
 const LM=new Uint8Array(W2*H2);for(let q=0;q<W2*H2;q++)if(isLeaf(D0,q*4))LM[q]=1; // leaf mask, grown by 3px once (fast)
 const NL=new Uint8Array(W2*H2);for(let y=0;y<H2;y++)for(let x0=0;x0<W2;x0++)if(LM[y*W2+x0])for(let dy=-8;dy<=8;dy++){const Y=y+dy;if(Y<0||Y>=H2)continue;for(let dx=-8;dx<=8;dx++){const X=x0+dx;if(X>=0&&X<W2)NL[Y*W2+X]=1;}}
 const nearLeaf=(xx,y)=>NL[y*W2+xx]===1;
 const pc0=i=>(D0[i]>190&&D0[i+1]>150&&D0[i+2]>90&&D0[i]>=D0[i+1]&&D0[i+1]>=D0[i+2]&&D0[i]-D0[i+2]>30)||(D0[i+2]>D0[i]+40&&D0[i+2]>90);
 const PM=new Uint8Array(W2*H2);for(let q=0;q<W2*H2;q++)if(D0[q*4+3]>40&&pc0(q*4)&&!LM[q])PM[q]=1;
 const NP=new Uint8Array(W2*H2);for(let y=0;y<H2;y++)for(let x0=0;x0<W2;x0++)if(PM[y*W2+x0])for(let dy=-5;dy<=5;dy++){const Y=y+dy;if(Y<0||Y>=H2)continue;for(let dx=-5;dx<=5;dx++){const X=x0+dx;if(X>=0&&X<W2)NP[Y*W2+X]=1;}}
 // plant = anything that isn't the old pot: pot colors go, and dark outline pixels go only if they hug the pot and not a leaf
 const isPlant=(i,xx,y)=>{const q=y*W2+xx;return D0[i+3]>40&&!PM[q]&&NL[q]===1;}; // leaf plus its own outline/highlights (within 8px of leaf green), never old-pot colors
 const plant=new Uint8ClampedArray(D0.length),drape=new Uint8ClampedArray(D0.length);
 for(let y=0;y<H2;y++)for(let xx=0;xx<W2;xx++){const i=(y*W2+xx)*4;if(D0[i+3]<=40)continue;const inMouth=y<rt&&y>=rt-band&&xx>=o.l&&xx<=o.r&&!isPlant(i,xx,y);if(inMouth)continue; // old pot's opening/back rim
 const tgt=y<rt?plant:(isPlant(i,xx,y)?drape:null);if(tgt){tgt[i]=D0[i];tgt[i+1]=D0[i+1];tgt[i+2]=D0[i+2];tgt[i+3]=D0[i+3];}}
 const lay=a=>{const t=document.createElement('canvas');t.width=W2;t.height=H2;t.getContext('2d').putImageData(new ImageData(a,W2,H2),0,0);return t;};
 const py=down; // plant/drape offset inside the canvas (shifted down if the new pot is shorter)
 const sink=sink0; // plant sits a bit higher, on top of the rim (Jackie) // settle the plant down into the new pot so no gap shows under its base
 // pot sits BEHIND the monster (Jackie): pot first, then the plant, then draping leaves
 // pot downscale: averaged (not nearest-neighbor) so stripes, wicker and cracks don't stair-step; edges hardened after
 const sp=document.createElement('canvas');sp.width=pw;sp.height=ph;const spx=sp.getContext('2d');spx.imageSmoothingEnabled=true;spx.imageSmoothingQuality='high';
 let tmp=pc,tw=pc.width,th=pc.height;while(tw/2>pw){const h2=document.createElement('canvas');h2.width=Math.round(tw/2);h2.height=Math.round(th/2);const hx=h2.getContext('2d');hx.imageSmoothingEnabled=true;hx.imageSmoothingQuality='high';hx.drawImage(tmp,0,0,h2.width,h2.height);tmp=h2;tw=h2.width;th=h2.height;}
 spx.drawImage(tmp,0,0,pw,ph);const spd=spx.getImageData(0,0,pw,ph),SP=spd.data;for(let q=3;q<SP.length;q+=4)SP[q]=SP[q]>110?255:0;spx.putImageData(spd,0,0);
 x.drawImage(sp,ox,oy+up);x.drawImage(lay(plant),0,shiftP+up);x.drawImage(lay(drape),0,shiftP+up);
 c.naturalWidth=W2;c.naturalHeight=H3;c.complete=true;c.src=key;c.lift=-shiftP;if(potCache.size>60)potCache.clear();potCache.set(key,c);return c;}
function kidEating(){return st.stage>=4&&st.stage<=5&&typeof feedMouth==='function'&&feedMouth()===2&&ok(BABY_EAT[st.species]);}
function drawPlant(){let b=plantBox();const MO=moveOff();b={...b,x:b.x+(st.id===ACT?Math.round(BOING.ox):0)+MO[0]};const bob=((st.stage>=4&&!st.night)?Math.round(Math.sin(T*2.2)*1.5):0)+(st.id===ACT?Math.round(BOING.oy):0)+MO[1]+chompDip();
 if(!b.img){if(b.seed)drawSeedPot(b);return b;}
 if(!ok(b.img)||b.w<1||b.h<1)return b; // still loading
 const asleep=st.nap>0||st.night;
 if(asleep&&st.stage>=4&&st.stage<=5&&ok(BABY_SLEEP[st.species])){const si=BABY_SLEEP[st.species],o=SLEEP_OFF[st.species];const k=b.scale||1,line=b.y+b.h-padPx(b.img,b.h),h2=si.naturalHeight*k;b={...b,img:si,x:b.x+o[0]*k,y:line-h2+padPx(si,h2),w:si.naturalWidth*k,h:h2};} // sleeping picture: same pot line, its own real bottom
 else if(kidEating())b={...b,img:BABY_EAT[st.species]}; /* a kid opens its mouth for food, as teens and adults do: while a treat or the mash is held over it, and on the bite (Jackie, Nov 25: "make the kid's mouth open when it eats ... then everyone") */
 const nk=needK();
 const pim=POTS_ON&&st.potOn&&POT_IMG[st.potOn],src=(pim&&ok(pim))?potted(b.img,pim):b.img;
 const sY=b.h/b.img.naturalHeight,floorY=b.y+b.h,cH=Math.round(src.naturalHeight*sY),drawY=floorY-cH;
 if(src.lift){b={...b,y:b.y-Math.round(src.lift*sY)};} // plant moves with the new pot's rim (faces/toppers follow)
 tintCv.width=Math.ceil(b.w);tintCv.height=cH;tg.imageSmoothingEnabled=false;tg.clearRect(0,0,tintCv.width,tintCv.height);
 tg.drawImage(needLook(src,nk,st.burnLv||0),0,0,b.w,cH);
 const evil=clamp(-st.ge,0,1),good=clamp(st.ge,0,1);
 if(evil>.05||good>.05){tg.globalCompositeOperation='source-atop';const fadeK=1-nk;tg.fillStyle=evil>good?`rgba(108,97,164,${evil*.38*fadeK})`:`rgba(245,171,107,${good*.18*fadeK})`;tg.fillRect(0,0,tintCv.width,tintCv.height);tg.globalCompositeOperation='source-over';} // a parched plant is fully gray, personality tint too
 litOver(tg,tintCv.width,tintCv.height,lightAt(b.x+b.w/2,floorY)); // lit like the room where it stands (js/light.js)
 // petrifying cracks removed (Jackie: too scary); thirst = fading to gray only
 const lean=leanOff(),droop=droopOff();if(!lean&&!droop)g.drawImage(tintCv,Math.round(b.x),Math.round(drawY)+bob);
 else{const tw=tintCv.width,th=tintCv.height,cut=Math.round(th*.72),X=Math.round(b.x),Y=Math.round(drawY)+bob; // leaning or drooping: the pot stays, the body shifts in whole-pixel steps, most at the top
  g.drawImage(tintCv,0,cut,tw,th-cut,X,Y+cut,tw,th-cut);for(let s=2;s>=0;s--){const y0=Math.round(cut*s/3),y1=Math.round(cut*(s+1)/3),f=(3-s)/3;g.drawImage(tintCv,0,y0,tw,y1-y0,X+Math.round(lean*f),Y+y0+Math.round(droop*f),tw,y1-y0);}
  b={...b,x:b.x+lean,y:b.y+droop};} // face and charm move with the head
 if(st.stage>=6)drawElderFace(b,bob);
 drawTopper(b,bob);
 return b;}
// mouth set B (Jackie's second sheet): 1 w,2 big open+tongue,3 blep,4 sly fang smirk,5 blushing smile,6 small cat w,7 fang grin+tongue,8 flat line,9 blushing frown,10 w+fang,11 shark grin,12 heart tongue
const MOUTH_BY={'Lawful Good':5,'Neutral Good':1,'Chaotic Good':12,'Lawful Neutral':8,'True Neutral':6,'Chaotic Neutral':3,'Lawful Evil':4,'Neutral Evil':10,'Chaotic Evil':11};
function mouthNow(){const fm=feedMouth();if(fm)return fm;if(st.spookT>0)return 11; /* the spooky face */if(st.grump>0)return 9;if(grinning())return 10;const sad=st.lightState!=='ok'||st.needs.thirst>.8||st.needs.attention>.6;if(sad)return 9;return MOUTH_BY[align()]||6;}
function drawElderFace(b,bob){ // face kit: eyes = gene, mouth = disposition/mood. drawn at the same scale as the body
 const aa=ageArt(),f=aa?aa.face:FACE[st.species],sc=TARGET_H[st.stage>=8?'adult':'teen']/601*.54*(b.dk||1); /* 10% smaller again (Jackie) *//* faces 40% smaller (Jackie) */const cx=b.x+b.w*f[0],cy=b.y+b.h*f[1]+bob;
 const closed=st.nap>0||st.night||blink>0||st.listen>0||squinting();
 const e=(st.eye|0)%16,eo=EYE_O[e],ec=EYE_C[e],m=MOUTH[mouthNow()-1];
 if(!ok(eo)||!ok(ec)||!ok(m))return;
 const eh=eo.naturalHeight*sc,ew=eo.naturalWidth*sc,ey=cy-eh/2-40*sc;
 if(closed){const w=ec.naturalWidth*sc,h=ec.naturalHeight*sc;g.drawImage(ec,Math.round(cx-w/2),Math.round(ey+eh/2-h/2),Math.round(w),Math.round(h));}
 else g.drawImage(eo,Math.round(cx-ew/2),Math.round(ey),Math.round(ew),Math.round(eh));
 const mw=m.naturalWidth*sc,mh=m.naturalHeight*sc;g.drawImage(m,Math.round(cx-mw/2),Math.round(ey+eh+8*sc),Math.round(mw),Math.round(mh));}
function drawSeedPot(b){ // Jackie's seedling frames; thirst grays and sun toasts them like any plant (needLook), and a leaning sprout shifts its top while the pot stays
 const im=litPic(needLook(b.seed,needK(),st.burnLv||0),lightAt(b.x+b.w/2,b.y+b.h)),X=Math.round(b.x), /* lit like the room where it stands, as every other plant is (Jackie, Nov 25) */Y=Math.round(b.y),w=Math.round(b.w),h=Math.round(b.h),lean=st.stage>=1?Math.round(leanOff()/2):0,dip=growDip();g.save();g.imageSmoothingEnabled=false;
 if(!lean&&!dip)g.drawImage(im,X,Y,w,h);
 else if(dip){const nh=b.seed.naturalHeight,cut=nh-172,ch=Math.round(cut*b.seedK); // crouching before it grows up: the sprout sinks a few pixels into the pot, the pot stays
  g.drawImage(im,0,0,b.seed.naturalWidth,cut,X+lean,Y+dip,w,ch);g.drawImage(im,0,cut,b.seed.naturalWidth,nh-cut,X,Y+ch,w,h-ch);}
 else{const nh=b.seed.naturalHeight,cut=nh-172; // the sprout above the pot's rim moves (the pot is the frame's bottom 172 rows), the pot doesn't
  g.drawImage(im,0,cut,b.seed.naturalWidth,nh-cut,X,Y+Math.round(cut*b.seedK),w,h-Math.round(cut*b.seedK));g.drawImage(im,0,0,b.seed.naturalWidth,cut,X+lean,Y,w,Math.round(cut*b.seedK));}
 g.restore();}
/* ---------- growing up (Tamagotchi time, see GROW_FOR in core.js) ---------- */
function growHappy(){return !growHolds().length;}
// what is slowing its growing right now (none = full speed); the debug drawer shows these. Light only counts in the bright hours.
function growHolds(){const h=[];if(st.stage<0||st.stage>=8)return h;if(want('thirst'))h.push('thirst');if(want('attention'))h.push('lonely');
 if(!st.night&&st.stage>=1&&brightHours()&&st.lightState!=='ok')h.push(st.lightState==='hi'?'too bright':'too dim');return h;}
// a seed sprouts the moment its time is up. Every later age waits, ready, for its grow-up moment (js/growup.js): it never just happens.
function growTick(dt){if(st.stage<0||st.stage>=8||growReady())return;st.timer=Math.min(GROW_FOR[st.stage],(st.timer||0)+dt*gameSpeed()/2*(growHappy()?1:GROW_SLOW));
 if(st.stage<1&&st.timer>=GROW_FOR[st.stage]){const t=stageUp();tell(t,{kind:'important',who:st.id});}}
// one age up, right now; returns what to say. The sound and the bigger body are the proof.
function stageUp(){st.stage=NEXT[st.stage]??8;st.timer=0;st.walk=null;const W=()=>who();
 if(st.stage===1){if(!st.bornAt)st.bornAt=Date.now();sfx('soil');return 'A sprout!';} // the sprouting minute is its birth moment (birth charts, js/charts.js)
 sfx('chime');sfx('boing');
 if(st.stage===4){const had=!!st.name;if(!had)st.name=makeName(st);return had?W()+' opens its eyes!':'Hello, '+st.name+'! Its eyes are open.';}
 if(st.stage===6){if(st.perch==='crate'&&allRaw().some(q=>q.id!==st.id&&isYoung(q)))st.perch=null; /* too big for the bassinet while a younger one needs it */earnPot('drip');return W()+' is a teen now!';}
 earnPot('speckle');st.adultDay=st.day;return W()+' is an adult now!';}
// away: half rate, at most one age per absence (the rest of the time away is let go); returns what happened, by name.
// Only a seed sprouts while you're away. A sprout, kid or teen whose time came is ready and waits for you: its moment comes once you're back.
function catchUp(sec){const said=[];eachPlant(()=>{if(st.stage<0||st.stage>=8)return;const need=GROW_FOR[st.stage]-(st.timer||0),gain=sec*GROW_SLOW;
  if(gain<need){st.timer=(st.timer||0)+gain;return;}if(st.stage>=1){st.timer=GROW_FOR[st.stage];return;}const n=nameOf(st,true);stageUp();
  said.push(n+'\'s seed sprouted!');});return said;}
function want(n){if(st.stage<0)return false;if(st.stage<4)return n==='thirst'&&st.needs.thirst>.6;return st.needs[n]>.6;}
function plantUpdate(dt){const sp=gameSpeed();quirkMotion(dt);
 st.listen=Math.max(0,st.listen-dt);st.over=Math.max(0,st.over-dt);st.nap=Math.max(0,st.nap-dt);
 if(st.mv)st.mv.t+=dt;if(st.grump>0)st.grump-=dt;
 needTick(dt); // real seconds, so looks come back over a couple of seconds at any speed
 growTick(dt); // growing goes on while it sleeps
 if(st.night)return;
 if(!(grow&&grow.id===st.id)){scootTick(dt);quirkTick(dt);} /* mid grow-up it stays put */if(Math.random()<dt*.2)titleCheck();
 if(phase(st.dayT)==='golden hour'&&st.goldenSaid!==st.day){ /* only in golden hour itself: it used to say so at dusk, at night and before sunrise too (Jackie, Nov 17) */st.goldenSaid=st.day;tell('Get out your cameras, it\'s golden hour.',{kind:'teach',key:'golden'});}
 const k=dt*sp/60;
 st.needs.thirst=clamp(st.needs.thirst+k*.11/3*(st.glare===2?2:1),0,1); // a third as fast as the calm-down rate (Jackie, Nov 4): at normal speed, gray starts after ~6 min, thirsty ~8 min, fully gray ~12 min; only the little-flame case dries it twice as fast
 if(st.needs.thirst>=.95)st.wasParched=1;if(st.wasParched&&st.needs.thirst<.1&&st.stage>=4){st.wasParched=0;earnPot('kintsugi');}
 if(st.stage>=4){st.parch=st.needs.thirst>=.95?clamp((st.parch||0)+k*.35,0,1):st.needs.thirst<.5?clamp((st.parch||0)-dt*.08,0,1):(st.parch||0);} // petrifying cracks (Jackie): slow to form, heal after watering
 if(st.stage>=4){st.full=clamp((st.full||0)-k*.25,0,1);st.needs.hunger=0;st.needs.attention=clamp(st.needs.attention+k*.26,0,1);}
 const li=spotInfo(spotKey());st.light=li.L;
 let ls=st.stage<1?'ok':lightFeel(li,st.pref);if(ls==='lo'&&!brightHours())ls='ok'; // evening and night are dim for everyone: nobody withers for it
 if(ls!=='ok')st.lightBad+=dt*sp;else{if(st.lightState!=='ok'){met('light');sfx('boing');}st.lightBad=0;} // moving it out fixes it right away
 // the right light counts for the day once it has spent a little while in it (LIGHT_OK_FOR game s, ~15 s at normal speed), not only when you fix bad light
 if(ls==='ok'&&st.stage>=1&&!st.night&&!st.met.light){st.lightGood=(st.lightGood||0)+dt*sp;if(st.lightGood>=LIGHT_OK_FOR)met('light');}
 st.lightState=st.lightBad>(ls==='hi'?HI_WAIT:6)?ls:'ok'; // too much light takes a while to bother it
 st.glare=st.lightState!=='hi'?0:li.sun&&st.pref==='night'&&st.lightBad>HI_WAIT+HI_FLAME?2:1; // 1 = squint + lean away; 2 = the little flame, only a night-lover left in midday sun a long while
 if(st.glare===2&&Math.random()<dt*.25)sfx('fsss');
 for(const n of['thirst','attention'])if(want(n)){
  if(Math.random()<dt*.06)sfx(n==='thirst'?'crinkle':n==='hunger'?'rumble':'hum');
  if(!st.taught[n]){tell(n==='attention'?'A little frown: '+who()+' is lonely. Pet it or read to it.':TEACH[n],{kind:'teach',key:n,who:st.id});sfx(n==='thirst'?'crinkle':n==='hunger'?'rumble':'hum');}}
 if(st.lightState!=='ok'){if(Math.random()<dt*.05)sfx('hmm');}
 // no hints on objects (RULES.md 10): no carafe wobble or sparkle, curtain sway, window wobble, bouncing book or jar
}
/* ---------- it moves itself (Jackie: "sit back in the room if it wants to") ----------
   A grown plant that's been in the wrong light for a while shuffles, in whole-pixel steps, to the nearest floor spot that suits it. */
function squinting(){return st.lightState==='hi'&&Math.floor(T*1.5)%3!==0;} // eyes shut against the light, peeking now and then (frame swap)
function leanOff(){if(st.lightState!=='hi')return 0;const s=SPOT[spotKey()],i=spotInfo(spotKey()),from=i.sun?WINDOW_LIGHT.x:i.under?i.under.x:WINDOW_LIGHT.x;const n=Math.max(4,Math.round(plantBoxRaw().h*.025));return s.x<from?-n:n;} // whole pixels, away from the light; bigger plants lean further
function scootTick(dt){if(st.float||stageGroup()==='seed'||spotKey()!=='free'||st.nap>0||(drag.on&&st.id===drag.id))return;
 if(st.walk){const w=st.walk,f=st.free,sp=Math.max(1,Math.round(90*dt));f.x+=clamp(w.x-f.x,-sp,sp);f.y+=clamp(w.y-f.y,-Math.ceil(sp/2),Math.ceil(sp/2));
  if(f.x===w.x&&f.y===w.y){st.walk=null;sfx('pop');}return;}
 if(st.lightState==='ok'||st.lightBad<(st.lightState==='hi'?HI_WAIT+50:70))return; /* plants on the floor move off once it's been withering or burning a good while */
 let best=null,bd=1e9;
 for(let x=FLOOR_X0;x<=FLOOR_X1;x+=40)for(const y of [FLOOR_FRONT,860,FLOOR_BACK]){if(lightFeel(lightInfo(x,y),st.pref)!=='ok'||!freeClear(x,y))continue;const d=Math.abs(x-st.free.x)+Math.abs(y-st.free.y);if(d<bd){bd=d;best={x,y};}}
 if(best){st.walk={...best,why:st.lightState};st.lightBad=0;}}

/* ---------- PERSONALITY that does things (Jackie: "make it more fun") ----------
   Research notes: Animal Crossing personalities change what villagers say, do and how they treat others; Black & White creatures
   change with alignment; Cult of the Lamb traits flip reactions (what one hates, another loves); Petz used a fixed personality
   sheet + "constrained randomness", never punished the player, and aimed for every interaction to give you a story to tell. */
function pers(){return {g:st.ge>.33?'good':st.ge<-.33?'evil':'',l:st.lc>.33?'lawful':st.lc<-.33?'chaotic':''};}
/* NAMES IN CAPTIONS (Jackie, Nov 4): with the cat and often two monsters in the room, a caption never says a bare "it" about a monster:
   it names the monster first ("Pip's full. Maybe later.", "Pip loves it."). Seeds and sprouts have no name yet: "The seed", "The sprout". */
function who(){return nameOf(st,true);} // the monster this caption is about
function nameOf(q,cap){const n=firstName(q)||((q.stage<1?'the seed':q.stage<4?'the sprout':'the '+NAMES[q.species]));return cap?n.charAt(0).toUpperCase()+n.slice(1):n;}
function whose(){const w=who();return w+(w.endsWith('s')?'\'':'\'s');} // Pip's, Bonks'
// every monster in the room, named: "Pip", "Pip and Mortie"; plural = more than one
function allNames(cap){const P=allRaw().filter(q=>q.stage>=0),n=P.map((q,i)=>nameOf(q,cap&&i===0));return {text:n.length>1?n.slice(0,-1).join(', ')+' and '+n[n.length-1]:n[0]||'',plural:n.length>1};}
function plantsWord(){const P=allRaw().filter(q=>q.stage>=4);return P.length===1&&firstName(P[0])?firstName(P[0]):P.length>1?'your plants':'your plant';}
/* VOICE (Jackie, Nov 7): every line says something you can SEE right then. Each line is 'text|action': the action happens the moment
   the line is picked (nod, wiggle, grin, hop toward someone, hearts, drops on the floor...). Lines with nothing visible behind them were cut.
   Personality lines are unchanged in spirit: sweet, mischievous, tidy, wiggly, easygoing. */
const VOICE={
 pet:{good:['{W} leans into your hand.|lean','{W} hums a tiny thank-you, eyes closed.|hum'],evil:['{W} pretends not to like it. It likes it.|grin','{W} lets you, this once.|nod'],
  lawful:['{W} gives a small, proper nod.|nod','{W} straightens up afterwards, very proper.|stretch'],chaotic:['{W} wiggles every leaf at once.|wiggle','{W} bounces right back for more.|bounce'],'':['{W} wiggles happily.|wiggle']},
 water:{good:['{W} sighs happily, eyes closed.|hum','{W} sends you a little heart.|hearts'],evil:['{W} slurps it down. Mwah-ha-hah.|grin','{W} drinks like a tiny villain.|grin'],
  lawful:['{W} drinks exactly half, then the other half.|sips'],chaotic:['{W} splashes some on the floor on purpose.|splash'],'':['{W} goes gulp gulp.|sips']},
 greet:{good:'{W} sends you a little heart.',evil:'{W} gives you a sly little grin.',lawful:'{W} gives you a small, proper nod.',chaotic:'{W} does a happy wiggle.','':'{W} perks up.'}, /* Nov 7: greetings are things the monster does right then (greetNow in start.js) */
 idle:{good:['{W} hums to itself, eyes closed.|hum','{W} leans over to watch '+'{C}'+' sleep.|watchcat'],evil:['{W} grins at nothing in particular.|grin','{W} is plotting something. Look at that grin.|grin'],
  lawful:['{W} tidies its leaves into neat rows.|tidy','{W} gives the room a proper nod.|nod'],chaotic:['{W} does a little dance for no reason.|dance','{W} hops in place, just because.|bounce'],'':['{W} bops along to nothing.|bounce']}};
// the actions behind the lines (whole-pixel moves and the game's own marks), run on the monster the line is about
function voiceAct(a){const b=plantBox(),cx=b.x+b.w/2;
 if(a==='lean'){st.bonkT=.5;st.bonkDir=mx<cx?-1:1;}
 else if(a==='hum'){st.listen=2;sfx('hum');}
 else if(a==='grin'){st.spookT=1.6;}
 else if(a==='nod'){st.nodT=.45;}
 else if(a==='stretch'){st.nodT=.45;st.bonkT=0;}
 else if(a==='wiggle'||a==='tidy'){st.tidyT=1.2;}
 else if(a==='dance'){st.tidyT=1.6;setTimeout(()=>plantBoing(cx),400);}
 else if(a==='bounce'){plantBoing(cx);}
 else if(a==='hearts'){burst('heart',cx,b.y-20,3);}
 else if(a==='sips'){st.nodT=.3;setTimeout(()=>{st.nodT=.3;sfx('slurp');},500);sfx('slurp');}
 else if(a==='splash'){burst('drop',cx-50,baseY()-40,10);setTimeout(()=>burst('drop',cx+50,baseY()-40,10),350);} // two splashes, easy to see
 else if(a==='watchcat'){st.bonkT=.5;st.bonkDir=cat.x<cx?-1:1;st.listen=1.2;}}
function voiceOK(t){const a=t.split('|')[1];if(a==='watchcat')return cat.state==='sleep'&&cat.x>-500;return true;} // only true lines: no watching a cat that isn't asleep
const LINE_HIST={};
function line(ev){const p=pers(),keys=[p.g,p.l].filter(Boolean);if(!keys.length)keys.push('');const fmt=t=>t.replace('{W}',who()).replace('{C}',catName());
 const all=[...new Set(keys.flatMap(k=>[].concat(VOICE[ev][k]||[])).filter(voiceOK).map(fmt))],h=ev==='greet'?(st.greetSeen=st.greetSeen||[]):(LINE_HIST[ev]=LINE_HIST[ev]||[]),fresh=all.filter(t=>!h.includes(t)&&!capRecent(t)); // greetings are remembered in the save, so they don't repeat visit after visit
 if(!fresh.length){if(ev==='greet')h.splice(0,h.length-1);return '';}const t=fresh[Math.floor(Math.random()*fresh.length)];h.push(t);if(h.length>(ev==='greet'?5:15))h.shift();
 const [text,act]=t.split('|');if(act)voiceAct(act);return text;} // the action happens as the line is said
function notice(q,desc){st.quirks=st.quirks||{};if(!st.quirks[q]){st.quirks[q]=desc;return true;}return false;}
const QUIRK_TXT={moon:'Chaotic: sometimes bounces around in moon gravity until you bring it back down.',bonk:'Chaotic: bonks things around the room for fun.',wander:'Chaotic: wanders to a new spot when it gets bored.',tidy:'Lawful: tidies its leaves; loves being watered at its usual time.',
 usual:'Lawful: loves its usual treat.',novel:'Chaotic: loves a treat it hasn\'t had lately.',catfriend:'Good: keeps the cat company (the cat warms up to you faster).',share:'Good: shares its happiness with the other plants.',
 boo:'Evil: makes spooky faces at the cat (the cat is unimpressed).',dark:'Evil: loves dark treats, eats wholesome ones politely.',sweet:'Good: loves wholesome treats, eats dark ones politely.'};
function quirkTick(dt){if(st.stage<4||st.nap>0||st.night||st.float)return;st.quirkT=(st.quirkT??rnd(25,50))-dt;if(st.quirkT>0)return;st.quirkT=rnd(45,95);
 const p=pers(),b=plantBox(),cx=b.x+b.w/2,opts=[];
 if(p.l==='chaotic'){opts.push('bonk');if(stageGroup()!=='seed'&&spotKey()==='free')opts.push('wander');if(st.lc<=-.6&&spotKey()==='free')opts.push('moon');}
 if(p.l==='lawful')opts.push('tidy');
 if(p.g==='good'){if(cat.state==='sleep'&&Math.abs(cat.x-cx)<650)opts.push('catfriend');if(allRaw().some(q=>q.id!==st.id&&q.stage>=4&&q.needs.attention>.3))opts.push('share');}
 if(p.g==='evil'&&cat.state==='sleep'&&cat.spot!=='byplant'&&Math.abs(cat.x-cx)<750)opts.push('boo');
 if(!opts.length){if(ambientOK()&&Math.random()<.35)tell(line('idle'),{kind:'ambient',who:st.id});return;}
 const q=opts[Math.floor(Math.random()*opts.length)];let t='';doMove();
 if(q==='bonk'){let best=null,bd=480;for(const f of FP){const d=Math.hypot(f.x+f.w/2-cx,f.y+f.h/2-(b.y+b.h*.4));if(d<bd){bd=d;best=f;}}
  st.bonkT=.5;st.bonkDir=best&&best.x+best.w/2<cx?-1:1;if(best){const bb=best;setTimeout(()=>fidgetPoke(bb.x+bb.w/2,bb.y+bb.h/2),250);t=who()+' bonked the '+({ammonite:'fossil shell',moondial:'moon dial',viewer:'viewfinder',catpic:'cat picture',bigpic:'tree picture',drum:'drum machine',forks:'cup of forks',box1:'coin jar',lockbox:'little purple box',moonbox:'moon box',ball:'crystal ball',crate:bassinetOut()?'bassinet':'milk crate'/* the bassinet stands over the crate while a young one is about (Jackie, Nov 27: "it should refer to bassinet not crate") */,deskchair:'desk chair',petbed:'cat bed',pillow:'pillow',radio:'radio',shelfplant:'shelf plant',frame:'cat’s picture'}[best.n]||'something')+'. Just because.';}else t=line('idle');}
 else if(q==='wander'){const c=[];for(let x=FLOOR_X0;x<=FLOOR_X1;x+=60)for(const y of [FLOOR_FRONT,850,FLOOR_BACK]){if(lightFeel(lightInfo(x,y),st.pref)==='ok'&&freeClear(x,y)&&Math.abs(x-st.free.x)>150)c.push({x,y});}
  if(c.length){st.walk={...c[Math.floor(Math.random()*c.length)],why:'bored'};t=who()+' got bored and wandered off somewhere new.';}else{plantBoing(cx);t=line('idle');}}
 else if(q==='tidy'){st.listen=1.6;st.tidyT=1.2;t=who()+' tidies its leaves into neat rows.';}
 else if(q==='catfriend'){for(let i=0;i<3;i++)setTimeout(()=>burst('heart',cx+(cat.x-cx)*(i+1)/4,Math.min(b.y,cat.y)-40,1),i*200);trustGain(.01);t=who()+' is'+' keeping '+catName()+' company. '+catName()+' seems to like it.';}
 else if(q==='share'){const o=allRaw().find(q2=>q2.id!==st.id&&q2.stage>=4&&q2.needs.attention>.3);o.needs.attention=Math.max(0,o.needs.attention-.2);msSet(st,'share:'+o.id);if(o._pos)for(let i=0;i<3;i++)setTimeout(()=>burst('heart',cx+(o._pos.x-cx)*(i+1)/4,b.y,1),i*200);t=who()+' is'+' cheering up '+nameOf(o)+'.';}
 else if(q==='boo'){st.spookT=1.8;st.bonkT=.5;st.bonkDir=cat.x<cx?-1:1;sfx('hmm');catFeel(st.id,'hmph');patHit(.4);cat.state='wake';cat.t=1.2;t=who()+' made a spooky face at '+catName()+'. '+catName()+' is unimpressed and leaves.';}
 else if(q==='moon'){st.walk=null;st.float={h:0,vh:rnd(260,320),vx:(Math.random()<.5?-1:1)*rnd(40,70)};sfx('boing');t=who()+' is feeling extra bouncy. Drag '+who()+' back down to earth.';}
 const first=notice(q,QUIRK_TXT[q]);if(t)tell(t,q==='moon'?{kind:'important',key:'quirk:moon:'+st.id,who:st.id}:first?{kind:'teach',key:'quirk_'+q,who:st.id}:{kind:'ambient',key:'quirk:'+q+':'+st.id,who:st.id});} /* the moon bounce is said every time it starts (Jackie, Dec 2), since it goes on until the monster is dragged down; before, only the first one was sure to be said */ // a new quirk is explained once ever; after that it's chatter

/* ---------- born with a nature; visible moves; friends and bickering; titles (Nov 3, no new art) ---------- */
function temperament(){const g=st.nge||0,l=st.nlc||0,a=[];if(g>.15)a.push('sweet');if(g<-.15)a.push('a little mischievous');if(l>.15)a.push('tidy');if(l<-.15)a.push('wiggly');return a.length?'It seems '+a.join(' and ')+'.':'It seems easygoing.';}
// one signature move per personality, all whole-pixel offsets (DS rule): chaotic hop, lawful bow, good sway, evil grin + shiver
const MOVES={hop:[0,-6,-12,-16,-16,-12,-6,0,-4,0],bow:[0,2,4,6,6,6,4,2,0],sway:[0,-3,-5,-5,-3,0,3,5,5,3,0],grin:[0,2,-2,2,-2,0,0,0,0,0,0,0],bob:[0,-2,-3,-2,0]};
function sigMove(){const p=pers();return p.l==='chaotic'?'hop':p.l==='lawful'?'bow':p.g==='good'?'sway':p.g==='evil'?'grin':'bob';}
function doMove(k){st.mv={k:k||sigMove(),t:0};}
function moveOff(){const m=st.mv;if(!m)return [0,0];const f=Math.floor(m.t/.07),seq=MOVES[m.k];if(f>=seq.length){st.mv=null;return [0,0];}const v=seq[f];return (m.k==='sway'||m.k==='grin')?[v,0]:[0,v];}
function grinning(){return st.mv&&st.mv.k==='grin';}
// friends and bickering: same side on an axis = friends; opposite sides = they bicker (then always make up: grace)
function rel(a,b){const s=v=>v>.33?1:v<-.33?-1:0;let f=0,x=0;for(const k of['ge','lc']){const p=s(a[k]),q=s(b[k]);if(p&&q){if(p===q)f++;else x++;}}return x>f?'bicker':f>0?'friends':'fine';}
function relWord(a,b){const r=rel(a,b);return r};
let socialT=rnd(40,70);
function socialTick(dt){if(st.night)return;const P=allRaw().filter(q=>q.stage>=4&&q.nap<=0&&q._pos);if(P.length<2){socialT=rnd(40,70);return;}socialT-=dt;if(socialT>0)return;socialT=rnd(60,110);
 const a=P[Math.floor(Math.random()*P.length)],others=P.filter(q=>q!==a),b=others[Math.floor(Math.random()*others.length)],r=rel(a,b),n=q=>nameOf(q),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const both=(f)=>{for(const q of[a,b]){const i=(st.others||[]).indexOf(q);if(i<0)f();else{swapIn(i);try{f();}finally{swapIn(i);}}}};
 const hearts=()=>{for(let i=0;i<4;i++)setTimeout(()=>burst('heart',a._pos.x+(b._pos.x-a._pos.x)*(i+.5)/4,Math.min(a._pos.y,b._pos.y)-300,1),i*180);};
 if(r==='bicker'){both(()=>{st.grump=6;doMove('grin');});sfx('hmm');
  msSet(a,'bicker:'+b.id);msSet(b,'bicker:'+a.id);setTimeout(()=>{msSet(a,'madeup:'+b.id);msSet(b,'madeup:'+a.id);},6500);
  const said=tell(cap(n(a))+' and '+n(b)+' are bickering. Grumpy faces all around.',{kind:'ambient',key:'bicker'});
  setTimeout(()=>{hearts();sfx('chime');if(said)tell('…and they made up. They always do.',{kind:'info',key:'madeup'});},6500);bumpRel(a,b,-1);}
 else if(r==='friends'){const p=pers.call(null);both(()=>doMove());hearts();sfx('giggle');
  const both2=(k,v)=>a[k]*v>0.33&&b[k]*v>0.33;
  const t=both2('lc',-1)?'egging each other on':both2('lc',1)?'bowing politely to each other':both2('ge',1)?'swaying together':both2('ge',-1)?'scheming together':'getting along';
  msSet(a,'friends:'+b.id);msSet(b,'friends:'+a.id);tell(cap(n(a))+' and '+n(b)+' are friends!',{kind:'ambient',key:'friends'});bumpRel(a,b,1);}
 else{both(()=>doMove('bob'));}}
function msSet(q,k){q.ms=q.ms||{};q.ms[k]=q.ms[k]||(st.day||1);} // a milestone, remembered with the day it happened
function bumpRel(a,b,v){for(const[x,y]of[[a,b],[b,a]]){x.rel=x.rel||{};x.rel[y.id]=(x.rel[y.id]||0)+v;}}
// extremes earn a title + a one-time celebration
const TITLES={good:'Little saint',evil:'Little menace',lawful:'Stickler',chaotic:'Wild child'};
function titleCheck(){const out=[];if(st.ge>.85)out.push('good');if(st.ge<-.85)out.push('evil');if(st.lc>.85)out.push('lawful');if(st.lc<-.85)out.push('chaotic');
 st.titles=st.titles||[];const id=st.id;for(const t of out)if(!st.titles.includes(t)){st.titles.push(t);setTimeout(()=>withPlant(id,()=>{const b=plantBox();doMove();burst('heart',b.x+b.w/2,b.y-30,4);sfx('chime');tell(who()+' is officially a '+TITLES[t]+'!',{kind:'important',who:id});}),2500);}}
/* ---------- a second seed, and breeding ---------- */
function addPlant(p){st.others=st.others||[];st.others.push(p);swapIn(st.others.length-1);ACT=st.id;} // the new one becomes the one you're tending
/* A SEED FROM TWO ADULTS (Jackie, Nov 8): nothing appears out of nowhere. The bubble names both parents and asks where the seed goes:
     Send it to Sloth, PhD: the seed packet goes on the windowsill, the paw comes for it (js/paw.js), and both parents stay.
     Keep it here: both parents head off the next morning (moveOut) and the seed is planted on the windowsill.
   Tapping away doesn't decide anything: the bubble comes back a little later. Waiting offers live in the save (st.seedOffer). */
const SEED_REASK=15;let offerAt=0; // seconds before a dismissed bubble comes back
function offerTick(){const o=st.seedOffer;if(!o||bubble||T<offerAt||capBusy()||st.night||document.querySelector('.screen'))return; // never while you're busy, in a menu, or at night
 const [a,b]=o.ids.map(id=>allRaw().find(q=>q.id===id));if(!a||!b){st.seedOffer=null;return;} // a parent is gone (debug): nothing to decide
 offerAt=T+SEED_REASK;sfx('chime');openBubble(SPOT.sill.x-150,SPOT.sill.y-250,esc(nameOf(a,true))+' and '+esc(nameOf(b,true))+' made a seed together!'+tsChoices(CHOICES.seed),
  {s:()=>{closeBubble();seedSend();},k:()=>{closeBubble();seedKeep();}});}
// PAYMENT ISN'T DECIDED (Jackie): whatever Sloth, PhD gives for a seed goes here
function seedSentHook(seed){st.seedsSent=(st.seedsSent||0)+1;}
function seedSend(){const o=st.seedOffer;st.seedOffer=null;st.sendSeed=o.seed;st.sillItem='send';st.pawWait='take';sfx('paper');save();} // the packet waits on the sill for the paw; seedSentHook when it's taken
const KEEP_DEST='Out living their own lives';
function seedKeep(){const o=st.seedOffer;st.seedOffer=null;st.seedKeep=o.seed;const P=o.ids.map(id=>allRaw().find(q=>q.id===id));for(const q of P){q.goDest=KEEP_DEST;q.goDay=st.day+1;delete q.goAgain;}
 sfx('chime');tell(nameOf(P[0],true)+' and '+nameOf(P[1],true)+' will head off in the morning to live their own lives.',{kind:'important'});save();}
// the morning after "Keep it here": the seed takes over the windowsill, with its own name and the usual hello
function seedKeptArrives(){const c=st.seedKeep;st.seedKeep=null;if(plantCount()===0)Object.assign(st,c);else addPlant(c);ACT=st.id;pickChair();st.curtain='open';sfx('soil');tell(seedHello(st.name),{kind:'important',who:st.id});}
/* SLOTH'S NOTE (Jackie, Nov 4; renamed Nov 7): Sloth, PhD is a cute sloth who only reaches in by paw (js/paw.js) and
   helps monsters become good members of society (named Sloth, PhD on Nov 10; the old names are in DECISIONS.md).  the second plant is opt-in. When your only plant is a late teen (at least one night as a teen,
   or already grown), the paw sets an envelope from Sloth, PhD on the windowsill once and it sits there (nothing loops or blinks).
   Tap it: "I have a seedling in need of a home. May I send it over?"
     Yes, please -> the next morning the paw brings a seed packet; tap it to plant it in the little pot (wakeRoom in start.js, js/paw.js).
     Not yet     -> the note goes into the journal (accept it there anytime); Sloth, PhD asks again in a few days.
   Never with two plants. This is the only way a second plant comes (Jackie, Nov 7: no "Plant another seed" on the start screen). */
const SLOTH_ASK='I have a seedling in need of a home. May I send it over?';
function slothReady(){if(plantCount()!==1||st.giftSeed||st.slothSend||st.sillItem==='seed'||st.sillItem==='send'||st.pawWait==='seed'||st.pawWait==='take'||allRaw().some(q=>q.goDest))return false;const q=allRaw().find(p=>p.stage>=0);return !!q&&(q.stage>=8||(q.stage===6&&(q.timer||0)>=GROW_FOR[6]/2));}
function slothOnSill(){return st.slothNote==='sill'&&slothReady();}
function slothAsk(){sfx('letter');const b=sillBox('envelope')||{x:SILL_ITEM.x,y:SILL_ITEM.y-50};
 openBubble(b.x-140,b.y-230,'<div class="tsfrom">'+tsStampHTML()+'<b>From Sloth, PhD</b></div>'+SLOTH_ASK+tsChoices(SLOTH_CHOICES),{y:()=>{closeBubble();slothYes();},n:()=>{closeBubble();slothNotYet();}},'tsmint');}
function slothYes(){st.slothSend=st.day+1;st.slothNote=null;st.slothJournal=0;sfx('chime');tell('Sloth, PhD will send the seedling over in the morning.',{kind:'info'});save();}
function slothNotYet(){st.slothNote=null;st.slothJournal=1;st.giftAskDay=st.day+3;sfx('paper');save();}
function slothArrive(){ // the next morning: the paw brings the seed packet (js/paw.js); tapping it plants the seed (plantGift)
 if(!st.slothSend||st.day<st.slothSend)return;st.slothSend=0;if(plantCount()>=MAX_PLANTS)return;st.pawWait='seed';save();}
/* ASKING TO GO (Jackie, Nov 8): a content adult may ask, now and then, to go somewhere that fits its nature (GO_REASONS in names.js).
   At most one roll a day, after things have been calm for a little while; never while another ask, note or seed is waiting; never a kid or teen.
   Yes: it sets off the next morning (moveOut). Not yet: it has a tantrum (js/tantrum.js) and asks again in 3 days. Tapping away costs nothing. */
const GO_CHANCE=.2,GO_CALM=20,GO_AGAIN=3,GO_SETTLED=3;let goCalm=0; // chance per day; seconds of calm first; days until it asks again; days an adult settles in before it can ask
function goContent(){return st.stage>=8&&st.nap<=0&&!want('thirst')&&!want('attention')&&st.lightState==='ok'&&!st.float&&!(st.grump>0)&&!READ.has(st.id)&&(st.adultDay==null||st.day>=st.adultDay+GO_SETTLED)&&(st.goAgain||0)<=st.day;}
function goWaiting(){return goBusy()||letterWaiting();}
function goBusy(){return !!bubble||!!st.pawWait||!!st.sillItem||slothOnSill()||!!(st.slothJournal&&slothReady())||!!st.slothSend||!!st.seedOffer||!!st.seedKeep||allRaw().some(q=>q.goDest);}
function goTick(dt){if(!quiet())return; // a caption only pauses the calm
 if(st.night||T<8||goWaiting()||(st.goNext||0)>st.day||st.goRolled===st.day||drag.down||held.tool||storyEl||trayEl||btrayEl||document.querySelector('.screen')){goCalm=0;return;}
 const ids=[];eachPlant(()=>{if(goContent())ids.push(st.id);});if(!ids.length){goCalm=0;return;}goCalm+=dt;if(goCalm<GO_CALM)return;goCalm=0;st.goRolled=st.day;
 const due=ids.filter(id=>allRaw().find(q=>q.id===id).goAgain);if(due.length){goAsk(due[0]);return;} // it said it would ask again
 const adults=allRaw().filter(q=>q.stage>=8).length; /* with two adults in the room one of them asks the same day, no dice (Jackie, Nov 27: "i think after you have two adults one should ask to move out") */
 if(adults>=2||Math.random()<GO_CHANCE)goAsk(ids[Math.floor(Math.random()*ids.length)]);else save();}
function goAsk(id){withPlant(id,()=>{const p=pers(),R=[p.g,p.l].filter(Boolean).flatMap(k=>GO_REASONS[k]),L=R.length?R:GO_REASONS.neutral,r=L[Math.floor(Math.random()*L.length)],b=plantBox(),N=esc(who());
  st.goAgain=st.day+GO_AGAIN;st.goNext=st.day+GO_AGAIN;sfx('paper');const right=b.x+b.w+390<W;
  openBubble(right?b.x+b.w+10:b.x-390,Math.max(20,b.y+10),N+' '+esc(r[0])+'. May '+N+' go?'+tsChoices(CHOICES.go),{y:()=>{closeBubble();goYes(id,r[1]);},n:()=>{closeBubble();goNotYet(id);}});if(bubble)bubble.style.setProperty('--bg',lookOf(st).tint);});save();} // asked in its own tint
function goYes(id,dest){withPlant(id,()=>{st.goDest=dest;st.goDay=st.day+1;delete st.goAgain;sfx('chime');tell(who()+' will set off in the morning.',{kind:'important',who:st.id});});save();}
function goNotYet(id){withPlant(id,()=>{const b=plantBox();st.goAgain=st.day+GO_AGAIN;plantBoing(b.x+b.w/2);tell(who()+' is furious about staying.',{kind:'important',who:st.id});if(typeof tantrumStart==='function')tantrumStart(st.id,who());});save();} /* a no makes it mad, and the room pays for it (js/tantrum.js); it used to snuggle back in at no cost. It still asks again in three days */
// the morning after a yes (wake in start.js): gone, journal in the desk. If that was the last monster, the room waits a moment, then a new seed can be planted
function goMorning(){const L=allRaw().filter(q=>q.goDest&&st.day>=q.goDay),go=L.map(q=>({id:q.id,d:q.goDest}));for(const q of L){delete q.goDest;delete q.goDay;}
 const copies=L.map(plantFields);go.forEach((x,i)=>moveOut(x.id,x.d,copies.slice(0,i))); // leaving together: each keepsake still knows the other
 if(st.seedKeep)seedKeptArrives();
 if(plantCount()===0)setTimeout(()=>{if(plantCount()===0&&!document.querySelector('.screen'))startFlow();},GO_EMPTY_MS);}
const GO_EMPTY_MS=10000;
/* A LETTER FROM SLOTH, PhD (Jackie, Nov 8): now and then Sloth's paw sets an envelope on the windowsill asking to have an adult come stay.
   A little more often for one with an evil lean. One roll a day, after things have been calm; never while another note, ask or seed choice is waiting.
   Tap it for the letter (the words are in names.js). Yes: it sets off the next morning (moveOut). Not yet: the letter waits in the journal,
   where you can accept it anytime, and lands again in 3 days, exactly like the seedling note. No penalty. Tapping away leaves it on the sill.
   In the corner: a paw-print stamp (Jackie, Nov 10). Signed "— Sloth, PhD". */
const LETTER_CHANCE=.08,LETTER_EVIL=.2,LETTER_CALM=20,LETTER_DEST='Staying with Sloth, PhD';let letterCalm=0,letterEl=null,letterFrom=false;
function letterQ(){const q=allRaw().find(x=>x.id===st.letterFor);return q&&q.stage>=8&&!q.goDest?q:null;}
function letterOnSill(){return st.letterNote==='sill'&&!!letterQ();}
function letterInJournal(){return !!st.letterJournal&&!!letterQ();}
function letterWaiting(){return letterOnSill()||letterInJournal();}
function letterClear(){st.letterNote=null;st.letterFor=null;st.letterJournal=0;st.letterAgain=0;}
function letterLand(id){st.letterNote='sill';st.letterFor=id;st.pawWait='envelope';st.goNext=st.day+GO_AGAIN;sfx('paper');save();}
function letterTick(dt){if((st.letterNote||st.letterJournal)&&!letterQ()){letterClear();return;}if(letterOnSill()||!quiet())return;
 if(st.night||T<8||goBusy()||drag.down||held.tool||storyEl||trayEl||btrayEl||document.querySelector('.screen')){letterCalm=0;return;}
 if(st.letterJournal){if(st.day>=(st.letterAgain||0))letterLand(st.letterFor);return;} // you said not yet: it lands again in 3 days
 if((st.goNext||0)>st.day||st.letterRolled===st.day)return;
 const A=allRaw().filter(q=>q.stage>=8&&!q.goDest&&(q.adultDay==null||st.day>=q.adultDay+GO_SETTLED));if(!A.length){letterCalm=0;return;}letterCalm+=dt;if(letterCalm<LETTER_CALM)return;letterCalm=0;st.letterRolled=st.day;
 for(const q of A.slice().sort((a,b)=>a.ge-b.ge))if(Math.random()<(q.ge<-.33?LETTER_EVIL:LETTER_CHANCE)){letterLand(q.id);return;}save();}
function closeLetter(){if(letterEl){letterEl.remove();letterEl=null;}}
function fitLetter(){if(!letterEl)return;const p=letterEl.querySelector('.jletter'),r=wrap.getBoundingClientRect();let k=1;
 for(let i=0;i<3;i++){p.style.setProperty('--lk',k);k=Math.min(r.width*.9/p.offsetWidth,r.height*.9/p.offsetHeight,1.5);} // --lk keeps the words at least their size on screen
 p.style.setProperty('--lk',k);p.style.transform=`translate(-50%,-50%) scale(${k})`;}
addEventListener('resize',()=>setTimeout(fitLetter,50));
function letterStamp(){return jdiv('jlstamp',[tsGlyph('paw',TS.mintInk,'jpix',6)]);} // a paw-print stamp
function openLetter(fromJournal){const q=letterQ();if(!q)return;closeBubble();closeLetter();sfx('letter');letterFrom=!!fromJournal;
 const N=nameOf(q,true),el=document.createElement('div');el.className='screen journal letter';const p=jdiv('jletter tsb tsmint');p.appendChild(letterStamp());p.appendChild(tsNamify(jdiv('jltext',[],slothLetter(N))));p.appendChild(tsKeepName(jdiv('jlsign',[],'— Sloth, PhD'))); // mint paper (js/textstyle.js)
 const row=jdiv('jlbtns');row.innerHTML=tsChoices(CHOICES.letter);const act={y:letterYes,n:letterNotYet};row.querySelectorAll('button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();act[b.dataset.k]();}));
 p.appendChild(row);el.appendChild(p);el.addEventListener('click',e=>{if(e.target===el)closeLetter();});letterEl=el;ui.appendChild(el);fitLetter();tsPop(p);}
function letterYes(){const q=letterQ();closeLetter();if(!q)return;const id=q.id;letterClear();goYes(id,LETTER_DEST);if(jEl)renderJournal();}
function letterNotYet(){closeLetter();if(letterFrom)return;st.letterNote=null;st.letterJournal=1;st.letterAgain=st.day+GO_AGAIN;st.goNext=Math.max(st.goNext||0,st.day+GO_AGAIN);sfx('paper');save();} // from the journal it simply stays there
function seedTick(dt){
 offerTick();
 if(st.slothNote==='sill'||st.pawWait||st.sillItem||letterWaiting()||st.night||T<8||!quiet()||!slothReady())return; // not in the first moments after you arrive: the welcome comes first
 if((st.giftAskDay||0)>st.day)return; // you said not yet: ask again in a few days
 st.slothNote='sill';st.pawWait='envelope';save();} // the paw brings it (js/paw.js)
const BREED_CHANCE=.25,BREED_FRIENDS=.4; // two content adults may make a seed: rolled once a day at most, and never in the 3 days after any ask
function breedTick(dt){ // MAX_PLANTS is 2, so the room being full of two adults is the one case that's allowed (Jackie, Nov 8)
 if(st.night||st.breedDay===st.day||goWaiting()||(st.goNext||0)>st.day||st.seedKeep){st.bloomT=0;return;}const A=allRaw().filter(q=>q.stage>=8&&q.nap<=0&&q.needs.thirst<.5&&q.needs.attention<.5&&q.lightState==='ok'&&(q.adultDay==null||st.day>=q.adultDay+GO_SETTLED));
 if(A.length<2){st.bloomT=0;return;}const R=rel(A[0],A[1]);st.bloomT=(st.bloomT||0)+dt*gameSpeed();if(st.bloomT<(R==='friends'?25:R==='bicker'?70:40))return; // friends pollinate sooner
 st.bloomT=0;st.breedDay=st.day;if(Math.random()<(R==='friends'?BREED_FRIENDS:BREED_CHANCE)){const [a,b]=A;crossPollinate(a,b);}else save();}
function crossPollinate(a,b){a={...a,needs:{...a.needs}};b={...b,needs:{...b.needs}};const pa=a._pos,pb=b._pos; // snapshot: 'st' changes when the seed arrives
 for(let i=0;i<10;i++)setTimeout(()=>{const t=i/9;burst('heart',pa.x+(pb.x-pa.x)*t,Math.min(pa.y,pb.y)-380-Math.sin(t*Math.PI)*80,1);},i*160);
 sfx('chime');tell('Please excuse the mess.',{kind:'important'});
 setTimeout(()=>{const pick=(k,n)=>Math.random()<.08?Math.floor(Math.random()*n):(Math.random()<.5?a:b)[k];
  const c=freshPlant();c.species=pick('species',16);c.eye=pick('eye',16);c.pref=Math.random()<.08?['sun','shade','night'][Math.floor(Math.random()*3)]:(Math.random()<.5?a:b).pref;c.parents=[a.id,b.id];c.nge=clamp(((a.nge||0)+(b.nge||0))/2+rnd(-.2,.2),-.6,.6);c.nlc=clamp(((a.nlc||0)+(b.nlc||0))/2+rnd(-.2,.2),-.6,.6);c.ge=clamp((a.ge+b.ge)/2*.5+c.nge*.5,-1,1);c.lc=clamp((a.lc+b.lc)/2*.5+c.nlc*.5,-1,1); // born leaning a little like its parents
  c.name=makeName(c);c.place={seed:'sill'};st.seedOffer={ids:[a.id,b.id],seed:JSON.parse(JSON.stringify(c))};st.goNext=st.day+GO_AGAIN;save();},1800);}
function align(){const a=st.lc>.33?'Lawful':st.lc<-.33?'Chaotic':'Neutral',b=st.ge>.33?'Good':st.ge<-.33?'Evil':'Neutral';return a===b?'True Neutral':a+' '+b;}

;/* ======== js/paw.js ======== */
'use strict';
/* SLOTH'S PAW (Jackie, Nov 10): Sloth, PhD delivers by paw, not paper airplane. A very slow paw reaches in through the window, sets
   what it brought on the windowsill and slides back out. Art: Jackie's sheet (sloth_paw_sheet.png), cut into sloth_paw_envelope.png,
   sloth_paw_seed.png, sloth_paw_empty.png, envelope.png and seed_packet.png, with only the magenta removed. Drawn at one third size,
   nearest-neighbor (PAW_K): the envelope paw is then as tall as the window's lower row of panes.
   What it brings, each its own piece on the sill that you tap:
     the envelope  (the seedling note, Sloth's letters)  -> the question or the letter, as before
     the seed packet (a seedling you said yes to)         -> planted in the little pot the usual way
   When you send a seed to Sloth, PhD the packet goes on the sill and the empty paw comes for it.
   The window opens for it (Jackie, Nov 14): the lower sash slides up one row of panes over 1 s first and back down after the paw
   has gone, so the paw never passes through the glass (drawSash below; it moves the window's own pixels, nothing new drawn).
   Movement: whole pixels, no easing, no rotation, never a wave or a loop: slides in over 3 s, pauses, settles the item one step onto the
   sill, pauses, slides out over 3 s (taking: in, pause, one step down, picks it up, one step up, pause, out).
   It only comes through an open window, never at night, never while you're dragging something, reading a story or in a menu; a delivery
   simply waits and comes a couple of seconds after things are calm. Curtains closing or night falling mid-reach: it finishes at once.
   It comes in from behind the right side of the window and the armchair (PAW_EDGE), and sill items hide behind closed curtains. */
const PAW_K=1/3; // nearest-neighbor
const PAW_ART={envelope:img('sloth_paw_envelope.png'),seed:img('sloth_paw_seed.png'),empty:img('sloth_paw_empty.png')},ITEM_ART={envelope:img('envelope.png'),seed:img('seed_packet.png')};
const PAW_HOLD={envelope:38,seed:29}; // where the held item's middle is, from the left of its paw picture (scaled)
const SILL_ITEM={x:410,y:SURFACE.sill}; // the middle of the windowsill's open ledge, clear of the armchair
// the first x, row by row, of what's in front of the window on the right (the window's edge, then the armchair's outline): the paw is only seen left of it
const PAW_EDGE=[[0,566],[474,540],[478,505],[484,490],[492,480],[500,474],[512,470]];
const PAW_IN=3,PAW_PAUSE=1,PAW_STEP=4,PAW_CALM=2,PAW_OPEN=1;
const pawScaled=new Map();
function pawPic(im){if(!ok(im))return null;let c=pawScaled.get(im);if(c)return c;c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*PAW_K);c.height=Math.round(im.naturalHeight*PAW_K);
 const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,c.width,c.height);pawScaled.set(im,c);return c;}
let paw=null,pawCalm=0; // the trip in progress (not saved: a trip cut short simply happens again)
const sillHidden=()=>st.curtain==='closed'&&curK>.98;
function pawOK(){return st.started&&st.curtain==='open'&&curK<.02&&!st.night&&!drag.down&&!drag.on&&!storyEl&&!document.querySelector('.screen');}
// what's lying on the sill right now, if anything ('envelope', 'seed' a packet for you, 'send' a packet waiting for the paw)
function sillItemNow(){const s=st.sillItem;if(s==='envelope')return (slothOnSill()||letterOnSill())?s:null;return s==='seed'||s==='send'?s:null;}
function sillBox(k=sillItemNow()){const c=pawPic(ITEM_ART[k==='envelope'?'envelope':'seed']);if(!c)return null;return {x:Math.round(SILL_ITEM.x-c.width/2),y:SILL_ITEM.y-c.height,w:c.width,h:c.height,c};}
function pawTick(dt){
 if(st.sillItem==='envelope'&&!sillItemNow()&&st.pawWait!=='envelope')st.sillItem=null; // the note or letter was answered
 if(st.pawWait==='envelope'&&!slothOnSill()&&!letterOnSill()){st.pawWait=null;save();} // nothing left to bring
 if(paw){if(st.night||st.curtain==='closed'){pawFinish();return;}paw.t+=dt;if(paw.t>=paw.end)pawFinish();else pawStep();return;}
 if(!st.pawWait||!pawOK()){pawCalm=0;return;}pawCalm+=dt;if(pawCalm>=PAW_CALM)pawStart();}
function pawStart(){const kind=st.pawWait;pawCalm=0;paw={kind,t:0,end:2*PAW_OPEN+(kind==='take'?2*PAW_IN+3*PAW_PAUSE:2*PAW_IN+2*PAW_PAUSE),did:false};
 if(kind==='take'&&st.sillItem!=='send'){st.pawWait=null;paw=null;return;}
 tell('A very slow paw reaches in through the window…',{kind:'teach',key:'paw'});}
// the moment it lets go (or picks up)
function pawStep(){const p=paw;if(p.did)return;const at=PAW_OPEN+PAW_IN+2*PAW_PAUSE;if(p.t<at)return;p.did=true; // after the settle and its pause
 if(p.kind==='take'){st.sillItem=null;sfx('paper');save();return;}
 st.sillItem=p.kind;sfx(p.kind==='seed'?'soil':'page');if(p.kind==='seed')tell('A seed packet from Sloth, PhD is on the windowsill.',{kind:'important'});save();}
function pawFinish(){if(!paw)return;const k=paw.kind;if(!paw.did){paw.t=PAW_OPEN+PAW_IN+2*PAW_PAUSE;pawStep();}paw=null;st.pawWait=null;
 if(k==='take'){const seed=st.sendSeed;st.sendSeed=null;seedSentHook(seed);tell('Off it goes to Sloth, PhD.',{kind:'important'});}save();}
// where the paw is and which picture, at time t of the trip (whole pixels, straight lines)
function pawPose(){const p=paw,t=p.t-PAW_OPEN,held=p.kind==='take'?'seed':p.kind,H=pawPic(PAW_ART[held]),E=pawPic(PAW_ART.empty);if(!H||!E)return null;
 const R=Math.round(SILL_ITEM.x-PAW_HOLD[held]+H.width),top=SILL_ITEM.y-H.height,far=572+H.width+2,lin=(a,b,u)=>Math.round(a+(b-a)*clamp(u,0,1));
 if(t<0)return null; // the window is still opening
 const a=PAW_IN,b=a+PAW_PAUSE,c=b+PAW_PAUSE;
 if(p.kind!=='take'){ // bring it: in holding it a step above the sill, settle, let go, out empty
  if(t<a)return {c:H,R:lin(far,R,t/a),y:top-PAW_STEP};
  if(t<b)return {c:H,R,y:top-PAW_STEP};
  if(t<c)return {c:H,R,y:top};
  return {c:E,R:lin(R,572+E.width+2,(t-c)/PAW_IN),y:top};}
 const d=c+PAW_PAUSE; // take it: in empty a step above, down, pick up, lift, out with it
 if(t<a)return {c:E,R:lin(far,R,t/a),y:top-PAW_STEP};
 if(t<b)return {c:E,R,y:top-PAW_STEP};
 if(t<c)return {c:E,R,y:top};
 if(t<d)return {c:H,R,y:top-PAW_STEP};
 return {c:H,R:lin(R,far,(t-d)/PAW_IN),y:top-PAW_STEP};}
function pawClip(){g.beginPath();for(let i=0;i<PAW_EDGE.length;i++){const [y0,e]=PAW_EDGE[i],y1=i+1<PAW_EDGE.length?PAW_EDGE[i+1][0]:H;g.rect(0,Math.max(y0,300),e,y1-Math.max(y0,300));}g.clip();}
// drawn behind the plants and the cat, like the sill seedling
function drawSill(){if(!st.started)return;const k=sillItemNow();
 if(k&&!sillHidden()){const b=sillBox(k);if(b){g.save();g.imageSmoothingEnabled=false;g.drawImage(litPic(b.c,lightAt(b.x+b.w/2,b.y+b.h)),b.x,b.y);g.restore();curtainOver(b);}}
 if(paw){const q=pawPose();if(q){g.save();pawClip();g.imageSmoothingEnabled=false;g.drawImage(litPic(q.c,lightAt(SILL_ITEM.x,SILL_ITEM.y)),q.R-q.c.width,Math.round(q.y));g.restore();}}}
function sillHit(x,y){const k=sillItemNow();if(!k||k==='send'||paw||sillHidden())return false;const b=sillBox(k);return !!b&&x>=b.x-16&&x<=b.x+b.w+16&&y>=b.y-16&&y<=b.y+b.h+12;}
function sillTap(){const k=sillItemNow();if(k==='envelope'){if(letterOnSill())openLetter();else slothAsk();}else if(k==='seed')plantGift();}
// the seed packet you tap: planted in the little pot, the usual way
function plantGift(){st.sillItem=null;if(plantCount()>=MAX_PLANTS){save();return;}st.giftSeed=1;const p=freshPlant();p.species=Math.floor(Math.random()*16);addPlant(p);sfx('soil');
 tell('The seed from Sloth, PhD is planted in the little pot.',{kind:'important'});save();}
// debug (test mode): the next delivery comes right now; if nothing is waiting, a letter for an adult or a seedling note
function dbgPaw(){if(!st.pawWait){const A=allRaw().find(q=>q.stage>=8&&!q.goDest);if(A)letterLand(A.id);else if(slothReady()){st.slothNote='sill';st.pawWait='envelope';}else st.pawWait='seed';}
 st.curtain='open';curK=0;st.night=false;paw=null;pawStart();}

/* THE WINDOW OPENS FOR THE PAW (Jackie, Nov 14). The bottom row of panes is the lower sash: it slides up in front of the row above
   (whole pixels, straight line, 1 s), the paw reaches in through the gap, and it slides back down once the paw has gone.
   The sash is the bottom row's bars (SASH, room coordinates); it rises SASH.rise, one row of panes. Through the open gap you see
   outside with no bars. Behind the armchair and the curtains nothing changes. The bars are taken from the lit room, so day,
   golden hour, night and the lamps all match. */
const SASH_PIC=img('sash2.png'),SASH={x:316,y:423,w:256,h:81,rise:89}; // sash2.png: the bars of the bottom row only (tools/room_build.py); it rises one row of panes
let sashKey='',sashBar=null,sashGap=null;
function sashUp(){if(!paw)return 0;const t=paw.t,O=PAW_OPEN,e=paw.end;return Math.round(SASH.rise*clamp(Math.min(t,e-t)/O,0,1));}
// the gap is the view outside with no bars (taken from the canvas each frame before the room is drawn over it, so a drifting leaf
// or the moon shows through); the bars are the lit room's own, moved up. Both are cut to the sash's shape, so the curtains and the
// armchair in front never change
const sashCv=()=>{const c=document.createElement('canvas');c.width=SASH.w;c.height=SASH.h;return c;};
function sashGrab(){if(!sashUp()||!ok(SASH_PIC))return;sashGap=sashGap||sashCv();const x=sashGap.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,SASH.w,SASH.h);
 x.drawImage(cv,SASH.x,SASH.y,SASH.w,SASH.h,0,0,SASH.w,SASH.h);x.globalCompositeOperation='destination-in';x.drawImage(SASH_PIC,0,0);} // called in draw() once the view is on the canvas, before the room
function sashBuild(rm){sashBar=sashCv();const x=sashBar.getContext('2d');x.drawImage(rm,SASH.x,SASH.y,SASH.w,SASH.h,0,0,SASH.w,SASH.h);x.globalCompositeOperation='destination-in';x.drawImage(SASH_PIC,0,0);}
// called in draw() right after the room, before anything stands in front of it
function drawSash(key,rm){const up=sashUp();if(!up||!rm||!ok(SASH_PIC)||!sashGap){sashKey='';return;}
 const k=key+seasonNow();if(k!==sashKey||!sashBar){sashBuild(rm);sashKey=k;}
 g.save();pawClip();g.imageSmoothingEnabled=false;g.drawImage(sashGap,SASH.x,SASH.y);g.drawImage(sashBar,SASH.x,SASH.y-up);g.restore();}

;/* ======== js/growup.js ======== */
'use strict';
/* GROWING UP IS A MOMENT (Jackie, Nov 10): sprout -> kid, kid -> teen and teen -> adult no longer just happen. No new art.
   It waits for you. When a monster's time is up (growReady) it stays as it is, however long: while the game is closed, while you're
   dragging, carrying, feeding, reading a story, in the journal or a menu, while a card is open or the paw is reaching in, while the
   monster naps, floats, reads or is hidden behind the curtains, and all night. It grows when you tap it, or by itself GROW_CALM seconds
   after the room is calm and you're there. One monster at a time (the lowest id first; the next one waits its own few seconds).
   The moment, all whole pixels, nearest-neighbor, never a fade, rotation or smooth scaling:
     hop      only if the new age can't stay where it is: it hops to the nearest allowed spot first (growSpot)
     build-up it crouches a few pixels (GROW_DIP; the pot stays put), holds still for a beat, rises back up
     change   the new age's sprite, at 1/3, 2/3 and then all of the way from the old size to the new (GROW_STEPS)
     payoff   one burst of sparkles and hearts, its signature move, the caption; the cat turns toward it, and a fond cat walks over and sits
   Nothing loops afterward. The journal stamps it in words, no numbers (growWords). With the phone's reduce-motion setting: no hop, steps,
   burst or move; it is simply the new size, with the caption and the journal stamp. A seed sprouting is not a moment: it just sprouts. */
const GROW_CALM=3,GROW_HOP=.5,GROW_LAND=.2,GROW_ARC=40,GROW_DIP=[4,8,10],GROW_DIP_T=.1,GROW_HOLD=.7,GROW_STEPS=3,GROW_STEP_T=.16,GROW_AFTER=1.2;
let grow=null,growCalm=0; // the moment in progress (not saved: one cut short by closing the game simply waits again)
const growReady=(q=st)=>q.stage>=1&&q.stage<8&&(q.timer||0)>=GROW_FOR[q.stage];
// the room is calm and you're there
function growBusy(){return !st.started||st.night||touching()||!!storyEl||!!trayEl||!!btrayEl||!!jEl||!!paw||document.visibilityState!=='visible';}
// this monster (swapped in) can have its moment right now
function growCan(){return growReady()&&!st.night&&!(st.nap>0)&&!st.float&&!behindCurtain()&&!READ.has(st.id);}
function growMomentTick(dt){
 if(grow){growStep(dt);return;}
 if(growBusy()||!quiet()){growCalm=0;return;}
 const q=allRaw().filter(p=>p.stage>=0&&growReady(p)).sort((a,b)=>a.id-b.id).find(p=>{let can=false;withPlant(p.id,()=>{can=growCan();});return can;});
 if(!q){growCalm=0;return;}
 growCalm+=dt;if(growCalm>=GROW_CALM)growStart(q.id);}
// a tap on a monster that's ready: it grows now. Taps on the one that's growing do nothing.
function growTap(){if(grow)return grow.id===st.id;if(!growCan())return false;growStart(st.id);return true;}
function growAnchor(){const k=spotKey(),s=onChair()?CHAIR_SEAT:SPOT[k];return {x:s.x,y:s.y};}
/* WHERE IT STANDS AT THE NEW AGE. null = right where it is (still allowed there, and its bigger body overlaps nobody). Otherwise the
   nearest allowed spot. A sprout (a kid can't live on the windowsill or the desk): the nearest free milk crate or book stack, else the
   floor. On the floor already: the nearest clear bit of floor. On furniture it has outgrown: the clear bit of floor nearest it along the
   front of the rug, where grown monsters stand. It never hops into the armchair by itself. */
function growSpot(to){const from=growAnchor(),s0=st.stage,p0=st.perch,f0=st.free&&{...st.free}; // growAnchor first: it settles where a kid sits
 try{st.stage=to;const a=ageName();
  if(s0>=4){if(p0?PERCH[a].includes(p0)&&spaceFree(p0):!!f0&&freeClear(f0.x,f0.y))return null;}
  const c=s0>=4?[]:PERCH[a].filter(k=>k!=='chair'&&!perchTaken(k)&&spaceFree(k)).map(k=>({perch:k,x:SPOT[k].x,y:SPOT[k].y,d:Math.hypot(SPOT[k].x-from.x,SPOT[k].y-from.y)})).sort((p,q)=>p.d-q.d);
  if(c.length)return c[0];
  const f=s0>=4&&!p0&&f0?nearestClearFloor(f0.x,f0.y):nearestClearFloor(from.x,FLOOR_FRONT);return f?{perch:null,free:f,x:f.x,y:f.y}:null;}
 finally{st.stage=s0;st.perch=p0;st.free=f0;if(f0)SPOT.free={x:f0.x,y:f0.y,name:''};}}
function growStart(id){growCalm=0;if(grow)return;withPlant(id,()=>{const from=st.stage,to=NEXT[from];if(to==null||from<1)return;
  st.walk=null;st.mv=null;const a=growAnchor(),h0=plantBoxRaw().h,spot=growSpot(to);
  grow={id,from,to,t:0,spot,dx:spot?spot.x-a.x:0,dy:spot?spot.y-a.y:0,h0,k:1,r:1,did:false,paid:false,still:tsCalm()};
  if(grow.still)growFinish();});} // reduce motion: straight to the new size
const growT0=()=>grow.spot?GROW_HOP+GROW_LAND:0,growTC=()=>growT0()+GROW_DIP.length*GROW_DIP_T*2+GROW_HOLD;
function growStep(dt){const G=grow;if(!allRaw().some(q=>q.id===G.id&&q.stage>=0)){grow=null;return;} // it left the room
 withPlant(G.id,()=>{
  if(st.night||st.nap>0||(drag.on&&drag.id===G.id)){growFinish();return;} // picked up or put to bed mid-moment: it is simply grown
  G.t+=dt;const tc=growTC();
  if(!G.did&&G.t>=tc)growChange();
  if(G.did){const i=Math.min(GROW_STEPS,1+Math.floor((G.t-tc)/GROW_STEP_T));G.k=G.r+(1-G.r)*i/GROW_STEPS;if(i>=GROW_STEPS&&!G.paid)growPayoff();}
  if(G.paid&&G.t>=tc+GROW_STEPS*GROW_STEP_T+GROW_AFTER)grow=null;});}
// the hop to its new spot, before it changes: whole pixels, in 8 steps: up a little first, then over and down (or up) onto the spot
function growOff(){const G=grow;if(!G||G.id!==st.id||G.did||!G.spot)return [0,0];const u=Math.floor(clamp(G.t/GROW_HOP,0,1)*8)/8,fall=G.dy>0?u*u:1-(1-u)*(1-u);
 return [Math.round(G.dx*u),Math.round(G.dy*fall-GROW_ARC*4*u*(1-u))];}
// the crouch: down in whole-pixel steps, a beat, back up
function growDip(){const G=grow;if(!G||G.id!==st.id||G.did)return 0;const n=GROW_DIP.length,t=G.t-growT0();if(t<0)return 0;
 if(t<n*GROW_DIP_T)return GROW_DIP[Math.floor(t/GROW_DIP_T)];if(t<n*GROW_DIP_T+GROW_HOLD)return GROW_DIP[n-1];
 const j=Math.floor((t-n*GROW_DIP_T-GROW_HOLD)/GROW_DIP_T);return j<n-1?GROW_DIP[n-2-j]:0;}
// how much of its new size it is drawn at, mid-change (1 any other time)
function growK(){return grow&&grow.id===st.id&&grow.did?grow.k:1;}
// the switch to the new age (st = the monster): its new sprite, at its new spot
function growChange(){const G=grow;G.txt=stageUp();
 if(G.spot){st.perch=G.spot.perch||null;if(G.spot.free)st.free={x:G.spot.free.x,y:G.spot.free.y};}
 pickChair();spotKey();G.r=clamp(G.h0/(plantBoxRaw().h||G.h0),.2,1);G.did=true;G.k=G.r+(1-G.r)/GROW_STEPS;}
function growPayoff(){const G=grow;G.paid=true;G.k=1;
 if(!G.still){const b=plantBoxRaw(),cx=b.x+b.w/2;burst('spark',cx,b.y+b.h*.3,4);burst('heart',cx,b.y+b.h*.2,3);doMove();}
 st.grew=st.grew||{};st.grew[G.to]=growWords();
 tell(G.txt,{kind:'important',who:st.id});catSeesGrow();save();}
function growFinish(){if(!grow)return;grow.still=true;if(!grow.did)growChange();if(!grow.paid)growPayoff();grow=null;}
// the journal's stamp, in words: the same day words as the journal's top corner (DAY_WORDS in js/names.js). No numbers.
function growWords(d=nowDate()){const h=d.getHours(),part=DAY_WORDS.parts.filter(p=>h>=p[0]).pop()[1];return 'Grew up on a '+DAY_WORDS.weekdays[d.getDay()]+' '+part+' in '+seasonNow()+'.';}
function grewLine(q=st){const G=q.grew||{};for(const s of[8,6,4])if(q.stage>=s&&G[s])return G[s];return '';} // its latest grow-up
/* THE CAT: it turns toward the monster (sits up and looks, then goes back to its nap). A cat that's fond of you or adores you walks
   over and sits near it. A cat that has had enough of being touched, or is being petted, only looks. Existing frames only. */
const CAT_LOOK_T=3;
function catSitBy(){const b=plantBoxRaw(),cx=b.x+b.w/2,floor=spotKey()==='free'&&!onChair(),y=floor?SPOT.free.y:SURFACE.floor,sc=catSc(floor?plantDepth():DEPTH.floor),
 f=CATF.sit1,half=Math.ceil((ok(f)?f.naturalWidth:190)*catK(f)*sc/2),side=cat.x<cx?-1:1; // the side it's already on first
 if(cat.state!=='walk'&&Math.abs(cat.y-y)<30&&Math.abs(cat.x-cx)<b.w/2+half*2+60)return null; // already right there
 for(const sd of[side,-side]){const near=Math.round(clamp(cx+sd*(b.w/2+half+12),FLOOR_X0,FLOOR_X1)),s={x:near,y,sc,poses:['loaf']},x=sd>0?floorX(s,near,FLOOR_X1):floorX(s,FLOOR_X0,near);
  if(x!=null&&Math.abs(x-near)<=150)return {...s,x};}
 return null;}
function catSeesGrow(){if(cat.hold)return;const b=plantBoxRaw(),px=b.x+b.w/2,grumpy=cat.huff||patLow()||['annoyed','fedup','settle','loafwake','pet'].includes(cat.state);
 if(!grumpy&&catTrust()>=TRUST_FOND){const s=catSitBy();if(s){CAT_SPOTS.front=s;catGo('front');cat.faceX=px;return;}}
 if(grumpy||cat.state==='walk')return;
 cat.lookNap=cat.state==='sleep'?cat.nap:0;cat.state='look';cat.t=0;cat.faceX=px;}
// debug (test mode): the monster being tended grows up right now (a seed just sprouts)
function dbgGrowUp(){if(!TESTING)return;const q=pRaw();if(NEXT[q.stage]==null)return;if(grow)growFinish();
 if(q.stage<1){withPlant(q.id,()=>{tell(stageUp(),{kind:'important',who:st.id});});return;}
 st.night=false;withPlant(q.id,()=>{st.timer=GROW_FOR[st.stage];st.nap=0;st.float=null;});growStart(q.id);}

;/* ======== js/care.js ======== */
'use strict';
/* Care: things you carry and use on a plant: the carafe, treats, books, and petting. */
const CARRY={up:img('carry_cup_up.png'),tilt:img('carry_cup_tilt.png'),pour:img('carry_cup_pour.png')},TREAT_IMG={};['solar','peat','cotton','pizza','plants','fossil','blood'].forEach(k=>TREAT_IMG[k]=img('treat_'+k+'.png'));TREAT_IMG.mash=img('treat_mash.png');
const CARRY_SC=.45; // carried items at the front of the room; over a plant they take that plant's depth (holdK, overK)
function drawCarried(im,x,y,sc=CARRY_SC,flip){if(!ok(im))return;y+=(Math.floor(T*2)%2)*2;const w=Math.round(im.naturalWidth*sc),h=Math.round(im.naturalHeight*sc);
 if(flip){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(im,-Math.round(w/2),Math.round(y-h/2),w,h);g.restore();}else g.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h);} // flip = mirrored when drawn; the PNG never changes
/* Carrying the carafe: right-handed (the default) draws the tilt and pour frames mirrored so the spout leans left, and the carafe
   sits up and to the left of your finger so your thumb doesn't cover it. The journal's left-handed setting flips both back. */
const CARRY_OFF={x:-60,y:-75},SPOUT={x:69,y:35}; // spout = where the stream ends on carafe_pour.png (336,230 of 365x303), scaled by CARRY_SC, from its centre
function rightHand(){return !st.leftHand;}
function carafeAt(x,y){const r=rightHand();return {x:x+(r?CARRY_OFF.x:-CARRY_OFF.x),y:y+CARRY_OFF.y};}
/* FACING (Jackie, Nov 4): the carafe faces the way it's moving: right = as drawn (spout on the right), left = mirrored. An instant flip, no
   turning (DS rule). It only turns after moving FACE_TURN px the new way, so a jiggling or resting finger doesn't flicker it, and it keeps
   its last facing while held still. Picked up, it starts facing away from your thumb (right-handed: left). */
/* LESS JUMPY (Jackie, Dec 2: "make the left right drink thing less sensitive so its easier to pour"). The cup turned after 12 px of movement the
   other way, and each turn throws the spout to the cup's other side, about 140 px away, so a small wobble over a plant swung the water off it and
   the pour started over. Now it takes 48 px to turn it, it does not turn at all while its spout is over a plant and it is settling to pour, and a plant lost for
   less than CAN_GRACE ms keeps the pour it had coming. */
const FACE_TURN=48,carryFace={dir:0,far:0};
function faceAt(x){const f=carryFace;if(!f.dir){f.dir=rightHand()?-1:1;f.far=x;}
 if((x-f.far)*f.dir>0)f.far=x; // still going the same way: remember how far it got
 else if(typeof canOn!=='undefined'&&canOn.id!=null&&canSp&&held.tool==='can')f.far=x; // its spout is over a plant and it is about to pour: it keeps the way it faces (with only your finger on the plant it may still turn, to bring the spout round)
 else if(Math.abs(x-f.far)>=FACE_TURN){f.dir=-f.dir;f.far=x;} // moved far enough back the other way: turn
 return f.dir;}
function pourPoint(x,y,k){const c=carafeAt(x,y);return {x:c.x+carryFace.dir*SPOUT.x*k,y:c.y+SPOUT.y*k};} // the spout is on the side it faces // k = the carafe's depth scale (holdK)
function pourOver(x,y,k){if(st.stage<0||behindCurtain())return false;const p=pourPoint(x,y,k),b=plantBox();return p.x>=b.x-10&&p.x<=b.x+b.w+10&&p.y>=b.y-150&&p.y<=baseY()+4;} // the stream lands on the plant (falling water reaches it from a little above)
// PERSPECTIVE: what you carry is sized for the depth of the plant you hold it over (the same curve as everything else), else the front of the room.
// Never call these inside eachPlant (they loop over the plants themselves).
function holdK(x,y){let d=DEPTH_FRONT;eachPlant(()=>{if(st.stage>=0&&pourOver(x,y,depthK(plantDepth())))d=plantDepth();});return depthK(d);}
function overK(x,y){let d=DEPTH_FRONT;eachPlant(()=>{if(onPlant(x,y))d=plantDepth();});return depthK(d);}
/* WATERING WITHOUT AIMING (Jackie, Nov 28: her friends "find watering the plants really hard, like they don't always end up watering
   in it. I kind of do too ... it's hard to tell what you're doing. I almost feel like you should just like drag it over and then
   it'll water itself without having to tap anything"). Three changes:
   - The cup comes into your hand the moment you touch the water cooler, so one drag from the cooler to a plant does it.
   - Held over a plant for about a quarter of a second, the cup pours by itself. "Over" is generous: the spout over the plant,
     or your finger on the plant, either counts.
   - A tap that misses no longer throws the cup away (that was the usual way it failed). The cup stays in your hand until it has
     poured, you tap the cooler to put it back, or twenty seconds pass. */
const CAN_DWELL=260,CAN_KEEP=20000,CAN_AWAY=45,CAN_GRACE=250;let canOn={id:null,t:0},canSince=0,canFrom=null; /* CAN_AWAY: the cup has to be carried this far from where it was picked up before it will pour by itself, so a plant standing beside the cooler is not watered just by picking the cup up */
function canTake(x,y){held.tool='can';carryFace.dir=0;canOn={id:null,t:0};canSince=performance.now();canFrom=x==null?null:{x,y};sfx('blub');}
let canSp=false; // whether the spout itself is over the plant the cup is aimed at
function canTarget(x,y){const k=holdK(x,y);let id=null,by=-1;canSp=false;eachPlant(()=>{if(st.stage>=0&&!behindCurtain()&&(pourOver(x,y,k)||onPlant(x,y))&&baseY()>by){by=baseY();id=st.id;canSp=pourOver(x,y,k);}});return id;} // the plant nearest the front, if several
function canPour(id,x,y){const i=(st.others||[]).findIndex(q=>q.id===id);if(st.id!==id&&i>=0){swapIn(i);ACT=st.id;}if(st.id!==id)return false;useTool(x,y);canOn={id:null,t:0};return true;}
function canHover(x,y){if(held.tool!=='can')return;const now=performance.now();if(now-canSince>CAN_KEEP){held.tool=null;return;}if(canFrom){if(Math.hypot(x-canFrom.x,y-canFrom.y)<CAN_AWAY)return;canFrom=null;}const id=canTarget(x,y);if(id==null){if(canOn.id!=null){if(!canOn.lost)canOn.lost=now;else if(now-canOn.lost>CAN_GRACE)canOn={id:null,t:0};}return;}
 if(canOn.id!==id){canOn={id,t:now};return;}canOn.lost=0;if(now-canOn.t>=CAN_DWELL)canPour(id,x,y);}
function drawCarafeHeld(x,y){faceAt(x);const c=carafeAt(x,y),k=holdK(x,y);let over=false;eachPlant(()=>{if(pourOver(x,y,k)||onPlant(x,y))over=true;}); /* tips to pour as soon as it is over a plant either way */drawCarried(over?CARRY.pour:CARRY.tilt,c.x,c.y,CARRY_SC*k,carryFace.dir<0);}
const SNACKS=[ // Jackie's treats, good -> evil. Treats are optional; regular servings grow a cultivated trait (names are placeholders)
 {id:'solar',name:'Solar gummies',ge:.10,s:'slurp',trait:'Orbiting sun'},
 {id:'peat',name:'Peat moss',ge:.06,s:'crunch',trait:'Moss sprout'},
 {id:'cotton',name:'Cotton candy',ge:.03,s:'slurp',trait:'Sugar crystal'},
 {id:'pizza',name:'Pizza',ge:0,s:'crunch',trait:'Pizza bow'},
 {id:'plants',name:'Other plants',ge:-.05,s:'crunch',trait:'Lily-of-the-valley'},
 {id:'fossil',name:'Dinosaur fossils',ge:-.08,s:'crunch',trait:'Dino-skull clip'},
 {id:'blood',name:'Blood',ge:-.14,s:'slurp',trait:'Heart-charm bow'}];
const TRAIT_AT=5; // servings to grow a trait
/* MASH (Jackie, Nov 23): food only for the young. A jar of green mash in the mini fridge, first on the tray, fed by dragging like a
   treat. Only a kid eats it (a seed or sprout has no mouth yet; teens and adults are too big for it). It is plain food: it fills the
   kid up and pleases it, and changes nothing about who the kid grows into. A full kid dozes off, as a full monster does. */
const MASH={id:'mash',name:'Mash',s:'slurp',young:true},MASH_FULL=.4;
/* THE BOOKS (Jackie, Nov 15): twelve, each nudging a monster a little (ge: sweet + / spooky -, lc: tidy + / wiggly -). What's inside is in
   js/stories.js; where each can be found is BOOK_ZONES below (four at a time, by where you tap). */
const BOOKS=[{id:'fairy',name:'Fairy tales',ge:.08,lc:0},{id:'almanac',name:'Sloth’s Almanac',ge:0,lc:.08},{id:'nonsense',name:'Nonsense poems',ge:0,lc:-.08},{id:'grimoire',name:'Forbidden grimoire',ge:-.1,lc:-.02},
 {id:'songs',name:'Song book',ge:.06,lc:.02},{id:'stars',name:'The star book',ge:0,lc:-.03},{id:'riddles',name:'Cats',ge:0,lc:-.06},{id:'proverbs',name:'Proverbs',ge:.02,lc:.06},
 {id:'letters',name:'Letters and diaries',ge:.05,lc:.02},{id:'recipes',name:'Recipes',ge:.03,lc:.05},{id:'ghost',name:'Ghost stories',ge:-.06,lc:-.02},{id:'field',name:'Field guide',ge:0,lc:.04},
 {id:'poems',name:'New poems',ge:.05,lc:-.03},{id:'small',name:'Small strange things',ge:.03,lc:-.05}]; /* two more (Nov 27; three others were made and taken out the same day); their reads are in js/stories.js. They have no painted covers yet, so the old drawn book stands in */
const BOOK_BY=id=>BOOKS.find(b=>b.id===id);
// what a monster does while listening, the caption when a read begins
const BOOK_SAY={fairy:'listens to the fairy tale, very still.',almanac:'nods along to Sloth’s Almanac.',nonsense:'giggles at the nonsense poems.',grimoire:'leans in for the forbidden spells.',
 songs:'sways along to the song.',stars:'gazes up, dreamy, at the star book.',riddles:'listens closely to the book about cats.',proverbs:'nods slowly at the old sayings.',
 letters:'listens to the old letter, cozy.',recipes:'smacks its lips at the recipe.',ghost:'shivers happily at the ghost story.',field:'peers closely at the field guide.',
 poems:'goes quiet for the poem.',small:'holds very still so as not to miss it.'};
const READ_POT={fairy:'candy',almanac:'plaid',nonsense:'rainbow',grimoire:'eye'},READ_AT=10; // a pot after 10 reads of one of the first four books (Jackie, Nov 15); the new books count their reads from zero, no reward yet
function pet(){const b=plantBox();plantBoing(mx);if(bump('pets')>=25)earnPot('basket');if(st.stage<4){sfx('purr');burst('heart',b.x+b.w*.1,b.y-20,1);return;}
 st.pets=(st.pets||[]).filter(t=>T-t<1.3);st.pets.push(T);
 if(st.pets.length>=3){sfx('giggle');st.lc=clamp(st.lc-.04,-1,1);st.pets=[];logEv('tickles');tell('Tickle attack!',{kind:'teach',key:'tickle'});burst('heart',b.x+b.w*.15,b.y-20,2);}
 else{sfx('purr');st.lc=clamp(st.lc+.01,-1,1);tell('A gentle pet.',{kind:'teach',key:'gentle'});burst('heart',b.x+b.w*.15,b.y-20,1);}
 const was=st.needs.attention;st.needs.attention=Math.max(0,was-.35);if(was>.6&&st.needs.attention<=.6)met('attention');doMove();if(ambientOK()&&Math.random()<.5)tell(line('pet'),{kind:'ambient',who:st.id});}
function useTool(tx=mx,ty=my){const b=plantBox();const base=SPOT[spotKey()].y;
 if(held.tool==='can'){sfx('pour');const pp=pourPoint(tx,ty,holdK(tx,ty));burst('drop',clamp(pp.x,b.x+20,b.x+b.w-20),clamp(pp.y,b.y-20,base-40),2); // drops fall where the spout pours
  if(st.needs.thirst<.3){st.over=PUDDLE_T;st.overType='water';setTimeout(()=>sfx('blub'),900);tell('No harm done.',{kind:'teach',key:'puddle'});}
  else{if(st.needs.thirst>.6)met('thirst');setTimeout(()=>sfx('sigh'),1300);
   const P=pers(),onTime=st.routine!=null&&Math.abs(st.dayT-st.routine)<.07;st.routine=st.routine==null?st.dayT:st.routine*.7+st.dayT*.3;
   if(P.l==='lawful'&&onTime&&st.stage>=4){msSet(st,'routine');st.needs.attention=Math.max(0,st.needs.attention-.15);setTimeout(()=>burst('heart',b.x+b.w*.15,b.y-20,2),1300);const f=notice('tidy',QUIRK_TXT.tidy);tell('Right on time! '+who()+' loves a routine.',f?{kind:'teach',key:'quirk_tidy',who:st.id}:{kind:'info',who:st.id});}
   if(st.stage>=4)setTimeout(()=>doMove(),1300);
   if(P.l==='lawful'&&onTime&&st.stage>=4){}else if(st.stage>=4&&quiet()&&Math.random()<.6)setTimeout(()=>{if(ambientOK())tell(line('water'),{kind:'ambient',who:st.id});},1400);}
  st.needs.thirst=0;held.tool=null;return;}
 if(held.tool==='mash'){const W=who();held.tool=null;sfx('slurp');burst('crumb',b.x+b.w/2,b.y+b.h*.5,6,'#a9bf3c');
  setTimeout(()=>{plantBoing(b.x+b.w/2);sfx('pop');burst('heart',b.x+b.w*.15,b.y-20,2);},350);
  st.full=clamp((st.full||0)+MASH_FULL,0,1);st.needs.attention=Math.max(0,st.needs.attention-.2);logEv('Mash');bump('mash');
  if(st.full>.6){setTimeout(()=>{sfx('burp');st.nap=60;},900);tell('Burp! '+W+' is so full it\'s dozing off.',{kind:'info',who:st.id});}
  else tell(W+' eats a spoonful of mash.',{kind:'info',who:st.id});
  save();return;}
 if(st.stage<4){tell(held.tool==='snack'?'This tyke\'s not eating whole food yet.':'Too little for that yet.',{kind:'info',who:st.id});held.tool=null;return;}
 if(held.tool==='snack'&&(st.full||0)>.6){ // full (Jackie): it won't eat; a little head-shake, treat stays in your hand
  BOING.vx+=6;sfx('hmm');tell(who()+' is full. Maybe later.',{kind:'info',who:st.id});return;}
 if(held.tool==='snack'&&((st.full||0)>.6||st.nap>0)){held.tool=null;sfx('hmm');plantBoing(b.x+b.w/2);tell(st.nap>0?'Shh... '+who()+' is sleeping off a snack.':who()+' is full. Maybe later.',{kind:'info',who:st.id});return;} // full: won't eat (Jackie)
 if(held.tool==='snack'){const s=held.item;sfx(s.s);burst('crumb',b.x+b.w/2,b.y+b.h*.5,8,s.ge<0?C.vio:C.coral);
  const P=pers(),love=(P.g==='good'&&s.ge>.05)||(P.g==='evil'&&s.ge<-.05)||(P.l==='lawful'&&st.lastTreat===s.id)||(P.l==='chaotic'&&st.lastTreat&&st.lastTreat!==s.id),
   meh=!love&&((P.g==='good'&&s.ge<-.05)||(P.g==='evil'&&s.ge>.05));
  const why=love?(P.g==='good'&&s.ge>.05?'sweet':P.g==='evil'&&s.ge<-.05?'dark':P.l==='lawful'?'usual':'novel'):meh?(P.g==='good'?'sweet':'dark'):'';
  const W=who(),tn=s.name.toLowerCase(),rx=love?({sweet:W+' loves the '+tn+'!',dark:'Ooh, '+whose()+' favorite. Mwah-ha-hah!',usual:whose()+' usual!',novel:'Something new! '+W+' loves it.'})[why]:meh?W+' eats it… politely.':'Nom.';
  const qf=why?notice(why,QUIRK_TXT[why]):false;st.lastTreat=s.id;if(love)st.fav=s.id; // the journal draws the last treat it lovedif(love)st.needs.attention=Math.max(0,st.needs.attention-.1);
  setTimeout(()=>{plantBoing(b.x+b.w/2);sfx('pop');burst('heart',b.x+b.w*.15,b.y-20,love?4:meh?1:2);if(love)setTimeout(()=>doMove(),300);},350); // the happy 'pop' after it eats
  if((st.full||0)+.35>.6){setTimeout(()=>{sfx('burp');st.nap=60;},900);tell('Burp! '+who()+' is so full it\'s dozing off.',{kind:'info',who:st.id});} // full = a full-minute nap (Jackie)
  else tell('Treats aren\'t food. They help monsters grow into themselves.',{kind:'teach',key:'snack'});
  st.full=clamp((st.full||0)+.35,0,1);st.ge=clamp(st.ge+s.ge,-1,1);
  st.treats=st.treats||{};st.traits=st.traits||[];st.treats[s.id]=(st.treats[s.id]||0)+1;st.tLast=st.tLast||{};st.tLast[s.id]=st.day;
  if(st.treats[s.id]>=((st.dormant||[]).includes(s.trait)?3:TRAIT_AT)&&!st.traits.includes(s.trait)){st.dormant=(st.dormant||[]).filter(t=>t!==s.trait);st.traits.push(s.trait);const gw=who(),gid=st.id;setTimeout(()=>{sfx('chime');st.listen=3;tell(gw+' grew a '+s.trait.toLowerCase()+'!',{kind:'important',who:gid});},900);}
  logEv(s.name);if(bump('treats')>=10)earnPot('lavender');if(!(st.full>.95))tell(rx,{kind:'info',who:st.id}); // just its reaction: no game terms or numbers (progress lives in the journal)
  save();held.tool=null;return;}
 if(held.tool==='book'){const bk=held.item;sfx('paper');st.listen=4;const was=st.needs.attention;st.needs.attention=Math.max(0,was-.6);if(was>.6)met('attention');
  st.ge=clamp(st.ge+bk.ge,-1,1);st.lc=clamp(st.lc+bk.lc,-1,1);held.tool=null;logEv(bk.name);if(bump('read_'+bk.id)>=READ_AT&&READ_POT[bk.id])earnPot(READ_POT[bk.id]);
  tell(who()+' '+BOOK_SAY[bk.id],{kind:'info',who:st.id});}}
/* FEEDING (Jackie, Nov 4): simple and satisfying with a finger or a mouse.
   Tap the SNACKS cabinet: a small cream tray beside it holds the seven treats in a row (thumb-sized, no words).
   Press a treat and drag: it follows the finger, drawn a little above and to the side so the thumb doesn't hide it.
   Over a monster that can eat (teen or adult, awake, not full) that monster opens its mouth (mouthB_02); the drop area is its
   whole body plus a generous margin. Let go there: chomp (closed-open-closed) with a 2 px squash, then its usual treat reaction.
   Let go anywhere else, or over one that can't eat: the treat just goes back to the tray. The tray hides when you tap away,
   or a few seconds after the last treat. Pointer events, so a mouse drag works the same way. */
const feed={item:null,x:0,y:0,over:null,trayT:0},CHOMP=new Map(),CHOMP_MS=110,TRAY_HIDE=4000;let trayEl=null;
function openSnacks(){sfx('tick');if(!trayEl){trayEl=document.createElement('div');trayEl.className='ttray tsb';
  for(const s of [MASH].concat(SNACKS)){const b=document.createElement('button');b.type='button';b.className='ttreat';b.dataset.id=s.id;b.setAttribute('aria-label',s.name);
   const im=document.createElement('img');im.src=TREAT_IMG[s.id].src;im.alt='';im.draggable=false;b.appendChild(im);
   b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();grabTreat(s,e);});trayEl.appendChild(b);}
  trayEl.addEventListener('pointerdown',e=>e.stopPropagation());trayEl.addEventListener('click',e=>e.stopPropagation());ui.appendChild(trayEl);}
 placeTray();trayKeep();}
// trays sit well clear of the bottom edge: on a phone, a drag that starts near the bottom can swipe the whole app away (Jackie, Nov 10)
function trayTop(h){return H*S-h-Math.max(48,H*S*.14);}
function placeTray(){if(!trayEl)return;const w=trayEl.offsetWidth,h=trayEl.offsetHeight; // along the bottom, ending under the cabinet: over the rug and pots, never a face
 trayEl.style.left=Math.round(clamp((JAR.x+JAR.w)*S-w,4,W*S-w-4))+'px';trayEl.style.top=Math.round(trayTop(h))+'px';}
function trayKeep(){feed.trayT=performance.now();}
function closeTray(){if(trayEl){trayEl.remove();trayEl=null;}}
cv.addEventListener('pointerdown',()=>{if(!feed.item)closeTray();}); // tap away
// where the treat is drawn: a little above the finger and to the side (away from the thumb), in room units
function feedPos(e){const [x,y]=toGame(e);feed.x=x+(rightHand()?-30:30)/S;feed.y=y-46/S;}
function grabTreat(s,e){feed.item=s;feedPos(e);feedOver();trayKeep();sfx('pop');
 addEventListener('pointermove',feedMove);addEventListener('pointerup',feedUp);addEventListener('pointercancel',feedUp);}
function feedMove(e){if(!feed.item)return;feedPos(e);feedOver();}
function canEat(s=feed.item){const age=s&&s.young?st.stage>=4&&st.stage<6:st.stage>=6;return age&&st.nap<=0&&!st.night&&(st.full||0)<=.6;} // mash is for kids, treats for teens and adults
// the monster under the treat (the frontmost if two overlap): its whole body plus a generous margin
function feedTarget(x,y){let best=null,by=-1;eachPlant(()=>{if(st.stage<0)return;const b=plantBox(),m=40+b.w*.12;
  if(x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=baseY()+m*.5&&baseY()>by){by=baseY();best={id:st.id,eat:canEat()};}});return best;}
function feedOver(){const t=feedTarget(feed.x,feed.y);feed.over=t&&t.eat?t.id:null;}
function feedUp(){removeEventListener('pointermove',feedMove);removeEventListener('pointerup',feedUp);removeEventListener('pointercancel',feedUp);
 const s=feed.item,id=feed.over;feed.item=null;feed.over=null;trayKeep();if(!s)return;
 if(id==null){sfx('tick');const t=feedTarget(feed.x,feed.y);if(t)withPlant(t.id,()=>{const say=x=>{plantBoing(plantBox().x+plantBox().w/2);tell(x,{kind:'info',who:st.id});};
   if(s.young){if(st.stage>=6)say(who()+' is too big for mash.');else if(st.stage<4)say('Too little for mash yet.');else if(st.nap<=0&&!st.night&&(st.full||0)>.6)say(who()+' is full. Maybe later.');}
   else if(st.stage>=4&&st.stage<6)say(who()+' is too little for big monster food. Try the mash.');});return;} // back to the tray; a kid says why
 const i=(st.others||[]).findIndex(q=>q.id===id);if(i>=0){swapIn(i);ACT=st.id;} // the one you fed becomes the one you're tending
 CHOMP.set(id,performance.now());sfx(s.s);
 setTimeout(()=>withPlant(id,()=>{held.tool=s.young?'mash':'snack';held.item=s;useTool();}),CHOMP_MS*3);}
// mouth while feeding: open over a treat; chomp = closed, open, closed (one 110 ms frame each)
function feedMouth(){const t=CHOMP.get(st.id);if(t!=null){const f=Math.floor((performance.now()-t)/CHOMP_MS);if(f<3)return f===1?2:8;CHOMP.delete(st.id);}return feed.item&&feed.over===st.id?2:0;}
function chompDip(){const t=CHOMP.get(st.id);if(t==null)return 0;const f=Math.floor((performance.now()-t)/CHOMP_MS);return f===1?2:0;} // squash 2 px down on the open frame, back up after
function drawFeed(){if(trayEl&&!feed.item&&performance.now()-feed.trayT>TRAY_HIDE)closeTray();if(!feed.item)return;const im=TREAT_IMG[feed.item.id];if(!ok(im))return;
 const k=.4*overK(feed.x,feed.y),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k);g.drawImage(im,Math.round(feed.x-w/2),Math.round(feed.y-h/2),w,h);}
addEventListener('resize',()=>setTimeout(placeTray,50));
/* READING (Jackie, Nov 7): touch any book on either bookshelf and a small cream tray slides out with four of the twelve books (which four depends on where you touched; BOOK_ZONES)
   (pixel covers drawn here, each its own color and little emblem). Press one and drag it to a monster that's awake and has its
   eyes open (kid, teen or adult); let go there and it reads in the room: an open book in front of it, a page flipping every
   moment (a 2-frame swap), a few tiny symbols from that book rising on whole pixels, for about 8 s. Then the book closes and
   hops back to the shelf. Let go anywhere else and the book just goes back to the tray. Same feel as the treat tray. */
// tap areas: the rows of books on both bookcases, kept clear of the cat's framed picture, the jar, the lockbox, the floor lamp, the crystal ball and the moon trunk
// Each place holds its own four books (Jackie, Nov 15: only four at a time, depending on where you tap): every book can be found in three or four places.
const BOOK_ZONES=[ /* fourteen books, still four to a place: the wide rows are each two places, left half and right half (Nov 27) */
 {x:4,y:140,w:104,h:86,books:['fairy','almanac','nonsense','grimoire']}/* left bookcase, top row, left half */,{x:108,y:140,w:104,h:86,books:['poems','small','songs','stars']}/* and right half */,
 {x:4,y:246,w:67,h:86,books:['songs','stars','letters','field']},{x:71,y:246,w:67,h:86,books:['poems','small','letters','proverbs']},
 {x:4,y:354,w:46,h:84,books:['riddles','proverbs','recipes','ghost']},{x:4,y:456,w:88,h:90,books:['fairy','songs','ghost','stars']},
 {x:4,y:558,w:100,h:88,books:['almanac','field','recipes','letters']},{x:104,y:558,w:100,h:88,books:['riddles','small','ghost','grimoire']},
 {x:138,y:664,w:72,h:76,books:['stars','riddles','grimoire','ghost']}/* beside the lockbox */,
 {x:1482,y:316,w:79,h:78,books:['nonsense','riddles','songs','proverbs']}/* right bookcase, the full row, left half */,{x:1561,y:316,w:79,h:78,books:['poems','small','field','recipes']}/* and right half */,
 {x:1482,y:498,w:60,h:64,books:['poems','proverbs','almanac','fairy']},{x:1546,y:498,w:92,h:64,books:['field','recipes','grimoire','nonsense']}]; // a monster or the cat sitting there is tapped first
function bookZone(x,y){return BOOK_ZONES.find(r=>inR(x,y,r))||null;}
function onBookshelf(x,y){return !!bookZone(x,y);}
const BOOK_LOOK={fairy:{c:C.coral,d:C.brick,e:['.y.','yyy','.y.']},almanac:{c:C.blue,d:C.navy,e:['yyy','y.y','yyy']},
 nonsense:{c:C.fl3,d:C.fl2,e:['vv.','..v','vv.']},grimoire:{c:'#4a2a4f',d:'#2d1824',e:['.w.','wyw','.w.']},
 songs:{c:'#e98aa8',d:'#a8466a',e:['.ii','.i.','ii.']}/* a note */,stars:{c:C.navy,d:'#14284f',e:['y.y','.y.','y.y']}/* a twinkle */,riddles:{c:C.vio,d:C.plum,e:['ii.','..i','.i.','...','.i.']}/* a question mark */,
 proverbs:{c:C.sand,d:C.rust,e:['ooo','s.s','ooo']}/* a scroll */,letters:{c:C.cream,d:C.peach,e:['oooo','o..o','oooo']}/* an envelope */,recipes:{c:C.g3,d:C.g1,e:['.o.','ooo','.o.','.o.']}/* a spoon */,
 ghost:{c:'#6b7888',d:'#3c4652',e:['.i.','iii','i.i']}/* a little ghost */,field:{c:C.g2,d:C.g1,e:['..i','.ii','i..']}/* a leaf */,
 poems:{c:'#c9566b',d:'#7f2f43',e:['i..','ii.','i..','ii.']}/* short lines */,small:{c:'#e0a23c',d:'#9a6417',e:['...','.i.','...']}/* one dot */};
const BPAL={y:C.fl3,v:C.vio,w:C.lav,i:C.ivory,s:C.sand,o:C.out};
/* THE COVERS (Jackie, Nov 17): each book has its own illustrated cover, cut from Jackie's sheet (books/, 42 x 60). The tray, the
   journal's favorite story and the book hopping home show it at its own size; the book in your hand is twice that. Whole pixels,
   a dark outline. Until a cover's picture has loaded, the old drawn book stands in. */
const BOOK_COVER={};for(const b of BOOKS)BOOK_COVER[b.id]=img('books/'+b.id+'.png');
function bookPix(id,px){const im=BOOK_COVER[id];if(!ok(im))return bookPixOld(id,px);const k=px>=5?2:1,o=2*k,c=document.createElement('canvas');c.width=im.naturalWidth*k+2*o;c.height=im.naturalHeight*k+2*o;
 const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle=C.out;x.fillRect(0,0,c.width,c.height);x.drawImage(im,o,o,im.naturalWidth*k,im.naturalHeight*k);c.dataset.cover=id;return c;}
// the old drawn book, 10x13 art pixels: spine on the left, pages showing on the right edge, emblem on the cover
function bookPixOld(id,px){const L=BOOK_LOOK[id],w=10,h=13,c=document.createElement('canvas');c.width=(w+2)*px;c.height=(h+2)*px;const x=c.getContext('2d');
 const cell=(i,j,col)=>{x.fillStyle=col;x.fillRect((i+1)*px,(j+1)*px,px,px);};x.fillStyle=C.out;x.fillRect(0,0,c.width,c.height);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)cell(i,j,i<2?L.d:i===w-1?C.ivory:L.c);
 for(let j=1;j<h-1;j+=3)cell(w-1,j,C.sand); // page lines
 L.e.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')cell(4+i,5+j,BPAL[ch]);}));
 cell(2,0,C.ivory);cell(3,0,C.ivory);return c;} // a little highlight
const BOOK_CACHE=new Map();function bookImg(key,make){if(BOOK_CACHE.has(key))return BOOK_CACHE.get(key);const c=make();if(c.dataset.cover)BOOK_CACHE.set(key,c);return c;} // kept once its cover has loaded
const bookDrag={item:null,x:0,y:0,over:null,trayT:0};let btrayEl=null;
const READ=new Map(),BOOK_HOP=.6; // id -> {bk,from,page}; flights: closed books hopping back to the shelf
const bookHops=[];
function openBooks(ids=BOOK_ZONES[0].books){sfx('paper');if(btrayEl&&btrayEl.dataset.ids!==ids.join())closeBookTray();if(!btrayEl){btrayEl=document.createElement('div');btrayEl.className='ttray btray tsb';btrayEl.dataset.ids=ids.join();
  for(const bk of ids.map(BOOK_BY)){const b=document.createElement('button');b.type='button';b.className='ttreat tbook';b.dataset.id=bk.id;b.setAttribute('aria-label',bk.name);
   const c=bookPix(bk.id,3);c.className='jpix';b.appendChild(c);const nm=document.createElement('span');nm.className='tbname';nm.textContent=bk.name;b.appendChild(nm); // what kind of book it is, under its cover (Jackie, Nov 17)
   b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();grabBook(bk,e);});btrayEl.appendChild(b);}
  btrayEl.addEventListener('pointerdown',e=>e.stopPropagation());btrayEl.addEventListener('click',e=>e.stopPropagation());ui.appendChild(btrayEl);}
 placeBookTray();bookDrag.trayT=performance.now();}
function placeBookTray(){if(!btrayEl)return;const w=btrayEl.offsetWidth,h=btrayEl.offsetHeight; // along the bottom of the room, like the treat tray
 btrayEl.style.left=Math.round(clamp(W*S/2-w/2,4,W*S-w-4))+'px';btrayEl.style.top=Math.round(trayTop(h))+'px';}
function closeBookTray(){if(btrayEl){btrayEl.remove();btrayEl=null;}}
cv.addEventListener('pointerdown',()=>{if(!bookDrag.item)closeBookTray();});
addEventListener('resize',()=>setTimeout(placeBookTray,50));
function bookPos(e){const [x,y]=toGame(e);bookDrag.x=x+(rightHand()?-30:30)/S;bookDrag.y=y-46/S;}
function grabBook(bk,e){bookDrag.item=bk;bookDrag.sx=e.clientX;bookDrag.sy=e.clientY;bookDrag.btn=e.currentTarget&&e.currentTarget.getBoundingClientRect?e.currentTarget.getBoundingClientRect():null;bookDrag.moved=false;bookPos(e);bookOver();bookDrag.trayT=performance.now();sfx('paper');
 addEventListener('pointermove',bookMove);addEventListener('pointerup',bookUp);addEventListener('pointercancel',bookUp);}
function bookMove(e){if(!bookDrag.item)return;if(Math.hypot(e.clientX-bookDrag.sx,e.clientY-bookDrag.sy)>10)bookDrag.moved=true;bookPos(e);bookOver();}
function canRead(){return st.stage>=4&&st.nap<=0&&!st.night;}
// who listens when you just tap a book: the monster you're tending, else the other one if it's awake
function listener(){let L=null;if(canRead())L=st.id;else eachPlant(()=>{if(L==null&&canRead())L=st.id;});return L;}
function bookOver(){let best=null,by=-1;const x=bookDrag.x,y=bookDrag.y;eachPlant(()=>{if(st.stage<0)return;const b=plantBox(),m=40+b.w*.12;
  if(x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=baseY()+m*.5&&baseY()>by){by=baseY();best=canRead()?st.id:null;}});bookDrag.over=best;}
function bookUp(){removeEventListener('pointermove',bookMove);removeEventListener('pointerup',bookUp);removeEventListener('pointercancel',bookUp);
 const bk=bookDrag.item,id=bookDrag.over,tap=!bookDrag.moved,from=bookDrag.btn;bookDrag.item=null;bookDrag.over=null;bookDrag.trayT=performance.now();if(!bk)return;
 if(tap){const L=listener();if(L==null){closeBookTray();startReading(0,bk,from);tell('Nobody is awake to listen, so you read it to yourself.',{kind:'info',now:true});return;} /* you can read whenever you want (Jackie, Nov 25): with no listener the book just opens for you, and nothing is counted for any monster */const i=(st.others||[]).findIndex(q=>q.id===L);if(i>=0){swapIn(i);ACT=st.id;}closeBookTray();startReading(L,bk,from);return;} // a tap: you read it to the monster you're tending
 if(id==null){sfx('tick');return;} // back to the tray
 const i=(st.others||[]).findIndex(q=>q.id===id);if(i>=0){swapIn(i);ACT=st.id;} // the one you read to becomes the one you're tending
 closeBookTray();startReading(id,bk);}
/* THE STORY (Jackie, Nov 7): the monster hops cozy into the armchair (if nobody's there; otherwise it reads where it is), and a
   small open book faces us with the story (js/stories.js), two pages at a time, small enough to still see the monster in the chair.
   Tap the book to turn the page (a 2-frame flip); after the last page the book closes, hops back to the shelf, and the monster
   goes back to where it was. Tap the room to close it early. */
let storyEl=null;
function startReading(id,bk,from){closeStory(true);
 if(!id)READ.set(0,{bk,from:null,page:0,s:nextRead(bk.id),solo:true}); // id 0 = nobody is listening: no monster moves, listens or changes
 else withPlant(id,()=>{held.tool='book';held.item=bk;useTool();let from=null;
  if(spotKey()!=='chair'&&!perchTaken('chair')&&spaceFree('chair')){from={perch:st.perch,free:st.free&&{...st.free}};st.perch='chair';st.walk=null;pickChair();sfx('pop');}
  READ.set(id,{bk,from,page:0,s:nextRead(bk.id)});st.listen=2;});
 storyEl=document.createElement('div');storyEl.className='story';storyEl.dataset.id=id;storyEl.style.setProperty('--bc',BOOK_LOOK[bk.id].c);
 storyEl.innerHTML='<div class="scover jstep"><div class="spage jstep sl"></div><div class="spage jstep sr"></div></div>';
 {const tag=document.createElement('div');tag.className='sbook tsb';tag.textContent=bk.name;storyEl.appendChild(tag);} // which book is open, on a tab at its top left corner
 storyEl.addEventListener('pointerdown',e=>e.stopPropagation());storyEl.addEventListener('click',e=>{e.stopPropagation();const b=storyEl.getBoundingClientRect();if((e.clientX||e.clientY)&&e.clientX<b.left+b.width/2)backStory();else turnStory();}); // the left page flips back, the right page on
 ui.appendChild(storyEl);placeStory();showStory();if(from)zoomStory(from);}
// it zooms open from the book you tapped: three quick steps (small, bigger, full), no smooth scaling
function zoomStory(r){if(tsCalm())return;const el=storyEl,b=el.getBoundingClientRect(),dx=r.left+r.width/2-(b.left+b.width/2),dy=r.top+r.height/2-(b.top+b.height/2);
 const step=s=>{if(el===storyEl)el.style.transform=`translate(${Math.round(dx*(1-s))}px,${Math.round(dy*(1-s))}px) scale(${s})`;};step(.3);setTimeout(()=>step(.65),80);
 setTimeout(()=>{if(el===storyEl)el.style.transform='';},160);}
function placeStory(){if(!storyEl)return;const X=900,Y=470,w=640,h=320; // the right half of the room, clear of the armchair
 const pw=Math.max(Math.round(w*S),430),ph=Math.max(Math.round(h*S),190); // on a phone it's never smaller than 16px words need (css/textstyle.css)
 Object.assign(storyEl.style,{left:Math.min(Math.round(X*S),Math.round(W*S)-pw-6)+'px',top:Math.min(Math.round(Y*S),Math.round(H*S)-ph-6)+'px',width:pw+'px',height:ph+'px'});}
addEventListener('resize',()=>setTimeout(placeStory,50));
function showStory(){if(!storyEl)return;const r=READ.get(+storyEl.dataset.id);if(!r)return;const P=readPages(r.s);songButton(r);
 storyPage(storyEl.querySelector('.sl'),P[r.page],r.page);storyPage(storyEl.querySelector('.sr'),P[r.page+1],r.page+1);}
// one page: words (poems keep their lines), or the title page: the title with who wrote it, or where it's told, underneath
/* A page can carry the words in their original script (Jackie, Nov 16): {o: the original, l: its language code, e: the English}.
   The original has the left page to itself, in its own script, with its language named under it, and the English faces it on the
   right (Jackie, Nov 27; readPages in js/stories.js lays the pages out). Only where a real source text exists. */
/* LINES THAT RUN OVER (Jackie, Nov 27: "review how all the books are set when you open them some are bad"). A page is narrow, so a
   line of a poem often runs over, and the run-over used to start at the margin like a new line: nobody could tell where a
   line really ended. Now every written line is set as its own line with its run-over indented, as a printed book of poems does.
   A page that begins with a heading in capitals (A DOG. / LE PAPILLON) has that heading set bold, with its text under it as an
   ordinary paragraph. The words in another language are set the same way, at the left, when they have more than one line. */
/* EVERY PAGE SET CLEANLY (Jackie, Nov 27: "reformat all of the books so they are clean and readable and wonderful"). Four things, in
   every book: (1) lines on a page come out near the same length, with no single word left alone on the last line (the browser's
   own line balancing); (2) the words stay left-aligned, as she chose on Nov 15, but the block of words is measured and set in
   the middle of the page, so the margins match; (3) a page of the read carries its page number at the foot; (4) a closing line
   that says where something is from ("— Japan") is set smaller, to the right. Title pages get a small rule under the title. */
function storyBlock(box,text){const s=document.createElement('span');s.className='stext';s.textContent=text;box.appendChild(s);storyTight(s);return s;}
function storyTight(s){try{const r=document.createRange();r.selectNodeContents(s);const R=[...r.getClientRects()].filter(q=>q.width>0);if(!R.length)return;const w=Math.max(...R.map(q=>q.right))-Math.min(...R.map(q=>q.left));if(w>4)s.style.width=Math.ceil(w+1)+'px';}catch(e){}} // as wide as its longest line, so it can be centred
function storyLines(box,text){const L=String(text).split('\n');if(L.length<2){storyBlock(box,text);return false;}const head=/^[^a-zà-ÿ]*[A-ZÀ-ÜА-Я][^a-zà-ÿа-я]*$/.test(L[0])&&L[0].length<40,v=document.createElement('span');v.className='sverse';
 L.forEach((ln,i)=>{const d=document.createElement('span');d.className=head&&i===0?'sline shead':head&&L.length===2?'sline spara':i===L.length-1&&/^— /.test(ln)?'sline sattr':'sline';d.textContent=ln+(i<L.length-1?'\n':'');v.appendChild(d);});box.appendChild(v);return true;}
function storyPage(el,pg,n){el.textContent='';el.classList.remove('spoem');if(n>0&&pg&&!pg.t&&!pg.orn)el.dataset.folio=n;else delete el.dataset.folio;el.classList.toggle('stitle',!!(pg&&pg.t));el.classList.toggle('sfig',typeof pg==='string'&&pg.includes('\n')&&/^[A-Z\n]+$/.test(pg)); /* a charm written out as a figure (ABRACADABRA, the SATOR square) is set in the middle of its page in even letters, as a book would print it */
 if(!pg||typeof pg==='string'){el.classList.remove('sleft','sornp');if(pg){if(el.classList.contains('sfig'))el.textContent=pg;else storyLines(el,pg);}return;}
el.classList.toggle('sleft',!!(pg&&pg.o));el.classList.toggle('sornp',!!(pg&&pg.orn));
 if(pg.orn){const o=document.createElement('span');o.className='sorn';o.textContent='❦';o.setAttribute('aria-hidden','true');el.appendChild(o);return;} // a printer's flower on a page left open before a facing pair
 if(!pg.t){const box=document.createElement('span');box.className='sbi';if(pg.o){const o=document.createElement('span');o.className='sorig';o.lang=pg.l||'';o.dir='auto';if(storyLines(o,pg.o))el.classList.add('spoem');box.appendChild(o);const n=typeof LANG_NAMES!=='undefined'&&LANG_NAMES[pg.l];if(n){const f=document.createElement('span');f.className='slang';f.textContent=n;box.appendChild(f);}}if(pg.e){const e=document.createElement('span');storyLines(e,pg.e);box.appendChild(e);}el.appendChild(box);return;}
 const t=document.createElement('b');t.textContent=pg.t;el.appendChild(t);if(pg.by){const by=document.createElement('span');by.className='sby';by.textContent=pg.by;el.appendChild(by);}}
/* THE SONG BOOK (Jackie, Nov 17): a read about a real song carries its record from the crates (rec, js/stories.js). The open
   book then has a Play the record button: it streams the old record, and a caption says who is playing. Tap it again or close
   the book to stop; it keeps playing while you turn the pages. The radio pauses while it plays and comes back after.
   (Tried first and dropped, Jackie: "that looks bad": chords over the words and a tune played by the game.) */
let song=null; // the record that's playing: {el, s}
function isSong(s){return !!(s&&s.rec);}
/* A record that is playing keeps playing when the pages move on to another song: it stops when it ends, when you stop it, when
   you play another, or when the book is closed (Jackie, Dec 2: "the song goes away"). The button always belongs to the song on the page. */
function songButton(r){let b=storyEl.querySelector('.splay');if(!isSong(r.s)){if(b)b.remove();return;}
 if(!b){b=document.createElement('button');b.type='button';b.className='splay tsb';storyEl.appendChild(b);
  b.addEventListener('click',e=>{e.stopPropagation();const q=READ.get(+storyEl.dataset.id),mine=song&&q&&song.s===q.s;if(song)songStop();if(!mine)songPlay();});}
 b.textContent=song&&song.s===r.s?'Stop':'Play the record';}
function songStop(){if(!song)return;const a=song.el;song=null;a.onended=a.onerror=null;try{a.pause();a.removeAttribute('src');a.load();}catch(e){}radioHold(false);
 if(storyEl){const b=storyEl.querySelector('.splay');if(b)b.textContent='Play the record';}}
function songPlay(){if(!storyEl)return;const r=READ.get(+storyEl.dataset.id);if(!r||!isSong(r.s))return;const rec=r.s.rec;radioHold(true);
 const a=new Audio();a.setAttribute('playsinline','');a.volume=.8;a.src='https://archive.org/download/'+encodeURIComponent(rec.id)+'/'+rec.f.split('/').map(encodeURIComponent).join('/');
 song={el:a,s:r.s};const me=song,fail=()=>{if(song!==me)return;songStop();tell('The record wouldn’t play. It needs the internet.',{kind:'info'});};
 a.onended=()=>{if(song===me)songStop();};a.onerror=fail;const p=a.play();if(p&&p.catch)p.catch(fail);
 tell('Playing “'+r.s.t+'”, '+rec.by+'.',{kind:'info'});songButton(r);}
function turnStory(){if(!storyEl||storyEl.dataset.turning)return;const id=+storyEl.dataset.id,r=READ.get(id);if(!r)return closeStory();
 /* THE BOOK DOES NOT SHUT AFTER THE LAST PAGE (Jackie, Dec 2: "I don't like that the songbook books just abriptly close when you click forward bcs the
    song goes away - I don't like that for any of the ooks actually"). Turning on from the last page opens the next read in the same book at its
    title, the way turning back from a title opens the one before. The book closes when you tap the room. */
 let to=null;if(r.page+2>=readPages(r.s).length){const s=nextRead(r.bk.id);if(!s||s===r.s){sfx('tick');return;}to={page:0,s};save();}else to={page:r.page+2};
 sfx('page');if(tsCalm()){Object.assign(r,to);showStory();return;} // reduce motion: the next pages just appear
 storyEl.dataset.turning=1; // no second turn until this one has landed (this line had slipped into the comment above, so a quick double tap could turn twice)
 const f=document.createElement('div');f.className='sturn sturn1 jstep';storyEl.querySelector('.scover').appendChild(f); // the right page lifts
 setTimeout(()=>{f.className='sturn sturn2 jstep';},90); // and lands on the left
 setTimeout(()=>{f.remove();Object.assign(r,to);delete storyEl.dataset.turning;showStory();},180);}
/* Flipping back (Jackie, Nov 15): tap the left page. It turns back two pages (the same 2-frame flip, the other way); from the title
   page it goes back to the read before this one in the same book, opened at its title. At the very first read there's nothing
   before, so nothing happens. */
function backStory(){if(!storyEl||storyEl.dataset.turning)return;const id=+storyEl.dataset.id,r=READ.get(id);if(!r)return closeStory();
 let to=null;if(r.page>=2)to={page:r.page-2};else{const s=prevRead(r.bk.id,r.s);if(s)to={page:0,s};}
 if(!to){sfx('tick');return;}const go=()=>{Object.assign(r,to);showStory();};sfx('page');if(tsCalm()){go();return;}storyEl.dataset.turning=1;
 const f=document.createElement('div');f.className='sturn sturn2 jstep';storyEl.querySelector('.scover').appendChild(f); // the left page lifts
 setTimeout(()=>{f.className='sturn sturn1 jstep';},90); // and lands on the right
 setTimeout(()=>{f.remove();delete storyEl.dataset.turning;go();},180);}
function closeStory(quiet){if(!storyEl)return;songStop();const id=+storyEl.dataset.id,r=READ.get(id);storyEl.remove();storyEl=null;if(!r)return;READ.delete(id);
 if(!quiet)sfx('paper');bookHops.push({id:r.bk.id,x:1220,y:630,t0:performance.now()}); // the closed book hops home
 if(r.from)withPlant(id,()=>{st.perch=r.from.perch;if(r.from.free)st.free=r.from.free;st.walk=null;pickChair();});save();}
cv.addEventListener('pointerdown',()=>{if(storyEl&&!bookDrag.item)closeStory();}); // tap the room: close the book
function drawReading(){const now=performance.now();
 if(storyEl){const id=+storyEl.dataset.id;let gone=!!id;if(id)withPlant(id,()=>{gone=st.nap>0||st.night;if(!gone)st.listen=Math.max(st.listen,.5);});if(gone||!READ.has(id))closeStory();} // eyes softly closed while it listens
 for(let i=bookHops.length-1;i>=0;i--){const h=bookHops[i],u=(now-h.t0)/1000/BOOK_HOP;if(u>=1){bookHops.splice(i,1);continue;} // the closed book hops back to the shelf
  const sx=SHELF.x+SHELF.w/2,sy=SHELF.y+SHELF.h/2,px=4,x=Math.round((h.x+(sx-h.x)*u)/px)*px,y=Math.round((h.y+(sy-h.y)*u-Math.sin(u*Math.PI)*90)/px)*px,im=bookImg('c'+h.id,()=>bookPix(h.id,px));
  g.drawImage(im,x-im.width/2,y-im.height/2);}
 if(btrayEl&&!bookDrag.item&&now-bookDrag.trayT>TRAY_HIDE)closeBookTray();
 if(bookDrag.item){const im=bookImg('c'+bookDrag.item.id+'_'+5,()=>bookPix(bookDrag.item.id,5));g.drawImage(im,Math.round(bookDrag.x-im.width/2),Math.round(bookDrag.y-im.height/2));}}

;/* ======== js/cat.js ======== */
'use strict';
/* Cat: naps, walks, trust, petting. */
/* ---------- CAT (Jackie): naps all over the room, wanders now and then, can be petted. Frame swaps + whole-pixel moves only. ---------- */
// New cat (Nov 3 redesign; old frames in old_cat/). Extras wait for the jump, play and "had enough" moments: leaps, play bow, crouches, grooming, stand, annoyed, back turned.
const CATF={};['curl1','curl2','loaf1','loaf2','side1','side2','sit1','sit2','pet1','pet2','walk1','walk2','walkL1','walkL2','yawn','belly','scratcher1','scratcher2',
 'leap_r','leap_l','playbow','pounce','stalk','groom1','groom2','stand_side','stand_front','annoyed','back'].forEach(n=>{CATF[n]=img('cat_'+n+'.png');CATF[n].catName=n;});
// OLD CAT (Jackie, Nov 4: "I miss the old cat for now"): true draws the pre-redesign frames from old_cat/ at their own size (they were drawn at room scale).
// The new cat's PNGs stay as they are; set OLD_CAT=false to bring him back. Since Nov 18 the old cat has his own drawing for every pose
// the new cat had except the back-scratcher; walking left mirrors his walk (as the old cat always did).
const OLD_CAT=true;
/* THE WHITE CAT (Jackie, Nov 26: "now lets make the cat from house"): a white long-haired cat after the one in the film House, cut from
   Jackie's sheet (tools/house_cat_cut.py) pose for pose at the old cat's size, so it uses the old cat's code. CAT_DIR='old_cat' brings the
   orange cat back. The white cat's petted frames have no back-scratcher drawn in, and there is a frame with glowing green eyes for the crystal ball's spell. */
const CAT_DIR='house_cat';
if(OLD_CAT){const OLD=['curl1','curl2','loaf1','loaf2','side1','side2','sit1','sit2','pet1','pet2','walk1','walk2','yawn',
  'stand_side','stalk','pounce','playbow','leap_r','leap_l','groom1','groom2','annoyed','back','belly','eat']; // the second row: Jackie's extra poses in the old cat's style (Nov 18; tools/tofu_cut.py)
 for(const n of OLD){CATF[n]=img(CAT_DIR+'/cat_'+n+'.png');CATF[n].catName=n;CATF[n].old=true;}
 if(CAT_DIR==='house_cat'){CATF.glow=img(CAT_DIR+'/cat_glow.png');CATF.glow.catName='glow';CATF.glow.old=true;}
 Object.assign(CATF,{walkL1:CATF.walk1,walkL2:CATF.walk2,stand_front:CATF.sit1});} // walking left mirrors his walk; standing to face you is his sit
// SIZE: one cat scale. The new cat is drawn smaller than the old one, so CAT_K brings him back to the old size in the room (old sit 218 px tall, new 168).
// cat_poses.png (and the back-scratcher drawn to match it) is drawn bigger than cat_design.png (sit-blink 204 px vs sit 168), so its frames get POSES_K on top: every frame is the same cat size.
// The side-asleep pair (cat_side_sheet.png, replacing the poses-sheet sleeper) is drawn about 2x bigger again; SIDE_K makes him exactly as tall as the sleeper he replaces (140 px on the poses sheet, 289 here).
const CAT_K=218/168,POSES_K=168/204,SIDE_K=POSES_K*140/289,POSES_SHEET=['sit2','pet1','pet2','yawn','loaf2','curl2','annoyed','back','scratcher1','scratcher2'];
const catK=f=>f.old?1:CAT_K*(POSES_SHEET.includes(f.catName)?POSES_K:f.catName==='side1'||f.catName==='side2'?SIDE_K:1);
// back-scratcher: where its top-left sits on the cat frame, in that frame's own pixels (tines on his crown, or on his tummy when he rolls belly-up)
const SCRATCH_AT={pet:[48,-115],belly:[108,-85]};
// his size comes from the one perspective curve (depthK in room.js): CAT_BASE at the front of the rug, smaller at deeper spots
const CAT_BASE=.62,catSc=d=>CAT_BASE*depthK(d);
const CAT_SPOTS={bed:{x:1562,y:SURFACE.bed,sc:catSc(DEPTH.bed),poses:['curl','loaf']},rug:{x:760,y:SURFACE.floor,sc:catSc(DEPTH.floor),poses:['side','loaf','curl']},
 chair:{x:620,y:SURFACE.chair,sc:catSc(DEPTH.chair),poses:['curl','loaf']},sill:{x:405,y:SURFACE.sill,sc:catSc(DEPTH.sill),poses:['loaf','curl']},crate:{x:336,y:SURFACE.crate,sc:catSc(DEPTH.crate),poses:['loaf','curl']},books:{x:832,y:SURFACE.books,sc:catSc(DEPTH.books),poses:['loaf','curl']}};
const cat={spot:'bed',x:1562,y:SURFACE.bed,sc:CAT_SPOTS.bed.sc,state:'sleep',pose:'curl',t:0,nap:rnd(50,110),dir:1,path:null,pets:0,pat:1,touchT:99};
/* PATIENCE (Jackie, Nov 10): a real cat's short-term patience, hidden and separate from trust. It lives only on this in-memory cat (never saved,
   never shown, never changes trust). Full each morning and after every nap. It goes down when you pet past what the cat likes right now, touch
   it while it's walking and didn't want to stop, touch it while it's winding down, or a monster spooks it or bounces near it. Left alone it
   comes back slowly (faster while it naps). How many pets in a row it enjoys depends on trust: shy none (it only sniffs your hand while awake),
   trusting 1, fond 3, adores 5; a full nap or a minute left alone starts the count again. */
const PAT={some:.67,low:.34,hit:.3,refill:1/150,napRefill:1/40,quiet:5,alone:60,bounce:260};
const petLikes=()=>{const t=catTrust();return t<TRUST_SHY?0:t<TRUST_FOND?1:t<TRUST_BFF?3:5;};
const patLow=()=>(cat.pat??1)<PAT.low;
function patWord(){const p=cat.pat??1;return p>=PAT.some?'full':p>=PAT.low?'some':'low';} // for the debug drawer only
function patHit(v=PAT.hit){cat.pat=Math.max(0,(cat.pat??1)-v);cat.touchT=0;}
function patFull(){cat.pat=1;cat.pets=0;}
const catSession={enough:false}; // this play session only: the "had enough" caption is said once
function patTick(dt){cat.touchT=(cat.touchT||0)+dt;
 if(cat.touchT>PAT.quiet)cat.pat=Math.min(1,(cat.pat??1)+dt*(cat.state==='sleep'?PAT.napRefill:PAT.refill)); // left alone: it comes back slowly
 if(cat.touchT>PAT.alone)cat.pets=0;
 if(allRaw().some(q=>q.float&&q.free&&Math.abs(q.free.x-cat.x)<PAT.bounce))cat.pat=Math.max(0,(cat.pat??1)-dt*.08);} // a monster bouncing about nearby
// NEVER HIDDEN BEHIND A PLANT (Jackie): how much of his picture a spot would leave covered by the plants drawn in front of him, in real pixels (0..1).
// A plant is in front when the room draws it after him: its base line is lower on screen than his (room.js draw()).
const COVER_MAX=.2,coverCv=document.createElement('canvas'),coverG=coverCv.getContext('2d',{willReadFrequently:true});
function plantsInFront(y){const L=[];if(!st.started)return L;eachPlant(i=>{if(st.stage<0||baseY()<=y)return;const b=plantBox(),im=b.img||b.seed;if(ok(im))L.push({im,x:b.x,y:b.y,w:b.w,h:b.h});});return L;}
function catCover(x,y,sc,f){if(!ok(f))return 0;const P=plantsInFront(y);if(!P.length)return 0;const k=sc*catK(f),w=Math.round(f.naturalWidth*k),h=Math.round(f.naturalHeight*k),X=Math.round(x-w/2),Y=Math.round(y-h+bottomPad(f)*k);
 if(!P.some(p=>p.x<X+w&&p.x+p.w>X&&p.y<Y+h&&p.y+p.h>Y))return 0; // no plant even near him
 coverCv.width=w;coverCv.height=h;coverG.imageSmoothingEnabled=false;coverG.clearRect(0,0,w,h);coverG.drawImage(f,0,0,w,h);let A;try{A=coverG.getImageData(0,0,w,h).data;}catch(e){return 0;}
 coverG.clearRect(0,0,w,h);for(const p of P)coverG.drawImage(p.im,Math.round(p.x-X),Math.round(p.y-Y),Math.round(p.w),Math.round(p.h));const B=coverG.getImageData(0,0,w,h).data;
 let n=0,c=0;for(let i=3;i<A.length;i+=4)if(A[i]>40){n++;if(B[i]>40)c++;}return n?c/n:0;}
const napFrames=poses=>poses.map(p=>CATF[{curl:'curl1',loaf:'loaf2',side:'side1'}[p]]);
function spotCover(s,frames){return Math.max(0,...(frames||napFrames(s.poses)).map(f=>catCover(s.x,s.y,s.sc,f)));} // his worst pose there
function spotVisible(s,frames){return spotCover(s,frames)<=COVER_MAX;}
// on the floor he can shift sideways: the nearest x (to the one he'd like) where he isn't covered
function floorX(s,x0=FLOOR_X0,x1=FLOOR_X1){for(let d=0;d<=x1-x0;d+=30)for(const x of d?[s.x+d,s.x-d]:[s.x])if(x>=x0&&x<=x1&&spotVisible({...s,x}))return x;return null;}
function catSpotFree(k,frames){if(k==='crate'&&bassinetOut())return false; /* the bassinet is not the cat's */if(CAT_SPOTS[k]&&k!=='rug'&&!spotVisible(CAT_SPOTS[k],frames))return false;if(['sill','crate','books','chair'].includes(k)&&otherPos().concat(st._pos?[st._pos]:[]).some(q=>q.k===k))return false;if(k==='chair'&&(chairId!=null||allRaw().some(q=>q.stage>=4&&q.perch==='chair')))return false;if(k==='sill'&&(st.curtain==='closed'||st.pawWait||st.sillItem))return false; /* never on what Sloth's paw brings, or is bringing */const pk=st.started&&st.stage>=0?spotKey():'';if(k==='chair'&&typeof onChair==='function'&&onChair())return false;if(k==='sill'&&pk==='sill')return false;if(k==='crate'&&pk==='crate')return false;if(k==='books'&&pk==='books')return false;if(k==='crate'&&typeof seasonOut==='function'&&seasonOut())return false; /* the pumpkin or the tree has the crate (js/seasonal.js) */return true;}
function plantSideSpot(){if(!(st.started&&st.stage>=6)||(typeof onChair==='function'&&onChair())||spotKey()!=='free')return null;const b=plantBox(),side=(b.x+b.w/2)<835?1:-1,sc=catSc(plantDepth()),half=Math.ceil(CATF.belly.naturalWidth*CAT_K*sc/2); // clear of the plant even in his widest pose (belly-up)
 const y=SPOT[spotKey()].y,poses=['curl','loaf'];
 for(const sd of[side,-side]){const near=Math.round(b.x+b.w/2+sd*(b.w/2+half+12)),s={x:near,y,sc,poses}; // his side of the plant first, then the other; slide further out if another plant is in front
  const x=sd>0?floorX(s,near,FLOOR_X1):floorX(s,FLOOR_X0,near);if(x!=null&&Math.abs(x-near)<=150)return {...s,x};}
 return null;}
function catPick(avoid){const ps=plantSideSpot();if(ps&&cat.spot!=='byplant'&&catTrust()>=TRUST_FOND&&Math.random()<(catTrust()>=TRUST_BFF?.6:.35)){CAT_SPOTS.byplant=ps;return 'byplant';}
 const ks=Object.keys(CAT_SPOTS).filter(k=>k!=='byplant'&&k!=='front'&&k!==cat.spot&&k!==avoid&&catSpotFree(k));const k=ks[Math.floor(Math.random()*ks.length)]||'rug';
 if(k==='rug'){const r=CAT_SPOTS.rug,x=floorX({...r,x:RUG_X}); r.x=x??RUG_X;} // the rug: wherever along it he's in view
 return k;}
const RUG_X=760;
function catGo(k){const s=CAT_SPOTS[k],FLOOR_Y=925;cat.to=k;cat.faceX=null;cat.huff=0;cat.path=[{x:cat.x,y:FLOOR_Y,hop:cat.y<FLOOR_Y-20},{x:s.x,y:FLOOR_Y},{x:s.x,y:s.y,hop:s.y<FLOOR_Y-20}];cat.state='walk';cat.t=0;}
function catUpdate(dt){if(cat.hold)return; // held still by the debug Nudge tool
 cat.t+=dt;patTick(dt);if(cat.shyT>0)cat.shyT-=dt;
 if(['sleep','settle','loafwake','pet'].includes(cat.state)&&((cat.spot==='sill'&&st.curtain==='closed')||(cat.spot==='chair'&&(chairId!=null||allRaw().some(q=>q.stage>=4&&q.perch==='chair'))))){if(cat.state==='sleep'&&cat.spot!=='chair'){cat.state='wake';cat.t=1.2;}else huffWalk();} // a monster in the armchair (napping or awake): he gets up and goes // curtains closed: hop off the ledge
 if(['sleep','settle','loafwake'].includes(cat.state)&&!drag.on){cat.coverChk=(cat.coverChk||0)-dt;if(cat.coverChk<=0){cat.coverChk=.5;const f=catFrame();cat.hidden=catCover(cat.x,cat.y,cat.sc,f)>COVER_MAX?(cat.hidden||0)+.5:0;}
  if((cat.hidden||0)>=1.5){cat.hidden=0;if(cat.state==='sleep'){cat.state='wake';cat.t=0;}else huffWalk();}} // a plant moved, scooted, wandered or grew in front of him: after a moment he gets up and walks somewhere he can be seen
 if(cat.state==='sleep'){cat.nap-=dt;if(cat.nap<=0){cat.state='wake';cat.t=0;patFull();trustGain(.015);}} // a nap left undisturbed builds trust, and patience is full again
 else if(cat.state==='look'){if(cat.t>CAT_LOOK_T){if(cat.lookNap>0){cat.state='sleep';cat.t=0;cat.nap=cat.lookNap;}else{cat.state='wake';cat.t=1.2;}}} // it looked at a monster growing up (js/growup.js); back to its nap
 else if(cat.state==='sniff'){if(cat.t>1.6){cat.state='wake';cat.t=1.2;}}
 else if(cat.state==='wake'){if(cat.t>2.6){const bk=cat.back&&cat.pat>=1?backSpot():null;catGo(bk||catPick());}} // after a walk-off, once patience is full: a fond cat may come back over
 else if(cat.state==='chase'){chaseStep(dt);} // running after the feather wand in your hand (js/cupboard.js)
 else if(cat.state==='mad'){if(cat.t>TANTRUM_CAT_SIT){cat.sulk=true;tell(catName()+' has gone off to the movie room.',{kind:'important',who:'cat'});catExit();}} // it sits and glares with green eyes while the room goes wild, then walks out (js/tantrum.js)
 else if(cat.state==='annoyed'){if(cat.t>.5)huffWalk();} // it gets up and goes
 else if(cat.state==='fedup'){if(cat.t>2.4){cat.state='sleep';cat.t=0;cat.nap=rnd(30,70);}} // the last pet it'll take: it sits, twitches its tail, then settles back
 else if(cat.state==='present'){if(cat.t>cat.presT){cat.state='sleep';cat.pose='loaf';cat.t=0;cat.nap=rnd(60,150);}} // came back to the front for a pet; it dozes if none comes
 else if(cat.state==='settle'){const a=cat.awake;cat.huffF=cat.t>a*.5&&cat.t%3.4<.3?'sit2':'sit1'; // sitting awake, facing a little away, "grooming" (a slow 1 px head bob, drawCat), then a slow blink now and then
  if(cat.t>a){cat.state='loafwake';cat.t=0;cat.loafT=rnd(40,70);}}
 else if(cat.state==='loafwake'){if(cat.t>cat.loafT){cat.state='sleep';cat.pose='curl';cat.t=0;cat.nap=rnd(60,150);cat.huff=0;cat.huffN=0;cat.pets=0;cat.pester=0;}} // only now does it curl up and nap for real (patience refills while it sleeps)
 else if(cat.state==='away'){if(cat.t>cat.awayT){cat.sulk=false;cat.huffN=0;cat.huff=0;cat.pets=0;cat.pester=0;patFull();catGo(catPick());tell(catName()+' comes back in.',{kind:'info',who:'cat'});}} // out of the room; then back in to a spot of its choosing
 else if(cat.state==='play'){if(!cat.play||cat.t>=cat.play.len){cat.play=null;cat.state='wake';cat.t=1.2;}} // a toy from the cupboard (js/cupboard.js): when the play is over it sits, then wanders off to nap
 else if(cat.state==='pet'){if(cat.t>2.2){cat.state='sleep';cat.t=0;cat.nap=rnd(30,70);}}
 else if(cat.state==='walk'&&(cat.pauseT||0)>0){cat.pauseT-=dt;if(cat.pauseT<=0)cat.walkPet=false;} // stopped for a touch
 else if(cat.state==='walk'&&(cat.stutter||0)>0){cat.stutter-=dt;} // shy: a tiny pause in stride, then on it goes
 else if(cat.state==='walk'){const p=cat.path[0];if(!p&&!spotVisible(CAT_SPOTS[cat.to],cat.huff?HUFF_FRAMES():null)&&(cat.retry=(cat.retry||0)+1)<6){if(cat.huff)huffWalk();else catGo(catPick(cat.to));return;} // a plant moved in front while he walked: he never stops behind it
  if(!p&&cat.to==='out'){cat.retry=0;cat.fast=1;cat.spot='out';cat.pester=0;cat.state='away';cat.t=0;cat.awayT=rnd(CAT_AWAY[0],CAT_AWAY[1]);tell(catName()+' has left the room.',{kind:'info',who:'cat'});return;} // gone for a while (catExit)
  if(!p&&cat.huff){cat.retry=0;cat.fast=1;const s=CAT_SPOTS[cat.to];cat.spot=cat.to;cat.sc=s.sc;huffSettle();return;}
  if(!p&&cat.to==='front'){cat.retry=0;cat.fast=1;const s=CAT_SPOTS.front;cat.spot='front';cat.sc=s.sc;cat.pose='loaf';cat.state='present';cat.t=0;cat.presT=rnd(25,40);backHello();return;}
  if(!p){cat.retry=0;cat.fast=1;backHello();const s=CAT_SPOTS[cat.to];cat.spot=cat.to;st.catNaps=st.catNaps||{};st.catNaps[cat.to]=(st.catNaps[cat.to]||0)+1;cat.sc=s.sc;cat.pose=s.poses[Math.floor(Math.random()*s.poses.length)];cat.state='sleep';cat.t=0;cat.nap=rnd(60,150);fplay('cat_settle');if(cat.spot==='byplant'){catSaw('byplant');catFeel(st.id,'bond');st.listen=3;sfx('purr');tell(catName()+' curled up next to '+(firstName()||'your plant')+'.',{kind:'teach',key:'catPlant',who:'cat'});}return;}
  if(p.hop){cat.x=p.x;cat.y=p.y;cat.path.shift();return;} // hop up/down: one quick jump
  const dx=p.x-cat.x,sp=110*(cat.fast||1)*dt;if(Math.abs(dx)<=sp){cat.x=p.x;cat.y=p.y;cat.path.shift();}else{cat.dir=Math.sign(dx);cat.x+=cat.dir*sp;cat.y=p.y;}
  cat.sc+=((cat.path.length?catSc(DEPTH.floor):CAT_SPOTS[cat.to].sc)-cat.sc)*Math.min(1,dt*4);}
 // company: a cat napping near the plant keeps it a little company
 if(cat.state==='sleep'&&st.started&&st.stage>=4&&!st.night){const b=plantBox();if(Math.abs(cat.x-(b.x+b.w/2))<b.w*.9+120&&Math.abs(cat.y-SPOT[spotKey()].y)<160)st.needs.attention=Math.max(0,st.needs.attention-dt*.002);}}
function catFrame(){if(cat.state==='mad'&&!cat.force)return CATF.glow||CATF.sit1;const f=catFrame0();return CATF.glow&&typeof eyesOn==='function'&&eyesOn()&&!cat.force&&cat.state!=='away'?CATF.glow:f;} // the crystal ball: the cat sits up with glowing green eyes while the vision lasts, whatever it was doing (js/fidgets.js)
function catFrame0(){if(cat.force&&CATF[cat.force])return CATF[cat.force]; // debug: hold any frame
 if(cat.state==='sleep')return CATF[{curl:'curl1',loaf:'loaf2',side:'side1'}[cat.pose]]; // asleep: ONE frame per pose (Jackie, calm-down); the breathing is done in code (catBreath)
 if(cat.state==='wake')return cat.t<1.2?CATF.yawn:CATF[T%2.4<.18?'sit2':'sit1']; // sit2 = a slow blink now and then
 if(cat.state==='sniff')return CATF.sit1;if(cat.state==='look')return CATF[T%3.4<.3?'sit2':'sit1'];
 if(cat.state==='annoyed'||cat.state==='fedup'||cat.state==='present')return CATF[cat.state==='present'&&T%3.4<.3?'sit2':'sit1']; // only the existing frames: sit, never an expression
 if(cat.state==='settle')return CATF[cat.huffF==='sit2'?'sit2':'sit1'];
 if(cat.state==='loafwake')return CATF.loaf1;
 if(cat.state==='play')return cubFrame();if(cat.state==='chase')return chaseFrame();
 if(cat.state==='pet')return cat.belly?CATF.belly:CATF['pet'+(catPetF()+1)];
 if(cat.state==='walk'&&(cat.pauseT||0)>0)return cat.walkPet?CATF['pet'+(catPetF()+1)]:CATF.sit1; // stopped for a touch: turned toward you, leaning in
 if(cat.state==='walk'&&(cat.stutter||0)>0)return CATF[(cat.dir<0?'walkL':'walk')+(cat.stF||1)]; // mid-stride, held a moment
 if(cat.state==='walk')return CATF[(cat.dir<0?'walkL':'walk')+(Math.floor(T*6)%2+1)];return CATF.sit1;}
const catPetF=()=>Math.floor(T*4)%2; // petted frame; the back-scratcher rocks with it
// BREATHING (Jackie, calm-down): almost completely still. Once every ~4.6 s the body (not the paws) rises 1 px for about 1.8 s, then settles back.
// Whole pixels only; never more than 1 px. Drawn by repeating one row low in the body, so he stays on his surface.
const BREATH=4.6;const catBreath=()=>{const u=(T%BREATH)/BREATH;return u>.3&&u<.7?1:0;};
function catBox(){const f=catFrame();if(!ok(f))return null;const k=cat.sc*catK(f),w=Math.round(f.naturalWidth*k),h=Math.round(f.naturalHeight*k);const [nx,ny]=catNudge(),s1=CATF.sit1,shift=f.old&&CAT_DIR==='old_cat'&&cat.state==='pet'&&ok(s1)?Math.round((f.naturalWidth-s1.naturalWidth)/2*k):0; /* the old petted frames line up with his sitting body */return {f,k,x:Math.round(cat.x-w/2+shift)+nx,y:Math.round(cat.y-h+bottomPad(f)*k)+ny,w,h};} // paws/body on the surface line
function catPose(){if(cat.state==='mad')return 'sit';if(cat.state==='chase')return cat.chaseF==='walk'?'walk':'sit';if(cat.state==='annoyed'||cat.state==='fedup'||cat.state==='present')return 'sit';if(cat.state==='settle')return 'sit';if(cat.state==='loafwake')return 'loaf';return cat.state==='sleep'?cat.pose:cat.state==='walk'?'walk':cat.state==='pet'?(cat.belly?'belly':'pet'):cat.state==='wake'&&cat.t<1.2?'yawn':'sit';}
function catNudge(){return NUDGE.cat[catPose()+'|'+(cat.state==='walk'||cat.state==='chase'?'floor':cat.spot)]||[0,0];}
let catLit=null; // the room's light where the cat is (js/light.js), set by drawCat
function catImg(f,x,y,w,h){const old=f.old;f=litPic(f,catLit); /* the lit copy doesn't carry .old, so read it first (or the cat walks left backwards in dim light) */if((old&&cat.state==='walk'&&cat.dir<0)||(cat.state==='chase'&&cat.chaseFlip)||((cat.state==='settle'||cat.state==='loafwake')&&cat.away)||((cat.state==='look'||cat.state==='present')&&cat.faceX!=null&&cat.faceX>cat.x)){ /* turned toward a monster that just grew up: its tail away from it */g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(f,0,0,w,h);g.restore();}else g.drawImage(f,x,y,w,h);} // the old cat walks left by mirroring its walk; winding down, it sits facing a little away (mirrored so its back end is toward you)
// one part of the frame moved by whole pixels (the rest drawn as is): the region is drawn from the picture shifted by dx,dy, so no gap opens
function catShifted(b,rx,ry,rw,rh,dx,dy){g.save();g.beginPath();g.rect(b.x-4,b.y-4,b.w+8,b.h+8);g.rect(rx,ry,rw,rh);g.clip('evenodd');catImg(b.f,b.x,b.y,b.w,b.h);g.restore();
 g.save();g.beginPath();g.rect(rx,ry,rw,rh);g.clip();catImg(b.f,b.x+dx,b.y+dy,b.w,b.h);g.restore();}
const catTwitch=()=>cat.state==='fedup'&&((cat.t>.5&&cat.t<.7)||(cat.t>1&&cat.t<1.2)); // fed up: the back end twitches 1 px, twice
const catBob=()=>cat.state==='settle'&&cat.t<11.2&&cat.t%2.8<.7; // grooming: a slow 1 px head bob, a few times
function drawCat(){const b=catBox();if(!b)return;catLit=lightAt(b.x+b.w/2,b.y+b.h);g.save();g.imageSmoothingEnabled=false; // crisp: no smoothing when scaled
 if(cat.state==='sleep'&&catBreath()){const sy=b.y+Math.round(b.h*.62); // breathing in: everything above this row is drawn 1 px higher, the row repeats, the paws stay put
  g.save();g.beginPath();g.rect(b.x-2,sy,b.w+4,b.h);g.clip();catImg(b.f,b.x,b.y,b.w,b.h);g.restore();
  g.save();g.beginPath();g.rect(b.x-2,b.y-4,b.w+4,sy-b.y+4);g.clip();catImg(b.f,b.x,b.y-1,b.w,b.h);g.restore();}
 else if(catTwitch())catShifted(b,b.x+Math.round(b.w*.66),b.y+Math.round(b.h*.5),b.w,b.h,1,0); // the tail side (the sit frame's tail is on its right)
 else if(catBob())catShifted(b,b.x-4,b.y-4,b.w+8,Math.round(b.h*.45)+4,0,1);
 else catImg(b.f,b.x,b.y,b.w,b.h);
 if(cat.state==='pet'&&!OLD_CAT){const s=CATF['scratcher'+(catPetF()+1)];if(ok(s)){const k=cat.sc*catK(s),[ox,oy]=SCRATCH_AT[cat.belly?'belly':'pet'];  // offsets are in the cat frame's own pixels
   g.drawImage(litPic(s,catLit),Math.round(b.x+ox*b.k),Math.round(b.y+oy*b.k),Math.round(s.naturalWidth*k),Math.round(s.naturalHeight*k));}}
 g.restore();
 if(cat.state==='sleep')sleepZ('cat',b.x+b.w*.15,b.y-6,.3);if(cat.state==='play')drawCubToy(b);}
function catHit(x,y){const b=catBox();return b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;}
// Trust (Jackie: earn the cat's affection). 0..1, saved, never goes down (grace); a little per day so it takes a few days.
const TRUST_SHY=.3,TRUST_FOND=.65,TRUST_BFF=.9;
function catTrust(){return st.catTrust||0;}
// the cat's quirks, for his journal page: each stamp fills in the first time you see it
const CAT_QUIRKS={sniff:'Sniffs hands',purr:'Purrs',byplant:'Plant buddy',huff:'Had enough'};
function catSaw(k){st.catSeen=st.catSeen||{};st.catSeen[k]=1;}
// how he feels about each monster, for his journal page: naps curled up by it (bond) vs spooky faces it made at him (hmph)
function catFeel(id,k){st.catBond=st.catBond||{};const r=st.catBond[id]=st.catBond[id]||{bond:0,hmph:0};r[k]++;}
function catMark(id){const r=(st.catBond||{})[id];if(!r||(!r.bond&&!r.hmph))return null;return r.bond>=r.hmph?'heart':'squiggle';}
function trustGain(v){if(st.catDayN!==st.day){st.catDayN=st.day;st.catGain=0;}const room=Math.max(0,.18-(st.catGain||0)),d=Math.min(v,room);if(d<=0)return;
 const before=catTrust();st.catTrust=Math.min(1,before+d);st.catGain=(st.catGain||0)+d;const a=st.catTrust;st.taught=st.taught||{};
 if(before<TRUST_SHY&&a>=TRUST_SHY&&!st.taught.trust1){st.taught.trust1=1;tell(catName()+' lets you give pets now.',{kind:'important',who:'cat'});}
 else if(before<TRUST_FOND&&a>=TRUST_FOND&&!st.taught.trust2){st.taught.trust2=1;tell(catName()+' might nap by '+plantsWord()+' now.',{kind:'important',who:'cat'});}
 else if(before<TRUST_BFF&&a>=TRUST_BFF&&!st.taught.trust3){st.taught.trust3=1;tell(catName()+' adores you.',{kind:'important',who:'cat'});}}
// HAD ENOUGH (Jackie; patience, Nov 10): when it isn't into being touched it leaves like a real cat, calmly, never swatting or hissing, never
// out of the room, never costing trust. It gets up and walks off at its normal pace to a spot away from where you touched it, preferring a spot
// it likes (where it naps most), not next to a monster. There it winds down: sits awake facing a little away, "grooming" (a slow 1 px head bob),
// then loafs with its eyes open, then curls up and naps; patience refills during the nap. Touch it while it winds down and it simply moves
// farther (each move makes the winding down a little longer).
const HUFF_FRAMES=()=>['sit1','sit2','loaf1'].map(n=>CATF[n]);
function catLeave(why){cat.pester=(cat.pester||0)+1;catSaw('huff');cat.state='annoyed';cat.t=0;cat.pets=0;cat.huff=1;cat.huffN=0;cat.huffFrom=cat.touchX??cat.x;cat.back=catTrust()>=TRUST_FOND;sfx('paper');
 if(why!=='shy'&&!catSession.enough){catSession.enough=true;tell(catName()+' has had enough pets for now.',{kind:'info',who:'cat'});}} // said once a play session; after that, body language only
function huffSpot(){const from=cat.huffFrom??cat.x,pl=[];if(st.started)eachPlant(()=>{if(st.stage>=0){const b=plantBox();pl.push(b.x+b.w/2);}});
 const far=x=>Math.abs(x-from)>=350&&pl.every(px=>Math.abs(x-px)>=220); // not right next to you or a monster
 const ks=Object.keys(CAT_SPOTS).filter(k=>k!=='byplant'&&k!=='front'&&k!=='rug'&&k!==cat.spot&&catSpotFree(k,HUFF_FRAMES())&&far(CAT_SPOTS[k].x));
 const naps=st.catNaps||{},bag=ks.flatMap(k=>Array(1+Math.min(3,naps[k]||0)).fill(k)); // a spot it likes is likelier
 if(bag.length)return bag[Math.floor(Math.random()*bag.length)];
 const r=CAT_SPOTS.rug,fx=from<835?FLOOR_X1:FLOOR_X0,x=floorX({...r,x:fx}); r.x=x??fx; return 'rug';} // nowhere else: the far end of the rug
/* OUT OF THE ROOM (Jackie, Nov 25: "the cat never leaves when you boop him a billion times, I mean leave the scene entirely"). Bothered into
   getting up and moving a third time in a row, the cat does not look for another spot: it walks off the nearer side of the room and is gone
   for a minute or two. Then it walks back in, patience full again, and settles somewhere. It still never scolds, and trust is not touched. */
const CAT_OUT_AT=3,CAT_OUT_X=170,CAT_AWAY=[60,120];
function catExit(){catSaw('huff');const x=cat.x<W/2?-CAT_OUT_X:W+CAT_OUT_X;CAT_SPOTS.out={x,y:SURFACE.floor,sc:catSc(DEPTH.floor),poses:['loaf']};catGo('out');cat.huff=0;cat.fast=1.35;}
function huffWalk(){catSaw('huff');cat.huffN=(cat.huffN||0)+1;if((cat.pester||0)>=CAT_OUT_AT){if(typeof tantrumStart==='function'&&cat.state!=='mad'){cat.state='mad';cat.t=0;cat.path=null;tantrumStart('cat',catName());tell(catName()+' has had enough.',{kind:'important',who:'cat'});return;}catExit();return;} /* only your own touching counts (cat.pester): a monster taking the armchair or a plant in the way never sends it out */cat.huffFrom=cat.touchX??cat.x;catGo(huffSpot());cat.huff=1;}
function huffSettle(){cat.state='settle';cat.t=0;cat.huffF='sit1';cat.away=(cat.huffFrom??cat.x)<cat.x;const n=cat.huffN||1;cat.awake=n>1?Math.max(rnd(30,90)*(1+.35*(n-1)),(cat.awake||0)+10):rnd(30,90);fplay('cat_settle');} // each extra move: a little longer
// COMING BACK (Nov 10): after it walked off, once its patience is full again, a fond cat may come nap by the monster you're tending and a cat
// that adores you may come sit near the front of the room for a pet. Said once: "<Cat> wanders back over."
function backSpot(){const tr=catTrust();cat.back=false;if(tr<TRUST_FOND)return null;
 if(tr>=TRUST_BFF){const b=st.started&&st.stage>=0?plantBox():null,cx=b?b.x+b.w/2:835,want=cx<835?cx+300:cx-300,s={x:want,y:SURFACE.floor,sc:catSc(DEPTH.floor),poses:['loaf']},x=floorX(s);
  if(x!=null){CAT_SPOTS.front={...s,x};cat.backSay=true;return 'front';}}
 const ps=plantSideSpot();if(ps){CAT_SPOTS.byplant=ps;cat.backSay=true;return 'byplant';}return null;}
function backHello(){if(!cat.backSay)return;cat.backSay=false;tell(catName()+' wanders back over.',{kind:'info',who:'cat'});}
// the last pet it will take: it stops leaning in, sits back up, and its back end twitches twice (drawCat). No heart.
function fedUp(){cat.state='fedup';cat.t=0;cat.pets++;cat.pat=Math.min(cat.pat??1,PAT.low-.01);}
// touched while walking (Nov 10)
function walkTouch(){const tr=catTrust(),b=catBox();
 if(cat.huff||patLow()){patHit(.15);sfx('hmm');huffWalk();cat.fast=1.35;return;} // annoyed: doesn't stop; a touch quicker, and somewhere farther from you
 if(tr<TRUST_SHY){patHit();sfx('hmm');cat.stutter=.25;cat.stF=Math.floor(T*6)%2+1;return;} // shy: didn't want to stop; a tiny pause in stride and on it goes
 cat.pauseT=1.4;cat.walkPet=true;cat.pets++;patHit(.05);sfx('purr');if(b)burst('heart',b.x+b.w/2,b.y,1);trustGain(.01);} // trusting: stops, turns to you, leans in for one pet, then carries on
function petCat(x){const tr=catTrust();const b=catBox();cat.touchX=x??cat.x;
 if(cat.state==='walk'){walkTouch();return;}
 if(cat.state==='chase')return; // busy with the feather
 if(cat.state==='annoyed')return; // already getting up to go
 if(cat.state==='settle'||cat.state==='loafwake'){patHit();cat.pester=(cat.pester||0)+1;huffWalk();return;} // winding down: it gets up and moves farther. It never scolds; it just goes.
 if(cat.state==='fedup'){patHit();catLeave();return;} // you kept going: it has had enough
 if((cat.shyT||0)>0){sfx('hmm');return;}
 if(tr<TRUST_SHY){ // shy: only sniffs your hand while it's awake
  if(cat.state==='sleep'||cat.state==='pet'||cat.state==='sniff'){patHit();catLeave('shy');tell(catName()+' is still shy. Let '+catName()+' nap.',{kind:'teach',key:'catShy'});return;}
  cat.state='sniff';cat.t=0;catSaw('sniff');trustGain(.06);tell(catName()+' sniffs your hand. A start.',{kind:'teach',key:'catSniff',who:'cat'});return;}
 if(patLow()){catLeave();return;} // had enough: up and away
 if(cat.pets>=petLikes()||(cat.pat??1)<PAT.some){fedUp();return;} // that's the last one it'll take
 cat.state='pet';cat.t=0;cat.pets++;patHit(.05);cat.belly=!OLD_CAT&&tr>=TRUST_BFF&&Math.random()<.35; // content: leans in (very trusting: sometimes rolls belly-up)
sfx('purr');fplay('cat_purr');if(b)burst('heart',b.x+b.w/2,b.y,1);trustGain(tr>=TRUST_FOND?.03:.04);
 if(cat.spot==='byplant'&&st.stage>=4){const pb=plantBox();burst('heart',pb.x+pb.w*.15,pb.y-20,1);st.listen=2;st.needs.attention=Math.max(0,st.needs.attention-.15);}
 catSaw('purr');tell('Purr.',{kind:'teach',key:'cat'});}

;/* ======== js/visions.js ======== */
'use strict';
/* THE CRYSTAL BALL'S VISIONS (Jackie, Nov 25: the ball should "offer famous predictions yet to come on specific dates with attributions
   almost like it's possessed with visions from the other side"; asked whether they should replace its yes and no answers: "Replace
   them"). Every one is a REAL PREDICTION: something a named person, or a named tradition, foretold, wagered or dreamed for a stated
   year that is still to come. A first version also had things astronomers have calculated and things people have scheduled;
   Jackie: "For the crystal ball I want REAL predictions though", so those are out.
   Each is given the way a quotation is: t is the prediction, said plainly in the game's own words, and by is who foretold it, where
   and when (Jackie, Nov 25: "In the predictions, I prefer a more classic approach to attribution"). The ball shows the prediction
   and then a dash and the attribution. A first version had every one begin "I predict!" with the name worked into the sentence.
   Sources are in research_notes/visions/ (prophets.md, set_in_motion.md for the bets, and more_predictions.md for the 35 added when
   Jackie asked for "a lot more predictions"). Some are dates named in a story, like the Verne and Mercier ones. Left out on purpose: anything credited to Baba Vanga, Mother Shipton or Saint Malachy
   (forged or never said), and predictions of particular disasters.
   A vision whose date has passed should be taken out: the earliest here is in 2029. */
const BALL_VISIONS=[
 {t:"On May 1, 2029, it will be settled whether a living thing can be worked out entirely from its genes. A case of port rides on it.",by:"Lewis Wolpert and Rupert Sheldrake, a wager, 2009"},
 {t:"In 2029 a machine will talk so well that judges take it for a person.",by:"Ray Kurzweil, wagering twenty thousand dollars against Mitch Kapor, 2002"},
 {t:"By 2030 three hours of work a day will be plenty, and the hard part will be filling the afternoon.",by:"John Maynard Keynes, “Economic Possibilities for our Grandchildren”, 1930"},
 {t:"By 2030 there will be minds greater than human ones. It would be a surprise if it took longer.",by:"Vernor Vinge, “The Coming Technological Singularity”, 1993"},
 {t:"By the last day of 2030 nobody will have proved that aliens have visited the Earth.",by:"Michael Shermer, a wager against Avi Loeb, 2025"},
 {t:"By 2035 coffee, tea and tobacco will be out of fashion.",by:"Nikola Tesla, “A Machine to End War”, 1935"},
 {t:"By 2040 a machine with the mind of a person will walk about freely.",by:"Hans Moravec, roboticist"},
 {t:"In 2040 a machine will be perfected that makes anything at all at home. Farms, factories and jobs will fade away and the arts will bloom.",by:"Arthur C. Clarke"},
 {t:"By 2043 diggers will have found buildings older and grander than the oldest temple known.",by:"Samo Burja, a wager against Scott Alexander, 2023"},
 {t:"In 2045 people and their thinking machines will merge, and change faster than anyone can follow.",by:"Ray Kurzweil, “The Singularity Is Near”, 2005"},
 {t:"By 2048 science will know how the brain makes a mind. A case of wine rides on it.",by:"Christof Koch, a second wager against David Chalmers, 2023"},
 {t:"By 2050 most new science will be discovered by machines, who are our children.",by:"Hans Moravec, roboticist"},
 {t:"By 2057 children will design their own plants and pets as a game.",by:"Freeman Dyson, “Our Biotech Future”, 2007"},
 {t:"On October 4, 2057, the hundredth birthday of the first satellite will be celebrated on the Moon, on Mars and on the moons of Jupiter.",by:"Arthur C. Clarke"},
 {t:"The world will not end before the year 2060. There is no reason for it ending sooner.",by:"Isaac Newton, a private manuscript on the Book of Daniel, about 1704"},
 {t:"In 2061 Halley’s Comet will return, people will land on it, and they will find something alive there, asleep.",by:"Arthur C. Clarke"},
 {t:"In 2095 a new kind of engine will make rockets old-fashioned, and the first explorers will leave for the stars.",by:"Arthur C. Clarke"},
 {t:"In the year 2100, history begins.",by:"Arthur C. Clarke, the whole entry for that year"},
 {t:"In the year 2100 Edgar Cayce will be born again, in Nebraska.",by:"Edgar Cayce, a dream, 1936"},
 {t:"In the year 2106 the world will be peaceful, and everybody as clever as the great geniuses.",by:"H. G. Wells, “The Shape of Things to Come”, 1933"},
 {t:"By 2117 people will have settled on another planet.",by:"Stephen Hawking, 2017"},
 {t:"In the year 2240 the world will have lasted six thousand years, and a thousand years of rest will begin.",by:"Rav Katina, in the Babylonian Talmud, third century"},
 {t:"In the year 2424 the last king of the hidden land of Shambhala will ride out, and a golden age will follow all over the world.",by:"The Kalachakra Tantra, eleventh century"},
 {t:"In the year 2440 Paris will have good hospitals, sensible clothes and no pastry chefs.",by:"Louis-Sébastien Mercier, “The Year 2440”, 1771"},
 {t:"By the year 2780 heavy things will be made weightless for easy carrying.",by:"Benjamin Franklin, a letter to Joseph Priestley, 1780"},
 {t:"In the year 2889 dinner will arrive at home through a tube, and advertisements will be projected on the clouds.",by:"Jules and Michel Verne, “In the Year 2889”, 1889"},
 {t:"These prophecies run until the year 3797.",by:"Nostradamus, a letter to César, 1555"},
 {t:"About the year 4099 the world will climb into a higher and brighter age.",by:"Sri Yukteswar Giri, “The Holy Science”, 1894"},
 {t:"On October 21, 4772, the crowning of King Pakal will still be remembered.",by:"The scribes of Palenque, carved in stone, seventh century"},
 {t:"In the year 428,899 the present age will end and a golden one begin.",by:"The Hindu astronomers, in the Surya Siddhanta and the Puranas"},
 {t:"By 2030 airline passengers will fly in planes with no pilot.",by:"Craig Mundie, a wager against Eric Schmidt, 2002"},
 {t:"By 2030 the know-how will be ready to build a city under the sea, in a great glass ball that holds five thousand people.",by:"Shimizu Corporation, Tokyo, 2014"},
 {t:"By 2033 science will have explained why the universe is made of matter and not antimatter.",by:"Japan’s Science and Technology Foresight survey, 2019"},
 {t:"By 2035 people will have settled on Mars for good.",by:"Buzz Aldrin, “Mission to Mars”, 2013"},
 {t:"By 2036 a signal from intelligent aliens will be found. A cup of coffee for everybody rides on it.",by:"Seth Shostak, astronomer, 2020"},
 {t:"Nobody will be able to walk into a shop and buy a flying car before 2036.",by:"Rodney Brooks, “My Dated Predictions”, 2018"},
 {t:"By 2040 people will enjoy life free of health worries until they are 100 years old.",by:"The Government of Japan, Moonshot Goal 7"},
 {t:"On October 3, 2040, two friends in Tokyo will sit marvelling at how prosperous and peaceful Japan has become.",by:"Suehiro Tetchō, “Plum Blossoms in the Snow”, 1886"},
 {t:"In February 2044 a new grand cycle of 180 years begins. Its first twenty years are said to bring wisdom, scholars and good health.",by:"The flying star school of Chinese feng shui"},
 {t:"A robot as attentive and as faithful as a dog will not arrive before 2048.",by:"Rodney Brooks, “My Dated Predictions”, 2018"},
 {t:"By 2050 a team of robots will beat the world champions at football.",by:"The RoboCup Federation, founded in Japan, 1997"},
 {t:"By 2050 people will tame the wind and the rain by changing the weather.",by:"The Government of Japan, Moonshot Goal 8"},
 {t:"By 2050 there will be a lift into space, climbing a cable 96,000 kilometres long.",by:"Obayashi Corporation, Tokyo, 2012"},
 {t:"There will be fewer people on Earth in 2060 than on the day of this wager.",by:"Kevin Kelly, a wager, 2017"},
 {t:"By 2061 a great computer will have worked out how to run the whole Earth on sunlight.",by:"Isaac Asimov, “The Last Question”, 1956"},
 {t:"In 2062 the working week will be one hour a day, two days a week.",by:"William Hanna and Joseph Barbera, “The Jetsons”, 1962"},
 {t:"The Age of Aquarius begins in 2062.",by:"Dane Rudhyar, “Astrological Timing”, 1969"},
 {t:"In 2080 the statues in Buenos Aires will be of the people who rid the world of diseases, not of generals.",by:"Achille Sioen, “Buenos Aires en el año 2080”, 1879"},
 {t:"In 2081 a town in Pennsylvania will sit under a roof and keep tropical weather all year.",by:"Gerard K. O’Neill, “2081: A Hopeful View of the Human Future”, 1981"},
 {t:"By about 2100 people will command all the energy that falls on the Earth.",by:"Carl Sagan"},
 {t:"On September 3, 2112, a robot cat named Doraemon will be made at the Matsushiba Robot Factory. Mice will later nibble off its ears.",by:"Fujiko F. Fujio, “Doraemon”, begun 1969"},
 {t:"In 2126 the surgeons and the lawyers will be steam-driven automatons, and everyone will travel by balloon.",by:"Jane Webb Loudon, “The Mummy!”, 1827"},
 {t:"In 2150 at least one person who was alive in the year 2000 will still be alive.",by:"Peter Schwartz, a wager, 2002"},
 {t:"In the 22nd century people will look back on the old quarrels between religions with embarrassment.",by:"Rahul Sankrityayan, “The Twenty-Second Century”, 1923"},
 {t:"In the 22nd century science will wake the ancient hero Rostam, who will find the modern world very puzzling.",by:"Abdolhossein Sanatizadeh Kermani, “Rostam in the Twenty-Second Century”, 1934"},
 {t:"In 2176 people almost everywhere will be numerous, rich and in control of the forces of nature.",by:"Herman Kahn, “The Next 200 Years”, 1976"},
 {t:"In the year 2660 people will learn their lessons from a machine while they sleep.",by:"Hugo Gernsback, “Ralph 124C 41+”, 1911"},
 {t:"In 2824 there will be farms and houses under the sea, and machines that write poetry.",by:"Faddei Bulgarin, “Plausible Fantasies”, 1824"},
 {t:"On April 1, 2848, a pleasure balloon will be crossing the ocean at a hundred miles an hour, and a passenger will complain that it is painfully slow.",by:"Edgar Allan Poe, “Mellonta Tauta”, 1849"},
 {t:"In the year 3000 there will be one money for all of Europe, and a way of paying without coins.",by:"Paolo Mantegazza, “The Year 3000: A Dream”, 1897"},
 {t:"In 3573 the present age will give way to one in which people live as brothers and sisters.",by:"Rudolf Steiner, lectures, 1906 to 1924"},
 {t:"In the year 4338 every household will send round a newspaper of its own news in place of letters.",by:"Vladimir Odoevsky, “The Year 4338”, 1835"},
 {t:"About the year 5164 people will be using the whole output of the Sun.",by:"Nikolai Kardashev, 1964"},
 {t:"The human race will last until at least the year 7100.",by:"J. Richard Gott, in the journal Nature, 1993"},
 {t:"In the year 802,701 people will be small, gentle and childlike, and will live on fruit in great crumbling palaces.",by:"H. G. Wells, “The Time Machine”, 1895"}];
const ballSay=v=>v.t+' \u2014 '+v.by+'.'; // the prediction, a dash, and who foretold it

;/* ======== js/tantrum.js ======== */
'use strict';
/* TANTRUMS (Jackie, Nov 27: "i think after you have two adults one should ask to move out", "and when you say no they should get mad
   and things should disappear and move and everything should be disrupted when monsters are mad", "like decorations bounce
   around or go crazy whatever", "remember we also have old image files like a fire and stuff", "same thing with the cat -- when
   it gets mad, things go nuts and its eyes go green then it leaves"; asked how long, "Ends by itself").
   This replaces the Nov 8 rule that "Not yet" had no cost of any kind.
   A tantrum lasts twenty seconds and ends by itself. While it lasts:
     - whoever is mad shows it: a monster wears its grumpy face with the old fire picture over its head (the same flames a
       glaring monster already had); the cat sits with its green glowing eyes for six seconds, then walks out to the movie room, where it can be found and brought
       straight back ("if your monster or the cat get mad they might go in another room", "and you have to find them if you want
       them immediately"); a mad monster does not leave the room yet;
     - every springy thing in the room is thrown about in waves, and the leaves are shaken;
     - now and then the small things lift and bob, as they do for the crystal ball;
     - half the string lights go dark and change every instant;
     - a few seconds in, the mess is made, and it stays made: the decorations go back in the cupboard, and the string lights
       and every lamp go off. Jackie: "i think we have to put things back". Nothing comes back by itself: you take the
       decorations out of the cupboard again and tap the lights and lamps on.
   When it is over a line says who has calmed down and what needs putting back. With reduced motion (tsCalm) nothing is thrown
   about, but the mess is still made. Everything here is a kick to something that already moves or a switch you can already
   flip; no picture is changed. */
const TANTRUM_MS=20000,TANTRUM_MESS_AT=2500,TANTRUM_CAT_SIT=6;let tantrum=null;
function tantrumOn(){return !!tantrum&&performance.now()-tantrum.t0<TANTRUM_MS;}
function tantrumWild(){return tantrumOn()&&!(typeof tsCalm==='function'&&tsCalm());}
function tantrumMad(id){return tantrumOn()&&tantrum.who===id;} // is this monster the one having it
function tantrumMess(){const was={decor:st.decor||null,dark:!!st.lightsDark,lamp:!!st.lamp,desk:st.desk,wall:st.wall},had=!!st.decor,lit=!st.lightsDark&&!st.noLights||st.lamp||st.desk!==false||st.wall!==false;
 st.decor=null;st.lightsDark=true;st.lamp=false;st.desk=false;st.wall=false;if(typeof save==='function')save();tantrum.was=was;
 return [had?'The decorations are back in the cupboard':'',lit?'the lights are off':''].filter(Boolean);}
/* WHO PUTS IT BACK (Jackie, Nov 27: "i think we have to put things back", then "or if you have a tidy monster nearby it can do it or if
   your monster cools off and feels bad lol"). You can always do it yourself. If another monster in the room is the tidy kind
   (lawful, js/plants.js pers), it puts everything back about a quarter of a minute after the tantrum. Otherwise the monster
   that had the tantrum may cool off and feel bad, one time in two, and put it back itself after about a minute. Only what you
   have not already put right is touched. */
const TANTRUM_TIDY_MS=14000,TANTRUM_SORRY_MS=55000,TANTRUM_SORRY_ODDS=.5;let tantrumAfter=null;
function tantrumHelper(t){let tidy=null;if(typeof eachPlant==='function')eachPlant(()=>{if(!tidy&&st.id!==t.who&&st.stage>=4&&st.lc>.33)tidy={id:st.id,name:who()};});
 if(tidy)return {at:performance.now()+TANTRUM_TIDY_MS,by:tidy,how:' has put everything back.',was:t.was};
 if(t.who!=='cat'&&Math.random()<TANTRUM_SORRY_ODDS)return {at:performance.now()+TANTRUM_SORRY_MS,by:{id:t.who,name:t.name},how:' feels bad and puts everything back.',was:t.was};return null;}
function tantrumPutBack(a){const w=a.was;if(!w)return;let did=false;if(w.decor&&!st.decor){st.decor=w.decor;did=true;}if(!w.dark&&st.lightsDark){st.lightsDark=false;did=true;}
 if(!st.lamp&&st.desk===false&&st.wall===false&&(w.lamp||w.desk!==false||w.wall!==false)){st.lamp=w.lamp;st.desk=w.desk;st.wall=w.wall;did=true;}
 if(did){if(typeof save==='function')save();if(typeof sfx==='function')sfx('chime');if(typeof tell==='function')tell(a.by.name+a.how,{kind:'important',who:a.by.id});}}
function tantrumStart(who,name){tantrum={t0:performance.now(),who,name:name||'',next:0};if(typeof sfx==='function')sfx('hmm');
 if(who!=='cat'&&typeof withPlant==='function')withPlant(who,()=>{st.grump=TANTRUM_MS/1000;});}
function tantrumStep(){if(tantrumAfter&&!tantrum&&performance.now()>=tantrumAfter.at){const a=tantrumAfter;tantrumAfter=null;tantrumPutBack(a);}if(!tantrum)return;const now=performance.now();
 if(!tantrum.messed&&now-tantrum.t0>=TANTRUM_MESS_AT){tantrum.messed=true;tantrum.left=tantrumMess();}
 if(now-tantrum.t0>=TANTRUM_MS){const t=tantrum;tantrum=null;tantrumAfter=t.was?tantrumHelper(t):null;if(typeof tell==='function'){let m=(t.left||[]).join(', and ');if(m)m=' '+m[0].toUpperCase()+m.slice(1)+'.';tell((t.who==='cat'?'The room is quiet again.':t.name+' has calmed down.')+m,{kind:'important',who:t.who==='cat'?undefined:t.who,long:true});}return;}
 if(!tantrumWild()||now<tantrum.next)return;tantrum.next=now+rnd(450,1000);
 for(const p of FP)if(Math.random()<.55){p.vx+=rnd(-7,7);p.vy+=rnd(-9,-3);} // the springy things are thrown about
 for(const v of FVINES)if(Math.random()<.25)v.vx+=rnd(-3,3);                 // and the leaves shaken
 if(Math.random()<.3&&typeof spellT!=='undefined')spellT=now;                 // now and then the small things lift and bob
 if(Math.random()<.5&&typeof sfx==='function')sfx('tick');}

;/* ======== js/fidgets.js ======== */
'use strict';
/* Fidgets: springy room props, snow globe, vines, book spines, bouncing treats, plant boing, and one small thing of its own for each doodad (fidgetDo). */
/* ---------- FIDGETS (Jackie: squishy, bouncy, endlessly repeatable; visual only, sound slots for Garry later) ---------- */
// Springy props cut from the current room picture. Fixed 60fps physics; drawn on whole pixels (DS rule).
// 'thing' = the room thing (js/room.js THINGS) this box belongs to: while it bounces, its own picture is drawn moved, never a copy over it
const FP=[
 {n:'ammonite',x:1094,y:146,w:108,h:84,k:.18,d:.12,kick:{vy:-4},puff:true},
 {n:'frame',x:1519,y:212,w:84,h:90,k:.10,d:.10},
 {n:'pillow',x:582,y:532,w:122,h:116,k:.14,d:.16,kick:{vy:5}},
 {n:'drum',x:1220,y:140,w:186,h:88,k:.25,d:.18,kick:{vy:3}},
 {n:'moondial',x:1304,y:266,w:102,h:104,k:.16,d:.06,does:'moon'},
 {n:'viewer',x:1056,y:284,w:108,h:86,k:.2,d:.1,kick:{vy:-3},does:'view'},
 {n:'catpic',x:737,y:352,w:158,h:112,k:.15,d:.12,kick:{vx:3},does:'hearts'},
 {n:'bigpic',x:670,y:122,w:232,h:214,k:.12,d:.1,kick:{vx:3},does:'stars'},
 {n:'radio',x:1073,y:478,w:124,h:64,k:.22,d:.14,kick:{vy:-3}},
 {n:'forks',x:784,y:468,w:80,h:92,k:.3,d:.08,kick:{vx:4},does:'rattle'},
 {n:'petbed',x:1464,y:768,w:194,h:154,k:.16,d:.16,kick:{vy:5}},
 {n:'box1',x:112,y:460,w:80,h:90,k:.2,d:.1,kick:{vy:-4},does:'coins'},
 {n:'lockbox',x:28,y:676,w:100,h:64,k:.2,d:.1,kick:{vy:-4},does:'safe'},
 {n:'moonbox',x:1502,y:408,w:120,h:72,k:.2,d:.1,does:'trunk'},
 {n:'ball',x:59,y:353,w:76,h:86,k:.25,d:.12,does:'ball'},
 {n:'crate',x:242,y:626,w:190,h:152,k:.2,d:.14,kick:{vy:-3},does:'record'},
 {n:'deskchair',x:1214,y:546,w:154,h:232,k:.12,d:.16,kick:{vx:5}},
];
FP.forEach(p=>{p.ox=0;p.oy=0;p.vx=0;p.vy=0;p.hops=0;p.dust=10;});
const FSPINE_ROWS=[[140,86,4,212],[246,86,4,212],[354,84,4,50],[456,90,4,92],[558,88,4,212],[664,76,138,212]];
let fSpines=[],fBits=[];
const FVINES=[];const VT=16; // finer leaf grid (Jackie): small tiles, and only leaf pixels move
for(let x=0;x<300;x+=VT)for(let y=10;y<290;y+=VT)FVINES.push({x,y,w:VT,h:VT,ox:0,vx:0});
for(let x=1414;x<1665;x+=VT)for(let y=60;y<366;y+=VT)FVINES.push({x,y,w:VT,h:VT,ox:0,vx:0});
// the plant on the trinket shelf rustles like the vines (Jackie, Nov 4): its leaves are small tiles too, instead of the whole plant bouncing
const SHELF_PLANT={x:1166,y:268,w:132,h:214};
const SHELF_POT={x:1214,y:318,w:60,h:50}; // its pot's green diamonds look like leaves: the pot stays still
for(let x=SHELF_PLANT.x;x<SHELF_PLANT.x+SHELF_PLANT.w;x+=VT)for(let y=SHELF_PLANT.y;y<SHELF_PLANT.y+SHELF_PLANT.h;y+=VT)if(x+VT<=SHELF_POT.x||x>=SHELF_POT.x+SHELF_POT.w||y+VT<=SHELF_POT.y||y>=SHELF_POT.y+SHELF_POT.h)FVINES.push({x,y,w:VT,h:VT,ox:0,vx:0,shelf:true});
const BOING={oy:0,vy:0,ox:0,vx:0};const FFLOOR=900;
function fplay(name){/* sound slot for Garry: ammonite_puff, toy_wind, book_slide, pillow_squish, globe_shake, treat_drop, treat_bounce, plant_boing, vine_rustle, glass_clink, drum_tap */}
const fhit=(p,x,y)=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h;
function fidgetPoke(x,y){
 if(x>=SHELF_PLANT.x&&x<SHELF_PLANT.x+SHELF_PLANT.w&&y>=SHELF_PLANT.y&&y<SHELF_PLANT.y+SHELF_PLANT.h){const dir=x<SHELF_PLANT.x+SHELF_PLANT.w/2?1:-1; // a tap rustles the leaves near your finger, away from it
  for(const v of FVINES)if(v.shelf){const d=Math.hypot(x-(v.x+v.w/2),y-(v.y+v.h/2));if(d<70)v.vx+=dir*(2.2-d/50)*(.8+Math.random()*.4);}fplay('vine_rustle');return true;}
 for(const p of FP)if(fhit(p,x,y)){
  if(p.n==='crate'&&bassinetOut())continue; // the bassinet stands there instead
  if(p.n==='frame'){if(!(typeof decorInCubby==='function'&&decorInCubby()))frameTap();return true;} // the cat's framed picture tips for a moment (below)
  if(p.does)fidgetDo(p,x,y);
  const k=p.kick||{};p.vx+=(k.vx||0)*(x<p.x+p.w/2?1:-1);p.vy+=(k.vy||0);
  if(p.puff){const n=Math.max(2,Math.round(p.dust));for(let i=0;i<n;i++)fBits.push({x:p.x+p.w/2+rnd(-25,25),y:p.y+rnd(10,40),vx:rnd(-1.6,1.6),vy:rnd(-3.2,-.6),life:rnd(40,80),c:Math.random()<.5?'#f3e6c8':'#d9c6a0'});
   p.dust=Math.max(1,p.dust-1.5);p.lastPoke=performance.now();if(Math.random()<1/30)fBits.push({x:p.x+p.w/2,y:p.y+20,vx:rnd(-1,1),vy:-4,life:200,c:'#b07a3a',big:true});}
  fplay(p.n);return true;}
 for(const s of FSPINE_ROWS)if(y>=s[0]&&y<s[0]+s[1]&&x>=s[2]&&x<s[3]){fSpines.push({x:Math.max(s[2],Math.round(x)-12),y:s[0],w:24,h:s[1],oy:0,vy:-6});if(fSpines.length>30)fSpines.shift();fplay('book_slide');return true;}
 return false;}
/* EVERYTHING YOU CAN TOUCH DOES SOMETHING OF ITS OWN (Jackie, Nov 17 and 18). Beyond its bounce, each of these has one small
   thing that is its own:
     the lidded jar on the left bookcase   its lid lifts and gold coins spill out along the shelf
     the lockbox                           opens, and the journal opens at Keep it safe
     the milk crate                        holds the records: a tap puts the next one on the radio
     the moon dial                         shows tonight's real moon, and says what it is
     the crystal ball                      mist gathers and it gives a sign (Melville's "Crystal-Gazing", 1910: the colour of
                                           the clouds and whether they rise or sink)
     the viewfinder                        its lever clicks
     the cup of forks                      the forks rattle
     the moon trunk                        its lid lifts, and the moon box opens
     the cat's picture                     little hearts
     the big picture                       a few gold stars
     the framed cat in the bookcase        it tips for a moment; left alone, the cat in it blinks once in a long while
   The shell puffs dust; the pillow, the cat bed and the desk chair wobble like the other furniture. */
/* THE FRAMED CAT (Jackie, Nov 25: "i kind of want to replace the wind up toy with a framed image of the cat", then "I would like it to
   blink every once in awhile", "like very infrequently"). It stands in the bookcase where the wind-up cat was. A tap tips it for a
   moment. Left alone, the cat in the picture blinks once every one to three minutes. Frame swaps only. */
const FRAME_TIP=350,FRAME_BLINK=180,FRAME_GLOW=700,FRAME_GLOW_ODDS=.25,FRAME_GAP=[60000,180000]; // one time in four the eyes glow green for a moment instead of blinking (Jackie, Nov 25: "with glowing eyes sometime")
let frameTipT=-1e9,frameBlinkAt=0,frameGlow=false;
function frameTap(){frameTipT=performance.now();sfx('tick');}
function framePic(){const now=performance.now();if(now-frameTipT<FRAME_TIP)return 'frame_tilt';
 const next=()=>{frameBlinkAt=now+rnd(FRAME_GAP[0],FRAME_GAP[1]);frameGlow=Math.random()<FRAME_GLOW_ODDS;};if(!frameBlinkAt)next();
 if(now>=frameBlinkAt){if(now<frameBlinkAt+(frameGlow?FRAME_GLOW:FRAME_BLINK))return frameGlow?'frame_glow':'frame_blink';next();}
 return 'frame';}
const COIN_COLORS=['#ffd23f','#ffdf6b','#f7c21e']; // gold coins (Jackie, Nov 17: "I think lidded jar should be coins")
/* THE CRYSTAL BALL. Tap it and it fills with mist that cuts from colour to colour, and then it delivers one of its visions
   (js/visions.js): a real thing with a real date that is yet to come. Now and then a pair of green cat's eyes looks out of the mist.
   It used to give yes and no answers by the colour of the mist, after John Melville's 1910 book on crystal gazing; Jackie had those
   replaced (Nov 25). What it says is kept with the day's other readings (the moon box's Today page, js/tarot.js). */
const BALL_TINT={white:[236,236,242],dark:[74,72,92],green:[70,186,112],blue:[66,140,232],red:[226,70,74],yellow:[242,206,62]},BALL_KEY='mp-ball2',BALL_BAG='mp-ball-bag';
const BALL_MS=4400,BALL_EYES=.25; /* eight clouds of 550 ms each */let ballT=-1e9,ballCur=null; /* what the ball is doing now: {i: which vision, tints: the mist's colour in each of its eight steps (a hard cut from one to the next), eyes: whether a pair of cat's eyes shows in the middle of it} */
function ballStep(){const d=performance.now()-ballT;return d<0||d>=BALL_MS?-1:Math.floor(d/(BALL_MS/8));}
function ballFrame(){const k=ballStep();return k<0?1:[2,3,4,5,5,4,3,2][k]||1;}
function ballTint(){const k=ballStep();return k<0||!ballCur?null:ballCur.tints[k];} // the colour of the mist at this step (js/room.js ballPic)
function ballEyesOn(){const k=ballStep();return !!ballCur&&ballCur.eyes&&(k===3||k===4);} // the two fullest steps
// the ball full of dark mist with a pair of green cat's eyes in it (Jackie, Nov 25: "with glowing eyes sometime"): made once from the dark mist picture
function ballEyesPic(){const base=OBJ[ballTinted(5,'dark')];if(OBJ.ball_eyes)return 'ball_eyes';if(!base||!(base.naturalWidth||base.width))return ballTinted(5,'dark');
 const c=document.createElement('canvas');c.width=base.naturalWidth||base.width;c.height=base.naturalHeight||base.height;const x=c.getContext('2d');x.drawImage(base,0,0);
 const cx=Math.round(c.width/2),cy=Math.round(c.height*.36);for(const dx of[-12,5]){x.fillStyle='#96ff46';x.fillRect(cx+dx,cy,8,5);x.fillRect(cx+dx+1,cy-1,6,7);x.fillStyle='#14091c';x.fillRect(cx+dx+3,cy-1,2,7);}
 c.naturalWidth=c.width;c.naturalHeight=c.height;c.complete=true;OBJ.ball_eyes=c;return 'ball_eyes';}
// a mist picture in another colour: only the glass changes (its violets and lilacs), by how light each pixel is; the gold stand and the white glints stay
function ballTinted(f,tint){const base=OBJ['ball'+f],name='ball'+f+'_'+tint;if(OBJ[name])return name;if(!ok(base)||!BALL_TINT[tint])return 'ball'+f;
 const c=document.createElement('canvas');c.width=base.naturalWidth;c.height=base.naturalHeight;const x=c.getContext('2d');x.drawImage(base,0,0);let d;try{d=x.getImageData(0,0,c.width,c.height);}catch(e){return 'ball'+f;}
 const D=d.data,[tr2,tg,tb]=BALL_TINT[tint];for(let i=0;i<D.length;i+=4){const r=D[i],g=D[i+1],b=D[i+2];if(!D[i+3]||!(b>g+18&&r>g+4)||(r>232&&g>226))continue;const k=Math.min(1.25,(r+g+b)/3/150);D[i]=Math.min(255,tr2*k);D[i+1]=Math.min(255,tg*k);D[i+2]=Math.min(255,tb*k);}
 x.putImageData(d,0,0);c.naturalWidth=c.width;c.naturalHeight=c.height;c.complete=true;OBJ[name]=c;return name;}
function ballLog(){try{const s=JSON.parse(localStorage.getItem(BALL_KEY)||'{}');return s.day===tarotToday()&&Array.isArray(s.looks)?s:{day:tarotToday(),looks:[]}}catch(e){return {day:tarotToday(),looks:[]}}}
function ballToday(){return ballLog().looks.filter(l=>BALL_VISIONS[l[1]]).map(l=>{const h=Math.floor(l[0]/60),m=l[0]%60;return {when:((h+11)%12+1)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm'),say:ballSay(BALL_VISIONS[l[1]])}}).reverse();}
// which vision comes next: each is said once before any comes round again (the ones still to come are kept, shuffled, in localStorage)
function ballNext(){let bag=[];try{bag=JSON.parse(localStorage.getItem(BALL_BAG)||'[]')}catch(e){}bag=Array.isArray(bag)?bag.filter(i=>Number.isInteger(i)&&i>=0&&i<BALL_VISIONS.length):[];
 if(!bag.length)bag=BALL_VISIONS.map((_,i)=>i);const k=Math.floor(Math.random()*bag.length),i=bag.splice(k,1)[0];try{localStorage.setItem(BALL_BAG,JSON.stringify(bag))}catch(e){}return i;}
/* THE SPELL (Jackie, Nov 26: "maybe whenever we use the crystal ball, his eyes turn green and things float, but only once every like
   minute"). Every time the ball is used, for as long as its vision lasts, the cat sits up with its eyes glowing green, whatever it was
   doing (its glowing pose, js/cat.js). At most once a minute the things in the room also lift a few pixels and bob (whole pixels), and a few green
   motes drift up. Then everything settles back on its own spring. */
/* THE ORDER OF IT (Jackie, Nov 27: "i want the crystal ball to cloud then after a couple clouds the cat's eyes to glow then after a
   couple beats the stuff to bounce and THEN the prophecy and after its all done his eyes will go back to normal").
   The tap starts the clouds: eight of them, one every 550 ms. After two clouds (BALL_EYES_AT) the cat's eyes light. A couple of
   beats later (BALL_FLOAT_AT) the things in the room lift and bob, when it is their turn: at most once a minute. The things settle and the
   clouds clear, and only then (BALL_SAY_AT; Jackie, later the same day: "the prediction ... should come after everything") is the prophecy spoken. The eyes stay lit until the prophecy has
   been read and its words have gone, and only then go back to normal. */
const SPELL_GAP=60000,SPELL_LIFT=5,BALL_EYES_AT=1100,BALL_FLOAT_AT=2000,BALL_SAY_AT=5700,BALL_FLOAT_END=4200,BALL_EYES_MAX=25000;let spellT=-1e9,eyesT=-1e9;
function spellOn(){const d=performance.now()-spellT;return d>=0&&d<BALL_FLOAT_END-BALL_FLOAT_AT;}
function ballSaying(){return typeof CAP!=='undefined'&&((CAP.cur&&CAP.cur.rk==='ballSign')||CAP.q.some(x=>x.rk==='ballSign'));}
function eyesOn(){const d=performance.now()-eyesT;return d>=0&&d<BALL_EYES_MAX&&(d<BALL_SAY_AT-BALL_EYES_AT+800||ballSaying());} // lit from two clouds in until the prophecy has gone (with a little time for it to appear)
function spellStep(){if(!spellOn())return false;const u=(performance.now()-spellT)/1000;
 FP.forEach((p,i)=>{const up=Math.min(1,u/.6)*(SPELL_LIFT+i%3);p.oy=-Math.round(up+Math.sin(u*2.2+i*1.7));p.vy=0;p.ox=0;p.vx=0;});
 if(Math.random()<.18){const p=FP[Math.floor(Math.random()*FP.length)];fBits.push({x:p.x+rnd(0,p.w),y:p.y+p.h-rnd(0,20),vx:rnd(-.2,.2),vy:rnd(-.9,-.4),g:-.004,sway:true,life:rnd(70,120),c:Math.random()<.5?'#39ff14':'#b6ffa8'});if(fBits.length>160)fBits.shift();}
 return true;}
function ballGaze(){const now=performance.now();if(now-ballT<BALL_MS||typeof BALL_VISIONS==='undefined')return;ballT=now;eyesT=now+BALL_EYES_AT;if(now+BALL_FLOAT_AT-spellT>=SPELL_GAP)spellT=now+BALL_FLOAT_AT;const i=ballNext(),T=Object.keys(BALL_TINT).concat([null]);
 ballCur={i,tints:Array.from({length:8},()=>T[Math.floor(Math.random()*T.length)]),eyes:Math.random()<BALL_EYES};sfx('chime');
 if(!st.ballMet){st.ballMet=1;tell('The crystal ball has visions of things to come.',{kind:'info',key:'ballHi'});}
 setTimeout(()=>tell(ballSay(BALL_VISIONS[i]),{kind:'info',key:'ballSign',now:true,long:true}),BALL_SAY_AT);
 try{const s=ballLog(),d=new Date();s.looks.push([d.getHours()*60+d.getMinutes(),i]);if(s.looks.length>12)s.looks.shift();localStorage.setItem(BALL_KEY,JSON.stringify(s));}catch(e){}
 if(st.started&&bump('shakes')>=30)earnPot('frost');}
/* THE MOON DIAL: its face shows tonight's moon, and a tap opens the moon page (js/moonpage.js), one card about tonight's moon. */
function moonDialAt(){return null;} // the dial always shows tonight
function moonDialTap(){sfx('chime');if(st.started&&typeof openMoonPage==='function')setTimeout(()=>{if(!document.querySelector('.screen'))openMoonPage();},160);}
/* WHERE A SPILLED COIN LANDS (Jackie, Nov 25: "Gold coins don't bounce on regular surfaces", then "all the coins should hit the floor"). The coins
   used to bounce on one line at the height of the jar's shelf, right across the room, so they bounced in mid-air. Now every coin falls out of
   the jar, past the shelves, and lands on the floor, where it bounces and comes to rest. Each coin has its own bit of floor, a little nearer
   or further, so they do not all stop on one line. */
const COIN_FLOOR=[902,930]; /* Jackie, Nov 25: "the coins bounce around the pumpkin weird", "they will do that with any object". Coins are drawn over everything, so one that landed further back than a thing on the floor looked as if it bounced on that thing. They now land on the front strip of floor, nearer than anything that stands on it, and are thrown to the right, clear of the name tag */
function coinFloor(b){return b.fz;}
function fidgetDo(p,x,y){const cx=p.x+p.w/2,add=o=>{fBits.push(o);if(fBits.length>160)fBits.shift();};
 if(p.does==='coins'){openThing('jar',900);for(let i=0;i<6;i++)add({x:cx+rnd(-14,14),y:p.y+6,vx:rnd(.6,4.6),vy:rnd(-4.2,-2),life:rnd(420,500),c:COIN_COLORS[Math.floor(Math.random()*COIN_COLORS.length)],big:true,coin:true,fz:rnd(COIN_FLOOR[0],COIN_FLOOR[1])});sfx('pop');}
 else if(p.does==='safe'){openThing('lockbox',900);if(st.started&&st.stage>=0)setTimeout(()=>{if(!document.querySelector('.screen')&&typeof openJournal==='function')openJournal('safe')},220);}
 else if(p.does==='record'){if(typeof radioOn==='function'){if(!radio.on){radio.band='crates';radioOn(true);tell('You put a record from the crate on the radio.',{kind:'info',key:'crateRec'});}else if(radio.band!=='crates')radioBand('crates');else radioStep(1);}}
 else if(p.does==='moon'){if(typeof moonName==='function')moonDialTap();}
 else if(p.does==='hearts'){for(let i=0;i<2;i++)add({x:cx+rnd(-30,20),y:p.y+p.h*.3,vx:rnd(-.3,.3),vy:-1,g:0,sway:true,life:60+i*20,c:'#e98aa8',heart:true});}
 else if(p.does==='stars'){for(let i=0;i<4;i++)add({x:p.x+rnd(30,p.w-30),y:p.y+rnd(30,p.h-60),vx:rnd(-.5,.5),vy:rnd(-.9,-.3),g:.01,sway:true,life:rnd(60,110),c:['#ffd23f','#ffdf6b','#fff4e2'][i%3],petal:true});}
 else if(p.does==='rattle'){[0,90,180].forEach(d=>setTimeout(()=>sfx('tick'),d));}
 else if(p.does==='view'){openThing('viewer',500);sfx('tick');if(st.started&&typeof openViewer==='function')setTimeout(()=>{if(!document.querySelector('.screen'))openViewer();},220);} // the lever clicks, then the viewfinder opens (js/viewer.js)
 else if(p.does==='trunk'){openThing('trunk',900);}
 else if(p.does==='ball'){ballGaze();}}
function plantBoing(x){BOING.vy=-9-Math.random()*3;const b=plantBox();BOING.vx=(x<b.x+b.w/2?2:-2);fplay('plant_boing');}
const fDrag={last:null}; // the last pointer spot, for brushing the vines
cv.addEventListener('pointermove',e=>{const [x,y]=toGame(e);
 if(fDrag.last){const dx=x-fDrag.last.x;if(Math.abs(dx)+Math.abs(y-fDrag.last.y)>3)for(const v of FVINES)if(Math.hypot(x-(v.x+v.w/2),y-(v.y+v.h/2))<40){v.vx+=clamp(dx*.2,-2,2);fplay('vine_rustle');}}
 fDrag.last={x,y};});
function fspring(p){p.vx+=-p.k*p.ox;p.vy+=-p.k*p.oy;p.vx*=1-p.d;p.vy*=1-p.d;p.ox+=p.vx;p.oy+=p.vy;if(Math.abs(p.ox)<.3&&Math.abs(p.vx)<.2){p.ox=0;p.vx=0;}if(Math.abs(p.oy)<.3&&Math.abs(p.vy)<.2){p.oy=0;p.vy=0;}}
function fidgetStep(){
 if(typeof tantrumStep==='function')tantrumStep(); // a mad monster or cat throws the room about (js/tantrum.js)
 const spell=spellStep();
 for(const p of FP){
  if(!spell)fspring(p);if(p.puff&&p.lastPoke&&performance.now()-p.lastPoke>8000)p.dust=Math.min(10,p.dust+.02);}
 for(const s of fSpines){s.vy+=-.14*s.oy;s.vy*=.9;s.oy+=s.vy;}fSpines=fSpines.filter(s=>Math.abs(s.oy)>.3||Math.abs(s.vy)>.2);
 for(const v of FVINES){v.vx+=-.1*v.ox;v.vx*=.9;v.ox=clamp(v.ox+v.vx,-3,3);}
 for(const b of fBits){b.vy+=b.g!=null?b.g:.12;b.vx*=.98;if(b.sway)b.vx+=Math.sin(b.life/9)*.06;b.x+=b.vx;b.y+=b.vy;const fl=b.coin?coinFloor(b):b.fl;if(fl!=null&&b.y>=fl&&b.vy>0){b.y=fl;b.vy=b.vy>1?-b.vy*.45:0;b.vx*=.7;}b.life--;}fBits=fBits.filter(b=>b.life>0);
 if(BOING.oy<0||BOING.vy!==0){BOING.vy+=.6;BOING.oy+=BOING.vy;if(BOING.oy>=0){BOING.oy=0;if(BOING.vy>2.5)BOING.vy=-BOING.vy*.42;else BOING.vy=0;}}
 BOING.vx+=-.2*BOING.ox;BOING.vx*=.85;BOING.ox+=BOING.vx;
}
let fAcc=0,fPrev=performance.now();
// moving pieces carry ONLY their object's pixels, never the wall/shelf behind them:
// leaves = green pixels; props = pixels that differ from the colors around the prop's edge (its background)
const leafPx=(r,g2,b)=>(g2>r+8&&g2>b+20)||(g2>110&&b<g2-70&&r<g2+70&&r>g2-10); // greens and yellow-green leaves (autumn/golden light)
// keep only tiles that are mostly leaf, so books/shelves/wall never wiggle
let vineChecked=null;function vineFilter(src){src=fgDay(src);if(vineChecked===src.src)return;vineChecked=src.src;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(src,0,0);let D;try{D=x.getImageData(0,0,W,H).data;}catch(e){return;}
 for(const v of FVINES){let n=0,t=0;for(let y=v.y;y<v.y+v.h;y+=2)for(let xx=v.x;xx<v.x+v.w;xx+=2){const i=(y*W+xx)*4;t++;if(leafPx(D[i],D[i+1],D[i+2]))n++;}v.on=n/t>.5;}}
const fgCache=new Map();
/* WHICH PIXELS ARE THE THING (Jackie, Nov 25: "at night with lights off some of the imagery is offset"). A thing that bounces or wiggles is cut
   out of the room by colour: what matches the wall around it is left behind. That was judged on the room as lit right now, and in a dark
   room every colour is nearly the same dark blue, so bits of wall moved with the thing and bits of the thing stayed. The shape is now always
   judged on the room in daylight, and only the colours come from the room as it is lit. */
const fgDay=src=>(typeof sceneDay==='function'&&sceneDay())||src;
function fgPiece(src,x,y,w,h,kind){const key=src.src+'|'+x+','+y+','+w+','+h+'|'+kind;let c=fgCache.get(key);if(c)return c;
 c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.drawImage(fgDay(src),x,y,w,h,0,0,w,h);let d;try{d=cx.getImageData(0,0,w,h);}catch(e){return null;}const D=d.data;
 if(kind==='leaf'){for(let i=0;i<D.length;i+=4){if(!leafPx(D[i],D[i+1],D[i+2])&&!(D[i]+D[i+1]+D[i+2]<150))D[i+3]=0;}}
 else{const bg=[];const take=i=>bg.push([D[i],D[i+1],D[i+2]]);for(let xx=0;xx<w;xx+=2){take(xx*4);take(((h-1)*w+xx)*4);}for(let yy=0;yy<h;yy+=2){take(yy*w*4);take((yy*w+w-1)*4);}
  for(let i=0;i<D.length;i+=4){let near=false;for(const q of bg){if(Math.abs(D[i]-q[0])+Math.abs(D[i+1]-q[1])+Math.abs(D[i+2]-q[2])<42){near=true;break;}}if(near)D[i+3]=0;}}
 cx.putImageData(d,0,0);cx.globalCompositeOperation='source-in';cx.drawImage(src,x,y,w,h,0,0,w,h);cx.globalCompositeOperation='source-over'; // the shape from daylight, the colours from now
 if(fgCache.size>400)fgCache.clear();fgCache.set(key,c);return c;}
function fidgetDrawProps(src){const now=performance.now();fAcc+=Math.min(100,now-fPrev);fPrev=now;while(fAcc>=1000/60){fidgetStep();fAcc-=1000/60;}
 if(!src)return;const pc=(x,y,w,h,ox,oy)=>g.drawImage(src,x,y,w,h,x+Math.round(ox),y+Math.round(oy),w,h);
 const pf=(x,y,w,h,ox,oy,kind)=>{const c=fgPiece(src,x,y,w,h,kind);if(c)g.drawImage(c,x+Math.round(ox),y+Math.round(oy));};
 vineFilter(src);for(const v of FVINES)if(v.on&&Math.round(v.ox))pf(v.x,v.y,v.w,v.h,v.ox,0,'leaf');
 for(const p of FP){if(!(Math.round(p.ox)||Math.round(p.oy)))continue;
  if(p.thing){const t=thingBy(p.thing),b=t&&thingBox(t);if(b){g.save();if(p.clip){g.beginPath();g.rect(...p.clip);g.clip();}g.drawImage(litPic(b.im,lightAt(t.x,t.y-20)),b.x+Math.round(p.ox),b.y+Math.round(p.oy));g.restore();}}
  else pf(p.x,p.y,p.w,p.h,p.ox,p.oy,'obj');}
 for(const s of fSpines)if(Math.round(s.oy))pc(s.x,s.y,s.w,s.h,0,s.oy);
 idleTick(now);const io=idleOffset(now);if(io&&idleOn.it.k!=='sprite'){const r=idleOn.it;if(r.k==='plain')pc(r.x,r.y,r.w,r.h,io,0);else if(r.k==='shade'){const p=shadePiece(r.key,src);if(p)g.drawImage(p.c,p.x+io,p.y);}else pf(r.x,r.y,r.w,r.h,io,0,r.k);}} // 'shade' = a lamp's whole shade, by its own outline (the floor lamp's shade is wider than any box that misses the curtain)
function fidgetDrawTop(){const U=ART_PX;for(const b of fBits){const x=Math.round(b.x/U)*U,y=Math.round(b.y/U)*U;g.fillStyle=b.c; // the new little things are drawn on the room art's own pixel grid (5 units), so they read at phone size
  if(b.fly){const up=Math.floor(b.life/7)%2;g.fillRect(x-2*U,y+(up?-U:0),2*U,2*U);g.fillRect(x+U,y+(up?-U:0),2*U,2*U);g.fillStyle='#4a2a4f';g.fillRect(x,y-U,U,3*U);continue;} // a butterfly: two wings that flap by a frame swap
  if(b.note){g.fillRect(x,y,2*U,2*U);g.fillRect(x+U,y-3*U,U,4*U);g.fillRect(x+U,y-3*U,3*U,U);continue;} // a music note
  if(b.heart){g.fillRect(x,y,U,U);g.fillRect(x+2*U,y,U,U);g.fillRect(x-U,y+U,5*U,U);g.fillRect(x,y+2*U,3*U,U);g.fillRect(x+U,y+3*U,U,U);continue;}
  if(b.coin){g.fillStyle='#341839';g.fillRect(x,y-2*U,3*U,5*U);g.fillRect(x-U,y-U,5*U,3*U);g.fillStyle=b.c;g.fillRect(x,y-U,3*U,3*U);g.fillStyle='#ffffff';g.fillRect(x,y-U,U,U);g.fillStyle='#c9952f';g.fillRect(x+2*U,y+U,U,U);continue;} // a coin: a gold square with a dark rim and one bright pixel
  if(b.petal||b.drop){g.fillRect(x,y,2*U,2*U);continue;}
  const s2=b.big?6:3;g.fillRect(Math.round(b.x),Math.round(b.y),s2,s2);}}

/* ---------- IDLE WIGGLE (Jackie, Nov 3; RULES.md 10) ----------
   Now and then ONE thing you can use gives a tiny wiggle: one art pixel, a couple of frames, one item every 10 s,
   never two at once, never while you're touching something (or while anything else is moving). It's not a hint about needs.
   Only usable things: the carafe, the SNACKS cabinet, both lamps, the desk drawers (journal), the armchair, the doodad fidgets
   and seasonal items. Books: ONLY the four special readable books (not placed in the room yet), never any other books
   (the shelves, the book stack, the crate book). 'obj' = only the item's own pixels move; 'plain' = a part inside the item (the lamp shade, the chair's back cushion, the cabinet door, the drawers). */
/* Jackie, Nov 4: for now ONLY these wiggle, one item every 10 s, one at a time, under half a second each (4 frames x 110 ms):
   both lamps, the snow globe, the journal drawers, the SNACKS cupboard, the carafe and the readable books (the shelf the book menu opens from).
   Nov 16: the sampler on the top shelf joined them when its app was built. */
const IDLE_ITEMS=[{n:'mini fridge',x:772,y:580,w:124,h:176,k:'plain'},
 {n:'floor lamp',x:134,y:248,w:194,h:224,k:'shade',key:'lamp'},{n:'desk lamp',x:1268,y:402,w:174,h:146,k:'obj'},
 {n:'desk drawers (journal)',x:1082,y:570,w:96,h:132,k:'plain'},{n:'readable books',...SHELF,k:'plain'},
 {n:'sampler',x:1220,y:140,w:186,h:88,k:'obj'},
 {n:'crystal ball',x:59,y:353,w:76,h:86,k:'obj'},
 {n:'pumpkin',k:'sprite',when:()=>seasonItem()==='pumpkin'},{n:'tree',k:'sprite',when:()=>seasonItem()==='tree'}]; // seasonal items (js/seasonal.js) nudge their own sprite, only while they're out
const IDLE_GAP=[10,10],IDLE_FRAMES=[1,0,1,0],IDLE_MS=110,ART_PX=5; // seconds between tries; ONE ART PIXEL on two frames.
// ART_PX: the room art's own pixels are ~5 room units wide, so a 1-unit nudge was invisible (on a phone, under half a screen dot). Jackie: "the little items still don't wiggle".
let idleNext=0,idleOn=null,pointerHeld=false;const idleLog=[];
cv.addEventListener('pointerdown',()=>{pointerHeld=true;});addEventListener('pointerup',()=>{pointerHeld=false;});addEventListener('pointercancel',()=>{pointerHeld=false;});
function touching(){return pointerHeld||drag.down||drag.on||!!held.tool||!!feed.item||!!bookDrag.item||!!bubble||!!document.querySelector('.screen');}
function somethingMoving(){return FP.some(p=>p.ox||p.oy||p.vx||p.vy)||fSpines.length>0||fBits.length>0||!!(BOING.oy||BOING.vy);}
function idleTick(now){if(idleOn){if(now-idleOn.t0>=IDLE_FRAMES.length*IDLE_MS||touching())idleOn=null;return;}
 if(!idleNext)idleNext=now+rnd(IDLE_GAP[0],IDLE_GAP[1])*1000;if(now<idleNext)return;idleNext=now+rnd(IDLE_GAP[0],IDLE_GAP[1])*1000;
 if(!st.started||touching()||somethingMoving()){idleNext=now+1000;return;} // busy: try again in a second, so the 10 s rhythm holds
 const can=IDLE_ITEMS.filter(it=>!it.when||it.when());idleOn={it:can[Math.floor(Math.random()*can.length)],t0:now};idleLog.push({n:idleOn.it.n,t:now});if(idleLog.length>400)idleLog.shift();}
function idleOffset(now){return idleOn?(IDLE_FRAMES[Math.floor((now-idleOn.t0)/IDLE_MS)]||0)*ART_PX:0;}

;/* ======== js/seasonal.js ======== */
'use strict';
/* Seasonal items (Jackie, Nov 15), cut from her season sheets (magenta keyed out only; tools/season_cut.py).
   Autumn: now and then a single leaf drifts down outside the window, seen only through the glass (window_glass.png, tools/window_glass.py),
   in the daytime and at golden hour. The pumpkin sits on the milk crate: tap it and it rocks. It wears the same face day and night
   (closed eyes, black mouth: Jackie, Nov 16; tools/pumpkin_eyes.py).
   Winter: the potted tree with its six ornaments sits there instead: tap it and it sways and the ornaments swing.
   The leaf pile waits for an outdoor space. While a plant sits on the crate the seasonal item makes room (it isn't drawn); the cat naps elsewhere while it's out. */
const LEAVES=['maple','redmaple','ginkgo','oak','twig','round'].map(n=>img('leaf_'+n+'.png'));
const GLASS_AT={x:PANES.x,y:PANES.y},GLASS_W=PANES.w,GLASS_H=PANES.h; // the window's panes (js/room.js): the room is drawn over the leaves, so they show only through the glass
const PUMPKIN=[1,2,3].map(i=>img('pumpkin'+i+'.png')); // idle, rock one way, rock the other
const TREE=[img('tree1.png'),img('tree2.png')];
// each ornament: its two swing frames, where its hook hangs on the tree (in tree1.png's pixels) and the hook's column in its own art
const ORNAMENTS=[['star',70,55,60],['ball',128,57,56],['heart',40,112,56],['mushroom',152,112,57],['bell',65,180,56],['pot',135,182,54]]
 .map(([n,x,y,hx])=>({f:[img('ornament_'+n+'1.png'),img('ornament_'+n+'2.png')],x,y,hx,swing:0}));
const LEAF_SC=.2,PUMPKIN_SC=.3,TREE_SC=.56,ORN_SC=.15; // sizes set here, never by resizing the art
const STACK_TOP={x:336,y:660}; // the middle of the milk crate's top (room art), where the item's bottom row rests (Jackie, Nov 18: the book stack is gone, so they sit on the crate)
/* While the bassinet stands in the crate's place (Jackie, Nov 23: "Find them a spot") the item stands on the floor in the front left
   corner, in front of the bookcase. That is the front of the room, so it is drawn larger there, by the same rule as everything else. */
const SEASON_FLOOR={x:100,y:886,k:1.4}; // clear of the name tag in the bottom left corner
function seasonAt(){return SEASON_FLOOR;} /* always on the floor, in the front left corner (Jackie, Nov 26: "i'm curious why the big decoration that's supposed to be on the floor is on the crate every time. which won't work if there's a baby there"). It used to stand on the milk crate and only move to the floor while the bassinet stood in the crate's place */
const SWAP_MS=150; // one frame of a rock, sway or swing
let sLeaves=[],sLeafNext=0,sRock=0,sSway=0;const leafCv=document.createElement('canvas');leafCv.width=GLASS_W;leafCv.height=GLASS_H;const leafG=leafCv.getContext('2d');leafG.imageSmoothingEnabled=false;

/* ---------- autumn: leaves drifting past the window ---------- */
// one leaf at a time (two at most), every 5-12 s; it drifts slowly down in whole pixels (13-20 px a second, slowed for Jackie, Nov 17) and sways gently side to side
function drawFallingLeaves(tk){const now=performance.now();
 if(seasonNow()!=='autumn'||tk==='night'||st.curtain==='closed'&&curK>.98||tsCalm()){sLeaves=[];sLeafNext=0;return;}
 if(!sLeafNext)sLeafNext=now+rnd(1,4)*1000;
 if(now>=sLeafNext&&sLeaves.length<2){const im=LEAVES[Math.floor(Math.random()*LEAVES.length)];
  sLeaves.push({im,x:rnd(10,GLASS_W-40),y:-40,vy:rnd(13,20),a:rnd(6,14),w:rnd(.8,1.3),ph:rnd(0,6.28)});sLeafNext=now+rnd(5,12)*1000;}
 if(!sLeaves.length)return;
 leafG.clearRect(0,0,GLASS_W,GLASS_H);
 for(const L of sLeaves){L.y+=L.vy*dtDraw;L.ph+=L.w*dtDraw;if(!ok(L.im))continue;
  leafG.drawImage(L.im,Math.round(L.x+Math.sin(L.ph)*L.a),Math.round(L.y),Math.round(L.im.naturalWidth*LEAF_SC),Math.round(L.im.naturalHeight*LEAF_SC));}
 sLeaves=sLeaves.filter(L=>L.y<GLASS_H);
 g.drawImage(leafCv,GLASS_AT.x,GLASS_AT.y);}

/* ---------- the pumpkin (autumn) and the tree (winter) on the milk crate ---------- */
function seasonOut(){return typeof decorFloor==='function'?decorFloor():null;} // what stands on the floor spot: the pumpkin (the Autumn decorations), the tree (Christmas) or another set's floor decoration (js/decor.js). Until Nov 25 the pumpkin came out by itself in autumn and the tree in winter
// out on the crate unless a plant sits there (the cat leaves the crate to it)
function seasonItem(){return seasonOut()||null;} // out whenever a set with a floor piece is up: it is on the floor, so nothing on the crate is in its way
function stackOff(){return {x:0,y:0};} // it no longer rides on the crate
function seasonIdle(n){return idleOn&&idleOn.it.n===n?idleOffset(performance.now()):0;}
function seasonBox(){const k=seasonItem();if(!k)return null;const f=k==='pumpkin'?PUMPKIN[0]:k==='tree'?TREE[0]:DECOR_IMG[k];if(!ok(f))return null;const at=seasonAt(),sc=(k==='pumpkin'?PUMPKIN_SC:k==='tree'?TREE_SC:1)*at.k,w=Math.round(f.naturalWidth*sc),h=Math.round(f.naturalHeight*sc);
 return {k,sc,osc:ORN_SC*at.k,x:at.x-Math.round(w/2),y:at.y-h,w,h};}
/* its light is read from the floor just to its right. Under the piece itself the room's picture is nearly black by day (the corner by the lamp's foot), which made the reading useless and left the piece at full brightness in a dark room (Jackie, Nov 27: "The lighting is a little off") */
function drawSeasonItem(){const b=seasonBox();if(!b)return;const now=performance.now(),o=stackOff(),x0=b.x+o.x+seasonIdle(b.k),y0=b.y+o.y;
 const L=lightAt(b.x+b.w+60,b.y+b.h-20),put=(im,x,y,sc)=>{if(ok(im))g.drawImage(litPic(im,L),Math.round(x),Math.round(y),Math.round(im.naturalWidth*sc),Math.round(im.naturalHeight*sc));};
 if(b.k==='pumpkin'){const rock=now<sRock?1+Math.floor((sRock-now)/SWAP_MS)%2:0;put(PUMPKIN[rock],x0,y0,b.sc);return;}
 if(b.k!=='tree'){put(DECOR_IMG[b.k],x0,y0,b.sc);return;} // another set's floor decoration: one still picture
 put(TREE[now<sSway?Math.floor((sSway-now)/SWAP_MS)%2:0],x0,y0,b.sc);
 for(const o2 of ORNAMENTS){const f=o2.f[now<o2.swing?Math.floor((o2.swing-now)/SWAP_MS)%2:0];if(!ok(f))continue;
  put(f,x0+o2.x*b.sc-o2.hx*b.osc,y0+o2.y*b.sc,b.osc);}}
// a tap: the pumpkin rocks (6 frames); the tree sways and every ornament swings, each a beat apart
function seasonPoke(x,y){const b=seasonBox();if(!b||x<b.x||x>=b.x+b.w||y<b.y||y>=b.y+b.h)return false;const now=performance.now();
 if(b.k==='pumpkin'){sRock=now+6*SWAP_MS;fplay('pumpkin_rock');}
 else if(b.k!=='tree')return false;
 else{sSway=now+4*SWAP_MS;ORNAMENTS.forEach((o2,i)=>{o2.swing=now+(4+i%3)*SWAP_MS;});fplay('tree_jingle');}
 return true;}

;/* ======== js/journal.js ======== */
'use strict';
/* JOURNAL (Jackie, Nov 4): a cozy keepsake book opened from the name tags (the desk drawers hold the files now), not a status screen.
   Calm and almost wordless: short labels only, no numbers, no meters or bars, no settings screens. No new art: the plants' own
   sprites, the treat and charm pictures and the cat's frames, plus tiny icons drawn here in the room's palette.
   One open book (cream pages, dark stepped pixel outline), fitted to the screen with no scrolling. Ribbons along the top pick the
   page: one per plant (two at most) and one for the cat. A page turn is a 2-frame swap, never a slide or fade.
   Close: tap outside the book or the little corner. Controls: charms (tap to wear, tap again to take off) and the tiny hand inside
   the back cover (which hand carries the carafe). Everything the old journal showed (day, checklist, bars, treat counts, log, pots)
   is still in the save; the numbers live in the debug drawer. */
const DRAWERS={x:1080,y:566,w:100,h:138};
const JB={w:760,h:400,rib:46}; // the book's design size; scaled to fit the room
const QUIRK_SHORT={moon:'Moon bouncer',bonk:'Bonks things',wander:'Wanders',tidy:'Tidy',usual:'Its usual',novel:'New treats',
 catfriend:'Cat buddy',share:'Shares joy',boo:'Spooky',dark:'Dark tastes',sweet:'Sweet tooth'};
const NAP_NAME={bed:'The bed',rug:'The rug',chair:'The armchair',sill:'The windowsill',crate:'The milk crate',books:'The books',byplant:'Beside a plant'}; // said beside the sign, so the sign never has to be guessed
const NAP_SPOTS=['bed','rug','chair','sill','crate','books','byplant'];
const RIB_COLORS=[C.coral,C.lav,C.blue,C.g2];
let jPage=null,jEl=null,jSub=0; // jSub: which spread of that animal (0 = its main pages, then one per relationship)
// pages that only show up once they have something in them (later: freed plants, postcards, Sloth's notes)
function worldItems(){return [];}

/* ---------- tiny pixel icons (drawn in code, room palette, dark outline like the comic marks) ---------- */
const IPAL={y:C.fl3,o:C.fl2,r:C.fl1,m:C.fl3,w:C.lav,v:C.vio,p:C.coral,c:C.rust,b:C.wine,h:C.peach,g:C.g2,G:C.g1,n:C.blue,f:C.wine,s:C.sand,k:C.brick,i:C.ivory};
const ICONS={
 sun:['....y....','.y.....y.','...ooo...','..ooooo..','y.ooooo.y','..ooooo..','...ooo...','.y.....y.','....y....'],
 shade:['...ww....','..wwww.w.','.wwwwwwww','wwwwwwwww','.wwwwwww.'],
 night:['..mmm...','.mmm....','mmm.....','mmm.....','mmm.....','mmm.....','.mmm....','..mmm...'],
 heart:['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
 squiggle:['.v...v...','v.v.v.v.v','...v...v.'],
 paw:['.b.b.b.','.b.b.b.','b.....b','..bbb..','.bbbbb.','.bbbbb.','..bbb..'],
 hand:['..h.h.h.','..h.h.h.','h.hhhhh.','hhhhhhh.','.hhhhhh.','..hhhh..'],
 leaf:['..g..g.','.ggg.gg','..ggg..','...g...','.ppppp.','..ppp..'],
 bed:['.pppppp.','pccccccp','pccccccp','.pppppp.'],
 rug:['kkkkkkkk','kyyyyyyk','kyvvvvyk','kyyyyyyk','kkkkkkkk'],
 chair:['.yyyyy.','.yyyyy.','yyyyyyy','ykkkkky','y.....y'],
 sill:['fffffff','fnnfnnf','fnnfnnf','fffffff','fnnfnnf','sssssss'],
 crate:['yyyyyyy','y.y.y.y','yy.y.yy','y.y.y.y','yyyyyyy'],
 books:['.vvvvv.','kkkkkkk','.GGGGG.'],
 byplant:['..g..g.','.ggg.gg','..ggg..','...g...','.ppppp.','..ppp..'],
 left:['...k','..kk','.kkk','kkkk','.kkk','..kk','...k'],right:['k...','kk..','kkk.','kkkk','kkk.','kk..','k...'],
 sloth:['bbbbbbbbbbbbbbbb','...b........b...','...b........b...','...bb......bb...','....bbbbbbbb....','...bbbbbbbbbb...','..bbbbbbbbbbbb..','..bb...bb...bb..','..bb...bb...bb..','..bbbbbbbbbbbb..','...bbbb..bbbb...','....bbbbbbbb....','.....bbbbbb.....']}; // (the paper airplane icon is gone: Sloth's notes show the envelope art, Nov 10)
/* EMOJIS WHERE THE LITTLE PIXEL ICONS WERE ROUGH (Jackie, Dec 2: "There are a lot of icons in the journal that could be emojis and look
   rough rn. Like Idk what one of the weird grey blobs is as a like"). The grey blob was the icon for liking shade. Each of these is
   now an emoji at the size the icon had; the page arrows, the sloth and the rug (which has no emoji) are still drawn. */
const JEMO={sun:'☀️',shade:'⛱️',night:'🌙',heart:'❤️',squiggle:'💢',paw:'🐾',hand:'✋',leaf:'🌱',bed:'🛏️',chair:'🛋️',sill:'🪟',crate:'📦',books:'📚',byplant:'🪴',rug:'🟫',left:'⬅️',right:'➡️'}; /* the rug and the page arrows too (Jackie, Dec 2: "all the icons shold be rea lemojis"); there is no rug emoji, so the rug is a brown square */
function pix(name,px=4,flip=false){if(JEMO[name]){const e=document.createElement('span');e.className='jemo';e.dataset.e=JEMO[name];e.dataset.n=name;e.setAttribute('aria-hidden','true');e.style.fontSize=Math.round((ICONS[name].length+2)*px*.82)+'px';if(flip)e.style.transform='scaleX(-1)';return e;}
 const m=ICONS[name],h=m.length,w=m[0].length,c=document.createElement('canvas');c.width=(w+2)*px;c.height=(h+2)*px;c.className='jpix';
 const x=c.getContext('2d'),cell=(i,j)=>{const ch=m[j]&&m[j][i];return ch&&ch!=='.';},at=i=>flip?w-1-i:i;
 x.fillStyle=C.out;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(cell(i,j))x.fillRect(at(i)*px,j*px,px*3,px*3); // outline: one pixel all round
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(cell(i,j)){x.fillStyle=IPAL[m[j][i]]||C.out;x.fillRect((at(i)+1)*px,(j+1)*px,px,px);}
 return c;}

/* ---------- pictures from the game's own sprites ---------- */
function fitCanvas(src,sx,sy,sw,sh,bw,bh){const s=Math.min(bw/sw,bh/sh),c=document.createElement('canvas');c.width=Math.max(1,Math.round(sw*s));c.height=Math.max(1,Math.round(sh*s));c.className='jpix';
 const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);return c;}
function trimBox(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
// the plant as it looks right now (age, face, worn charm, mood): drawn by the game itself on a cleared patch of the room canvas, copied out, then the room is put back
let jArtT=0;function jArtLater(){clearTimeout(jArtT);jArtT=setTimeout(()=>{if(jEl)try{renderJournal();}catch(e){}},80);} // the open page is drawn again once a monster's pictures are in
function plantPortrait(id,bw,bh){let out=null;withPlant(id,()=>{if(st.stage<0)return;if(!artReady(st.species)){artThen(st.species,jArtLater);return;} /* this kind's drawings are still on their way (a monster that left long ago, say): an empty picture for now */const b=plantBox();
  const x0=clamp(Math.floor(b.x-b.w*.2),0,W-1),y0=clamp(Math.floor(b.y-b.h*.4),0,H-1),w=Math.min(W-x0,Math.ceil(b.w*1.4)),h=Math.min(H-y0,Math.ceil(b.h*1.45));
  const keep=g.getImageData(x0,y0,w,h);g.clearRect(x0,y0,w,h);try{drawPlant();const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,x0,y0,w,h,0,0,w,h);
   const t=trimBox(c);if(t)out=fitCanvas(c,t.x,t.y,t.w,t.h,bw,bh);}finally{g.putImageData(keep,x0,y0);}});
 return out||document.createElement('canvas');}
// growth row: seed, sprout, kid, teen, adult, from this plant's own sprites; filled in up to its age
function ageSprites(){const n=NEWART[st.species+1],pick=k=>n&&ok(n[k])?n[k]:ELDER[st.species];return [SEEDLING.soil[0],SEEDLING.bigsprout[0],BABY[st.species],pick('teen'),pick('adult')];}
function ageStep(s=st.stage){return s<1?0:s<4?1:s<6?2:s<8?3:4;}
// fill = 1 (this age and past ones), 0 (later ones), or the next age's growing so far: it fills in from the bottom, one whole pixel row at a time
function silhouette(im,size,fill){if(!ok(im))return document.createElement('canvas');const c=fitCanvas(im,0,0,im.naturalWidth,im.naturalHeight,size,size),x=c.getContext('2d');
 x.globalCompositeOperation='source-in';x.fillStyle=fill>=1?C.plum:'#ead8c0';x.fillRect(0,0,c.width,c.height);
 const t=fill>0&&fill<1&&trimBox(c);if(t){const rows=Math.floor(fill*t.h);c.dataset.rows=rows;c.dataset.of=t.h;if(rows){x.globalCompositeOperation='source-atop';x.fillStyle=C.plum;x.fillRect(0,t.y+t.h-rows,c.width,rows);}}
 return c;}
// the line under the silhouettes (words in GROW_WORDS, js/names.js): when it will be its next age, or what it's waiting for, never a number
function growLine(){const n=nameOf(st,true);if(st.stage>=8||NEXT[st.stage]==null)return GROW_WORDS.grown.replace('{name}',n);
 const hd=jKeep?[]:growHolds(),to=ageName(NEXT[st.stage]),age=(/^[aeiou]/.test(to)?'an ':'a ')+to;
 return GROW_WORDS[hd.length?hd[0]:growWhen()].replace('{name}',n).replace('{age}',age);}
function growWhen(){const left=Math.max(0,GROW_FOR[st.stage]-(st.timer||0)),now=nowDate(),at=new Date(now.getTime()+left*1000),day=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),dd=Math.round((day(at)-day(now))/864e5);
 return left<=15*60?'soon':dd<=0?'today':dd===1?'tomorrow':'days';}
function dayWords(d=nowDate()){const h=d.getHours(),part=DAY_WORDS.parts.filter(p=>h>=p[0]).pop()[1];
 return DAY_WORDS.line.replace('{weekday}',DAY_WORDS.weekdays[d.getDay()]).replace('{part}',part).replace('{season}',seasonNow());}
function imgPic(im,bw,bh){return ok(im)?fitCanvas(im,0,0,im.naturalWidth,im.naturalHeight,bw,bh):document.createElement('canvas');}
// which charm it's wearing: st.wear, 'none' = taken off, nothing chosen = the newest one (as drawTopper does)
function wornCharm(){const tr=st.traits||[];if(st.wear==='none')return null;return st.wear&&tr.includes(st.wear)?st.wear:tr.slice(-1)[0]||null;}
function bornLine(){return temperament().replace('It seems ','Born ').replace(/\.$/,'');}

/* ---------- the book ---------- */
function jdiv(cls,kids=[],txt){const e=document.createElement('div');e.className=cls;if(txt!=null)e.textContent=txt;for(const k of kids)if(k)e.appendChild(k);return e;}
const LAB_ICON={}; // the section labels are words alone: Likes, Friends and Quirks had small signs beside them, which the words did not need (Jackie, Dec 2: "Likes and Quirks don't need emojis next to them bexause they have text")
function jlabel(t){const l=jdiv('jlab',[],null);if(LAB_ICON[t])l.appendChild(tsEmo(LAB_ICON[t],'tslabicon tsemo'));l.appendChild(document.createTextNode(t));return l;}
function fitBook(){if(!jEl)return;const noRib=jEl.classList.contains('archive'),r=wrap.getBoundingClientRect(),k=Math.min(r.width*.96/JB.w,r.height*.95/(JB.h+(noRib?0:JB.rib))),dy=noRib?-Math.round(JB.rib/2*k):0; // the Files have no ribbons: their room goes to the pages
 jEl.bookK=k;const bk=jEl.querySelector('.jbook');bk.style.setProperty('--jk',k);bk.style.transform=`translate(-50%,calc(-50% + ${dy}px)) scale(${k})`;} // --jk keeps small print at 14px or more on screen (css/textstyle.css)
function closeJournal(){if(jEl){jEl.remove();jEl=null;}jKeep=null;if(jPage==='archive'||jPage==='keep'){jPage=null;jSub=0;}}
function jPages(){const P=allRaw().filter(q=>q.stage>=0).slice(0,MAX_PLANTS).map(q=>'p'+q.id);P.push('cat');if(worldItems().length)P.push('world');P.push('safe');return P;} // 'safe': Keep it safe (js/keepsafe.js), always last
function openJournal(page){sfx('paper');closeJournal();
 const P=jPages();jPage=page&&P.includes(page)?page:P.includes('p'+st.id)?'p'+st.id:P[0];
 jEl=document.createElement('div');jEl.className='screen journal';jEl.innerHTML='<div class="jbook"><div class="jribs"></div><div class="jcover jstep"><div class="jpage jstep jl"></div><div class="jpage jstep jr"></div></div><button type="button" class="jclose tsb" aria-label="Close">×</button>'+(st.night?'':'<button type="button" class="jnight tsb">🌙 Goodnight</button>')+'</div>'; /* closing the day from the journal (Jackie, Nov 27: "make clicking the journal a goodnight potential too") */
 {const gn=jEl.querySelector('.jnight');if(gn)gn.addEventListener('click',e=>{e.stopPropagation();closeJournal();tuckIn();});}
 jEl.addEventListener('click',e=>{if(e.target===jEl)closeJournal();}); // tap outside the book
 jEl.querySelector('.jclose').addEventListener('click',e=>{e.stopPropagation();closeJournal();});
 ui.appendChild(jEl);fitBook();renderJournal();}
addEventListener('resize',()=>setTimeout(fitBook,50));
// once Nunito has loaded, lay the open book out again: what fits on a page depends on the real letters
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{if(jEl&&!jEl.querySelector('input')){jEl.more={};renderJournal();}});
function jTurn(to,sub=0){if((to===jPage&&sub===jSub)||!jEl)return;sfx('page');const bk=jEl.querySelector('.jcover');
 if(tsCalm()){jPage=to;jSub=sub;renderJournal();return;} // reduce motion: the new page just appears
 const f=document.createElement('div');f.className='jturn jturn1 jstep';bk.appendChild(f); // frame 1: the right page lifts
 setTimeout(()=>{f.className='jturn jturn2 jstep';},90); // frame 2: it lands on the left
 setTimeout(()=>{f.remove();jPage=to;jSub=sub;renderJournal();},180);}
function renderJournal(){if(!jEl)return;if(jPage==='archive'){renderArchive();return;}if(jPage==='keep'){renderKeepsake();return;}const P=jPages();if(!P.includes(jPage)){jPage=P[0];jSub=0;}
 const ribs=jEl.querySelector('.jribs');ribs.innerHTML='';
 P.forEach((p,i)=>{const r=document.createElement('button');r.type='button';r.className='jrib'+(p===jPage?' on':'');r.dataset.page=p;r.style.left=(430+i*52)+'px';
  const q=p[0]==='p'?allRaw().find(o=>o.id===+p.slice(1)):null,lk=p==='cat'?CAT_LOOK:q?lookOf(q):null; // each ribbon: the monster's ribbon color and symbol (the cat: a paw)
  r.style.background=lk?lk.rib:TS.toffee;r.setAttribute('aria-label',p==='cat'?catName():p==='world'?'Out in the world':p==='safe'?'Keep it safe':(q&&q.name)||'Plant');r.appendChild(tsEmo(lk?lk.sym:p==='safe'?'lock':'plane','tssym tsemo'));
  r.addEventListener('click',e=>{e.stopPropagation();jTurn(p);});ribs.appendChild(r);});
 const L=jEl.querySelector('.jl'),R=jEl.querySelector('.jr');L.innerHTML='';R.innerHTML='';R.appendChild(jdiv('jday',[],dayWords())); // today in words, top corner of every page (not the Files: those are keepsakes)
 
 const main=(l,r)=>{if(jPage==='cat')catPages(l,r);else if(jPage==='world')worldPages(l,r);else if(jPage==='safe')keepPages(l,r);else withPlant(+jPage.slice(1),()=>plantPages(l,r));};
 const subs=withMore(relSpreads(jPage),jPage);if(jSub>=subs.length)jSub=0;if(subs[jSub].q!=null&&!raw(subs[jSub].q))jSub=0; /* a spread about someone who isn't here: show the main page, never a blank book */const sp=subs[jSub];
 if(sp.k==='main'){main(L,R);if(spill(R,jPage)){renderJournal();return;}}
 else if(sp.k==='more')morePages(L,R,main,jPage);
 else relPages(L,R,sp);
 // little pixel arrows: flip through this animal's spreads (its main pages, then one per relationship)
 const arrow=(side,to)=>{const a=document.createElement('button');a.type='button';a.className='jarrow '+side;a.setAttribute('aria-label',side==='jprev'?'Back':'Next');a.appendChild(pix(side==='jprev'?'left':'right',3));
  a.addEventListener('click',e=>{e.stopPropagation();jTurn(jPage,to);});(side==='jprev'?L:R).appendChild(a);};
 if(jSub>0)arrow('jprev',jSub-1);if(jSub<subs.length-1)arrow('jnext',jSub+1);
 // inside the back cover (the last page, Keep it safe): which hand carries the carafe (tap to flip). Only there, and that page keeps
 // its bottom strip clear for it (.jback), so the hand never sits on a page's words (Jackie, Nov 17)
 R.classList.toggle('jback',jPage==='safe');
 if(jPage==='safe'){const hand=document.createElement('button');hand.type='button';hand.className='jhand';hand.setAttribute('aria-label',st.leftHand?'Left-handed':'Right-handed');hand.appendChild(pix('hand',3,!!st.leftHand));
 hand.addEventListener('click',e=>{e.stopPropagation();st.leftHand=!st.leftHand;sfx('tick');save();renderJournal();});R.appendChild(hand);}
 // Sloth's note, tucked in until you say yes
 if(st.slothJournal&&slothReady()){const n=document.createElement('button');n.type='button';n.className='jslothnote';n.setAttribute('aria-label','A note from Sloth, PhD');n.appendChild(imgPic(ITEM_ART.envelope,46,31));
  n.addEventListener('click',e=>{e.stopPropagation();slothCard();});R.appendChild(n);}
 if(letterInJournal())letterJournalNote(R);}
/* ON A PHONE (Jackie, Nov 10): the print never shrinks below 14px, so a full page (an adult with titles, charms and every quirk) can be
   too tall. Whatever doesn't fit on the right page moves, whole, to a next spread behind the page arrow, under the same name. */
function spill(R,key){let n=0;const kids=()=>[...R.children].filter(c=>c.classList.contains('jgroup')||c.classList.contains('jrow'));
 while(R.scrollHeight>R.clientHeight+1&&kids().length>1){kids().pop().remove();n++;}jEl.more=jEl.more||{};const changed=(jEl.more[key]||0)!==n;jEl.more[key]=n;return changed;}
function withMore(subs,key){return jEl&&jEl.more&&jEl.more[key]>0?[subs[0],{k:'more'}].concat(subs.slice(1)):subs;}
function morePages(L,R,build,key){const tL=document.createElement('div'),tR=document.createElement('div');build(tL,tR);const n=jEl.more[key]||0;
 const items=[...tR.children].filter(c=>c.classList.contains('jgroup')||c.classList.contains('jrow')).slice(-n);if(tL.firstChild)L.appendChild(tL.firstChild); // the name on top
 for(const it of items)L.appendChild(it);while(L.scrollHeight>L.clientHeight+1&&L.children.length>2)R.prepend(L.lastChild);}
function letterJournalNote(R){const n=document.createElement('button');n.type='button';n.className='jslothnote jletternote';n.setAttribute('aria-label','A letter from Sloth, PhD');n.appendChild(imgPic(ITEM_ART.envelope,46,31));n.addEventListener('click',e=>{e.stopPropagation();openLetter(true);});R.appendChild(n);}
function slothCard(){const old=jEl.querySelector('.jslothask');if(old){old.remove();return;}sfx('paper');
 const c=jdiv('jslothask tsb tsmint',[],null);c.innerHTML='<div>“'+SLOTH_ASK+'”</div>'+tsChoices(SLOTH_CHOICES);tsPop(c); // Sloth's mint paper
 c.querySelector('[data-k=y]').addEventListener('click',e=>{e.stopPropagation();slothYes();renderJournal();c.remove();});
 c.querySelector('[data-k=n]').addEventListener('click',e=>{e.stopPropagation();c.remove();});jEl.querySelector('.jcover').appendChild(c);}

/* ---------- THE FILES (Jackie, Nov 8; called the Archive in code): the desk drawers hold the journals of monsters who have moved out ----------
   The current journals open from the name tags, bottom left. Tapping the drawers opens this over the room in 3 stepped frames: one
   closed, code-drawn book per monster that has moved out. Tap a book for its journal as a read-only keepsake, frozen as of the
   day it left, with a last page "Out in the world". moveOut() is the one way out of the room, whatever ends up sending a monster off. */
// THE WORDS, in one place to edit: the empty drawer's note (one string per paragraph; the first two go on the left page) and the moving-out caption
const ARCHIVE_NOTE=[
 "This drawer is for the journals of monsters who have grown up and moved out. It's empty for now.",
 "A grown monster might ask to go somewhere special. You can say yes, or ask the monster to stay a while longer.",
 "If two grown monsters make a seed together, they head off to live their own lives and leave the little one in your care.",
 "Sometimes Sloth, PhD sends a letter asking to have one back. That's up to you too.",
 "Wherever they go, their journals rest here. Now and then a postcard finds its way home, and Sloth, PhD sends word of anyone staying over."];
const moveOutCaption=n=>n+(n.endsWith('s')?"'":"'s")+' journal is tucked safely in the desk.';
const ARCH_COVERS=[C.wine,C.vio,C.g1,C.navy],ARCH_PER_PAGE=6; // two rows of three a page; more than a spread gets arrows, never a scrollbar
const ARCH_CALM={nap:0,listen:0,over:0,overType:'',grump:0,float:null,walk:null,mv:null,bonkT:0,tidyT:0,spookT:0,nodT:0,dryLv:0,dryRaw:0,witherLv:0,burnLv:0,puddleLv:0,parch:0,glare:0,lightState:'ok',lightBad:0,needs:{thirst:0,hunger:0,attention:0}}; // a keepsake portrait is a happy one
const ARCH_WORLD=['catTrust','catBond','catSeen','catNaps','catName','leftHand']; // what its relationship pages read from the room
let jKeep=null,jArchSub=0; // the archived monster whose keepsake is open; which spread of books to come back to
const jsonCopy=o=>JSON.parse(JSON.stringify(o));
/* a kept journal only ever shows the cat's feelings about that monster and the ones who lived with it, so those are the only ones kept: the
   whole list, one entry for every monster there has ever been, was being copied into every journal, and the save grew faster the longer the game was played */
function archTrim(e){const b=e&&e.world&&e.world.catBond;if(!b)return e;const ids=new Set([e.id,e.snap&&e.snap.id].concat((e.pals||[]).map(x=>x&&x.id)).map(String));for(const k of Object.keys(b))if(!ids.has(String(k)))delete b[k];return e;}
function plantFields(o){const c={};for(const k of Object.keys(o))if(!GLOBAL.has(k)&&k!=='_pos')c[k]=o[k];return Object.assign(jsonCopy(c),jsonCopy(ARCH_CALM));}
/* moveOut(plant or id, where it went, [copies of monsters who left with it]): saves a frozen copy of its journal in st.archive, takes it out of the room, its name tag and its
   ribbon (those read the live plants), and says so. The cat's page stays live. Returns the archive entry. */
function moveOut(p,dest,also=[]){const id=p&&typeof p==='object'?p.id:p,q=allRaw().find(x=>x.id===id&&x.stage>=0);if(!q)return null;
 const world={};for(const k of ARCH_WORLD)if(st[k]!==undefined)world[k]=st[k];
 const e={id,name:q.name||NAMES[q.species],dest:dest||'',day:st.day,snap:plantFields(q),pals:allRaw().filter(x=>x.id!==id&&x.stage>=0).map(plantFields).concat(also),world:jsonCopy(world)};archTrim(e);
 if(READ.has(id))closeStory(true);if(drag.id===id){drag.on=false;drag.down=false;}
 if(st.id!==id)st.others=st.others.filter(x=>x.id!==id);
 else if((st.others||[]).length){swapIn(0);st.others=st.others.filter(x=>x.id!==id);}
 else{for(const k of Object.keys(st))if(!GLOBAL.has(k))delete st[k];const f=fresh();for(const k in f)if(!GLOBAL.has(k))st[k]=f[k];st.id=(st.nextId=(st.nextId||1)+1);} // the last one: an empty room, ready for a new seed
 st.archive=(st.archive||[]).concat(e);ACT=st.id;pickChair();sfx('paper');tell(moveOutCaption(firstName(e.snap)||NAMES[e.snap.species]),{kind:'important',key:'moveout'+id});
 if(jEl)renderJournal();save();return e;}
// runs f with the room as it was the day that monster left: read-only and all in one go, so nothing is ever drawn or saved from it
function withKeepsake(e,f){const live=st,t={};for(const k of Object.keys(live))if(GLOBAL.has(k))t[k]=live[k];
 st=Object.assign(t,jsonCopy(e.world),jsonCopy(e.snap),{others:jsonCopy(e.pals),night:false});try{return f();}finally{st=live;}}
function archiveShell(){jEl=document.createElement('div');jEl.className='screen journal archive';jEl.innerHTML='<div class="jbook"><div class="jribs"></div><div class="jcover jstep"><div class="jpage jstep jl"></div><div class="jpage jstep jr"></div></div><button type="button" class="jclose tsb" aria-label="Close">×</button></div>';
 jEl.addEventListener('click',e=>{if(e.target===jEl)archiveBack();});jEl.querySelector('.jclose').addEventListener('click',e=>{e.stopPropagation();archiveBack();});}
function openArchive(){sfx('paper');closeJournal();jPage='archive';jSub=0;archiveShell();ui.appendChild(jEl);fitBook();renderArchive();archiveSteps();}
// out of a keepsake goes back to the drawer; out of the drawer closes it
function archiveBack(){if(jPage==='keep'){jKeep=null;jTurn('archive',jArchSub);return;}closeJournal();}
// the drawer opens in 3 stepped frames: the book comes up out of the drawers, no fade
function archiveSteps(){if(tsCalm())return;const el=jEl,b=el.querySelector('.jbook'),k=el.bookK||1,c=cv.getBoundingClientRect(),r=el.getBoundingClientRect(),dx=c.left+(DRAWERS.x+DRAWERS.w/2)*S-(r.left+r.width/2),dy=c.top+(DRAWERS.y+DRAWERS.h/2)*S-(r.top+r.height/2);
 const step=s=>{if(el===jEl)b.style.transform=`translate(calc(-50% + ${Math.round(dx*(1-s))}px),calc(-50% + ${Math.round(dy*(1-s))}px)) scale(${k*s})`;};
 step(.3);setTimeout(()=>step(.65),80);setTimeout(()=>{if(el===jEl)fitBook();},160);}
function jFlip(side,to){const a=document.createElement('button');a.type='button';a.className='jarrow '+side;a.setAttribute('aria-label',side==='jprev'?'Back':'Next');a.appendChild(pix(side==='jprev'?'left':'right',3));
 a.addEventListener('click',e=>{e.stopPropagation();jTurn(jPage,to);});jEl.querySelector(side==='jprev'?'.jl':'.jr').appendChild(a);}
function jClearPages(){const L=jEl.querySelector('.jl'),R=jEl.querySelector('.jr');L.innerHTML='';R.innerHTML='';jEl.querySelector('.jribs').innerHTML='';return [L,R];}
function renderArchive(){const [L,R]=jClearPages(),past=st.archive||[],n=ARCH_PER_PAGE;L.appendChild(jdiv('jname',[],'Files'));
 if(!past.length){ARCHIVE_NOTE.forEach((t,i)=>(i<2?L:R).appendChild(tsKeepName(jdiv('jarchnote',[],t))));R.firstChild.classList.add('jarchtop');
  while(R.scrollHeight>R.clientHeight+1&&R.children.length>1&&L.scrollHeight<=L.clientHeight){const m=R.firstChild;m.classList.remove('jarchtop');L.appendChild(m);R.firstChild.classList.add('jarchtop');if(L.scrollHeight>L.clientHeight+1){R.prepend(m);break;}} // the bigger phone print can need the room: never cut a word off
  return;}
 const last=Math.ceil(past.length/(2*n))-1;if(jSub>last)jSub=last;const shown=past.slice(jSub*2*n,(jSub+1)*2*n);
 L.appendChild(jdiv('jshelf',shown.slice(0,n).map(archiveBook)));if(shown.length>n)R.appendChild(jdiv('jshelf jarchtop',shown.slice(n).map(archiveBook)));
 if(jSub>0)jFlip('jprev',jSub-1);if(jSub<last)jFlip('jnext',jSub+1);}
function archiveBook(e){const b=document.createElement('button');b.type='button';b.className='jarchbook jstep';b.dataset.id=e.id;b.style.background=ARCH_COVERS[(st.archive||[]).indexOf(e)%ARCH_COVERS.length];b.setAttribute('aria-label',e.name+"'s journal");
 b.appendChild(jdiv('jarchlabel',[jdiv('jarchpic',[withKeepsake(e,()=>plantPortrait(e.id,58,58))]),tsNamify(jdiv('jarchname',[],e.name))]));
 b.addEventListener('click',ev=>{ev.stopPropagation();jKeep=e;jArchSub=jSub;jTurn('keep',0);});return b;}
const NUM_ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],NUM_TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWords(n){if(n<20)return NUM_ONES[n];if(n<100)return NUM_TENS[Math.floor(n/10)]+(n%10?'-'+NUM_ONES[n%10]:'');if(n<1000)return NUM_ONES[Math.floor(n/100)]+' hundred'+(n%100?' and '+numWords(n%100):'');return numWords(Math.floor(n/1000))+' thousand'+(n%1000?' '+numWords(n%1000):'');}
function outPages(L,R,e){L.appendChild(jdiv('jname',[],'Out in the world'));if(e.dest)L.appendChild(jdiv('jborn jwent',[],e.dest));L.appendChild(jdiv('jborn',[],'Moved out on day '+numWords(e.day)));
 R.appendChild(jdiv('jgroup',[jlabel('Postcards'),jdiv('jicons',[jdiv('jblank jpostcard')])]));}
function renderKeepsake(){const e=jKeep;if(!e){jPage='archive';renderArchive();return;}const [L,R]=jClearPages();let count=1;
 let again=false;withKeepsake(e,()=>{const key='k'+e.id,subs=withMore(relSpreads('p'+e.id),key);count=subs.length+1;if(jSub>=count)jSub=0;const sp=subs[jSub];
  if(!sp)outPages(L,R,e);else if(sp.k==='main'){plantPages(L,R);again=spill(R,key);}else if(sp.k==='more')morePages(L,R,plantPages,key);else relPages(L,R,sp);});
 if(again){renderKeepsake();return;}
 if(jSub>0)jFlip('jprev',jSub-1);if(jSub<count-1)jFlip('jnext',jSub+1);}

/* ---------- a plant's pages ---------- */
function plantPages(L,R){
 const id=st.id,steps=ageSprites(),at=ageStep();
 L.appendChild(nameTag(id)); // its name on top (tap to name it, even as a seed); the species small underneath
 if(st.name)L.appendChild(jdiv('jspecies',[],NAMES[st.species]));
 L.appendChild(jdiv('jportrait',[plantPortrait(id,240,176)])); // a touch smaller (was 196) to make room for the growth line
 const p=GROW_FOR[st.stage]?clamp((st.timer||0)/GROW_FOR[st.stage],0,1):0;
 L.appendChild(jdiv('jgrowth',steps.map((im,i)=>silhouette(im,34,i<=at?1:i===at+1?p:0))));
 L.appendChild(jdiv('jgrowline',[],growLine()));
 const gw=grewLine();if(gw)L.appendChild(jdiv('jstamp jgrew',[],gw)); // its latest grow-up, in words (js/growup.js)
 L.appendChild(jdiv('jborn',[],bornLine()));
 // likes: its light, and the last treat it loved (blank until then)
 // in words, not small pictures: one picture alone did not say what it stood for (Jackie, Dec 2: "the things under 'Likes' etc and areas where emojis are too vague as singular signifiers should be text instead")
 const favT=st.fav&&SNACKS.concat(MASH).find(t=>t.id===st.fav),LIKE_LIGHT={sun:'Sunshine',shade:'Shade',night:'The dark'};
 const likes=jdiv('jrow',[jdiv('jgroup',[jlabel('Likes'),jdiv('jstamps jlikes',[jdiv('jstamp',[],LIKE_LIGHT[st.pref]||LIKE_LIGHT.night)].concat(favT?[jdiv('jstamp',[],favT.name)]:[]))])]);
 // friends: a tiny portrait of the other plant with a heart or a squiggle, or nothing
 const pals=allRaw().filter(q=>q.id!==id&&q.stage>=4).map(q=>({q,r:rel(st,q)})).filter(o=>o.r==='friends'||o.r==='bicker');
 if(pals.length)likes.appendChild(jdiv('jgroup',[jlabel('Friends'),jdiv('jicons',pals.flatMap(o=>[jdiv('jpal',[plantPortrait(o.q.id,44,48)]),jdiv('jstamp',[],o.r==='friends'?'Best friends':'Bickers')]))]));
 R.appendChild(likes);
 const titles=(st.titles||[]).filter(t=>TITLES[t]);
 if(titles.length)R.appendChild(jdiv('jgroup',[jlabel('Titles'),jdiv('jstamps',titles.map(t=>jdiv('jstamp jtitle',[],TITLES[t])))]));
 const charms=(st.traits||[]).filter(t=>TOPPER_IMG[t]),worn=wornCharm();
 if(charms.length){const row=jdiv('jstickers',charms.map(t=>{const b=document.createElement('button');b.type='button';b.className='jcharm'+(t===worn?' worn':'');b.dataset.trait=t;b.setAttribute('aria-label',t);b.appendChild(imgPic(TOPPER_IMG[t],38,38));
   if(jKeep)b.disabled=true;else b.addEventListener('click',e=>{e.stopPropagation();st.wear=wornCharm()===t?'none':t;sfx('pop');save();renderJournal();});return b;}));
  R.appendChild(jdiv('jgroup',[jlabel('Charms'),row]));}
 const seen=st.quirks||{};
 R.appendChild(jdiv('jgroup',[jlabel('Quirks'),jdiv('jstamps jquirks',Object.keys(QUIRK_SHORT).map(k=>seen[k]?jdiv('jstamp',[],QUIRK_SHORT[k]):jdiv('jstamp jfaint',[],'not seen yet')))]));}

// tap the name to type a new one (16 letters at most); cleared = it keeps its old name
function nameTag(id){if(jKeep)return tsNamify(jdiv('jname',[],st.name||NAMES[st.species])); // a keepsake is read-only
 const b=document.createElement('button');b.type='button';b.className='jname jrename';b.textContent=st.name||NAMES[st.species];b.setAttribute('aria-label',st.name?'Rename '+st.name:'Name it'); // no name yet (a seed or sprout): it shows the species, and a tap names it
 b.addEventListener('click',e=>{e.stopPropagation();const old=st.name,inp=document.createElement('input');inp.className='jname jnameinput';inp.maxLength=16;inp.value=old||'';inp.setAttribute('aria-label','Name');
  let done=false;const finish=()=>{if(done)return;done=true;const v=inp.value.replace(/\s+/g,' ').trim().slice(0,16);
   withPlant(id,()=>{if(v)st.name=v;else if(old)tell('Back to '+old+'.',{kind:'info'});});sfx('tick');save();renderJournal();};
  inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')finish();if(ev.key==='Escape'){inp.value=old;finish();}});
  inp.addEventListener('blur',finish);inp.addEventListener('click',ev=>ev.stopPropagation());b.replaceWith(inp);inp.focus();inp.select();});
 return tsNamify(b);}

function catNameTag(){const b=document.createElement('button');b.type='button';b.className='jname jrename';b.textContent=catName();b.setAttribute('aria-label','Rename '+catName());
 b.addEventListener('click',e=>{e.stopPropagation();const old=catName(),inp=document.createElement('input');inp.className='jname jnameinput';inp.maxLength=16;inp.value=old;inp.setAttribute('aria-label','Name');
  let done=false;const finish=()=>{if(done)return;done=true;const v=inp.value.replace(/\s+/g,' ').trim().slice(0,16);if(v)st.catName=v;else tell('Back to '+old+'.',{kind:'info'});sfx('tick');save();renderJournal();};
  inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')finish();if(ev.key==='Escape'){inp.value=old;finish();}});
  inp.addEventListener('blur',finish);inp.addEventListener('click',ev=>ev.stopPropagation());b.replaceWith(inp);inp.focus();inp.select();});
 return tsNamify(b);}

/* ---------- the cat's pages ---------- */
function catPages(L,R){
 const tr=catTrust(),paws=1+[TRUST_SHY,TRUST_FOND,TRUST_BFF].filter(t=>tr>=t).length;
 L.appendChild(catNameTag()); // his name (tap to rename)
 const f=CATF.loaf1&&ok(CATF.loaf1)?CATF.loaf1:CATF.sit1;
 L.appendChild(jdiv('jportrait',[imgPic(f,220,170)]));
 /* the rating says what it is (Jackie, Dec 2: "the rating under the cat should be more clear idk that it is"): a line of words over it, four paws with the ones not yet earned shown faint, and the level in words under it. It was a hand and a few paws with no words. */
 L.appendChild(jdiv('jdetail jtrusthead',[],'How much '+catName()+' trusts you'));
 L.appendChild(jdiv('jpaws',Array.from({length:4},(_,i)=>{const e=pix('paw',5);if(i>=paws)e.classList.add('jpawoff');return e;})));
 L.appendChild(jdiv('jdetail',[],['Still shy','Lets you pet','Fond of you','Adores you'][paws-1]));
 const pals=allRaw().filter(q=>q.stage>=0).map(q=>({q,m:catMark(q.id)})).filter(o=>o.m); // each monster: a heart if he naps by it, a squiggle if it spooks him
 if(pals.length)R.appendChild(jdiv('jgroup',[jlabel('Friends'),jdiv('jicons',pals.flatMap(o=>[jdiv('jpal',[plantPortrait(o.q.id,44,48)]),jdiv('jstamp',[],o.m==='heart'?'Naps close by':'Wary of each other')]))]));
 const naps=Object.entries(st.catNaps||{}).filter(([k,n])=>n>0&&NAP_SPOTS.includes(k)).sort((a,b)=>b[1]-a[1]).slice(0,1); /* one favourite, the spot napped in most (Jackie, Dec 2: "the cat should only have one favorite spot to nap"); it showed the top three */
 if(naps.length)R.appendChild(jdiv('jgroup',[jlabel('Favorite nap'),jdiv('jicons',naps.flatMap(([k])=>[pix(k,5),jdiv('jnapname',[],NAP_NAME[k])]))]));
 const seen=st.catSeen||{};
 R.appendChild(jdiv('jgroup',[jlabel('Quirks'),jdiv('jstamps jquirks',Object.keys(CAT_QUIRKS).map(k=>seen[k]?jdiv('jstamp',[],CAT_QUIRKS[k]):jdiv('jstamp jfaint',[],'not seen yet')))]));}

/* ---------- RELATIONSHIPS (Jackie, Nov 7): each one gets its own spread ----------
   A monster: it & you, it & the other monster, it & the cat.  The cat: the cat & you, the cat & each monster.
   Left page: the two of them side by side (a heart, a squiggle or a little hand between) and a fun detail or two.
   Right page: milestones as stamps that fill in when they happen (faint until then). No numbers. */
function relSpreads(page){if(page==='world'||page==='safe')return [{k:'main'}];const P=allRaw().filter(q=>q.stage>=0);
 if(page==='cat')return [{k:'main'},{k:'catyou'}].concat(P.map(q=>({k:'catpl',q:q.id})));
 const id=+page.slice(1);return [{k:'main'},{k:'you',q:id}].concat(P.filter(o=>o.id!==id).map(o=>({k:'pair',q:id,o:o.id}))).concat([{k:'cat',q:id}]);}
const raw=id=>allRaw().find(q=>q.id===id);
const msOf=(q,k)=>!!(q&&q.ms&&q.ms[k]);
const readMost=q=>{const c=q.cnt||{};let best=null,bn=0;for(const b of BOOKS){const n=c['read_'+b.id]||0;if(n>bn){bn=n;best=b.id;}}return best;};
function relMilestones(sp){const q=raw(sp.q),o=raw(sp.o),cb=q?((st.catBond||{})[q.id]||{}):{},cs=st.catSeen||{},tr=catTrust(),c=(q&&q.cnt)||{};
 if(sp.k==='you')return [['First hello',q.stage>=4],['First pet',(c.pets||0)>0],['First treat',(c.treats||0)>0],['First story',!!readMost(q)],['A favorite treat',!!q.fav],['Right on time',msOf(q,'routine')],['A title',(q.titles||[]).length>0],['All grown up',q.stage>=8]];
 if(sp.k==='pair')return [['Met',q.stage>=4&&o.stage>=4],['First bicker',msOf(q,'bicker:'+o.id)],['Made up',msOf(q,'madeup:'+o.id)],['Cheered up',msOf(q,'share:'+o.id)||msOf(o,'share:'+q.id)],['Friends',rel(q,o)==='friends'||msOf(q,'friends:'+o.id)]];
 if(sp.k==='cat'||sp.k==='catpl')return [['First sniff hello',(cb.bond||0)+(cb.hmph||0)>0||!!(q.quirks||{}).catfriend],['Napped nearby',(cb.bond||0)>0],['Cat buddy',!!(q.quirks||{}).catfriend],['Spooky face',(cb.hmph||0)>0]];
 return [['First sniff',!!cs.sniff],['First purr',!!cs.purr],['Lets you pet',tr>=TRUST_SHY],['Naps by your monster',tr>=TRUST_FOND],['Adores you',tr>=TRUST_BFF]];}
function catPic(w,h){const f=CATF.loaf1&&ok(CATF.loaf1)?CATF.loaf1:CATF.sit1;return imgPic(f,w,h);}
function relPages(L,R,sp){const q=raw(sp.q),o=raw(sp.o),cb=q?((st.catBond||{})[q.id]||{}):{},paws=1+[TRUST_SHY,TRUST_FOND,TRUST_BFF].filter(t=>catTrust()>=t).length;
 const nm=x=>firstName(x)||NAMES[x.species],you=()=>jdiv('jyou',[pix('hand',6,!!st.leftHand)]);
 let title,a,b,mark,details=[];
 if(sp.k==='you'){title=nm(q)+' & you';a=plantPortrait(q.id,118,130);b=you();mark=pix('heart',5);
  if(q.fav)details.push(jdiv('jgroup',[jlabel('Favorite treat'),jdiv('jicons',[imgPic(TREAT_IMG[q.fav],40,40)])]));
  const rb=readMost(q);if(rb)details.push(jdiv('jgroup',[jlabel('Favorite story'),jdiv('jicons',[bookPix(rb,4)])]));}
 else if(sp.k==='pair'){const r=rel(q,o);title=nm(q)+' & '+nm(o);a=plantPortrait(q.id,118,130);b=plantPortrait(o.id,118,130);mark=r==='friends'?pix('heart',5):r==='bicker'?pix('squiggle',5):null;
  details.push(jdiv('jdetail',[],r==='friends'?'Best friends':r==='bicker'?'Bicker, then make up':'Getting to know each other'));}
 else if(sp.k==='cat'||sp.k==='catpl'){const m=catMark(q.id);title=sp.k==='cat'?nm(q)+' & '+catName():catName()+' & '+nm(q);a=sp.k==='cat'?plantPortrait(q.id,118,130):catPic(118,92);b=sp.k==='cat'?catPic(118,92):plantPortrait(q.id,118,130);mark=m?pix(m,5):null;
  details.push(jdiv('jdetail',[],m==='heart'?'Naps close by':m==='squiggle'?'Keeps an eye on each other':'Still sniffing around'));}
 else{title=catName()+' & you';a=catPic(118,92);b=you();mark=pix('heart',5);
  details.push(jdiv('jdetail',[],['Still shy','Lets you pet','Fond of you','Adores you'][paws-1]));details.push(jdiv('jpaws',Array.from({length:paws},()=>pix('paw',4))));
  const nap=Object.entries(st.catNaps||{}).filter(([k,n])=>n>0&&NAP_SPOTS.includes(k)).sort((x,y)=>y[1]-x[1])[0];if(nap)details.push(jdiv('jgroup',[jlabel('Favorite nap'),jdiv('jicons',[pix(nap[0],5),jdiv('jnapname',[],NAP_NAME[nap[0]])])]));}
 L.appendChild(tsNamify(jdiv('jname',[],title)));
 L.appendChild(jdiv('jpair',[jdiv('jpairpic',[a]),mark?jdiv('jpairmark',[mark]):jdiv('jpairmark'),jdiv('jpairpic',[b])]));
 L.appendChild(jdiv('jdetails',details)); // the fun details, side by side
 R.appendChild(jdiv('jgroup',[jlabel('Milestones'),jdiv('jstamps jmiles',relMilestones(sp).map(([t,done])=>done?jdiv('jstamp',[],t):jdiv('jstamp jfaint',[],t)))]));}

/* ---------- out in the world (hidden until it has something) ---------- */
function worldPages(L,R){L.appendChild(jdiv('jname',[],'Out in the world'));for(const it of worldItems())R.appendChild(jdiv('jgroup',[jlabel(it.label||'')]));}

/* FILES SIGN (Jackie, Nov 8; replaces the Nov 4 JOURNAL plate, which was too small to notice; the word was ARCHIVE until Nov 10,
   now FILES so the letters can be bigger): a sign in the SNACKS sign's shape (clipped corners) in the text style's brass
   (brass face, dark brass letters, toffee rim, cocoa outline; Nov 10) set over the top drawer's knob. Drawn in code from the room palette on whole pixels (2 room units each); the five
   letters are 8 pixels tall with 2-pixel stems, as big as the plate allows with the plate filling most of the drawer face. It never
   glows, blinks or bounces; it moves only with the drawers' idle wiggle. Lit like the wood around it: the drawer's color in the
   current room picture (time of day, lamps, curtains) against the daytime picture shades it, so it darkens at night and warms
   under the desk lamp. Tapping it is tapping the drawers: the files open. */
const PLACARD={x:1093,y:576,u:2}; // top-left of the sign and its pixel size: centered on the top drawer (face x 1084-1170, y 566-600), over its knob; its light is read from the plain bottom panel at 1097,704
const PFONT={F:['######','##....','##....','#####.','##....','##....','##....','##....'],I:['####','.##.','.##.','.##.','.##.','.##.','.##.','####'],
 L:['##....','##....','##....','##....','##....','##....','##....','######'],E:['######','##....','##....','#####.','##....','##....','##....','######'],
 S:['.#####','##....','##....','.####.','....##','....##','....##','#####.']};
const PLATE=(()=>{const t='FILES',tw=[...t].reduce((n,ch)=>n+PFONT[ch][0].length+1,-1),w=tw+6,h=PFONT[t[0]].length+6,rows=[];
  const ink=new Set();let cx=3;for(const ch of t){PFONT[ch].forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='#')ink.add((cx+i)+','+(3+j));}));cx+=PFONT[ch][0].length+1;}
  for(let j=0;j<h;j++){let r='';for(let i=0;i<w;i++){const dx=Math.min(i,w-1-i),dy=Math.min(j,h-1-j),d=dx+dy;
    r+=d<2?'.':(d===2||dx===0||dy===0)?'o':(d===3||dx===1||dy===1)?'h':ink.has(i+','+j)?'t':'b';}rows.push(r);}return rows;})();
const PCOL={o:TS.ink,h:TS.toffee,b:TS.brass,t:TS.brassInk}; // the text style's brass plate (Jackie, Nov 10): cocoa outline, toffee rim, brass face, dark brass letters
let placardCv=null,placardKey='',placardRef=null;
function panelAvg(src,sx,sy){const c=document.createElement('canvas');c.width=60;c.height=12;const x=c.getContext('2d');x.drawImage(src,sx,sy,60,12,0,0,60,12);const d=x.getImageData(0,0,60,12).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];}const n=d.length/4;return [r/n,gg/n,b/n];}
function drawPlacard(key){const dayNow=sceneDay();if(!dayNow)return;
 if(key!==placardKey){placardKey=key;placardRef=placardRef||panelAvg(dayNow,1100,668);const cur=panelAvg(cv,1100,668);
  const f=[0,1,2].map(i=>clamp(cur[i]/Math.max(1,placardRef[i]),0,1)),u=PLACARD.u,c=document.createElement('canvas');c.width=PLATE[0].length*u;c.height=PLATE.length*u;const x=c.getContext('2d');
  PLATE.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='.')return;x.fillStyle=PCOL[ch];x.fillRect(i*u,j*u,u,u);}));
  x.globalCompositeOperation='multiply';x.fillStyle=`rgb(${Math.round(f[0]*255)},${Math.round(f[1]*255)},${Math.round(f[2]*255)})`;x.fillRect(0,0,c.width,c.height); // lit like the panel
  x.globalCompositeOperation='source-over';PLATE.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='.')x.clearRect(i*u,j*u,u,u);}));placardCv=c;} // the rounded corners stay see-through
 const io=idleOn&&idleOn.it.n==='desk drawers (journal)'?idleOffset(performance.now()):0; // moves with the drawers' idle wiggle, nothing else
 g.drawImage(placardCv,PLACARD.x+io,PLACARD.y);}

function logEv(t){st.log=(st.log||[]).concat(t).slice(-6);}
function met(n){st.met[n]=1;st.hint[n]=(st.hint[n]||0)+1;nudgeSun();}

;/* ======== js/cratesdb.js ======== */
'use strict';
/* What the sampler keeps on purpose (Jackie, Nov 16), shared by sampler.html and the radio (js/radio.js).
   It lives in this site's own storage on the phone (IndexedDB 'mp-crates'), never in the game's save. Stores:
   work    - the one work in progress, key 'wip': the pads (sound, title, pitch), tempo, bars, LOCK and the loop
   songs   - finished songs: {id, n, name, made, bpm, bars, secs, radio}; radio = sent to the radio
   songpcm - each song played out, ready for the radio: {id, sr, pcm (Int16)}; kept apart so listing songs stays light
   beats, pads - beats saved the first way (Nov 16, before work in progress); still listed, so nothing saved is lost */
let cratesP=null;
function cratesDB(){return cratesP||(cratesP=new Promise((ok,no)=>{let r;try{r=indexedDB.open('mp-crates',2)}catch(e){cratesP=null;return no(e)}
  r.onupgradeneeded=()=>{const d=r.result;
    for(const [n,o] of [['beats',{keyPath:'id',autoIncrement:true}],['pads',{keyPath:'id'}],['work',{}],['songs',{keyPath:'id',autoIncrement:true}],['songpcm',{keyPath:'id'}]])
      if(!d.objectStoreNames.contains(n))d.createObjectStore(n,o)};
  r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>{cratesP=null;no(r.error)}}))}
function cratesTx(stores,mode,fn){return cratesDB().then(db=>new Promise((ok,no)=>{const tx=db.transaction(stores,mode);let out;
  fn(tx,v=>out=v);tx.oncomplete=()=>ok(out);tx.onerror=tx.onabort=()=>no(tx.error)}))}
function cratesAll(store){return cratesTx([store],'readonly',(tx,put)=>{const r=tx.objectStore(store).getAll();r.onsuccess=()=>put(r.result||[])})}
function cratesGet(store,key){return cratesTx([store],'readonly',(tx,put)=>{const r=tx.objectStore(store).get(key);r.onsuccess=()=>put(r.result)})}
// Int16 sound back into something Web Audio plays; no audio context needed
function cratesBuf(pcm,sr,ac){const b=typeof AudioBuffer==='function'?new AudioBuffer({length:Math.max(1,pcm.length),sampleRate:sr,numberOfChannels:1}):ac.createBuffer(1,Math.max(1,pcm.length),sr);
  const o=b.getChannelData(0);for(let k=0;k<pcm.length;k++)o[k]=pcm[k]/32768;return b}
function cratesI16(f,gain=1){const o=new Int16Array(f.length);for(let k=0;k<f.length;k++){const v=Math.max(-1,Math.min(1,f[k]*gain));o[k]=v<0?v*32768:v*32767}return o}

;/* ======== js/radio.js ======== */
'use strict';
/* The radio on the desk (Jackie, Nov 16). Tap it: it switches on and its dial opens. Two bands:
   CRATES: old records that are free for everyone (the same library as the sampler: digitized 78s published 101 or more
     years ago), and now and then one of the songs you finished in the sampler and sent to the radio. Your song gets a
     caption, and the monsters bop along. The songs come from js/cratesdb.js.
   WORLD: 71 live stations Jackie asked for (cool, weird, arty, underground or just fun, Art Bell reruns and UFO talk, a lot
     from Asia, Africa, the Middle East and Central Asia, plus jazz, folk, tango, fado, classical and lo-fi), hand-picked and checked, laid along the dial west to east, Seattle to
     New Caledonia, then the ones that live only online. Drag the dial or
     tap the arrows; between stations you hear a real recording of a radio being tuned (sounds/tune.m4a). Live radio is
     only for listening: it never goes into the sampler or the crates.
   Everything is streamed, never downloaded whole. The band and the station are remembered (localStorage 'mp-radio').
   Off when the game starts; quiet while the sampler is open. */
const RADIO={x:1073,y:478,w:124,h:64}; // the same box as the 'radio' fidget in js/fidgets.js
const RADIO_VOL=.55,RADIO_MINE=.35; // how loud; the chance one of your songs is next (it comes after two records at the latest)
const radio={on:false,el:null,src:null,gain:null,tok:0,since:0,last:null,fails:0,hold:false,band:'world',wi:0,panel:null,hiss:null,pre:[null,null,null,null,null]};
try{const r=JSON.parse(localStorage.getItem('mp-radio')||'{}');radio.chose=r.chose?1:0;if(r.chose&&r.band==='crates')radio.band='crates'; /* the real radio is what you get first (Jackie, Nov 27: "i want the radio to be the default (as radio not world)"); the Crates only if you have chosen them since */if(r.wi>=0)radio.wi=r.wi;if(Array.isArray(r.pre))radio.pre=[0,1,2,3,4].map(k=>r.pre[k]||null)}catch(e){}
function radioKeep(){try{localStorage.setItem('mp-radio',JSON.stringify({band:radio.band,wi:radio.wi,pre:radio.pre,chose:radio.chose||0}))}catch(e){}}
function radioTap(){if(radio.panel){radioPanelClose();return}if(!radio.on)radioOn(true);radioPanel()}
function radioOn(quiet){if(!AC)audioInit();radio.on=true;radio.fails=0;wakeOn();if(!quiet)tell('The radio is on.',{kind:'info',key:'radioOn'});if(radio.band==='world')worldPlay(radio.wi);else radioNext();radioPanelShow()}
function radioOff(said){radio.on=false;radio.tok++;radioStop();hissStop();wakeOff();radioPanelShow();if(said)tell('The radio is off.',{kind:'info',key:'radioOff'})}
function radioStop(){
  if(radio.el){try{radio.el.onended=radio.el.onerror=null;radio.el.pause();radio.el.removeAttribute('src');radio.el.load()}catch(e){}}
  if(radio.src){try{radio.src.onended=null;radio.src.stop()}catch(e){}radio.src=null}}
async function radioNext(){
  if(!radio.on)return;if(radio.band==='world')return worldPlay(radio.wi);const tok=++radio.tok;radioStop();
  let songs=[];try{songs=(await cratesAll('songs')).filter(s=>s.radio)}catch(e){}
  if(tok!==radio.tok)return;
  if(songs.length&&(radio.since>=2||Math.random()<RADIO_MINE)&&await radioSong(songs,tok))return;
  if(tok!==radio.tok)return;
  if(await radioRecord(tok))return;
  if(tok!==radio.tok)return;
  if(songs.length&&await radioSong(songs,tok))return; // no internet: your songs only
  if(tok!==radio.tok)return;
  tell('Only static. The radio needs the internet, or a song you made in the sampler.',{kind:'info',key:'radioStatic'});radioOff(false)}
// one of your songs, played from the phone's storage
async function radioSong(songs,tok){
  try{const pick=songs.length>1?songs.filter(s=>s.id!==radio.last):songs,m=pick[Math.floor(Math.random()*pick.length)];
    const d=await cratesGet('songpcm',m.id);if(!d||tok!==radio.tok||!AC)return false;
    if(AC.state!=='running')AC.resume();
    const n=AC.createBufferSource(),gn=AC.createGain();n.buffer=cratesBuf(d.pcm,d.sr,AC);gn.gain.value=RADIO_VOL*1.4;n.connect(gn).connect(AC.destination);n.start();
    radio.src=n;radio.last=m.id;radio.since=0;n.onended=()=>{if(radio.src===n){radio.src=null;radioNext()}};
    radioCheer(m);radioPanelShow(m.name+', by you!');return true}catch(e){return false}}
function radioCheer(m){
  const n=plantCount(),one=n===1?firstName():'';
  tell('On the radio: '+m.name+', by you! '+(n===0?'':n===1?one+' bops along.':'Everyone bops along.'),{kind:'important',key:'onAir'+m.id});
  try{eachPlant(()=>{if(st.stage<0)return;const b=plantBox();burst('heart',b.x+b.w/2,b.y-20,2)});plantBoing(0)}catch(e){}}
// an old record from the library, streamed
const RADIO_CUT=new Date().getFullYear()-101; // US sound recordings are public domain 100 years after publication, on the following 1 January
async function radioRecord(tok){
  for(let tries=0;tries<3;tries++){
    try{const q=['mediatype:audio','collection:(georgeblood OR edison-recordings OR 78rpm_bostonpubliclibrary)','year:[1880 TO '+RADIO_CUT+']','NOT access-restricted-item:true'].join(' AND ');
      const u=new URLSearchParams({q,rows:50,page:1+Math.floor(Math.random()*20),output:'json'});['identifier','title','year'].forEach(f=>u.append('fl[]',f));u.append('sort[]','downloads desc');
      const docs=((await (await fetch('https://archive.org/advancedsearch.php?'+u)).json()).response||{}).docs||[];if(tok!==radio.tok)return true;
      const it=docs[Math.floor(Math.random()*docs.length)];if(!it)continue;
      const md=await (await fetch('https://archive.org/metadata/'+encodeURIComponent(it.identifier))).json();if(tok!==radio.tok)return true;
      const f=(md.files||[]).filter(f=>!f.private&&f.name&&/mp3/i.test(f.format||'')).sort((a,b)=>a.name.includes('/')-b.name.includes('/'))[0];if(!f)continue;
      if(!radio.el){radio.el=new Audio();radio.el.setAttribute('playsinline','');radio.el.preload='none'}
      const a=radio.el;a.volume=RADIO_VOL;a.src='https://archive.org/download/'+encodeURIComponent(it.identifier)+'/'+f.name.split('/').map(encodeURIComponent).join('/');
      a.onended=()=>{radio.since++;radioNext()};a.onerror=()=>{if(++radio.fails<4)setTimeout(()=>radioNext(),1200);else radioOff(false)};
      await a.play();radio.fails=0;
      const t=String(it.title||'').trim();if(t)tell('The radio plays “'+t.slice(0,60)+'”'+(it.year?' ('+it.year+')':'')+'.',{kind:'ambient'});
      radioPanelShow('“'+(t||'An old record').slice(0,48)+'”'+(it.year?' ('+it.year+')':''));return true}catch(e){if(e instanceof TypeError||e.name==='NotAllowedError')return false}}
  return false}
// quiet while the sampler is open, and while the game is in the background
function radioHold(on){if(on){radioPanelClose();radio.hold=radio.on;if(radio.on)radioOff(false)}else if(radio.hold){radio.hold=false;radioOn(true)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&radio.on)wakeOn();if(radio.el&&radio.on&&!radio.src){if(document.hidden)radio.el.pause();else radio.el.play().catch(()=>{})}});
// the screen stays awake while the radio is on (Jackie, Nov 16: Garry's phone went to sleep and the music stopped). Uses the
// browser's Screen Wake Lock where it has one (iPhone Safari 16.4 and up, Chrome on Android); elsewhere nothing changes.
// The phone lets go of it by itself whenever the game is in the background, so it is asked for again on coming back.
let WAKE=null;
async function wakeOn(){if(WAKE||!radio.on||document.hidden||!navigator.wakeLock)return;try{const w=await navigator.wakeLock.request('screen');if(!radio.on){w.release().catch(()=>{});return}WAKE=w;w.addEventListener('release',()=>{if(WAKE===w)WAKE=null})}catch(e){}}
function wakeOff(){const w=WAKE;WAKE=null;if(w)w.release().catch(()=>{})}

/* ---------- WORLD: live stations ----------
   n name, k what it plays, p where, u the stream (https, plain MP3 or AAC so it plays everywhere), g its type, c its country.
   The dial runs by type and then by country, A to Z (Jackie, Nov 25: "radio station order by type (talk, misc, and music) and
   country"): talk first, then stations that play a bit of everything, then music; the ones that live only online come last in
   their type. Until then it ran west to east round the world. All checked Nov 16, in a browser too
   (SomaFM was left out: it refuses to stream to web pages). The two Art Bell reruns come from an unofficial relay that
   may vanish (Jackie: keep it, just skip it if it disappears; a dead station already skips to the next).
   One station for each city, and one for each kind of music from a place (Jackie, Nov 25: "only one per city to kind of narrow things
   down and maybe only one classical and like one argentinian music"): where two shared a city, or a country and a kind, one was dropped.
   Freeform and DJ stations talk between records now and then, and anything can come on: that's the fun of them. */
const WORLD=[
 {n:'ROKit Radio Science Fiction',k:'Old sci-fi radio plays',p:'UK',u:'https://streaming05.liveboxstream.uk/proxy/roksta12/stream',g:'talk',c:'UK'},
 {n:'Coast to Coast AM',k:'Reruns of Art Bell\'s call-in show about aliens and ghosts',p:'From the high desert',u:'https://radio.dopebeat.xyz/C2C',g:'talk',c:'USA'},
 {n:'Montez Press Radio: The Sounded Word',k:'Sound and poetry',p:'New York, USA',u:'https://stream.montezpress.com/icecast/reading-and-poetry-the-sounded-word',g:'talk',c:'USA'},
 {n:'Radio Helsinki',k:'Free community radio',p:'Graz, Austria',u:'https://live.helsinki.at:8088/live160.mp3',g:'misc',c:'Austria'},
 {n:'Kiosk Radio',k:'DJs broadcasting from a park kiosk',p:'Brussels, Belgium',u:'https://kioskradiobxl.out.airtime.pro/kioskradiobxl_b',g:'misc',c:'Belgium'},
 {n:'LYL Radio',k:'Underground and odd',p:'Lyon, France',u:'https://icecast.lyl.live/live',g:'misc',c:'France'},
 {n:'FIP',k:'Many kinds of music',p:'Paris, France',u:'https://icecast.radiofrance.fr/fip-hifi.aac',g:'misc',c:'France'},
 {n:'Radio Meuh',k:'Groovy and eclectic',p:'The French Alps',u:'https://radiomeuh2.ice.infomaniak.ch/radiomeuh2-128.mp3',g:'misc',c:'France'},
 {n:'Mutant Radio',k:'Underground',p:'Tbilisi, Georgia',u:'https://listen.radioking.com/radio/282820/stream/328621',g:'misc',c:'Georgia'},
 {n:'Cashmere Radio',k:'Experimental',p:'Berlin, Germany',u:'https://cashmereradio.out.airtime.pro/cashmereradio_b',g:'misc',c:'Germany'},
 {n:'Radio 80000',k:'DJs and weird pop',p:'Munich, Germany',u:'https://radio80k.out.airtime.pro:8000/radio80k_a',g:'misc',c:'Germany'},
 {n:'Oroko Radio',k:'Underground',p:'Accra, Ghana',u:'https://oroko-radio.radiocult.fm/stream',g:'misc',c:'Ghana'},
 {n:'ERT Kosmos',k:'Music from all over the world',p:'Athens, Greece',u:'https://radiostreaming.ert.gr/ert-kosmos',g:'misc',c:'Greece'},
 {n:'Radio Raheem',k:'DJs and odd records',p:'Milan, Italy',u:'https://radioraheem.out.airtime.pro/radioraheem_a',g:'misc',c:'Italy'},
 {n:'Wa3 Radio',k:'Ambient, dabke and drum and bass',p:'Beirut, Lebanon',u:'https://stream.wa3.live/wa3.mp3',g:'misc',c:'Lebanon'},
 {n:'Radio Arts Tripoli',k:'Arts radio',p:'Tripoli, Libya',u:'https://stream.zeno.fm/z9wfrdpmgg0uv',g:'misc',c:'Libya'},
 {n:'Palanga Street Radio',k:'Underground by the sea',p:'Palanga, Lithuania',u:'https://stream.palanga.live:8443/palanga128.mp3',g:'misc',c:'Lithuania'},
 {n:'Elgen Nutag',k:'Mongolian folk, stories and talk',p:'Mongolia',u:'https://a6.asurahosting.com:7210/radio.mp3',g:'misc',c:'Mongolia'},
 {n:'Radio WORM',k:'Experimental, from a music venue',p:'Rotterdam, Netherlands',u:'https://origin.streamnerd.nl/worm/worm/icecast.audio',g:'misc',c:'Netherlands'},
 {n:'Radio alHara',k:'Experimental music from many cities',p:'Bethlehem, Palestine',u:'https://stream.radioalhara.net/ra',g:'misc',c:'Palestine'},
 {n:'Radio Quântica',k:'Club and underground',p:'Lisbon, Portugal',u:'https://libretime.radioquantica.com/main.mp3',g:'misc',c:'Portugal'},
 {n:'Bush Radio',k:'Community radio',p:'Cape Town, South Africa',u:'https://zas4.ndx.co.za:9100/stream',g:'misc',c:'South Africa'},
 {n:'Radio Relativa',k:'Underground',p:'Madrid, Spain',u:'https://streamer.radio.co/sd6131729c/listen',g:'misc',c:'Spain'},
 {n:'Bangkok Community Radio',k:'Underground DJs',p:'Bangkok, Thailand',u:'https://bcr.radiocult.fm/stream',g:'misc',c:'Thailand'},
 {n:'Noods Radio',k:'DJs, anything goes',p:'Bristol, UK',u:'https://noods-radio.radiocult.fm/stream',g:'misc',c:'UK'},
 {n:'NTS 1',k:'DJs from everywhere',p:'London, UK',u:'https://stream-relay-geo.ntslive.net/stream',g:'misc',c:'UK'},
 {n:'KPISS.FM',k:'Weird internet radio',p:'Seattle, USA',u:'https://streaming.live365.com/a18444',g:'misc',c:'USA'},
 {n:'Radio is a Foreign Country',k:'Rare tapes, records and field recordings',p:'USA',u:'https://s5.radio.co/s20251311a/listen',g:'misc',c:'USA'},
 {n:'Hà Nội Community Radio',k:'Underground DJs and live music',p:'Hanoi, Vietnam',u:'https://ha-noi-community-radio.radiocult.fm/stream',g:'misc',c:'Vietnam'},
 {n:'Dark Matter Sessions',k:'Experimental broadcasts',p:'Signal City, somewhere online',u:'https://signalcity.tv/dark_matter.mp3',g:'misc',c:'Online'},
 {n:'Antinea Radio',k:'Kabyle radio',p:'Tizi Ouzou, Algeria',u:'https://listen.radioking.com/radio/6640/stream/347',g:'music',c:'Algeria'},
 {n:'La 2x4',k:'Tango',p:'Buenos Aires, Argentina',u:'https://media.radios.ar:9270/',g:'music',c:'Argentina'},
 {n:'Yurd FM',k:'Azerbaijani folk',p:'Baku, Azerbaijan',u:'https://icecast.livetv.az/yurdfm',g:'music',c:'Azerbaijan'},
 {n:'Mellow Bangla',k:'Bangla music',p:'Bangladesh',u:'https://radio.mellowbangla.com/stream',g:'music',c:'Bangladesh'},
 {n:'XRaydio',k:'Mixed electronic and vaporwave',p:'Bulgaria',u:'https://xraydio.ddns.net/live',g:'music',c:'Bulgaria'},
 {n:'Pop Radio 21',k:'Khmer pop and folk',p:'Phnom Penh, Cambodia',u:'https://listen.radioking.com/radio/318317/stream/365846',g:'music',c:'Cambodia'},
 {n:'Caboradio',k:'Cape Verdean music',p:'Cape Verde',u:'https://listen.radioking.com/radio/281506/stream/327253',g:'music',c:'Cape Verde'},
 {n:'Radio Mix Congolaise',k:'Congolese rumba and soukous',p:'Kinshasa, DR Congo',u:'https://stream.zeno.fm/qe5g83upga0uv',g:'music',c:'DR Congo'},
 {n:'Tizta FM',k:'Slow Ethiopian tizita songs',p:'Addis Ababa, Ethiopia',u:'https://stream.zeno.fm/55nlq5yzqlftv',g:'music',c:'Ethiopia'},
 {n:'FM Belowground',k:'Electronic',p:'Hong Kong',u:'https://listen.belowground.fm/radio/8000/radio.mp3',g:'music',c:'Hong Kong'},
 {n:'Radio Sangwari',k:'Chhattisgarhi folk',p:'Chhattisgarh, India',u:'https://servidor19.brlogic.com:7002/live',g:'music',c:'India'},
 {n:'Bollywood Gaane Purane',k:'Old Bollywood songs',p:'India',u:'https://stream.zeno.fm/6n6ewddtad0uv',g:'music',c:'India'},
 {n:'Radio Campursari',k:'Campursari, gamelan with keyboards',p:'Yogyakarta, Indonesia',u:'https://a8.siar.us/listen/campursari/stream',g:'music',c:'Indonesia'},
 {n:'RadioSimorgh',k:'Classical Persian music',p:'Iran',u:'https://stream.zeno.fm/9svfnobkrxrvv',g:'music',c:'Iran'},
 {n:'Ashiya Radio',k:'Bossa nova and mellow tunes',p:'Ashiya, Japan',u:'https://s3.radio.co/sc8d895604/listen',g:'music',c:'Japan'},
 {n:'Japan City Pop',k:'Japanese city pop',p:'Japan',u:'https://play.streamafrica.net/japancitypop',g:'music',c:'Japan'},
 {n:'Qazaq radiosy',k:'Kazakh folk and steppe songs',p:'Kazakhstan',u:'https://radio-streams.kaztrk.kz/qazradio/qazradio/icecast.audio',g:'music',c:'Kazakhstan'},
 {n:'yojosuknam Radio',k:'Gugak, jazz and lo-fi',p:'Korea',u:'https://stream.yojosuknam.com/live.mp3',g:'music',c:'Korea'},
 {n:'Kurd1 Radyo',k:'Kurdish folk songs',p:'Kurdish, broadcast from France',u:'https://listen.radioking.com/radio/119251/stream/158701',g:'music',c:'Kurdistan'},
 {n:'Coldstar Radio',k:'Deep house and techno',p:'Kyrgyzstan',u:'https://ice.coldstar.online/high.mp3',g:'music',c:'Kyrgyzstan'},
 {n:'Radio Rock Madagascar',k:'Malagasy rock',p:'Madagascar',u:'https://tanjona.radioca.st/stream',g:'music',c:'Madagascar'},
 {n:'Radio Malijet',k:'Malian music',p:'Mali',u:'https://stream-157.zeno.fm/yerp85sughwtv',g:'music',c:'Mali'},
 {n:'Medina FM Amazigh',k:'Amazigh (Berber) music',p:'Morocco',u:'https://medinaamazigh.ice.infomaniak.ch/medinaamazigh-128.mp3',g:'music',c:'Morocco'},
 {n:'NIA Radio Lo-Fi',k:'Lo-fi beats',p:'New Caledonia',u:'https://radio.nia.nc/radio/8020/lofi-hq-stream.aac',g:'music',c:'New Caledonia'},
 {n:'NRK Folkemusikk',k:'Norwegian folk',p:'Norway',u:'https://lyd.nrk.no/icecast/aac/high/s0w7hwn47m/folkemusikk',g:'music',c:'Norway'},
 {n:'90s Pinoy Alternative',k:'Filipino alt-rock from the 90s',p:'Philippines',u:'https://cast3.my-control-panel.com/proxy/ronald/stream',g:'music',c:'Philippines'},
 {n:'Budots FM',k:'Budots dance remixes from Davao',p:'Philippines',u:'https://stream.zeno.fm/2uhuu5hvzqzuv',g:'music',c:'Philippines'},
 {n:'Rádio Fado de Coimbra',k:'Fado',p:'Coimbra, Portugal',u:'https://nl.digitalrm.pt:8048/stream',g:'music',c:'Portugal'},
 {n:'Radio Thiossane',k:'Senegalese music',p:'Dakar, Senegal',u:'https://listen.senemultimedia.net:8112/stream',g:'music',c:'Senegal'},
 {n:'Amapiano FM',k:'Amapiano',p:'Johannesburg, South Africa',u:'https://stream.zeno.fm/xs6zeac1ts8uv',g:'music',c:'South Africa'},
 {n:'Taipei Classical Radio',k:'Classical',p:'Taipei, Taiwan',u:'https://stream.zeno.fm/w66d3dp6ynhvv',g:'music',c:'Taiwan'},
 {n:'Looktung Eingdoi',k:'Luk thung, Thai country music',p:'Northern Thailand',u:'https://inter.lannaradio.com/radio/8000/radio.mp3',g:'music',c:'Thailand'},
 {n:'Mosaique FM Tarab',k:'Tarab, classic Arabic songs',p:'Tunis, Tunisia',u:'https://radio.mosaiquefm.net/mosatarab',g:'music',c:'Tunisia'},
 {n:'Radio Antalya',k:'Downtempo, electronica and indie',p:'Antalya, Turkey',u:'https://my.radiolize.com/radio/8000/radio.mp3',g:'music',c:'Turkey'},
 {n:'Radyo Şiran',k:'Turkish folk',p:'Turkey',u:'https://live.radyositesihazir.com/8078/stream',g:'music',c:'Turkey'},
 {n:'Gensokyo Radio',k:'Fan music for the Touhou games',p:'An internet station',u:'https://stream.gensokyoradio.net/3',g:'music',c:'Online'},
 {n:'LISTEN.moe',k:'J-pop and anime songs, fan-run',p:'Somewhere online',u:'https://listen.moe/fallback',g:'music',c:'Online'},
 {n:'LISTEN.moe K-pop',k:'K-pop, fan-run',p:'Somewhere online',u:'https://listen.moe/kpop/fallback',g:'music',c:'Online'},
 {n:'Miku Radio',k:'Vocaloid songs',p:'Somewhere online',u:'https://miku.fm/listen/miku/mp3-128',g:'music',c:'Online'},
 {n:'Nightride FM Spacesynth',k:'Space-age synths',p:'Somewhere online',u:'https://stream.nightride.fm/spacesynth.mp3',g:'music',c:'Online'},
 {n:'Nightwave Plaza',k:'Vaporwave',p:'Somewhere online',u:'https://radio.plaza.one/mp3',g:'music',c:'Online'}];
const HISS_VOL=.22; // the tuning sound between stations: quiet
let HISS_BUF=null,hissLoading=false;
function hissLoad(){if(HISS_BUF||hissLoading||!AC)return;hissLoading=true;fetch('sounds/tune.m4a').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(b=>{HISS_BUF=b}).catch(()=>{hissLoading=false})}
// a burst of tuning noise (dur seconds), or held until hissStop() when dur is 0 (while you drag the dial)
function hiss(dur){hissLoad();if(!HISS_BUF||!AC)return;hissStop();if(AC.state!=='running')AC.resume();
  const n=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;n.buffer=HISS_BUF;n.loop=true;n.loopStart=3;n.loopEnd=Math.min(13,HISS_BUF.duration);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(HISS_VOL,t+.04);n.connect(g).connect(AC.destination);n.start(t,3+Math.random()*8);
  radio.hiss={n,g};if(dur){g.gain.setValueAtTime(HISS_VOL,t+dur);g.gain.exponentialRampToValueAtTime(0.0001,t+dur+.35);n.stop(t+dur+.4)}}
function hissStop(fade){const h=radio.hiss;if(!h)return;radio.hiss=null;try{const t=AC.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setValueAtTime(h.g.gain.value,t);h.g.gain.exponentialRampToValueAtTime(0.0001,t+(fade||.05));h.n.stop(t+(fade||.05)+.05)}catch(e){}}
function worldPlay(i){if(!(radio.wi<WORLD.length))radio.wi=0;
  if(!radio.on)return;i=(i%WORLD.length+WORLD.length)%WORLD.length;radio.wi=i;radioKeep();const tok=++radio.tok;radioStop();
  const s=WORLD[i];hiss(.9);radioPanelShow();
  if(!radio.el){radio.el=new Audio();radio.el.setAttribute('playsinline','');radio.el.preload='none'}
  const a=radio.el;a.volume=RADIO_VOL;a.onended=null;
  a.onerror=()=>{if(tok!==radio.tok)return;radioPanelShow('No signal. Trying the next one…');if(++radio.fails<4)setTimeout(()=>{if(tok===radio.tok)worldPlay(i+1)},1500);else{radioOff(false);tell('No signal on the radio. The radio needs the internet.',{kind:'info',key:'worldNone'})}};
  a.onplaying=()=>{if(tok!==radio.tok)return;radio.fails=0;hissStop(.35);radioPanelShow()};
  a.src=s.u;a.play().catch(e=>{if(tok===radio.tok&&e.name!=='AbortError')a.onerror()});
  if(!radio.panel)tell('On the radio: '+s.n+', '+s.p+'.',{kind:'ambient'})}
function radioBand(b){if(radio.band===b)return;radio.band=b;radio.chose=1;radioKeep();if(!radio.on)radioOn(true);else if(b==='world')worldPlay(radio.wi);else{hissStop();radioNext()}radioPanelShow()}
function radioStep(d){if(!radio.on){radioOn(true);return}if(radio.band==='world')worldPlay(radio.wi+d);else{radio.since++;radioNext()}}

/* ---------- the dial: a little panel above the radio ---------- */
function radioPanel(){
  if(radio.panel)return;hissLoad();const el=document.createElement('div');el.className='rpanel tsb tspop';el.innerHTML=
   '<div class="rtop"><button type="button" class="rbtn" data-b="crates">CRATES</button><button type="button" class="rbtn" data-b="world">RADIO</button>'+
   '<button type="button" class="rbtn rpow">ON</button><button type="button" class="rbtn rx" aria-label="Close">✕</button></div>'+
   '<div class="rdial"><div class="rticks"></div><div class="rneedle"></div></div>'+
   '<div class="rrow"><button type="button" class="rbtn rarrow" data-d="-1" aria-label="Back">◀</button><div class="rname"><b></b><span></span><em></em></div><button type="button" class="rbtn rarrow" data-d="1" aria-label="Next">▶</button></div>'+
   '<div class="rpre">'+[1,2,3,4,5].map(k=>'<button type="button" class="rbtn" data-p="'+(k-1)+'" aria-label="Preset '+k+'">'+k+'</button>').join('')+'</div>';
  const tk=el.querySelector('.rticks');for(let i=0;i<WORLD.length;i++){const t=document.createElement('i');t.style.left=((i+.5)/WORLD.length*100)+'%';tk.appendChild(t)}
  el.addEventListener('pointerdown',e=>e.stopPropagation());el.addEventListener('click',e=>e.stopPropagation());
  el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{sfx('tick');radioBand(b.dataset.b)});
  el.querySelector('.rpow').onclick=()=>{sfx('tick');if(radio.on)radioOff(true);else radioOn(true)};
  el.querySelector('.rx').onclick=()=>{sfx('tick');radioPanelClose()};
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{sfx('tick');radioStep(+b.dataset.d)});
  el.querySelectorAll('[data-p]').forEach(b=>{let t0=0;b.addEventListener('pointerdown',()=>{t0=performance.now();b.classList.add('rhold')});
    b.addEventListener('pointerleave',()=>{t0=0;b.classList.remove('rhold')});
    b.addEventListener('pointerup',()=>{b.classList.remove('rhold');if(!t0)return;const held=performance.now()-t0>=PRESET_HOLD;t0=0;sfx('tick');if(held)presetSave(+b.dataset.p);else presetGo(+b.dataset.p)})});
  const dial=el.querySelector('.rdial'),nd=el.querySelector('.rneedle');let drag=false;
  const at=e=>{const r=dial.getBoundingClientRect();return clamp((e.clientX-r.left)/r.width,0,1)};
  const near=f=>clamp(Math.round(f*WORLD.length-.5),0,WORLD.length-1);
  dial.addEventListener('pointerdown',e=>{e.preventDefault();if(radio.band!=='world'){radioBand('world');return}if(!radio.on)radioOn(true);drag=true;dial.setPointerCapture?.(e.pointerId);
    radio.tok++;radioStop();hiss(0);nd.classList.add('rnow');nd.style.left=at(e)*100+'%';radioPanelShow('…')});
  dial.addEventListener('pointermove',e=>{if(!drag)return;const f=at(e);nd.style.left=f*100+'%';const i=near(f),c=(i+.5)/WORLD.length;
    radioPanelName(Math.abs(f-c)<.35/WORLD.length?WORLD[i]:null)});
  const up=e=>{if(!drag)return;drag=false;nd.classList.remove('rnow');worldPlay(near(at(e)))};
  dial.addEventListener('pointerup',up);dial.addEventListener('pointercancel',up);
  document.addEventListener('pointerdown',radioOutside,true);
  ui.appendChild(el);radio.panel=el;radioPanelShow();radioPanelPlace()}
function radioOutside(e){if(radio.panel&&!radio.panel.contains(e.target)){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/S,y=(e.clientY-r.top)/S;if(!inR(x,y,RADIO))radioPanelClose()}}
function radioPanelClose(){if(!radio.panel)return;radio.panel.remove();radio.panel=null;document.removeEventListener('pointerdown',radioOutside,true)}
function radioPanelPlace(){const el=radio.panel;if(!el)return;const w=el.offsetWidth,h=el.offsetHeight;
  let left,top=RADIO.y*S-h-10;
  if(top>=48)left=clamp((RADIO.x+RADIO.w/2)*S-w/2,4,W*S-w-4); // room above the radio
  else{left=clamp(RADIO.x*S-w-10,4,W*S-w-4);top=clamp((RADIO.y+RADIO.h/2)*S-h/2,48+TOP_CUT*S,H*S-h-4)} // a short phone screen: beside it, so the radio stays tappable, below the corner buttons
  el.style.left=Math.round(left)+'px';el.style.top=Math.round(top)+'px'}
addEventListener('resize',()=>setTimeout(radioPanelPlace,60));
function radioPanelName(s,line){const el=radio.panel;if(!el)return;const b=el.querySelector('.rname b'),sp=el.querySelector('.rname span'),pl=el.querySelector('.rname em');
  if(s){b.textContent=s.n;sp.textContent=line||s.k;pl.textContent=s.p}else{b.textContent='· · ·';sp.textContent=line||'Static';pl.textContent=''}}
// what the panel shows now; msg replaces the second line for a moment (a record's title, No signal…)
function radioPanelShow(msg){const el=radio.panel;if(!el)return;
  el.querySelectorAll('[data-b]').forEach(b=>b.classList.toggle('on',b.dataset.b===radio.band));
  const pw=el.querySelector('.rpow');pw.textContent=radio.on?'ON':'OFF';pw.classList.toggle('on',radio.on);
  el.classList.toggle('rworld',radio.band==='world');el.classList.toggle('roff',!radio.on);
  el.querySelectorAll('[data-p]').forEach(b=>{const q=radio.pre[+b.dataset.p];b.classList.toggle('on',!!q&&radio.on&&presetIs(q));b.classList.toggle('rempty',!q)});
  const nd=el.querySelector('.rneedle');if(!nd.classList.contains('rnow'))nd.style.left=((radio.wi+.5)/WORLD.length*100)+'%';
  if(msg==='…')return radioPanelName(null);
  if(!radio.on)return radioPanelName(null,'Off. Tap ON, or pick a band.');
  if(radio.band==='world')return radioPanelName(WORLD[radio.wi],msg);
  /* what you are about to hear, in plain words (Jackie, Nov 26: "I don't like that it says sent from the sampler ... it should have a slightly
     better description, just telling people like what they're about to listen to"). With nothing named yet: what the band plays. With a
     record or a song of yours playing: its name, and under it which of the two it is. */
  const mine=!!msg&&/, by you!$/.test(msg),rec=!!msg&&msg.startsWith('“');
  el.querySelector('.rname b').textContent='The Crates';el.querySelector('.rname span').textContent=msg||'Old records from '+RADIO_CUT+' and earlier';
  el.querySelector('.rname em').textContent=mine?'A song you made':rec?'An old 78 record':msg?'':'And now and then a song you made'}

/* ---------- five presets, like an old car radio (Jackie, Nov 16) ----------
   Tap a number to jump to the station kept on it; hold it (half a second or more) to keep the station you're on there.
   A preset remembers the station by name, so it still works when the dial gains or loses stations; CRATES can be kept too. */
const PRESET_HOLD=500;
function presetNow(){return radio.band==='world'?{band:'world',n:WORLD[radio.wi].n}:{band:'crates'}}
function presetIs(q){return q.band===radio.band&&(q.band==='crates'||(WORLD[radio.wi]&&q.n===WORLD[radio.wi].n))}
function presetSave(k){const q=presetNow();radio.pre[k]=q;radioKeep();radioPanelShow('Kept on '+(k+1)+'. Tap '+(k+1)+' to come back.');tell((q.band==='world'?q.n:'The Crates')+' is on preset '+(k+1)+'.',{kind:'info',key:'preset'+k})}
function presetGo(k){const q=radio.pre[k];
  if(!q){radioPanelShow('Nothing on '+(k+1)+' yet. Hold it to keep this station there.');return}
  if(q.band==='crates'){if(!radio.on)radio.band='crates',radioOn(true);else radioBand('crates');return}
  const i=WORLD.findIndex(w=>w.n===q.n);if(i<0){radioPanelShow('That station is no longer on the dial.');return}
  radio.band='world';if(!radio.on){radio.wi=i;radioOn(true)}else worldPlay(i);radioKeep();radioPanelShow()}

;/* ======== js/keepsafe.js ======== */
'use strict';
/* KEEP IT SAFE (Jackie, Nov 16): four ways the game guards your progress, which lives only in this phone's browser.
   1. It asks the browser to keep the game's storage (navigator.storage.persist), so it isn't cleared to free up space.
   2. Copies on the phone: every 10 minutes of play, and before Start over or loading a backup, a copy of the save goes into a
      second store (IndexedDB 'mp-keep'); only the last 3 are kept, each new one replacing the oldest. The start screen offers the newest one back if the save itself is gone.
   3. A backup file: the journal's Keep it safe page saves everything (the game, the radio's presets, the sampler's work and
      songs) as one small file to keep in Files, iCloud or an email, and loads one back, on this phone or a new one. The file always has
      the same name, so a new backup saved in the same place replaces the last one.
   4. How to put the game on the Home Screen, for this device (iPhone and iPad, Android, a computer's browser), as one small
      line on the loading screen and the start screen (Jackie: "a little reminder during a load screen", smooth on every
      device; nothing pops up during play). Where the browser can do it in one tap (Chrome and Edge), a button does it.
      Safari clears a site's storage after 7 days of Safari use without a visit, but not for a game played from its icon.
      Not shown when the game is already playing from its icon. The Keep it safe page says it too.
   Never during the debug drawer's test mode (the copy being played there isn't the real save). */
const KS_EVERY=10*60*1000,KS_KEEP=3,KS_STORES=['work','songs','songpcm','beats','pads'];

// 1. ask the browser to keep it (quietly; some browsers only say yes for a game on the Home Screen)
function ksPersist(){try{const s=navigator.storage;if(s&&s.persist)s.persisted().then(p=>p||s.persist()).catch(()=>{})}catch(e){}}
ksPersist();

// 2. copies on the phone
let ksP=null;
function ksDB(){return ksP||(ksP=new Promise((ok,no)=>{let r;try{r=indexedDB.open('mp-keep',1)}catch(e){ksP=null;return no(e)}
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('copies'))d.createObjectStore('copies',{keyPath:'t'})};
  r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>{ksP=null;no(r.error)}}))}
function ksTx(mode,fn){return ksDB().then(db=>new Promise((ok,no)=>{const tx=db.transaction(['copies'],mode);let out;fn(tx.objectStore('copies'),v=>out=v);
  tx.oncomplete=()=>ok(out);tx.onerror=tx.onabort=()=>no(tx.error)}))}
function ksCopies(){return ksTx('readonly',(s,put)=>{const r=s.getAll();r.onsuccess=()=>put((r.result||[]).sort((a,b)=>b.t-a.t))}).catch(()=>[])}
function ksCopy(why){if(TESTING)return Promise.resolve();let json=null,s=null;try{json=localStorage.getItem(KEY);s=JSON.parse(json)}catch(e){}
  if(!s||!s.started)return Promise.resolve();
  return ksTx('readwrite',st0=>{st0.put({t:Date.now(),day:s.day||1,why,json});const r=st0.getAllKeys();r.onsuccess=()=>{const k=(r.result||[]).sort((a,b)=>a-b);for(const old of k.slice(0,Math.max(0,k.length-KS_KEEP)))st0.delete(old)}}).catch(()=>{})}
let ksLast=Date.now()-KS_EVERY+60000; // the first copy a minute into play, then every 10 minutes
function ksMaybeCopy(){const now=Date.now();if(now-ksLast<KS_EVERY)return;ksLast=now;ksCopy('auto')}

// 3. the backup file: typed arrays (the sampler's sounds) travel as base64
function ksB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function ksU8(b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
const ksOut=(k,v)=>ArrayBuffer.isView(v)?{__ta:v.constructor.name,b64:ksB64(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))}:v;
const ksIn=(k,v)=>v&&v.__ta&&typeof window[v.__ta]==='function'?new window[v.__ta](ksU8(v.b64).buffer):v;
function ksDump(n){return cratesTx([n],'readonly',(tx,put)=>{const out=[],c=tx.objectStore(n).openCursor();c.onsuccess=()=>{const q=c.result;if(q){out.push([q.primaryKey,q.value]);q.continue()}else put(out)}})}
async function ksBundle(){if(!TESTING)save();const b={app:'monster-plant',v:1,made:Date.now(),day:st.day,game:localStorage.getItem(KEY),radio:localStorage.getItem('mp-radio'),crates:{}};
  for(const n of KS_STORES){try{b.crates[n]=await ksDump(n)}catch(e){}}
  return JSON.stringify(b,ksOut)}
// one name, always (Jackie: backups should replace each other, not pile up): saving it to the same place again replaces the old one;
// the date it was made is inside the file, and loading it says which day it is
function ksName(){return 'monster-plant-backup.json'}
async function ksSaveFile(){
  let text;try{text=await ksBundle()}catch(e){tell('The backup could not be made.',{kind:'info'});return}
  const name=ksName(),file=new File([text],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Monster Plant backup'});ksSaid();return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);ksSaid()}
function ksSaid(){tell('Backup made. Keep the file somewhere safe, like Files, iCloud or an email to yourself.',{kind:'info',key:'ksMade'})}
// read a backup file, check it, ask, then put everything back and start again from it
function ksPickFile(then){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.style.display='none';
  i.onchange=()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;const r=new FileReader();r.onload=()=>then(String(r.result||''));r.readAsText(f)};document.body.appendChild(i);i.click()}
function ksParse(text){try{const b=JSON.parse(text,ksIn);if(b&&b.app==='monster-plant'&&typeof b.game==='string'&&JSON.parse(b.game).started)return b}catch(e){}return null}
function ksLoadFile(){ksPickFile(text=>{const b=ksParse(text);
  if(!b){tell('That file isn\'t a Monster Plant backup.',{kind:'info',key:'ksBad'});return}
  const when=new Date(b.made||Date.now()).toLocaleDateString(undefined,{month:'long',day:'numeric'});
  ksAsk('Load the backup from '+when+' (day '+(b.day||1)+')? It replaces the room you have now. The room you have now is kept as a copy on this phone first.',()=>ksRestore(b))})}
async function ksRestore(b){await ksCopy('before loading a backup');
  try{localStorage.setItem(KEY,b.game);if(b.radio)localStorage.setItem('mp-radio',b.radio)}catch(e){tell('The backup could not be loaded.',{kind:'info'});return}
  for(const n of KS_STORES){const rows=b.crates&&b.crates[n];if(!Array.isArray(rows))continue;
    try{await cratesTx([n],'readwrite',tx=>{const s=tx.objectStore(n);s.clear();for(const [k,v] of rows){if(s.keyPath)s.put(v);else s.put(v,k)}})}catch(e){}}
  location.reload()}
function ksAsk(text,yes){const d=screen('<h1>Load a backup?</h1><p>'+text+'</p><div class="opts"><button data-k="y">Load it</button><button data-k="n">Not now</button></div>',{y:d=>{d.remove();yes()},n:d=>d.remove()})}

// 4. the Home Screen how-to, for this device
const IPAD=/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),ANDROID=/Android/.test(navigator.userAgent);
let ksInstall=null; // Chrome and Edge offer to install the game; kept, so our own button can ask at a good moment instead of a pop-up
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ksInstall=e;ksHintShow()});
addEventListener('appinstalled',()=>{ksInstall=null;document.querySelectorAll('.kshint').forEach(h=>h.remove())});
function ksHowTo(){if(HOMESCREEN)return '';const ua=navigator.userAgent;
  if(IPHONE||IPAD)return 'Playing in a browser? Tap Share, then Add to Home Screen, and play from that icon to keep your progress saved.';
  if(ANDROID)return ksInstall?'Playing in a browser? Add the game to your Home screen and play from that icon to keep your progress saved.':'Playing in a browser? Tap ⋮, then Add to Home screen, and play from that icon to keep your room safe.';
  if(ksInstall)return 'Playing in a browser? Install the game and play it from its own window to keep your progress saved.';
  if(/Edg\//.test(ua)||/Chrome\//.test(ua))return 'Playing in a browser? Install the game with the install button in the address bar to keep your progress saved.';
  if(/Safari\//.test(ua)&&/Macintosh/.test(ua))return 'Playing in a browser? In Safari, choose File, then Add to Dock to keep your progress saved.';
  return '';}
// the little line (and, where the browser can, a button that does it); put into a loading or start screen's card
function ksHint(card){if(!card)return;const old=card.querySelector('.kshint');if(old)old.remove();const t=ksHowTo();if(!t)return;
  const h=document.createElement('div');h.className='kshint';h.appendChild(document.createTextNode(t));
  if(ksInstall){const b=document.createElement('button');b.type='button';b.className='tsb kshbtn';b.textContent=ANDROID?'Add to Home screen':'Install';
    b.addEventListener('click',async e=>{e.stopPropagation();const p=ksInstall;if(!p)return;ksInstall=null;try{await p.prompt();await p.userChoice}catch(x){}ksHintShow()});h.appendChild(b)}
  card.appendChild(h)}
function ksHintShow(){for(const c of document.querySelectorAll('#loading .tsscreen,.screen:not(.journal) .tsscreen.ksstart'))ksHint(c);if(jEl&&jPage==='safe')renderJournal()}
ksHint(document.querySelector('#loading .tsscreen'));
function ksStart(el){const c=el&&el.firstChild;if(!c)return;c.classList.add('ksstart');ksHint(c)} // the start screen's card

// the journal's Keep it safe page
function keepPages(L,R){
  L.appendChild(jdiv('jname',[],'Keep it safe'));
  L.appendChild(jdiv('ksnote',[],'Your game is saved only on this phone. To protect it, save a backup file from time to time and keep it in Files, iCloud or an email to yourself. You can load it later on this phone or a new one.'));
  const c=jdiv('kschoices');c.innerHTML=tsChoices([['save','Save a backup','A small file','yes','check'],['load','Load a backup','From a file','wait','hourglass']]);
  c.querySelector('[data-k=save]').addEventListener('click',e=>{e.stopPropagation();sfx('tick');ksSaveFile()});
  c.querySelector('[data-k=load]').addEventListener('click',e=>{e.stopPropagation();sfx('tick');ksLoadFile()});L.appendChild(c);
  R.appendChild(jdiv('jlab',[],'Copies on this phone'));
  const list=jdiv('kslist',[],'…');R.appendChild(list);
  ksCopies().then(cs=>{list.textContent='';if(!cs.length){list.textContent='The game makes the first copy a few minutes after you start playing.';return}
    list.textContent='The game also keeps its last '+KS_KEEP+' saves on this phone automatically. The newest is from day '+cs[0].day+', '+new Date(cs[0].t).toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'})+'.'});
  const how=jdiv('kstip');ksHint(how);if(how.firstChild)R.appendChild(how);}

// the start screen, when there's no save: bring back the newest copy on this phone, if there is one
function ksOffer(el){ksCopies().then(cs=>{const c=cs.find(x=>{try{return JSON.parse(x.json).started}catch(e){return false}});if(!c||!el.isConnected)return;
  const o=el.querySelector('.opts');if(!o||o.querySelector('[data-k=ksback]'))return;const b=document.createElement('button');b.type='button';b.className='tsb';b.dataset.k='ksback';
  b.textContent='Bring back day '+c.day;b.addEventListener('click',()=>{try{localStorage.setItem(KEY,c.json)}catch(e){return}location.reload()});o.appendChild(b)})}

;/* ======== js/tarotdata.js ======== */
'use strict';
/* The tarot deck (js/tarot.js): the 78 cards of the Rider-Waite-Smith deck (published 1909; the pictures in the game are Jackie's deck of Nov 25, 2026, adapted from Pamela Colman Smith's),
   both public domain. id: the picture in tarot/; n: its name; u, r: what it means upright and reversed, in plain words written
   for the game from Waite's meanings (plain phrases, no clipped colon-and-semicolon style: Jackie, Nov 16; and nothing that accuses anyone of lying, betrayal or cruelty: Jackie, Nov 17, so the harshest of Waite's meanings are given as mixed messages, harshness, plans that fall through); wu, wr: Waite's own words, from The Pictorial Key to the Tarot (1910, public domain),
   kept as the record of where each meaning comes from, not shown in the game (wr is null where Waite gives no reversed meaning). Waite's Major Arcana numbers: Strength 8, Justice 11. */
const TAROT=[
{
"id": "M00",
"n": "The Fool",
"u": "A fresh start and a leap into the unknown, with some foolishness.",
"r": "Carelessness and not paying attention.",
"wu": "Folly, mania, extravagance, intoxication, delirium, frenzy, bewrayment.",
"wr": "Negligence, absence, distribution, carelessness, apathy, nullity, vanity."
},
{
"id": "M01",
"n": "The Magician",
"u": "Skill and willpower. You have the tools you need, so use them.",
"r": "Doubt, unease and skill that is used poorly.",
"wu": "Skill, diplomacy, address, subtlety; sickness, pain, loss, disaster, snares of enemies; self-confidence, will; the Querent, if male.",
"wr": "Physician, Magus, mental disease, disgrace, disquiet."
},
{
"id": "M02",
"n": "The High Priestess",
"u": "Secrets and quiet wisdom. The future is not shown yet.",
"r": "Strong feelings and knowing only the surface of things.",
"wu": "Secrets, mystery, the future as yet unrevealed; the woman who interests the Querent, if male; the Querent herself, if female; silence, tenacity; mystery, wisdom, science.",
"wr": "Passion, moral or physical ardour, conceit, surface knowledge."
},
{
"id": "M03",
"n": "The Empress",
"u": "Plenty, growing things and getting something started.",
"r": "A tangled matter becomes clear.",
"wu": "Fruitfulness, action, initiative, length of days; the unknown, clandestine; also difficulty, doubt, ignorance.",
"wr": "Light, truth, the unravelling of involved matters, public rejoicings; according to another reading, vacillation."
},
{
"id": "M04",
"n": "The Emperor",
"u": "Steadiness, protection and good sense.",
"r": "Kindness and understanding, with some confusion.",
"wu": "Stability, power, protection, realization; a great person; aid, reason, conviction; also authority and will.",
"wr": "Benevolence, compassion, credit; also confusion to enemies, obstruction, immaturity."
},
{
"id": "M05",
"n": "The Hierophant",
"u": "Promises, alliances, tradition and asking someone wise for help.",
"r": "Friendship and getting along, perhaps too easily.",
"wu": "Marriage, alliance, captivity, servitude; by another account, mercy and goodness; inspiration; the man to whom the Querent has recourse.",
"wr": "Society, good understanding, concord, over-kindness, weakness."
},
{
"id": "M06",
"n": "The Lovers",
"u": "Attraction, love and difficulties overcome.",
"r": "A plan that needs rethinking and choices that are muddled.",
"wu": "Attraction, love, beauty, trials overcome.",
"wr": "Failure, foolish designs. Another account speaks of marriage frustrated and contrarieties of all kinds."
},
{
"id": "M07",
"n": "The Chariot",
"u": "Help arrives, and pushing forward leads to a win.",
"r": "Quarrels and a setback.",
"wu": "Succour, providence; also war, triumph, presumption, vengeance, trouble.",
"wr": "Riot, quarrel, dispute, litigation, defeat."
},
{
"id": "M08",
"n": "Strength",
"u": "Courage, gentle power and generosity.",
"r": "Bossiness, weakness and strength that is used badly.",
"wu": "Power, energy, action, courage, magnanimity; also complete success and honours.",
"wr": "Despotism, abuse of power, weakness, discord, sometimes even disgrace."
},
{
"id": "M09",
"n": "The Hermit",
"u": "Caution and careful thought. Take your time.",
"r": "Hiding away and being too cautious.",
"wu": "Prudence, circumspection; also and especially treason, dissimulation, roguery, corruption.",
"wr": "Concealment, disguise, policy, fear, unreasoned caution."
},
{
"id": "M10",
"n": "Wheel of Fortune",
"u": "Good luck, with things getting better.",
"r": "Plenty, possibly more than you need.",
"wu": "Destiny, fortune, success, elevation, luck, felicity.",
"wr": "Increase, abundance, superfluity."
},
{
"id": "M11",
"n": "Justice",
"u": "Fairness, and things being set right.",
"r": "Rules, red tape and too much strictness.",
"wu": "Equity, rightness, probity, executive; triumph of the deserving side in law.",
"wr": "Law in all its departments, legal complications, bigotry, bias, excessive severity."
},
{
"id": "M12",
"n": "The Hanged Man",
"u": "Wisdom that comes from waiting and seeing things a new way.",
"r": "Selfishness and following the crowd.",
"wu": "Wisdom, circumspection, discernment, trials, sacrifice, intuition, divination, prophecy.",
"wr": "Selfishness, the crowd, body politic."
},
{
"id": "M13",
"n": "Death",
"u": "An ending that makes room for something new.",
"r": "Things are stuck and nothing is moving.",
"wu": "End, mortality, destruction, corruption; also, for a man, the loss of a benefactor; for a woman, many contrarieties; for a maid, failure of marriage projects.",
"wr": "Inertia, sleep, lethargy, petrifaction, somnambulism; hope destroyed."
},
{
"id": "M14",
"n": "Temperance",
"u": "Balance, patience and careful managing.",
"r": "Matters of belief and old institutions.",
"wu": "Economy, moderation, frugality, management, accommodation.",
"wr": "Things connected with churches, religions, sects, the priesthood, sometimes even the priest who will marry the Querent; also disunion, unfortunate combinations, competing interests."
},
{
"id": "M15",
"n": "The Devil",
"u": "Great force and effort, and something that has to happen.",
"r": "Something petty is holding you back.",
"wu": "Ravage, violence, vehemence, extraordinary efforts, force, fatality; that which is predestined but is not for this reason evil.",
"wr": "Evil fatality, weakness, pettiness, blindness."
},
{
"id": "M16",
"n": "The Tower",
"u": "A sudden upheaval that nobody expected.",
"r": "The same upheaval in a milder form, and feeling hemmed in.",
"wu": "Misery, distress, indigence, adversity, calamity, disgrace, deception, ruin. It is a card in particular of unforeseen catastrophe.",
"wr": "According to one account, the same in a lesser degree; also oppression, imprisonment, tyranny."
},
{
"id": "M17",
"n": "The Star",
"u": "Hope and bright prospects, even after a loss.",
"r": "Pride and stubbornness.",
"wu": "Loss, theft, privation, abandonment; another reading says—hope and bright prospects",
"wr": "Arrogance, haughtiness, impotence."
},
{
"id": "M18",
"n": "The Moon",
"u": "Not everything can be seen yet, so go slowly.",
"r": "Changing moods and small mix-ups.",
"wu": "Hidden enemies, danger, calumny, darkness, terror, deception, occult forces, error.",
"wr": "Instability, inconstancy, silence, lesser degrees of deception and error."
},
{
"id": "M19",
"n": "The Sun",
"u": "Happiness and contentment.",
"r": "Happiness, in a smaller amount.",
"wu": "Material happiness, fortunate marriage, contentment.",
"wr": "The same in a lesser sense."
},
{
"id": "M20",
"n": "Judgement",
"u": "A change, a renewal and a result.",
"r": "Hesitating, or finally making a decision.",
"wu": "Change of position, renewal, outcome. Another account specifies total loss though lawsuit.",
"wr": "Weakness, pusillanimity, simplicity; also deliberation, decision, sentence."
},
{
"id": "M21",
"n": "The World",
"u": "Success and reward, and a journey or a move.",
"r": "Staying in place while things settle.",
"wu": "Assured success, recompense, voyage, route, emigration, flight, change of place.",
"wr": "Inertia, fixity, stagnation, permanence."
},
{
"id": "W01",
"n": "Ace of Wands",
"u": "A beginning, such as making or inventing something.",
"r": "A start that fades out, with some joy mixed in.",
"wu": "Creation, invention, enterprise, the powers which result in these; principle, beginning, source; birth, family, origin, and in a sense the virility which is behind them; the starting point of enterprises; according to another account, money, fortune, inheritance.",
"wr": "Fall, decadence, ruin, perdition, to perish; also a certain clouded joy."
},
{
"id": "W02",
"n": "Two of Wands",
"u": "Big plans and wealth, with some sadness.",
"r": "Surprise and wonder, with some worry.",
"wu": "Between the alternative readings there is no marriage possible; on the one hand, riches, fortune, magnificence; on the other, physical suffering, disease, chagrin, sadness, mortification. The design gives one suggestion; here is a lord overlooking his dominion and alternately contemplating a globe; it looks like the malady, the mortification, the sadness of Alexander amidst the grandeur of this world's wealth.",
"wr": "Surprise, wonder, enchantment, emotion, trouble, fear."
},
{
"id": "W03",
"n": "Three of Wands",
"u": "Strength and enterprise. Your efforts are about to pay off.",
"r": "Troubles end and hard work eases.",
"wu": "He symbolizes established strength, enterprise, effort, trade, commerce, discovery; those are his ships, bearing his merchandise, which are sailing over the sea. The card also signifies able co-operation in business, as if the successful merchant prince were looking from his side towards yours with a view to help you.",
"wr": "The end of troubles, suspension or cessation of adversity, toil and disappointment."
},
{
"id": "W04",
"n": "Four of Wands",
"u": "Peace, harmony and a happy home.",
"r": "The same good times, with things growing.",
"wu": "They are for once almost on the surface—country life, haven of refuge, a species of domestic harvest-home, repose, concord, harmony, prosperity, peace, and the perfected work of these.",
"wr": "The meaning remains unaltered; it is prosperity, increase, felicity, beauty, embellishment."
},
{
"id": "W05",
"n": "Five of Wands",
"u": "Play fights and tough competition.",
"r": "Arguments and mixed signals.",
"wu": "Imitation, as, for example, sham fight, but also the strenuous competition and struggle of the search after riches and fortune. In this sense it connects with the battle of life. Hence some attributions say that it is a card of gold, gain, opulence.",
"wr": "Litigation, disputes, trickery, contradiction."
},
{
"id": "W06",
"n": "Six of Wands",
"u": "Victory and great news.",
"r": "Worry about rivals and plans that are delayed.",
"wu": "The card has been so designed that it can cover several significations; on the surface, it is a victor triumphing, but it is also great news, such as might be carried in state by the King's courier; it is expectation crowned with its own desire, the crown of hope, and so forth.",
"wr": "Apprehension, fear, as of a victorious enemy at the gate; treachery, disloyalty, as of gates being opened to the enemy; also indefinite delay."
},
{
"id": "W07",
"n": "Seven of Wands",
"u": "Holding your ground against the odds.",
"r": "Feeling stuck and anxious. Try not to hesitate.",
"wu": "It is a card of valour, for, on the surface, six are attacking one, who has, however, the vantage position. On the intellectual plane, it signifies discussion, wordy strife; in business—negotiations, war of trade, barter, competition. It is further a card of success, for the combatant is on the top and his enemies may be unable to reach him.",
"wr": "Perplexity, embarrassments, anxiety. It is also a caution against indecision."
},
{
"id": "W08",
"n": "Eight of Wands",
"u": "Speed and hope, with things moving fast.",
"r": "Jealousy and small quarrels.",
"wu": "Activity in undertakings, the path of such activity, swiftness, as that of an express messenger; great haste, great hope, speed towards an end which promises assured felicity; generally, that which is on the move; also the arrows of love.",
"wr": "Arrows of jealousy, internal dispute, stingings of conscience, quarrels; and domestic disputes for persons who are married."
},
{
"id": "W09",
"n": "Nine of Wands",
"u": "Strength when challenged, and standing firm.",
"r": "Obstacles and a rough patch.",
"wu": "The card signifies strength in opposition. If attacked, the person will meet an onslaught boldly; and his build shews that he may prove a formidable antagonist. With this main significance there are all its possible adjuncts—delay, suspension, adjournment.",
"wr": "Obstacles, adversity, calamity."
},
{
"id": "W10",
"n": "Ten of Wands",
"u": "Carrying too much at once.",
"r": "Troubles and complications.",
"wu": "A card of many significances, and some of the readings cannot be harmonized. I set aside that which connects it with honour and good faith. The chief meaning is oppression simply, but it is also fortune, gain, any kind of success, and then it is the oppression of these things. It is also a card of false-seeming, disguise, perfidy. The place which the figure is approaching may suffer from the rods that he carries. Success is stultified if the Nine of Swords follows, and if it is a question of a lawsuit, there will be certain loss.",
"wr": "Contrarieties, difficulties, intrigues, and their analogies."
},
{
"id": "W11",
"n": "Page of Wands",
"u": "Good news from a faithful messenger.",
"r": "Rumors and unsteady plans.",
"wu": "Dark young man, faithful, a lover, an envoy, a postman. Beside a man, he will bear favourable testimony concerning him. A dangerous rival, if followed by the Page of Cups. Has the chief qualities of his suit. He may signify family intelligence.",
"wr": "Anecdotes, announcements, evil news. Also indecision and the instability which accompanies it."
},
{
"id": "W12",
"n": "Knight of Wands",
"u": "A departure, a trip or a move.",
"r": "A split, an interruption or a quarrel.",
"wu": "Departure, absence, flight, emigration. A dark young man, friendly. Change of residence.",
"wr": "Rupture, division, interruption, discord."
},
{
"id": "W13",
"n": "Queen of Wands",
"u": "Warmth, kindness and a head for business.",
"r": "Helpful and thrifty, with some jealousy.",
"wu": "A dark woman, countrywoman, friendly, chaste, loving, honourable. If the card beside her signifies a man, she is well disposed towards him; if a woman, she is interested in the Querent. Also, love of money, or a certain success in business.",
"wr": "Good, economical, obliging, serviceable. Signifies also—but in certain positions and in the neighbourhood of other cards tending in such directions—opposition, jealousy, even deceit and infidelity."
},
{
"id": "W14",
"n": "King of Wands",
"u": "Honesty and a friendly heart.",
"r": "Strict but fair.",
"wu": "Dark man, friendly, countryman, generally married, honest and conscientious. The card always signifies honesty, and may mean news concerning an unexpected heritage to fall in before very long.",
"wr": "Good, but severe; austere, yet tolerant."
},
{
"id": "C01",
"n": "Ace of Cups",
"u": "Joy, comfort and plenty.",
"r": "A change of heart, and things that keep shifting.",
"wu": "House of the true heart, joy, content, abode, nourishment, abundance, fertility; Holy Table, felicity hereof.",
"wr": "House of the false heart, mutation, instability, revolution."
},
{
"id": "C02",
"n": "Two of Cups",
"u": "Love, friendship and getting along.",
"r": "The same as upright, with love, friendship and getting along.",
"wu": "Love, passion, friendship, affinity, union, concord, sympathy, the interrelation of the sexes, and—as a suggestion apart from all offices of divination—that desire which is not in Nature, but by which Nature is sanctified.",
"wr": null
},
{
"id": "C03",
"n": "Three of Cups",
"u": "A celebration, a happy ending and healing.",
"r": "Things finish quickly, and there is too much of a good thing.",
"wu": "The conclusion of any matter in plenty, perfection and merriment; happy issue, victory, fulfilment, solace, healing.",
"wr": "Expedition, dispatch, achievement, end. It signifies also the side of excess in physical enjoyment, and the pleasures of the senses."
},
{
"id": "C04",
"n": "Four of Cups",
"u": "Boredom, and a gift that goes unnoticed.",
"r": "Something new is on the way.",
"wu": "Weariness, disgust, aversion, imaginary vexations, as if the wine of this world had caused satiety only; another wine, as if a fairy gift, is now offered the wastrel, but he sees no consolation therein. This is also a card of blended pleasure.",
"wr": "Novelty, presage, new instruction, new relations."
},
{
"id": "C05",
"n": "Five of Cups",
"u": "A loss, though something is left.",
"r": "News, family and old connections returning.",
"wu": "It is a card of loss, but something remains over; three have been taken, but two are left; it is a card of inheritance, patrimony, transmission, but not corresponding to expectations; with some interpreters it is a card of marriage, but not without bitterness or frustration.",
"wr": "News, alliances, affinity, consanguinity, ancestry, return, false projects."
},
{
"id": "C06",
"n": "Six of Cups",
"u": "Happy memories and looking back.",
"r": "The future, and what is about to happen.",
"wu": "A card of the past and of memories, looking back, as—for example—on childhood; happiness, enjoyment, but coming rather from the past; things that have vanished. Another reading reverses this, giving new relations, new knowledge, new environment, and then the children are disporting in an unfamiliar precinct.",
"wr": "The future, renewal, that which will come to pass presently."
},
{
"id": "C07",
"n": "Seven of Cups",
"u": "Daydreams and wishes that are not real yet.",
"r": "Wanting something and deciding to get it.",
"wu": "Fairy favours, images of reflection, sentiment, imagination, things seen in the glass of contemplation; some attainment in these degrees, but nothing permanent or substantial is suggested.",
"wr": "Desire, will, determination, project."
},
{
"id": "C08",
"n": "Eight of Cups",
"u": "Walking away from something that is finished.",
"r": "Great joy and feasting.",
"wu": "The card speaks for itself on the surface, but other readings are entirely antithetical—giving joy, mildness, timidity, honour, modesty. In practice, it is usually found that the card shews the decline of a matter, or that a matter which has been thought to be important is really of slight consequence—either for good or evil.",
"wr": "Great joy, happiness, feasting."
},
{
"id": "C09",
"n": "Nine of Cups",
"u": "Contentment and a wish that comes true.",
"r": "Truth and loyalty, with a few mistakes.",
"wu": "Concord, contentment, physical bien-être; also victory, success, advantage; satisfaction for the Querent or person for whom the consultation is made.",
"wr": "Truth, loyalty, liberty; but the readings vary and include mistakes, imperfections, etc."
},
{
"id": "C10",
"n": "Ten of Cups",
"u": "Lasting happiness with the people you love.",
"r": "An unsettled heart and a short temper.",
"wu": "Contentment, repose of the entire heart; the perfection of that state; also perfection of human love and friendship; if with several picture-cards, a person who is taking charge of the Querent's interests; also the town, village or country inhabited by the Querent.",
"wr": "Repose of the false heart, indignation, violence."
},
{
"id": "C11",
"n": "Page of Cups",
"u": "A thoughtful messenger, news and quiet study.",
"r": "A crush, or a bit of flattery.",
"wu": "Fair young man, one impelled to render service and with whom the Querent will be connected; a studious youth; news, message; application, reflection, meditation; also these things directed to business.",
"wr": "Taste, inclination, attachment, seduction, deception, artifice."
},
{
"id": "C12",
"n": "Knight of Cups",
"u": "An invitation or an offer arriving.",
"r": "Sweet talk that deserves a second look.",
"wu": "Arrival, approach—sometimes that of a messenger; advances, proposition, demeanour, invitation, incitement.",
"wr": "Trickery, artifice, subtlety, swindling, duplicity, fraud."
},
{
"id": "C13",
"n": "Queen of Cups",
"u": "Loving wisdom and good intuition.",
"r": "Mixed feelings, and a reason to look twice.",
"wu": "Good, fair woman; honest, devoted woman, who will do service to the Querent; loving intelligence, and hence the gift of vision; success, happiness, pleasure; also wisdom, virtue; a perfect spouse and a good mother.",
"wr": "The accounts vary; good woman; otherwise, distinguished woman but one not to be trusted; perverse woman; vice, dishonour, depravity."
},
{
"id": "C14",
"n": "King of Cups",
"u": "Fairness, responsibility, kindness, art and learning.",
"r": "Unfairness and a setback.",
"wu": "Fair man, man of business, law, or divinity; responsible, disposed to oblige the Querent; also equity, art and science, including those who profess science, law and art; creative intelligence.",
"wr": "Dishonest, double-dealing man; roguery, exaction, injustice, vice, scandal, pillage, considerable loss."
},
{
"id": "S01",
"n": "Ace of Swords",
"u": "Great force and triumph, in love or in anger.",
"r": "The same force, pushed too far.",
"wu": "Triumph, the excessive degree in everything, conquest, triumph of force. It is a card of great force, in love as well as in hatred. The crown may carry a much higher significance than comes usually within the sphere of fortune-telling.",
"wr": "The same, but the results are disastrous; another account says—conception, childbirth, augmentation, multiplicity."
},
{
"id": "S02",
"n": "Two of Swords",
"u": "A truce, with balance, courage and friendship.",
"r": "Mixed messages and a hard choice.",
"wu": "Conformity and the equipoise which it suggests, courage, friendship, concord in a state of arms; another reading gives tenderness, affection, intimacy. The suggestion of harmony and other favourable readings must be considered in a qualified manner, as Swords generally are not symbolical of beneficent forces in human affairs.",
"wr": "Imposture, falsehood, duplicity, disloyalty."
},
{
"id": "S03",
"n": "Three of Swords",
"u": "Heartbreak, separation or delay.",
"r": "Confusion, mistakes and loss.",
"wu": "Removal, absence, delay, division, rupture, dispersion, and all that the design signifies naturally, being too simple and obvious to call for specific enumeration.",
"wr": "Mental alienation, error, loss, distraction, disorder, confusion."
},
{
"id": "S04",
"n": "Four of Swords",
"u": "Rest, retreat and keeping watch.",
"r": "Being careful and sensible again.",
"wu": "Vigilance, retreat, solitude, hermit's repose, exile, tomb and coffin. It is these last that have suggested the design.",
"wr": "Wise administration, circumspection, economy, avarice, precaution, testament."
},
{
"id": "S05",
"n": "Five of Swords",
"u": "A loss, or losing face.",
"r": "The same loss, and saying goodbye.",
"wu": "Degradation, destruction, revocation, infamy, dishonour, loss, with the variants and analogues of these.",
"wr": "The same; burial and obsequies."
},
{
"id": "S06",
"n": "Six of Swords",
"u": "A journey over water, and moving on.",
"r": "A confession, or something said out loud.",
"wu": "Journey by water, route, way, envoy, commissionary, expedient.",
"wr": "Declaration, confession, publicity; one account says that it is a proposal of love."
},
{
"id": "S07",
"n": "Seven of Swords",
"u": "A plan or a hope that might fail.",
"r": "Good advice, and possibly some gossip.",
"wu": "Design, attempt, wish, hope, confidence; also quarrelling, a plan that may fail, annoyance. The design is uncertain in its import, because the significations are widely at variance with each other.",
"wr": "Good advice, counsel, instruction, slander, babbling."
},
{
"id": "S08",
"n": "Eight of Swords",
"u": "Feeling trapped or stuck.",
"r": "Trouble and surprises that nobody planned.",
"wu": "Bad news, violent chagrin, crisis, censure, power in trammels, conflict, calumny; also sickness.",
"wr": "Disquiet, difficulty, opposition, accident, treachery; what is unforeseen; fatality."
},
{
"id": "S09",
"n": "Nine of Swords",
"u": "Disappointment and worry.",
"r": "Doubt, suspicion and reasonable fears.",
"wu": "Death, failure, miscarriage, delay, deception, disappointment, despair.",
"wr": "Imprisonment, suspicion, doubt, reasonable fear, shame."
},
{
"id": "S10",
"n": "Ten of Swords",
"u": "Sadness at its lowest point, with better days after it.",
"r": "Some success that will not last.",
"wu": "Whatsoever is intimated by the design; also pain, affliction, tears, sadness, desolation. It is not especially a card of violent death.",
"wr": "Advantage, profit, success, favour, but none of these are permanent; also power and authority."
},
{
"id": "S11",
"n": "Page of Swords",
"u": "Watching closely and checking things out.",
"r": "Being caught unprepared.",
"wu": "Authority, overseeing, secret service, vigilance, spying, examination, and the qualities thereto belonging.",
"wr": "More evil side of these qualities; what is unforeseen, unprepared state; sickness is also intimated."
},
{
"id": "S12",
"n": "Knight of Swords",
"u": "Bravery and skill, and rushing in to fight.",
"r": "Rash and reckless behavior.",
"wu": "Skill, bravery, capacity, defence, address, enmity, wrath, war, destruction, opposition, resistance, ruin. There is therefore a sense in which the card signifies death, but it carries this meaning only in its proximity to other cards of fatality.",
"wr": "Imprudence, incapacity, extravagance."
},
{
"id": "S13",
"n": "Queen of Swords",
"u": "Sadness, absence and going without.",
"r": "Sharp words and a narrow view.",
"wu": "Widowhood, female sadness and embarrassment, absence, sterility, mourning, privation, separation.",
"wr": "Malice, bigotry, artifice, prudery, bale, deceit."
},
{
"id": "S14",
"n": "King of Swords",
"u": "Judgment, command and sharp thinking.",
"r": "Harshness and being too strict.",
"wu": "Whatsoever arises out of the idea of judgment and all its connexions—power, command, authority, militant intelligence, law, offices of the crown, and so forth.",
"wr": "Cruelty, perversity, barbarity, perfidy, evil intention."
},
{
"id": "P01",
"n": "Ace of Pentacles",
"u": "Complete contentment, and wealth.",
"r": "The bad side of money, though still wealth.",
"wu": "Perfect contentment, felicity, ecstasy; also speedy intelligence; gold.",
"wr": "The evil side of wealth, bad intelligence; also great riches. In any case it shews prosperity, comfortable material conditions, but whether these are of advantage to the possessor will depend on whether the card is reversed or not."
},
{
"id": "P02",
"n": "Two of Pentacles",
"u": "Juggling several things and having fun.",
"r": "Pretending to be happy, and letters or writing.",
"wu": "On the one hand it is represented as a card of gaiety, recreation and its connexions, which is the subject of the design; but it is read also as news and messages in writing, as obstacles, agitation, trouble, embroilment.",
"wr": "Enforced gaiety, simulated enjoyment, literal sense, handwriting, composition, letters of exchange."
},
{
"id": "P03",
"n": "Three of Pentacles",
"u": "Skilled work and recognition.",
"r": "Average work and pettiness.",
"wu": "Métier, trade, skilled labour; usually, how-ever, regarded as a card of nobility, aristocracy, renown, glory.",
"wr": "Mediocrity, in work and otherwise, puerility, pettiness, weakness."
},
{
"id": "P04",
"n": "Four of Pentacles",
"u": "Holding on tightly to what you have.",
"r": "Delay and opposition.",
"wu": "The surety of possessions, cleaving to that which one has, gift, legacy, inheritance.",
"wr": "Suspense, delay, opposition."
},
{
"id": "P05",
"n": "Five of Pentacles",
"u": "Hard times and money trouble.",
"r": "Disorder, and things that need putting back together.",
"wu": "The card foretells material trouble above all, whether in the form illustrated—that is, destitution—or otherwise. For some cartomancists, it is a card of love and lovers—wife, husband, friend, mistress; also concordance, affinities. These alternatives cannot be harmonized.",
"wr": "Disorder, chaos, ruin, discord, profligacy."
},
{
"id": "P06",
"n": "Six of Pentacles",
"u": "Gifts, generosity and good times now.",
"r": "Envy and wanting more.",
"wu": "Presents, gifts, gratification; another account says attention, vigilance; now is the accepted time, present prosperity, etc.",
"wr": "Desire, cupidity, envy, jealousy, illusion."
},
{
"id": "P07",
"n": "Seven of Pentacles",
"u": "Money and business, and waiting to see what grows.",
"r": "Worry about money you might lend.",
"wu": "These are exceedingly contradictory; in the main, it is a card of money, business, barter; but one reading gives altercation, quarrel—and another innocence, ingenuity, purgation.",
"wr": "Cause for anxiety regarding money which it may be proposed to lend."
},
{
"id": "P08",
"n": "Eight of Pentacles",
"u": "Work, skill and learning a trade.",
"r": "Ambition without a purpose.",
"wu": "Work, employment, commission, craftsmanship, skill in craft and business, perhaps in the preparatory stage.",
"wr": "Voided ambition, vanity, cupidity, exaction, usury. It may also signify the possession of skill, in the sense of the ingenious mind turned to cunning and intrigue."
},
{
"id": "P09",
"n": "Nine of Pentacles",
"u": "Safety, success and good judgment.",
"r": "Plans that fall through.",
"wu": "Prudence, safety, success, accomplishment, certitude, discernment.",
"wr": "Roguery, deception, voided project, bad faith."
},
{
"id": "P10",
"n": "Ten of Pentacles",
"u": "Family, home and wealth.",
"r": "Chance and loss, and sometimes a gift.",
"wu": "Gain, riches; family matters, archives, extraction, the abode of a family.",
"wr": "Chance, fatality, loss, robbery, games of hazard; sometimes gift, dowry, pension."
},
{
"id": "P11",
"n": "Page of Pentacles",
"u": "Study, careful thought and news.",
"r": "Wasteful spending and unwelcome news.",
"wu": "Application, study, scholarship, reflection; another reading says news, messages and the bringer thereof; also rule, management.",
"wr": "Prodigality, dissipation, liberality. luxury; unfavourable news."
},
{
"id": "P12",
"n": "Knight of Pentacles",
"u": "Being useful, reliable and responsible.",
"r": "Being stuck in a rut and careless.",
"wu": "Utility, serviceableness, interest, responsibility, rectitude—all on the normal and external plane.",
"wr": "inertia, idleness, repose of that kind, stagnation; also placidity, discouragement, carelessness."
},
{
"id": "P13",
"n": "Queen of Pentacles",
"u": "Generosity, comfort and security.",
"r": "Doubt and worry.",
"wu": "Opulence, generosity, magnificence, security, liberty.",
"wr": "Evil, suspicion, suspense, fear, mistrust."
},
{
"id": "P14",
"n": "King of Pentacles",
"u": "Business sense and steady success.",
"r": "Shaky footing and a need for care.",
"wu": "Valour, realizing intelligence, business and normal intellectual aptitude, sometimes mathematical gifts and attainments of this kind; success in these paths.",
"wr": "Vice, weakness, ugliness, perversity, corruption, peril."
}
];

;/* ======== js/tarotlore.js ======== */
'use strict';
/* Details for the tarot zoom (js/tarot.js): for each of the 78 cards, what is in the card's picture (p: Jackie's deck of Nov 25, animals in place of the people of Pamela Colman Smith's 1909 pictures), its sign,
   planet or element in the Golden Dawn's system (s), which Waite and Smith both knew as members of that order, and for
   some cards a note on how it was made or how it differs from older decks (n). Written for the game as plain sentences.
   The astrology: each Major Arcana card has a sign, a planet or an element; the suits are fire (Wands), water (Cups), air
   (Swords) and earth (Pentacles); the number cards 2 to 10 each have a decan, ten degrees of a sign ruled by a planet. */
const TAROT_LORE={
M00:{p:'A fox in a feathered hat steps toward the edge of a cliff, holding a white rose, with a bundle on a stick and a small white dog alongside.',s:{e:'air'},n:'Older decks leave the Fool without a number or put it last. This deck numbers it 0 and puts it first.'},
M01:{p:'A raccoon raises a wand to the sky and points the other paw at the ground, with a cup, a sword, a wand and a pentacle on the table.',s:{pl:'mercury'},n:'The sideways figure eight above the head is the sign for infinity.'},
M02:{p:'An owl in a moon crown sits between a dark pillar and a pale pillar, holding a scroll, with a crescent moon at its feet.',s:{pl:'moon'}},
M03:{p:'A deer with a crown of stars rests on a cushion in a field of ripe wheat, with trees and a waterfall behind.',s:{pl:'venus'}},
M04:{p:'A crowned ram sits on a stone throne carved with rams\' heads, holding an ankh scepter and a gold orb.',s:{sg:0}},
M05:{p:'A heron in a tall crown raises one wing in blessing between two pillars, with two small birds and a pair of crossed keys below.',s:{sg:1}},
M06:{p:'Two swans face each other beneath a great white bird and the sun, with a fruit tree on one side and a tree of flames on the other.',s:{sg:2},n:'Older decks show one person choosing between two others while Cupid aims an arrow. The 1909 deck changed it to a garden with an angel, and this deck keeps that arrangement.'},
M07:{p:'A stag stands in a chariot under a canopy of stars, with a black cat and a white cat sitting in front.',s:{sg:3}},
M08:{p:'A hare gently holds the jaws of a lion.',s:{sg:4},n:'In older decks Strength is number 11 and Justice is number 8. Waite swapped them so that their signs, Leo and Libra, fall in the order of the zodiac.'},
M09:{p:'A tortoise stands on a mountain peak, holding up a lantern with a star inside and leaning on a staff.',s:{sg:5}},
M10:{p:'A wheel hangs in the sky with a sphinx on top, a snake on one side and a red jackal on the other, and four creatures in the corners.',s:{pl:'jupiter'}},
M11:{p:'A crowned crane sits between two pillars, holding a sword upright in one wing and a pair of scales in the other.',s:{sg:6},n:'In older decks Justice is number 8 and Strength is number 11. Waite swapped them so that their signs, Leo and Libra, fall in the order of the zodiac.'},
M12:{p:'A bat hangs calmly upside down from a leafy branch, with light around its head.',s:{e:'water'}},
M13:{p:'A raven rides a white horse and carries a black flag with a white rose, while the sun rises between two towers.',s:{sg:7}},
M14:{p:'A swan stands in a pool and pours water from one cup into another, with irises on the bank.',s:{sg:8}},
M15:{p:'A winged goat sits on a block holding a torch, and two mice sit below on a loose chain.',s:{sg:9},n:'The chain around the two mice is loose enough to lift off.'},
M16:{p:'Lightning strikes a tall tower, knocking the crown from its top and setting it on fire.',s:{pl:'mars'}},
M17:{p:'A heron kneels by a pool under a great star and pours water from two jugs, one into the pool and one onto the land.',s:{sg:10}},
M18:{p:'A dog and a wolf howl at the moon between two towers, while a crayfish climbs out of a pool.',s:{sg:11}},
M19:{p:'A kitten rides a white horse under a huge sun, holding an orange banner, with sunflowers along a wall.',s:{pl:'sun'},n:'Older decks show two children standing by a wall. The 1909 deck changed it to one child on a horse, and here the rider is a kitten.'},
M20:{p:'A great white bird blows a trumpet from the clouds, and rabbits stand up out of open boxes on the water with their paws raised.',s:{e:'fire'}},
M21:{p:'A hare dances inside a wreath holding two wands, with a dove, an eagle, a bull and a lion in the corners.',s:{pl:'saturn'},n:'The same four creatures appear in the corners of the Wheel of Fortune.'},
W01:{p:'A leafy branch grows from a cloud, with a castle on a hill below.'},
W02:{p:'A fox stands on a castle wall holding a globe, between two wands, and looks out to sea.',s:{d:['mars',0]}},
W03:{p:'A fox stands on a cliff among three wands and watches a ship on the sea.',s:{d:['sun',0]}},
W04:{p:'Two foxes raise bunches of flowers beneath a garland hung on four wands, with a castle behind.',s:{d:['venus',0]}},
W05:{p:'Five young foxes wave their wands at each other in a tangle.',s:{d:['saturn',4]}},
W06:{p:'A fox in a laurel wreath rides a white horse and holds up a wand with a wreath on it, while five foxes hold up wands behind a hedge.',s:{d:['jupiter',4]}},
W07:{p:'A fox stands on a hilltop holding a wand across its body, with six more wands rising from below.',s:{d:['mars',4]}},
W08:{p:'Eight wands fly through the air over a river and green hills.',s:{d:['mercury',8]},n:'This is one of the few cards in the deck with no figure in it.'},
W09:{p:'A fox holds a wand upright in both paws and glances to one side, with a row of wands standing behind it.',s:{d:['moon',8]}},
W10:{p:'A fox, seen from behind, hugs a bundle of ten wands and carries it up a path toward a town.',s:{d:['saturn',8]},n:'The 1909 card this one is adapted from was based on a card in the Sola Busca deck, made in Italy in the 1490s. The British Museum had put photographs of that deck on display in 1907.'},
W11:{p:'A young fox in a feathered hat and a cape stands in the desert and looks up at a tall wand.'},
W12:{p:'A fox in armor rides a rearing horse and holds a wand, with pyramids behind.'},
W13:{p:'A crowned fox sits on a throne with lions on its arms, holding a wand and a sunflower, with a black cat in front.'},
W14:{p:'A crowned fox sits on a throne decorated with lions and salamanders, holding a flowering wand, with a salamander at its feet.'},
C01:{p:'Streams of water pour from a large cup on a cloud into a pond of lilies, and a dove flies down to it.'},
C02:{p:'Two otters face each other and touch cups, beneath a winged lion\'s head and a staff with two snakes.',s:{d:['venus',3]}},
C03:{p:'Three otters dance and raise their cups together, with fruit and a pumpkin at their feet.',s:{d:['mercury',3]}},
C04:{p:'An otter sits under a tree with its arms crossed, with three cups in front of it and a fourth offered from a cloud.',s:{d:['moon',3]}},
C05:{p:'An otter in a dark cloak looks down at three spilled cups, with two cups still standing behind and a bridge beyond.',s:{d:['mars',7]}},
C06:{p:'A bigger otter hands a cup of white flowers to a smaller otter, with five more cups of flowers in front.',s:{d:['sun',7]}},
C07:{p:'An otter looks up at seven cups on a cloud, each holding something different: a castle, jewels, a wreath, a dragon, a snake, a star and a shape under a cloth.',s:{d:['venus',7]}},
C08:{p:'An otter with a pack and a staff walks away from eight cups toward the mountains under a moon.',s:{d:['saturn',11]}},
C09:{p:'A contented otter sits on a bench with its arms crossed, beneath an arch of nine cups.',s:{d:['jupiter',11]},n:'Many readers call this the wish card.'},
C10:{p:'Two otters and two small ones raise their arms to a rainbow of ten cups, with a house and a river behind.',s:{d:['mars',11]}},
C11:{p:'A young otter in a feathered hat stands by the sea and looks at a fish peeking out of a cup.'},
C12:{p:'An otter in armor and a winged helmet rides a calm white horse and holds out a cup.'},
C13:{p:'A crowned otter sits on a shell throne at the edge of the sea and gazes at an ornate covered cup.'},
C14:{p:'A crowned otter sits on a throne on the sea, holding a cup and a scepter, with a fish leaping and a ship behind.'},
S01:{p:'A sword stands upright on a cloud, its tip passing through a crown hung with two leafy branches.'},
S02:{p:'A blindfolded crow perches on a bench by the sea, holding two crossed swords, under a crescent moon.',s:{d:['moon',6]}},
S03:{p:'Three swords pierce a red heart under rain clouds.',s:{d:['saturn',6]},n:'The 1909 card this one is adapted from was based on a card in the Sola Busca deck, made in Italy in the 1490s. The British Museum had put photographs of that deck on display in 1907.'},
S04:{p:'A crow sleeps perched on the back of a stone bench, beneath three hanging swords and a stained-glass window, with a fourth sword on the floor.',s:{d:['jupiter',6]}},
S05:{p:'A crow holds three swords under its wing and watches two other crows walk away, with two swords left on the ground.',s:{d:['venus',10]}},
S06:{p:'A crow poles a boat across the water with two passengers and six swords standing in the bow.',s:{d:['mercury',10]}},
S07:{p:'A crow hurries away from a camp of tents carrying five swords, leaving two stuck in the ground.',s:{d:['moon',10]}},
S08:{p:'A blindfolded crow stands among eight swords stuck in the ground, with a castle on the hill behind.',s:{d:['jupiter',2]}},
S09:{p:'A crow sits up in bed with its head bowed, beneath nine swords on the dark wall.',s:{d:['mars',2]}},
S10:{p:'Ten swords stand in the ground by the water, as the sun begins to rise.',s:{d:['sun',2]}},
S11:{p:'A young crow in a scarf stands on a windy rock and holds up a sword.'},
S12:{p:'A crow in a cape rides a galloping white horse with a sword raised, past trees bent by the wind.'},
S13:{p:'A crowned crow perches on a throne among the clouds, holding a sword upright and raising its other wing.'},
S14:{p:'A crowned crow perches facing forward on a tall throne, holding a sword, with butterflies and crescent moons beside it.'},
P01:{p:'A large gold coin rests on a cloud above a garden with an arch in its hedge.'},
P02:{p:'A badger in a tall hat dances with two coins inside a looped ribbon, while ships ride big waves behind.',s:{d:['jupiter',9]},n:'The ribbon forms a sideways figure eight, the sign for infinity.'},
P03:{p:'A badger stonemason works on a cathedral arch while two others hold up the plans.',s:{d:['mars',9]}},
P04:{p:'A crowned badger sits hugging one coin, with one on its head and one under each foot.',s:{d:['sun',9]}},
P05:{p:'Two badgers in scarves walk through the snow past a lit window with five coins in it.',s:{d:['mercury',1]}},
P06:{p:'A badger in a robe holds a pair of scales and drops coins to two kneeling badgers.',s:{d:['moon',1]}},
P07:{p:'A badger leans on a spade and looks at a bush with seven coins growing on it.',s:{d:['saturn',1]}},
P08:{p:'A badger at a workbench hammers a coin, with six finished coins hanging on the wall and one at its feet.',s:{d:['sun',5]}},
P09:{p:'A badger in a flowered robe stands in a vineyard with a hunting bird on its paw, and a snail passes by.',s:{d:['venus',5]}},
P10:{p:'An old badger sits with two white dogs beneath an arch of ten coins, with a family and a castle behind.',s:{d:['mercury',5]}},
P11:{p:'A young badger stands in a meadow of flowers and holds up a single coin to look at it.'},
P12:{p:'A badger in armor sits on a black horse that is standing still, holding a coin, beside a ploughed field.',n:'This is the only knight in the deck whose horse is not moving.'},
P13:{p:'A crowned badger sits on a throne under an arch of flowers with a coin in its lap, and a white rabbit sits nearby.'},
P14:{p:'A crowned badger in a robe covered with grapes sits on a throne carved with bulls\' heads, holding a coin and a scepter.'}};
const TAROT_SUIT_ELEMENT={W:'fire',C:'water',S:'air',P:'earth'};
const TAROT_ROMAN=['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
const TAROT_RANK=['','Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'];
// the details as plain sentences: the picture, its place in the deck, its astrology (with tonight's sky if it matches), a note
function tarotLore(c,now){const L=TAROT_LORE[c.id]||{},out=[],maj=c.id[0]==='M',num=+c.id.slice(1),cap=w=>w[0].toUpperCase()+w.slice(1);
  if(L.p)out.push(['In the picture',L.p]);
  if(maj)out.push(['In the deck','This is card '+TAROT_ROMAN[num]+' of the 22 Major Arcana, which are numbered 0 to XXI.']);
  else{const su=SUIT[c.id[0]];out.push(['In the deck','This is one of the 14 '+su.n+' cards. '+su.n+' are the suit of '+su.m+'.'])}
  const s=L.s||{};let sky='',sg=null;
  if(s.sg!=null){sg=s.sg;sky='This card belongs to the sign '+SIGNS[sg]+'.'}
  else if(s.pl)sky='This card belongs to '+(s.pl==='sun'||s.pl==='moon'?'the '+s.pl:cap(s.pl))+'.';
  else if(s.e)sky='This card belongs to the element of '+s.e+'.';
  else if(s.d){sg=s.d[1];const which=['first','middle','last'][(num-2)%3];sky='This card belongs to the '+which+' ten days of '+SIGNS[sg]+', which '+(s.d[0]==='sun'||s.d[0]==='moon'?'the '+s.d[0]:cap(s.d[0]))+' rules.'}
  else sky=num===1?'The Ace stands for the whole element of '+TAROT_SUIT_ELEMENT[c.id[0]]+', the element of '+SUIT[c.id[0]].n+'.':'As a court card it belongs to '+TAROT_SUIT_ELEMENT[c.id[0]]+', the element of '+SUIT[c.id[0]].n+'.';
  if(typeof skyLon==='function'){const t=now||Date.now(),ms=skySign(skyLon('moon',t)).i,ss=skySign(skyLon('sun',t)).i;
    if(sg!=null&&ms===sg)sky+=' The moon is in '+SIGNS[sg]+' right now.';else if(sg!=null&&ss===sg)sky+=' The sun is in '+SIGNS[sg]+' right now.';
    else if(s.pl&&s.pl!=='sun'&&s.pl!=='moon'&&skyChart(t)[s.pl].rx)sky+=' '+cap(s.pl)+' is retrograde right now.'}
  out.push(['In astrology',sky]);
  if(L.n)out.push(['About this card',L.n]);
  else if(!maj&&num>=2&&num<=10)out.push(['About this card','Before 1909, most number cards showed only a pattern of '+SUIT[c.id[0]].n.toLowerCase()+'. The 1909 deck that these cards are adapted from gave every number card a full scene, drawn by Pamela Colman Smith.']);
  return out}

;/* ======== js/tarotread.js ======== */
'use strict';
/* How the tarot is read in the game (js/tarot.js). Jackie, Nov 17: "the overall reading should lean toward modern
   interpretation", with Waite's wording included as the source underneath.
   TAROT_M: how most readers read each card today, upright. TAROT_MR: the same card reversed, read the modern way (the
   upright meaning blocked, turned inward, overdone or just ending), kept gentle: nothing accuses anyone of lying,
   betrayal or cruelty. These two are the meaning shown under a card and at the top of its page.
   TAROT_K: each of those boiled down to a few words that fit inside a sentence [upright, reversed], for the summary
   under the spread.
   TAROT_X: for some cards, a detail of the picture or a way of reading it that belongs to that card alone.
   All written for the game from common knowledge of the deck. Waite's own words and their plain version are in
   js/tarotdata.js. */
const TAROT_K={
M00:["trust and a fresh start","hesitation before a leap"],
M01:["turning an idea into something real","talent not yet used"],
M02:["trusting what you know","hunches going unheard"],
M03:["nurture and creative work","a need to care for yourself"],
M04:["structure and steady authority","rules that have stopped helping"],
M05:["teachers and the accepted way","finding your own way"],
M06:["a relationship or a choice of the heart","being out of step with someone"],
M07:["determination and self-control","a loss of direction"],
M08:["patience and calm courage","self-doubt"],
M09:["time alone to find your own answers","the end of a quiet spell"],
M10:["a turning point","a change you would like to resist"],
M11:["truth and owning up","something that feels unfair"],
M12:["a pause and a new point of view","waiting longer than needed"],
M13:["the end of one chapter","holding on to what is over"],
M14:["moderation and slow healing","a need to find the middle"],
M15:["a habit you could walk away from","breaking free of a habit"],
M16:["the truth arriving all at once","a shake-up put off"],
M17:["healing and calm","a need for fresh hope"],
M18:["dreams and things that look different at night","confusion clearing"],
M19:["joy and success","joy that is slow to arrive"],
M20:["a wake-up call and a second chance","a call not yet heard"],
M21:["completion","one last step to finish"],
W01:["a spark of inspiration","a slow start"],
W02:["planning and deciding whether to go","playing it safe"],
W03:["looking ahead to what is coming in","plans taking longer"],
W04:["a celebration or a homecoming","feeling unsettled at home"],
W05:["friendly rivalry","tension easing"],
W06:["public recognition","going unnoticed"],
W07:["standing up for what you believe","feeling worn down"],
W08:["quick news and movement","a slowdown"],
W09:["resilience","tiredness"],
W10:["burnout and too much to carry","putting a burden down"],
W11:["curiosity and a new idea","impatience"],
W12:["passion and adventure","restless energy"],
W13:["confidence and charm","shaken confidence"],
W14:["leadership and vision","expecting too much of others"],
C01:["new feelings and an open heart","feelings held in"],
C02:["a partnership of equals","a talk that needs to happen"],
C03:["friendship and good times","feeling left out"],
C04:["apathy and a time to think again","waking up to a new chance"],
C05:["grief and regret","moving on from a loss"],
C06:["nostalgia and old friends","leaving the past behind"],
C07:["too many choices","choosing one thing"],
C08:["leaving what no longer satisfies","wondering whether to stay"],
C09:["satisfaction","still wanting more"],
C10:["a happy family and a full heart","small strains at home"],
C11:["imagination and a gentle surprise","a creative block"],
C12:["romance and following your heart","a dream that needs grounding"],
C13:["compassion","a need for care yourself"],
C14:["calm in a storm","bottled-up feelings"],
S01:["clarity and a breakthrough","muddled thinking"],
S02:["a hard decision","a stalemate ending"],
S03:["heartbreak that needs to be felt","an old hurt healing"],
S04:["rest and recovery","getting back up"],
S05:["a win that costs too much","making peace"],
S06:["a move to calmer water","unfinished business"],
S07:["strategy and a shortcut","coming clean"],
S08:["being trapped by your own thoughts","seeing the way out"],
S09:["anxiety and night worries","worries easing"],
S10:["a low point, with better days after","the worst being over"],
S11:["curiosity and a sharp mind","talk without action"],
S12:["ambition and haste","a need to slow down"],
S13:["clear sight and firm boundaries","being too hard on yourself"],
S14:["fair, clear thinking","overthinking"],
P01:["a new chance with money or work","a plan that needs more thought"],
P02:["balance and juggling","too much to juggle"],
P03:["teamwork","a team out of step"],
P04:["saving and control","a loosening grip"],
P05:["hardship, with help nearby","help being accepted"],
P06:["giving and receiving","uneven giving"],
P07:["patience and a long investment","effort not yet paid off"],
P08:["diligence and practice","perfectionism"],
P09:["independence and enjoying what you earned","overworking"],
P10:["a legacy and family","family tension"],
P11:["eagerness to learn","procrastination"],
P12:["slow, steady progress","boredom with routine"],
P13:["a caring, practical home","forgetting your own needs"],
P14:["abundance and security","too much focus on money"]};
const TAROT_M={
"M00": "Trust, a beginning, and being willing to look silly.",
"M01": "Turning an idea into something real.",
"M02": "Intuition, and trusting what you know without being told.",
"M03": "Nurture, comfort, nature and creative work.",
"M04": "Structure, rules and authority, sometimes a parent or a boss.",
"M05": "Teachers, institutions and doing things the accepted way.",
"M06": "A relationship, or a choice that shows what you value.",
"M07": "Determination and self-control, steering two opposite pulls in one direction.",
"M08": "Patience and calm courage, taming something with kindness.",
"M09": "Time alone, looking inward and finding your own answers.",
"M10": "A turning point, and luck that goes up and comes down again.",
"M11": "Truth, cause and effect, and owning up to what you did.",
"M12": "A pause, letting go, and looking at a problem upside down.",
"M13": "Almost never a real death. It is the end of one chapter and a change that cannot be undone.",
"M14": "Moderation, blending opposites and healing slowly.",
"M15": "A habit, a temptation or an attachment that you could walk away from.",
"M16": "A false structure falling down, with the truth arriving all at once.",
"M17": "Healing, calm and faith after a hard time.",
"M18": "Dreams, illusions, fears and things that look different at night.",
"M19": "Joy, energy and success. Many readers call it the best card in the deck.",
"M20": "A wake-up call, forgiveness and a second chance.",
"M21": "Completion, the end of a full cycle before a new one begins.",
"W01": "A spark of inspiration or a burst of energy.",
"W02": "Planning, and deciding between staying and going.",
"W03": "Looking ahead and waiting for your ships to come in.",
"W04": "A celebration, a homecoming or a milestone such as a wedding.",
"W05": "Friendly rivalry, clashing opinions or a messy group project.",
"W06": "Public recognition and being praised by others.",
"W07": "Defending your position and standing up for what you believe.",
"W08": "Quick news, travel and everything happening at once.",
"W09": "Resilience, being tired and bruised but still on guard.",
"W10": "Burnout, and responsibilities you could put down or share.",
"W11": "Curiosity, enthusiasm and a new idea.",
"W12": "Passion and adventure, acting first and thinking later.",
"W13": "Confidence, charm and independence.",
"W14": "Leadership and vision, someone who inspires others.",
"C01": "New feelings, a new love or friendship, an open heart.",
"C02": "A partnership of equals, in love or anywhere else.",
"C03": "Friendship, community and good times together.",
"C04": "Apathy and turning inward, a time to think again.",
"C05": "Grief and regret, with attention on what spilled and not on what still stands.",
"C06": "Nostalgia, childhood, kindness and old friends.",
"C07": "Too many choices, fantasy and wishful thinking.",
"C08": "Leaving something that looks fine but no longer satisfies.",
"C09": "Satisfaction and pleasure, sometimes smugness.",
"C10": "A happy family and a full heart.",
"C11": "A gentle surprise, imagination and the start of something creative.",
"C12": "Romance, charm and following your heart.",
"C13": "Compassion, sensitivity and caring for others.",
"C14": "Calm in a storm, steady feelings and a good listener.",
"S01": "Clarity, a breakthrough and a truth cut free.",
"S02": "A hard decision, a stalemate and refusing to look.",
"S03": "Heartbreak, a painful truth and grief that needs to be felt.",
"S04": "Rest and recovery after a struggle.",
"S05": "A win that costs too much, and poor sportsmanship.",
"S06": "A transition, leaving trouble behind for calmer water.",
"S07": "Sneakiness, strategy and getting away with something.",
"S08": "Being trapped by your own thoughts, with more freedom than it seems.",
"S09": "Anxiety, bad dreams and worries that grow at night.",
"S10": "Rock bottom and a painful ending, after which things can only improve.",
"S11": "Curiosity, a sharp mind and a lot of talk.",
"S12": "Ambition and haste, charging straight at a goal.",
"S13": "Clear sight, honesty, independence and firm boundaries.",
"S14": "Intellect, authority and fair, clear thinking.",
"P01": "A new chance with money or work, a seed to plant.",
"P02": "Balance, adapting and juggling priorities.",
"P03": "Teamwork, and learning from people who know more.",
"P04": "Saving, control and fear of loss.",
"P05": "Hardship, illness and feeling left out, with help nearby that goes unnoticed.",
"P06": "Giving and receiving, and who holds the power in it.",
"P07": "Patience, a long investment and a pause to see how things are growing.",
"P08": "Diligence, practice and mastering a craft.",
"P09": "Independence, and enjoying what you earned yourself.",
"P10": "A legacy, an inheritance and family across generations.",
"P11": "A student, eager to learn, with a new practical goal.",
"P12": "Routine, hard work and slow, steady progress.",
"P13": "A caring, practical person and a comfortable home.",
"P14": "Abundance, security and a generous provider."
};
const TAROT_X={
"M00": "Many readers today treat the 21 numbered Major Arcana as one story, the Fool's journey, with the Fool as the traveler who meets each card in turn.",
"M01": "One paw points up and the other points down. Readers take this as the old saying \"as above, so below\".",
"M02": "Older decks call this card the Popess.",
"M03": "The heart-shaped shield carries the sign of Venus.",
"M04": "The scepter is shaped like an ankh, the Egyptian sign for life. The rams' heads on the throne are for Aries.",
"M05": "Older decks call this card the Pope.",
"M06": "Because of the older picture, many readers still read this card as a choice between two paths.",
"M07": "The driver holds no reins. Readers take this to mean the two animals are steered by will alone.",
"M08": "The same infinity sign floats above the Magician's head.",
"M09": "The star inside the lantern has six points.",
"M12": "In the 1909 deck the hanging figure crosses one leg to make the shape of a number 4.",
"M13": "Behind the rider, the sun is rising between two towers. The same two towers stand on the Moon card.",
"M14": "The water pours from one cup to the other without spilling.",
"M15": "The picture mirrors the Lovers: two small figures beneath a winged one, now on a chain.",
"M16": "Older French decks call this card the House of God.",
"M18": "A dog and a wolf howl at the moon, and a crayfish climbs out of the pool. The older Marseille decks show the same animals.",
"M19": "Some readers take this card as a plain yes.",
"M20": "The flag on the trumpet has a red cross on white.",
"C02": "A lion's head with wings rises above a staff with two snakes wound around it.",
"C04": "A fourth cup is offered from a cloud, and the sitter does not look at it.",
"C05": "Three cups have spilled and two still stand behind the otter, who has not turned around to see them.",
"C14": "The throne floats on the open sea.",
"S02": "The crow wears a blindfold. Readers take this as a choice that is being put off.",
"S07": "The crow carries five swords away and leaves two stuck in the ground.",
"S08": "Nothing ties the crow down, and nobody is standing guard.",
"S10": "The sky is black, but dawn is showing along the horizon.",
"W13": "A black cat sits at the foot of the throne.",
"P05": "The two badgers in the snow walk right past a lit window.",
"P09": "A hunting bird sits on the badger's paw.",
"P10": "The ten pentacles are laid out in the pattern of the Tree of Life from the Kabbalah. This is the only card in the deck that does this."
};
const TAROT_MR={
"M00": "Holding back from a leap, or leaping without looking.",
"M01": "Talent that is not being used yet, or scattered effort.",
"M02": "Ignoring your own hunches, or keeping too much to yourself.",
"M03": "Creative work that has stalled, or caring for others and forgetting yourself.",
"M04": "Too much control, or rules that have stopped helping.",
"M05": "Questioning tradition and finding your own way of doing things.",
"M06": "Being out of step with someone, or a choice that does not match what you value.",
"M07": "Losing direction, or pushing hard without a plan.",
"M08": "Self-doubt, and forgetting how strong you are.",
"M09": "Too much time alone, or coming back out after a quiet spell.",
"M10": "Luck on a downswing, and a change you would like to resist.",
"M11": "Something that feels unfair, or avoiding a hard look at your own part.",
"M12": "Stalling, or waiting longer than you need to.",
"M13": "Holding on to something that is already over.",
"M14": "Too much of one thing, and a need to find the middle again.",
"M15": "Breaking free of a habit or an attachment.",
"M16": "A shake-up that is avoided or put off for now.",
"M17": "Discouragement, and a need to find faith in things again.",
"M18": "Confusion clearing, and fears shrinking in daylight.",
"M19": "Joy that is a little clouded, or slow to arrive.",
"M20": "Doubting yourself and not hearing the call.",
"M21": "Something almost finished, with one step left.",
"W01": "A spark that has not caught yet, or a slow start.",
"W02": "Fear of the unknown, and playing it safe.",
"W03": "Delays, and plans that take longer to pay off.",
"W04": "A celebration put off, or feeling unsettled at home.",
"W05": "Avoiding a disagreement, or tension easing.",
"W06": "Going unnoticed, or doubting your own win.",
"W07": "Feeling worn down and tempted to give in.",
"W08": "Delays, and things slowing down.",
"W09": "Tiredness, and a guard that could come down a little.",
"W10": "Putting a burden down, or learning to share the load.",
"W11": "A new idea that fizzles, or impatience.",
"W12": "Rushing, or energy with nowhere to go.",
"W13": "Shyness, or confidence that has taken a knock.",
"W14": "Impatience, and expecting too much of others.",
"C01": "Feelings held in, or a need to refill your own cup.",
"C02": "Being out of balance with someone, and a talk that needs to happen.",
"C03": "Too much going out, or feeling left out of the group.",
"C04": "Waking up to a new chance.",
"C05": "Acceptance, and moving on from a loss.",
"C06": "Living in the past, or leaving it behind at last.",
"C07": "Getting clear, and choosing one thing.",
"C08": "Not being sure whether to stay or go.",
"C09": "Getting what you wanted and still wanting more.",
"C10": "Small strains at home, or a picture of happiness that is not quite real yet.",
"C11": "Moodiness, or a creative block.",
"C12": "Moodiness, or a dream that does not match real life.",
"C13": "Giving too much, and needing care yourself.",
"C14": "Feelings bottled up, or moods running the show.",
"S01": "Muddled thinking, and an idea that is not ready yet.",
"S02": "Too much information, or a stalemate finally ending.",
"S03": "Healing, and letting an old hurt go.",
"S04": "Restlessness, or getting back up after a rest.",
"S05": "Making peace, and letting an old argument go.",
"S06": "Unfinished business, or a move that is hard to make.",
"S07": "Coming clean, or having second thoughts about a shortcut.",
"S08": "Seeing the way out and taking it.",
"S09": "Worries easing, and reaching out for help.",
"S10": "Recovery, and the worst being over.",
"S11": "All talk and no action, or haste.",
"S12": "Impatience, and a need to slow down.",
"S13": "Being too hard on people, or on yourself.",
"S14": "Overthinking, or being cool where warmth is needed.",
"P01": "A chance missed, or a plan that needs more thought.",
"P02": "Juggling too much and dropping something.",
"P03": "Working alone, or a team that is out of step.",
"P04": "Loosening your grip, or spending more freely.",
"P05": "Recovery, and help being accepted.",
"P06": "Giving with strings attached, or kindness that feels uneven.",
"P07": "Impatience, and effort that has not paid off yet.",
"P08": "Perfectionism, or work that has lost its spark.",
"P09": "Overworking, or leaning on others more than you would like.",
"P10": "Family tension about money or tradition.",
"P11": "Procrastination, or losing interest in a goal.",
"P12": "Feeling stuck in a routine, or boredom.",
"P13": "Looking after everyone except yourself.",
"P14": "Too much focus on money or status."
};

;/* ======== js/tarot.js ======== */
'use strict';
/* THE MOON BOX: A TAROT READING (Jackie, Nov 16). Tap the little box with the moon on the right-hand bookcase and it opens
   over the room on a menu of what is inside (tarot, charts, the I Ching in js/iching.js; Nov 17). The tarot: a velvet cloth and a real deck, the Rider-Waite-Smith tarot (Pamela Colman Smith's pictures, 1909, made into
   the room's pixel style), with meanings in plain words written from A. E. Waite's own (1910; js/tarotdata.js).
   Three spreads, picked on the cloth:
     Card of the day   one card.
     Three cards       the past, the present, the future.
     Celtic Cross      ten cards, laid out as Waite gives it in The Pictorial Key (1910): six in a cross (what covers you,
                       what crosses you, crowns you, is beneath you, behind you, before you) and four in a column beside it
                       (yourself, your house, your hopes or fears, what will come). Waite's "him" is "you" here; his
                       Significator (a card picked to stand for the one asking) is left out, as most readers do today.
   A reading (no question is asked; Jackie, Nov 17: "I don't want them to be question related"): tap the deck to shuffle, cut it into three piles and pick one, then turn the cards over one
   by one. About one in three comes up reversed (upside down), which changes its meaning, as in Waite's book. Once a card is
   turned, its name, its place in the spread in parentheses and its meaning are written under it ("The Star (the past)"); the
   Celtic Cross shows a small map of the cross and one card at a time beside it. Tap a turned card for the zoom: the card big,
   with the details for the curious (js/tarotlore.js). Once all are turned, the reading is summed up under the spread (Jackie, Nov 17): each card's short meaning in its
   place, then the traditional count (how many Major Arcana, which suit leads, whether several are reversed). It shows three
   lines at most; "Read all of it" opens the whole summary with every card listed. The card's page (Jackie, Nov 17) has, in order: how readers read the card today (the main meaning everywhere); Waite's own 1910
   words for it and the same in plain words; what it would mean the other way up; for court cards and Aces, how that kind of
   card is read; anything special to that one card; then the picture, the deck, the astrology and the artist.
   ONCE A DAY (Jackie: "you should not be able to re-do it in the same calendar day", by the phone's clock): each spread can be
   read once per calendar day. The cards are kept (localStorage 'mp-tarot', today's date and today's cards per spread), so
   opening the box again that day shows the same cards face up to read again; a new one comes tomorrow.
   The pictures load only when the box is opened (the back) and when cards are dealt, so the game starts no slower. */
const MOONBOX={x:1502,y:408,w:120,h:72}; // the same box as the 'moonbox' fidget in js/fidgets.js
const TAROT_REV=.35,TAROT_KEY='mp-tarot'; // the chance a card comes up reversed; where today's readings are kept
const SPREADS={
  one:{name:'Card of the day',next:'A new card of the day comes tomorrow.',pos:[{t:'Today',in:'Today'}]},
  three:{name:'Three cards',next:'A new three-card reading comes tomorrow.',pos:[{t:'The past',in:'In the past'},{t:'The present',in:'Right now'},{t:'The future',in:'Coming up'}]},
  cross:{name:'Celtic Cross',next:'A new Celtic Cross comes tomorrow.',pos:[
    {t:'What covers you',in:'What covers you, the mood around you right now'},
    {t:'What crosses you',in:'What crosses you, what stands in the way'},
    {t:'What crowns you',in:'What crowns you, the best that can come'},
    {t:'What is beneath you',in:'What is beneath you, what all of this rests on'},
    {t:'What is behind you',in:'What is behind you, what is passing away'},
    {t:'What is before you',in:'What is before you, what comes soon'},
    {t:'Yourself',in:'Yourself, where you stand'},
    {t:'Your house',in:'Your house, the people and places around you'},
    {t:'Your hopes or fears',in:'Your hopes or fears'},
    {t:'What will come',in:'What will come, how it all turns out'}]}};
const SUIT={W:{n:'Wands',m:'energy, work and new ventures'},C:{n:'Cups',m:'feelings, love and friendship'},S:{n:'Swords',m:'thoughts, troubles and hard choices'},P:{n:'Pentacles',m:'money, home and everyday things'}};
// WHAT THE READING IS ABOUT (Jackie, Nov 17: a focal point, "just 1 per category and maybe no love"). No question is asked;
// before shuffling you may pick one part of life. There are four, one for each suit of the deck, since each suit already
// speaks for one part of life: Wands for work (what you make and do), Cups for people (the ones in your life), Swords for
// the mind (thoughts, worries, decisions), Pentacles for home (the place, money and everyday things). "Everything" is no
// focus at all. The pick opens the summary ("For your work, ...") and the cards of its suit are pointed out as the ones
// that speak most directly to it, which is how readers use the suits.
const TOPICS={all:{n:'Everything'},work:{n:'Work',s:'W',lead:'For your work, ',of:'work'},people:{n:'People',s:'C',lead:'With the people in your life, ',of:'the people in your life'},
  mind:{n:'Mind',s:'S',lead:'In your own mind, ',of:'the mind'},home:{n:'Home',s:'P',lead:'At home, ',of:'home'}};
let tarotEl=null,tr=null,tarotPick='three',tarotTopic='all';
function tarotImg(id){const i=new Image();i.src='tarot/'+id+'.png';i.alt='';i.draggable=false;return i}
function tarotRand(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}catch(e){return Math.floor(Math.random()*n)}}
// today, by the phone's own calendar
function tarotToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* TODAY'S READINGS (Jackie, Nov 25: "you should be able to get readings on everything and go back and view them for that day in the tarot
   and iching etc"). A reading is kept for each spread and each thing it can be about (Everything, Work, People, Mind, Home), so in one day
   you can have all of them, and each can be opened again until midnight. Before this there was one reading a day for each spread, whatever
   it was about; a save from then is read as that. */
function tarotLog(){let s=null;try{s=JSON.parse(localStorage.getItem(TAROT_KEY)||'{}')}catch(e){}if(!s||s.day!==tarotToday())return {day:tarotToday(),done:{},v:2};
  if(s.v!==2){const d={};for(const k in (s.done||{}))d[k+'|'+((s.topic||{})[k]||'all')]=s.done[k];s.done=d;s.v=2;delete s.topic}return s}
const tarotKey=(k,topic)=>k+'|'+(TOPICS[topic]?topic:'all');
function tarotDone(k,topic){const d=tarotLog().done[tarotKey(k,topic)];return d?d.map(([id,rev])=>({c:TAROT.find(c=>c.id===id),rev:!!rev})).filter(x=>x.c):null}
function tarotDoneAny(k){return Object.keys(TOPICS).some(t=>!!tarotDone(k,t))}
function tarotKeep(k,cards,topic){const s=tarotLog();s.done[tarotKey(k,topic)]=cards.map(x=>[x.c.id,x.rev?1:0]);try{localStorage.setItem(TAROT_KEY,JSON.stringify(s))}catch(e){}}
function openTarot(){if(tarotEl)return;sfx('tick');
  tarotEl=document.createElement('div');tarotEl.className='screen tarot';
  tarotEl.innerHTML='<div class="tbox tsb tspop"><button type="button" class="tsb tx" aria-label="Close">×</button><button type="button" class="tsb tbk" aria-label="Back">‹</button><div class="tpick"></div><div class="tstage"></div><div class="tsay"></div></div>';
  tarotEl.addEventListener('click',e=>{if(e.target===tarotEl)closeTarot()});
  tarotEl.querySelector('.tx').addEventListener('click',e=>{e.stopPropagation();closeTarot()});
  // BACK (Jackie, Nov 17: "a back button more similar to the x button not like a bubble menu"): a square button beside the close
  // button. It closes a card's or hexagram's page if one is open; otherwise it goes back to the box's menu. Hidden on the menu.
  tarotEl.querySelector('.tbk').addEventListener('click',e=>{e.stopPropagation();const pg=tarotEl.querySelector('.tread');if(pg){sfx('tick');pg.remove();return}if(!tr||tr.step==='shuffling'||tr.k==='menu')return;sfx('tick');if(SPREADS[tr.k]){if(tr.step==='deck')tarotChoose();else tarotDeck(tr.k)} /* from a reading, back to what this spread can be about; from there, back to the spreads */else if(tr.k==='iching'&&typeof ichingBack==='function'&&ichingBack())return;else tarotMenu()});
  ui.appendChild(tarotEl);tarotMenu()}
// THE BOX'S MENU (Jackie, Nov 17: "when you open the box you can select from tarot, charts, or I Ching"): the box opens on its
// choices, each a big button with a picture, its name and one line. The back button beside the close button comes back here.
const BOX_MENU=[{k:'tarot',n:'Tarot',d:'A card reading with the deck of 1909.'},{k:'charts',n:'Charts',d:'Birth charts and today’s sky.'},{k:'iching',n:'I Ching',d:'Toss three coins for one of 64 hexagrams.'}];
function tarotMenuIcon(k){const d=document.createElement('div');d.className='tmicon';
  if(k==='tarot'){const b=tarotImg('back');d.appendChild(b)}
  else if(k==='charts'){const g=document.createElement('span');g.className='tmglyph';g.textContent='☉';d.appendChild(g)}
  else if(typeof ichingIcon==='function')d.appendChild(ichingIcon());
  return d}
function tarotMenu(){tr={k:'menu',step:'menu',cards:[],open:[]};tarotEl.querySelector('.tpick').innerHTML='';tBoxMode();const st0=tStage();st0.innerHTML='';
  const old=tarotEl.querySelector('.tread');if(old)old.remove();
  const m=document.createElement('div');m.className='tmenu';
  for(const it of BOX_MENU){const b=document.createElement('button');b.type='button';b.className='tsb tmitem';b.dataset.k=it.k;
    const n=document.createElement('b');n.textContent=it.n;const d=document.createElement('span');d.className='tmd';d.textContent=it.d;b.append(tarotMenuIcon(it.k),n,d);
    b.addEventListener('click',e=>{e.stopPropagation();sfx('tick');if(it.k==='tarot')tarotChoose();else if(it.k==='charts')tarotStart('charts');else if(typeof ichingShow==='function')ichingShow()});m.appendChild(b)}
  st0.appendChild(m);tSay('')}
function closeTarot(){if(tarotEl){tarotEl.remove();tarotEl=null;tr=null}}
function tStage(){return tarotEl&&tarotEl.querySelector('.tstage')}
function tSay(t){const s=tarotEl&&tarotEl.querySelector('.tsay');if(s)s.textContent=t}
// a line of words with a smaller note under it (the one place the tarot's artist and the I Ching's age are told: Jackie, Nov 17)
function tSayNote(t,note){const s=tarotEl&&tarotEl.querySelector('.tsay');if(!s)return;s.innerHTML='';if(t){const m=document.createElement('span');m.className='tsaymain';m.textContent=t;s.appendChild(m)}
  const n=document.createElement('div');n.className='tnote';n.textContent=note;s.appendChild(n)}
function tBack(cls){const b=tarotImg('back');b.className='tcard '+(cls||'');return b}
// which layout the box is in (Jackie, Nov 17: no big empty gaps): the card of the day sits large beside its words ('tone1');
// the Celtic Cross and the charts fill the whole height ('tfull'); everything else is one group in the middle of the box
function tBoxMode(){if(!tarotEl||!tr)return;const b=tarotEl.querySelector('.tbox'),st=tStage();tarotEl.querySelector('.tbk').hidden=tr.k==='menu';b.classList.toggle('tone1',tr.k==='one'&&tr.cards.length>0);
  st.classList.toggle('tfull',tr.k==='charts'||(tr.k==='cross'&&tr.cards.length>0))}
// CHOOSE A SPREAD (Jackie, Nov 17: "there should be no other tarot spreads in that menu since ppl can go back"): Tarot on the
// box's menu opens this screen of three big buttons, one for each spread, ticked if it's been read today. The back button
// comes back here from a spread, and goes from here to the box's menu.
const SPREAD_SAY={one:'One card for today.',three:'The past, the present and the future.',cross:'Ten cards, the full reading.'};
function tarotSpreadIcon(k){const d=document.createElement('div');d.className='tmicon tmi'+k;const n=k==='one'?1:k==='three'?3:10;
  for(let i=0;i<n;i++){const c=document.createElement('i');c.className='tmc tmc'+i;d.appendChild(c)}return d}
function tarotChoose(){tr={k:'spreads',step:'spreads',cards:[],open:[]};tarotTabs();const st0=tStage();st0.innerHTML='';const old=tarotEl.querySelector('.tread');if(old)old.remove();
  const m=document.createElement('div');m.className='tmenu tspreads';
  for(const [k,S] of Object.entries(SPREADS)){const b=document.createElement('button');b.type='button';b.className='tsb tmitem';b.dataset.k=k;
    const n=document.createElement('b');n.textContent=S.name+(tarotDoneAny(k)?' ✓':'');const d=document.createElement('span');d.className='tmd';d.textContent=SPREAD_SAY[k];b.append(tarotSpreadIcon(k),n,d);
    b.addEventListener('click',e=>{e.stopPropagation();sfx('tick');tarotStart(k)});m.appendChild(b)}
  st0.appendChild(m);tSayNote('','The pictures on these cards are adapted from the deck Pamela Colman Smith drew in London in 1909, with animals in place of the people.')}
// the top row. In the Celtic Cross it steps through the ten cards: "Turn card 3" while they are being turned, then Previous
// card and Next card. Everywhere else in the tarot it is empty (the charts put their people there, js/charts.js).
function tarotTabs(){const p=tarotEl.querySelector('.tpick');p.innerHTML='';tBoxMode();
  if(tr.k!=='cross'||!tr.cards.length)return;const next=tr.open.indexOf(false),mk=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='tsb tspick tnext';b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();fn()});p.appendChild(b)};
  if(next>=0)mk('Turn card '+(next+1),()=>{const btn=tarotEl.querySelectorAll('.tcross .tflip')[next];if(btn&&!tr.open[next])tarotFlip(next,btn)});
  else for(const [d,label] of [[-1,'‹ Previous card'],[1,'Next card ›']])mk(label,()=>{sfx('tick');tarotFocus(((tr.focus<0?0:tr.focus)+d+10)%10)})}
function tarotStart(k){if(k==='charts'){chartsShow();return}tarotPick=k;tarotDeck(k)}
// 1. the deck, waiting (no question is asked: Jackie, Nov 17)
function tarotDeck(k){const S=SPREADS[k];tr={k,step:'deck',deck:null,cards:[],open:S.pos.map(()=>false)};tarotTabs();const st0=tStage();st0.innerHTML='';
  const d=document.createElement('button');d.type='button';d.className='tdeck';d.setAttribute('aria-label','Shuffle the deck');
  for(let i=0;i<4;i++){const b=tBack();b.style.setProperty('--i',i);d.appendChild(b)}
  d.addEventListener('click',e=>{e.stopPropagation();tarotShuffle(d)});
  // what the reading is about. One you have had today is ticked: tap it to see that reading again. The rest can still be dealt.
  const left=Object.keys(TOPICS).filter(t=>!tarotDone(k,t));tr.topic=left.includes(tarotTopic)?tarotTopic:(left[0]||null);
  const col=document.createElement('div');col.className='tdeckcol';const row=document.createElement('div');row.className='ttopics';
  for(const [id,T] of Object.entries(TOPICS)){const had=tarotDone(k,id),b=document.createElement('button');b.type='button';b.className='ttopic'+(id===tr.topic?' on':'')+(had?' thad':'');b.dataset.t=id;b.textContent=T.n+(had?' ✓':'');
    if(had)b.setAttribute('aria-label',T.n+', read today. See it again.');
    b.addEventListener('click',e=>{e.stopPropagation();if(tr.step!=='deck')return;sfx('tick');if(had){tarotShow(k,had,id);return}tarotTopic=tr.topic=id;row.querySelectorAll('.ttopic').forEach(x=>x.classList.toggle('on',x===b))});row.appendChild(b)}
  col.append(d,row);st0.appendChild(col);
  tSay(!left.length?'You have had every reading in this spread today. Tap one to see it again.':left.length<5?'Pick what the reading is about. Then tap the deck to shuffle it. Tap a ticked one to see it again.':'Pick what the reading is about. Then tap the deck to shuffle it.')}
// 2. shuffle (78 cards, each maybe reversed), then cut into three piles
function tarotShuffle(d){if(tr.step!=='deck'||(tr.k&&(!tr.topic||tarotDone(tr.k,tr.topic))))return; /* nothing left to deal in this spread today, or that one has been read */tr.step='shuffling';sfx('paper');
  const ids=TAROT.map((c,i)=>i);for(let i=ids.length-1;i>0;i--){const j=tarotRand(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
  tr.deck=ids.map(i=>({c:TAROT[i],rev:tarotRand(1000)<TAROT_REV*1000}));
  d.classList.add('tshuf');tSay('Shuffling…');setTimeout(()=>{if(!tarotEl||tr.step!=='shuffling')return;tarotCut()},tsCalm()?60:900)}
/* THE CUT, AS AT A TABLE (Jackie, Dec 2: "the deck tapping for single card and celtic etc shoud all represent how you would cut the
   deck for each irl"). Each spread is cut the way a reader would cut for it. Card of the day: the deck is cut once, and the card
   cut to is the card. Three cards: the deck is cut into three piles, and the top card of each pile is the past, the present and
   the future, left to right. The Celtic Cross: the deck is cut into three piles, the one you pick goes on top, and ten cards are
   dealt from the top. Before this all three were cut into three piles with one picked. */
function tarotCut(){tr.step='cut';const st0=tStage();st0.innerHTML='';
  if(tr.k==='one'){const d=document.createElement('button');d.type='button';d.className='tdeck tcutone';d.setAttribute('aria-label','Cut the deck');
    for(let i=0;i<4;i++){const c=tBack();c.style.setProperty('--i',i);d.appendChild(c)}
    d.addEventListener('click',e=>{e.stopPropagation();tarotDeal(0)});st0.appendChild(d);tSay('Now cut the deck by tapping it. The card you cut to is your card.');return}
  const row=document.createElement('div');row.className='tpiles';
  for(let p=0;p<3;p++){const b=document.createElement('button');b.type='button';b.className='tpile';b.setAttribute('aria-label','Pile '+(p+1));
    for(let i=0;i<3;i++){const c=tBack();c.style.setProperty('--i',i);b.appendChild(c)}
    b.addEventListener('click',e=>{e.stopPropagation();tarotDeal(p)});row.appendChild(b)}
  st0.appendChild(row);tSay(tr.k==='three'?'The deck is cut into three piles, for the past, the present and the future. Tap the piles to take the top card of each.':'Now cut the deck by tapping one of the three piles. That pile goes on top, and ten cards are dealt from it.')}
// 3. deal the cards the cut gives; the reading counts for today from here on
function tarotDeal(p){if(tr.step!=='cut')return;tr.step='dealt';sfx('paper');const n=tr.deck.length,a=Math.floor(n/3),b=Math.floor(2*n/3),k=tr.k;
  const piles=[tr.deck.slice(0,a),tr.deck.slice(a,b),tr.deck.slice(b)];
  if(k==='one')tr.cards=[tr.deck[8+tarotRand(n-16)]]; // cut somewhere in the middle of the deck, as a hand would
  else if(k==='three')tr.cards=piles.map(q=>q[0]);
  else{tr.deck=piles[p].concat(piles[(p+1)%3],piles[(p+2)%3]);tr.cards=tr.deck.slice(0,SPREADS[k].pos.length)} // the chosen pile goes on top
  tr.cards.forEach(x=>{const i=new Image();i.src='tarot/'+x.c.id+'.png'}); // fetch the faces now
  tarotKeep(k,tr.cards,tr.topic);const lay=()=>{tarotLay(false);tSay(tr.cards.length===1?'Tap the card to turn it over.':'Tap each card to turn it over.')};
  if(k!=='one'||tsCalm()){lay();return}
  // the card of the day: the deck is seen lifted into two parts for a moment before the card is laid
  const st0=tStage();st0.innerHTML='';const row=document.createElement('div');row.className='tpiles';
  for(let q=0;q<2;q++){const d=document.createElement('div');d.className='tpile';for(let i=0;i<(q?3:2);i++){const c=tBack();c.style.setProperty('--i',i);d.appendChild(c)}row.appendChild(d)}
  st0.appendChild(row);tSay('');const cards=tr.cards;setTimeout(()=>{if(tarotEl&&tr&&tr.step==='dealt'&&tr.cards===cards)lay()},650)}
// what's written under a card: its name, then its place in the spread in parentheses ("The Star (the past)"); the card of
// the day has no place to name (Jackie, Nov 16)
function tarotRole(i){if(tr.k==='one')return '';const t=SPREADS[tr.k].pos[i].t;return t[0].toLowerCase()+t.slice(1)}
function tarotTitle(i){const x=tr.cards[i],r=tarotRole(i);return x.c.n+(x.rev?', reversed':'')+(r?' ('+r+')':'')}
function tarotMean(i){const x=tr.cards[i];return (x.rev?TAROT_MR[x.c.id]:TAROT_M[x.c.id])||(x.rev?x.c.r:x.c.u)} // the modern reading leads (Jackie, Nov 17)
// lay the spread out: face down (a new reading) or face up (today's, opened again). One card and three cards: each card
// with its name, place and meaning written beneath it once it's turned. The Celtic Cross: the ten cards as a small map of
// the cross on the left, and on the right the card you're on, larger, with its name, place and meaning (ten cards with
// their readings don't fit side by side on a phone, and a reader goes through them one at a time anyway). The three
// parts are the same height and sit in three columns (Jackie, Nov 17: "beautifully balanced"): the map, the card, the words;
// once all ten are turned the reading's summary is at the foot of the words column. FEWER BUTTONS (Jackie, Nov 17: "Some pages have
// too many buttons like the Celtic cross"): Previous card and Next card are the top row (tarotTabs), and tapping a card on the map shows it too; "Read all of it"
// is a plain underlined link everywhere; the five things a reading can be about are plain words, with the picked one filled in.
function tarotLay(up){const k=tr.k,S=SPREADS[k],st0=tStage();st0.innerHTML='';tBoxMode();const row=document.createElement('div');row.className='tspread t'+k;tr.focus=-1;
  S.pos.forEach((s,i)=>{const slot=document.createElement('div');slot.className='tslot ts'+i;
    const btn=document.createElement('button');btn.type='button';btn.className='tflip';
    btn.addEventListener('click',e=>{e.stopPropagation();if(!tr.open[i])tarotFlip(i,btn);else if(k==='cross'&&tr.focus!==i)tarotFocus(i);else tarotRead(i)});
    slot.appendChild(btn);
    if(k!=='cross'){const lab=document.createElement('div');lab.className='tlab';const mn=document.createElement('div');mn.className='tmn';slot.append(lab,mn)}
    else{const n=document.createElement('div');n.className='tnum';n.textContent=i+1;slot.appendChild(n)}
    row.appendChild(slot);tr.open[i]=up;tarotFace(i,btn,up)});
  if(k!=='cross'){st0.appendChild(row);return}
  const wrap=document.createElement('div');wrap.className='tcrosswrap';const f=document.createElement('div');f.className='tfocus';wrap.append(row,f);st0.appendChild(wrap);tarotFocus(up?0:-1)}
function tarotFace(i,btn,up){const x=tr.cards[i],s=SPREADS[tr.k].pos[i];btn.innerHTML='';
  if(up){const f=tarotImg(x.c.id);f.className='tcard'+(x.rev?' trev':'');btn.appendChild(f);btn.setAttribute('aria-label',tarotTitle(i)+'. Tap for more about this card.')}
  else{btn.appendChild(tBack());btn.setAttribute('aria-label',s.t+': turn the card over')}
  const slot=btn.parentNode,lab=slot&&slot.querySelector('.tlab'),mn=slot&&slot.querySelector('.tmn');
  if(lab)lab.textContent=up?tarotTitle(i):(tr.k==='one'?'':s.t);if(mn)mn.textContent=up?tarotMean(i):''}
// the Celtic Cross: show one card larger beside the map (i = -1: none turned yet)
function tarotFocus(i){tr.focus=i;const f=tarotEl.querySelector('.tfocus');if(!f)return;f.innerHTML='';
  tarotEl.querySelectorAll('.tcross .tslot').forEach((s,j)=>s.classList.toggle('tsel',j===i));
  const next=tr.open.indexOf(false),txt=document.createElement('div');txt.className='tftext';
  if(i>=0&&tr.open[i]){const x=tr.cards[i],b=document.createElement('button');b.type='button';b.className='tfbig';b.setAttribute('aria-label','More about '+x.c.n);
    const im=tarotImg(x.c.id);im.className='tcard'+(x.rev?' trev':'');b.appendChild(im);b.addEventListener('click',e=>{e.stopPropagation();tarotRead(i)});f.appendChild(b);
    const h=document.createElement('div');h.className='tlab';h.textContent=(i+1)+'. '+tarotTitle(i);const m=document.createElement('div');m.className='tmn';m.textContent=tarotMean(i);
    txt.append(h,m);const pin=SPREADS.cross.pos[i].in;if(pin.includes(',')){const w=document.createElement('div');w.className='tfwhere';w.textContent=pin.replace(/^[^,]*, /,'This place shows ')+'.';txt.appendChild(w)}}
  else{const m=document.createElement('div');m.className='tmn';m.textContent='Ten cards are laid out in the shape of a cross with a column beside it. Turn them over in order from 1 to 10.';txt.appendChild(m)}
  tarotTabs();
  if(tr.sum&&next<0){const b=document.createElement('div');b.className='tfsum';const sp=document.createElement('span');sp.className='tsumtx';sp.textContent=tr.sum;
    const note=document.createElement('div');note.className='tnote';
    const mb=document.createElement('button');mb.type='button';mb.className='tmore';mb.textContent='Read all of it';mb.addEventListener('click',e=>{e.stopPropagation();tarotSumOpen()});note.appendChild(mb);b.append(sp,note);txt.appendChild(b)}
  f.appendChild(txt)}
function tarotFlip(i,btn){const x=tr.cards[i];tr.open[i]=true;sfx('page');
  const show=()=>{tarotFace(i,btn,true);if(tr.k==='cross')tarotFocus(i);if(tr.open.every(Boolean))tarotSum();else tSay(tr.k==='cross'?'':'Turn the next card.')};
  if(tsCalm()){show();return}
  btn.classList.add('tturn');setTimeout(()=>{show();btn.classList.remove('tturn');btn.classList.add('tturn2');setTimeout(()=>btn.classList.remove('tturn2'),120)},120)} // a stepped turn: narrow, then the face
// today's reading, opened again: the same cards, face up
function tarotShow(k,cards,topic,from){tr={k,step:'shown',cards,open:cards.map(()=>true),topic:TOPICS[topic]?topic:'all',from};tarotTabs();tarotLay(true);tarotSum(true)}
// the spread as a whole, the traditional way: big cards and the leading suit
function tarotSum(again){const C=tr.cards,n=C.length,maj=C.filter(x=>x.c.id[0]==='M').length,cnt={};
  for(const x of C)if(x.c.id[0]!=='M')cnt[x.c.id[0]]=(cnt[x.c.id[0]]||0)+1;
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0],rev=C.filter(x=>x.rev).length;let t='';
  const suitIs=k=>SUIT[k].n+', the suit of '+SUIT[k].m;
  if(n===1){const x=C[0];t=x.c.id[0]==='M'?'This is one of the 22 Major Arcana, the most important cards in the deck.':'This card is from '+suitIs(x.c.id[0])+'.';if(x.rev)t+=' It came up reversed, which changes its meaning.'}
  else{t+=maj===n?'All of these cards are Major Arcana, which marks an important time.':maj>=Math.max(2,n*.4)?'Several of these cards are Major Arcana, which marks an important time.':maj===1?'One of these cards is Major Arcana.':maj>1?['','','Two','Three','Four','Five','Six','Seven','Eight','Nine'][maj]+' of these cards are Major Arcana.':'None of these cards are Major Arcana, which points to everyday things.';
    if(top&&top[1]>=Math.max(2,Math.ceil(n*.3)))t+=' Most of the '+(maj?'others':'cards')+' are '+suitIs(top[0])+'.';
    if(rev>=Math.max(2,Math.ceil(n*.4)))t+=' Several cards are reversed, which can mean delays or confusion.'}
  const T=TOPICS[tr.topic]||TOPICS.all;
  if(T.s){const mine=C.filter(x=>x.c.id[0]===T.s).map(x=>x.c.n),sn=SUIT[T.s].n,join=a=>a.length===1?a[0]:a.slice(0,-1).join(', ')+' and '+a[a.length-1];
    const cap1=w=>w[0].toUpperCase()+w.slice(1);t+=n===1?(mine.length?' '+sn+' are the suit that speaks most about '+T.of+'.':''):mine.length?' '+cap1(join(mine.map(m=>m.replace(/^The /,'the ').replace(/^(\w+ of )/,'the $1'))))+' '+(mine.length===1?'is':'are')+' from '+sn+', the suit that speaks most about '+T.of+', so look there first.':' None of the cards are '+sn+', the suit that speaks most about '+T.of+'.'}
  tr.pat=t.trim();const st=tarotStory();tr.story=T.lead?T.lead+st[0].toLowerCase()+st.slice(1):st;tr.sum=tr.story+' '+tr.pat;tarotSumShow(again);
  tarotTabs()}
// the reading in a few sentences: each card's short meaning (js/tarotread.js) put in its place in the spread
function tarotStory(){const k=tr.cards.map(x=>(TAROT_K[x.c.id]||['',''])[x.rev?1:0]);
  if(tr.k==='one')return 'Today is about '+k[0]+'.';
  if(tr.k==='three')return 'This reading moves from '+k[0]+' in the past, through '+k[1]+' now, toward '+k[2]+'.';
  return 'You are surrounded by '+k[0]+', with '+k[1]+' standing in the way. At its best this brings '+k[2]+', and all of it rests on '+k[3]+'. You are leaving behind '+k[4]+' and heading toward '+k[5]+'. You meet this with '+k[6]+', and the people and places around you bring '+k[7]+'. Your hopes or fears are about '+k[8]+'. It leads toward '+k[9]+'.'}
// under the spread: the summary (three lines at most; "Read all of it" opens the whole thing when it doesn't fit), then a small note
function tarotSumShow(again){tr.again=!!again;if(tr.k==='cross'){tSay('');tarotFocus(tr.focus>=0?tr.focus:0);return}const s=tarotEl.querySelector('.tsay');s.innerHTML='';const sp=document.createElement('span');sp.className='tsumtx';sp.textContent=tr.sum;
  const note=document.createElement('div');note.className='tnote';note.appendChild(document.createTextNode((again?'This is today’s reading'+(tr.topic&&tr.topic!=='all'?' about '+TOPICS[tr.topic].of:'')+'. ':'')+(tr.cards.length===1?'Tap the card for more about it. '+SPREADS.one.next:'Tap a card for more about it.')));
  s.append(sp,note);
  if(tr.k==='one'){const h=document.createElement('div');h.className='tlab';h.textContent=tarotTitle(0);const m=document.createElement('div');m.className='tmn';m.textContent=tarotMean(0);sp.textContent=tr.pat;s.prepend(h,m)}
  if(sp.scrollHeight>sp.clientHeight+2){const b=document.createElement('button');b.type='button';b.className='tmore';b.textContent='Read all of it';b.addEventListener('click',e=>{e.stopPropagation();tarotSumOpen()});note.appendChild(b)}}
function tarotSumOpen(){const old=tarotEl.querySelector('.tread');if(old)old.remove();sfx('tick');
  const r=document.createElement('div');r.className='tread tsb tsumfull';const txt=document.createElement('div');txt.className='ttext';
  const add=(cls,t,bold)=>{const d=document.createElement('div');d.className=cls;if(bold){const b=document.createElement('b');b.textContent=bold+' ';d.appendChild(b)}d.appendChild(document.createTextNode(t));txt.appendChild(d)};
  add('tname',SPREADS[tr.k].name);add('tmean',tr.story);add('tlore',tr.pat);
  tr.cards.forEach((x,i)=>add('tlore',tarotMean(i),tarotTitle(i)+'.'));add('tlore',SPREADS[tr.k].next);
  r.append(txt);r.addEventListener('click',e=>e.stopPropagation());tarotEl.querySelector('.tbox').appendChild(r)}
// 4. the zoom: the card big, with its meaning and the details for the curious (js/tarotlore.js): what is in the picture,
// its place in the deck, its sign or planet in the old system, and how it was made
function tarotRead(i){const x=tr.cards[i],s=SPREADS[tr.k].pos[i],old=tarotEl.querySelector('.tread');if(old)old.remove();sfx('tick');
  const r=document.createElement('div');r.className='tread tsb';
  const big=tarotImg(x.c.id);big.className='tbig'+(x.rev?' trev':'');
  const txt=document.createElement('div');txt.className='ttext';
  const h=document.createElement('div');h.className='tname';h.textContent=tarotTitle(i);
  const m=document.createElement('div');m.className='tmean';m.textContent=tarotMean(i);txt.append(h,m);
  if(tr.k!=='one'){const w=document.createElement('div');w.className='tlore';w.textContent=s.in.replace(/^[^,]*, /,'This place in the spread shows ')+(s.in.includes(',')?'.':'');if(s.in.includes(','))txt.appendChild(w)}
  // Waite's own words (1910), how readers read it today, and what it would mean the other way up (Jackie, Nov 17)
  const say=(k,v,cls)=>{const d=document.createElement('div');d.className='tlore'+(cls?' '+cls:'');const b=document.createElement('b');b.textContent=k+' ';d.append(b,document.createTextNode(v));txt.appendChild(d)};
  const w=x.rev?x.c.wr:x.c.wu;
  if(w)say('A. E. Waite, 1910.','“'+w+'”','twaite');else say('A. E. Waite, 1910.','Waite gives no reversed meaning for this card. Upright he writes “'+x.c.wu+'”','twaite');
  say('Waite in plain words.',x.rev?x.c.r:x.c.u,'tplain');
  say(x.rev?'If it were upright.':'If it were reversed.',x.rev?TAROT_M[x.c.id]:TAROT_MR[x.c.id],'tother');
  const num=+x.c.id.slice(1);
  if(x.c.id[0]!=='M'&&num>=11)say('How to read it.','A court card can stand for a real person in your life or for a side of yourself. '+(num===11?'Pages are also read as messages and news.':num===12?'Knights are also read as something arriving or leaving.':'Queens and Kings are also read as people with some say over you.'),'thow');
  if(x.c.id[0]!=='M'&&num===1)say('How to read it.','An Ace is the root of its suit. Readers take it as a seed or a first chance.','thow');
  if(TAROT_X[x.c.id])say('Special to this card.',TAROT_X[x.c.id],'tspecial');
  for(const [k,v] of tarotLore(x.c)){const d=document.createElement('div');d.className='tlore';const b=document.createElement('b');b.textContent=k+'. ';d.append(b,document.createTextNode(v));txt.appendChild(d)}
  r.append(big,txt);r.addEventListener('click',e=>e.stopPropagation());
  tarotEl.querySelector('.tbox').appendChild(r)}

/* There was a Today page here for one afternoon (Nov 25), listing the day's readings. Jackie: "remove the 'today' part of the tarot box and
   instead just make it easy to get a reading for all your options (everything, work etc) and go back and look at them for the day".
   That is what the deck screen does: each thing a reading can be about has its own reading every day, and one you have had is ticked
   and opens again at a tap. The I Ching works the same way. */

;/* ======== js/charts.js ======== */
'use strict';
/* BIRTH CHARTS AND HOROSCOPES (Jackie, Nov 16): a real birth chart for everyone in the room (you, the cat, each monster),
   a horoscope for each of them every day, and how each pair gets along, today and always. The CHARTS button in the moon box.
   - Birth moments: a monster's is the minute it sprouted (st.bornAt, kept from Nov 16; older monsters get an estimate from
     their age, marked "about"); the cat is about 1.34 years old when the game starts (Jackie, Nov 16), so its birth is 1.34
     years before the moment the game began (st.catBornAt, the moment you met; for older games, an estimate
     from the first monster's); yours is the birthday you enter (st.you: date, and if you know them a birth time and the city
     you were born in, picked from a list of the world's cities, data/cities.json).
   - Places: your rising sign needs your birth city and time. The cat and the monsters were born where you play, worked out
     from the phone's time zone (its biggest city), so they have rising signs too.
   - The sky is real (js/sky.js). The meanings are the traditional ones, written as plain sentences (Jackie, Nov 16: no
     clever paired lines, just straightforward prose): each body is about one part of a personality and each sign has a
     character, for example "The moon is about feelings, and Leo is a warm, confident sign."
   - Today's horoscope: the strongest one or two angles today's sky makes to someone's sun, moon or rising sign, each as
     one sentence. Together: whether today's moon suits both charts, and how the two suns and the two moons fit.
   No genders anywhere: everyone is said by name. */
const SIGN_IS=['a bold, impatient sign','a steady, comfort-loving sign','a curious, talkative sign','a caring, home-loving sign','a warm, confident sign','a careful, practical sign','a friendly, fair-minded sign','an intense, private sign','an adventurous, optimistic sign','a patient, hard-working sign','an independent, original sign','a dreamy, gentle sign'];
const BODY_ABOUT={sun:'who someone is at heart',moon:'feelings',asc:'how someone comes across to others',mercury:'thinking and talking',venus:'love and what someone enjoys',mars:'energy and drive',jupiter:'luck and growth',saturn:'discipline and hard lessons'};
const BODY_THE={sun:'The sun',moon:'The moon',asc:'The rising sign',mercury:'Mercury',venus:'Venus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn'};
const BODY_NAME={sun:'Sun',moon:'Moon',asc:'Rising',mercury:'Mercury',venus:'Venus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn'};
const BODY_GLYPH={sun:'☉',moon:'☽',asc:'AC',mercury:'☿',venus:'♀',mars:'♂',jupiter:'♃',saturn:'♄'};
// today's sky on someone: by the moving body, an easy aspect and a hard one
// today's sky on someone, by the moving body: what an easy angle, a tense angle and a meeting usually bring
const TRANSIT={moon:{easy:'so the mood should be relaxed',hard:'so moods may swing a little',big:'so feelings will be strong'},
  sun:{easy:'so it is a good day to get things done',hard:'so things may take more effort',big:'so it is a good day to start something'},
  mercury:{easy:'so it is a good day for talking and ideas',hard:'so messages may get mixed up',big:'so there will be a lot to think and talk about'},
  venus:{easy:'so expect extra affection',hard:'so someone may want more attention',big:'so it should be an affectionate day'},
  mars:{easy:'so there will be plenty of energy',hard:'so tempers may be short',big:'so there will be a lot of energy to use up'},
  jupiter:{easy:'so some good luck is likely',hard:'so it is easy to overdo things',big:'so this is a lucky stretch'},
  saturn:{easy:'so steady work will pay off',hard:'so the day may feel heavy',big:'so this is a time for patience'}};
const POINT_OF={sun:'sun',moon:'moon',asc:'rising sign'};
const CAT_AGE0=1.34; // how old the cat is, in years, when the game starts
let CITIES=null,citiesP=null;
function citiesLoad(){return citiesP||(citiesP=fetch('data/cities.json').then(r=>r.json()).then(j=>{CITIES=j;return j}).catch(e=>{citiesP=null;throw e}))}
function cityRow(r){return {n:r[0],lat:r[1],lon:r[2],tz:CITIES.tz[r[3]],cc:r[4],region:r[5],country:CITIES.country[r[4]]||r[4]}}
function cityLabel(c){return c.n+(c.region&&c.region!==c.n?', '+c.region:'')+', '+c.country}
const fold=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function citySearch(q,n=8){if(!CITIES)return [];q=fold(q.trim());if(q.length<2)return [];const out=[];
  for(const r of CITIES.cities){const a=fold(r[0]),b=r[7]?fold(r[7]):'';if(a.startsWith(q)||b.startsWith(q)){out.push(cityRow(r));if(out.length>=n)break}}
  if(out.length<n)for(const r of CITIES.cities){const a=fold(r[0]);if(!a.startsWith(q)&&a.includes(q)){out.push(cityRow(r));if(out.length>=n)break}}
  return out}
// where you play: the biggest city in the phone's time zone
function homePlace(){if(st.home)return st.home;let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
  if(!CITIES||!tz)return null;const i=CITIES.tz.indexOf(tz);if(i<0)return null;const r=CITIES.cities.find(r=>r[3]===i);if(!r)return null;
  const c=cityRow(r);st.home={n:c.n,lat:c.lat,lon:c.lon,tz:c.tz,auto:1};save();return st.home}
// a wall-clock time in a time zone, as a moment (daylight saving included, as the phone's own time-zone rules know it)
function tzOffset(t,tz){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(t)),g=k=>+p.find(x=>x.type===k).value;
  return Date.UTC(g('year'),g('month')-1,g('day'),g('hour')%24,g('minute'),g('second'))-t}catch(e){return 0}}
function wallToUTC(y,mo,d,h,mi,tz){const guess=Date.UTC(y,mo,d,h,mi);let t=guess-tzOffset(guess,tz);t=guess-tzOffset(t,tz);return t}
function fmtWhen(t,tz){try{return new Date(t).toLocaleString(undefined,{year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit',...(tz?{timeZone:tz}:{})})}catch(e){return new Date(t).toLocaleString()}}
// everyone in the room who has a birth moment: you (once entered), the cat, the monsters that have sprouted
function plantAgeMs(q){const f=q.stage>=1?[0,3600,3600+86400,3600+86400+172800][[1,4,6,8].indexOf(q.stage)]:null;return f==null?null:(f+(q.timer||0))*1000}
function chartPeople(){const home=homePlace(),P=[];
  if(st.you&&st.you.date){const y=st.you,[Y,M,D]=y.date.split('-').map(Number),[h,mi]=(y.time||'12:00').split(':').map(Number),tz=(y.place&&y.place.tz)||(home&&home.tz)||'UTC';
    P.push({k:'you',name:'You',t:wallToUTC(Y,M-1,D,h,mi,tz),tz,place:y.time&&y.place?y.place:null,noTime:!y.time,when:y.date})}
  else P.push({k:'you',name:'You',t:null});
  if(st.started){let t=st.catBornAt,about=false;if(!t){const q=allRaw().filter(q=>q.stage>=1)[0];t=q?(q.bornAt||Date.now()-plantAgeMs(q))-5*60000:Date.now();about=true}
    t-=CAT_AGE0*365.2425*864e5; // born 1.34 years before you met
    P.push({k:'cat',name:catName(),t,about,tz:home&&home.tz,place:home,look:'cat'})}
  for(const q of allRaw())if(q.stage>=1){const about=!q.bornAt,t=q.bornAt||Date.now()-plantAgeMs(q);P.push({k:'p'+q.id,name:nameOf(q,true),t,about,tz:home&&home.tz,place:home,q})}
  return P}
function chartOf(p){if(!p.t)return null;if(!p._c)p._c=skyChart(p.t,p.place);return p._c}
function chartLine(p,b,c){return BODY_THE[b]+' is about '+BODY_ABOUT[b]+', and '+c[b].name+' is '+SIGN_IS[c[b].i]+'.'}
// today's horoscope for one person: the strongest aspects today's sky makes to their sun, moon and rising
function horoscope(p,now){const c=chartOf(p);if(!c)return null;const sky=skyChart(now);const hits=[];
  const pts=['sun','moon'].concat(c.asc?['asc']:[]),weight={moon:3,sun:2,venus:2,mars:2,mercury:1.5,jupiter:1.2,saturn:1.2},pw={sun:1.2,moon:1,asc:.8};
  for(const tb of ['moon','sun','mercury','venus','mars','jupiter','saturn'])for(const np of pts){if(p.noTime&&np==='moon'&&tb!=='moon')continue;const a=skyAspect(sky[tb].lon,c[np].lon,true);if(a)hits.push({tb,np,a,s:weight[tb]*pw[np]*(1-a.off/8)})}
  hits.sort((x,y)=>y.s-x.s);const who=p.k==='you'?'your':p.name+'’s';
  const say=h=>{const kind=h.a.n==='conjunct'?'big':(h.a.n==='trine'||h.a.n==='sextile')?'easy':'hard';
    const rel={conjunct:'in the same place as',trine:'at an easy angle to',sextile:'at a helpful angle to',square:'at a tense angle to',opposite:'opposite'}[h.a.n];
    return BODY_THE[h.tb]+' is '+rel+' '+who+' '+POINT_OF[h.np]+' today, '+TRANSIT[h.tb][kind]+'.'};
  if(hits.length){const out=[say(hits[0])];const h2=hits.find(h=>h.tb!==hits[0].tb&&h.np!==hits[0].np);if(h2&&h2.s>1)out.push(say(h2));return out.join(' ')}
  const m=sky.moon,same=m.element===c.sun.element;return 'The moon is in '+m.name+' today. '+(same?'That is the same element as '+who+' sun, so it should be an easy day.':'Nothing in the sky is at a strong angle to '+who+' chart, so it should be a quiet day.')}
// two people: today, and always
const ELEM_FIT=(a,b)=>a===b?'same':({fire:'air',air:'fire',earth:'water',water:'earth'})[a]===b?'pair':'diff';
function together(p1,p2,now){const c1=chartOf(p1),c2=chartOf(p2);if(!c1||!c2)return null;const m=skyChart(now).moon;
  const f1=ELEM_FIT(m.element,c1.sun.element),f2=ELEM_FIT(m.element,c2.sun.element),good=v=>v!=='diff',you=p1.k==='you'||p2.k==='you',two=you?'the two of you':'the two of them';
  const P=(p,cap)=>p.k==='you'?(cap?'Your':'your'):p.name+'’s';
  const today='The moon is in '+m.name+' today, which '+(good(f1)&&good(f2)?'suits both charts, so it is a good day for '+two+' to do something together.':good(f1)||good(f2)?'suits one chart more than the other, so '+two+' may need to be patient with each other.':'suits neither chart, so '+two+' may want some space from each other.');
  const sf=ELEM_FIT(c1.sun.element,c2.sun.element),mf=ELEM_FIT(c1.moon.element,c2.moon.element);
  const always=P(p1,1)+' sun and '+P(p2)+' sun are '+(sf==='same'?'both in '+c1.sun.element+' signs, which usually makes for an easy friendship.':'in '+c1.sun.element+' and '+c2.sun.element+' signs, which '+(sf==='pair'?'usually get along well.':'are quite different, so '+two+' may see things differently.'))
    +' The two moons are in '+(mf==='diff'?'different kinds of signs, so '+two+' may react to things differently.':'compatible signs, so '+two+' tend to feel things in similar ways.');
  return {today,always}}
/* THE LITTLE ROUND ICONS (Jackie, Nov 25: the sign icons should be "cuter and more even in size in relation to each other, and spacing
   in relation with the text"). The signs used to be the font's own zodiac characters, which every phone draws at a different size and
   weight. Each sign and each body is now a small drawing made here, all on the same 24 by 24 grid with the same round line, set in a
   round chip the height of the text beside it. A sign's chip is coloured by its element: fire pink, earth green, air lilac, water blue. */
const SIGN_ART=['M12 20V9M12 9C12 4 5 3 5 8M12 9C12 4 19 3 19 8','M5 4C6 9 9 10 12 10C15 10 18 9 19 4M12 10a5 5 0 1 0 .01 0','M6 4C10 6 14 6 18 4M6 20C10 18 14 18 18 20M9 5.5V18.5M15 5.5V18.5',
 'M5.5 9C7 4 15 4 19 7M18.5 15C17 20 9 20 5 17M8 6.5a2.5 2.5 0 1 0 .01 0M16 12.5a2.5 2.5 0 1 0 .01 0','M8 11a3 3 0 1 0 .01 0M11 14C11 8 9 5 13 5C17 5 16 10 15 14C14 18 16 20 19 18',
 'M4 6V18M4 8C4 5 9 5 9 8V18M9 8C9 5 14 5 14 8V17C14 20 17 21 19 19M14 12C18 9 20 13 17 16C16 17 15 18 13 19','M4 19H20M4 15H9C7 13 7 7 12 7C17 7 17 13 15 15H20',
 'M4 6V18M4 8C4 5 9 5 9 8V18M9 8C9 5 14 5 14 8V17C14 19 16 20 19 18M17 15.5L19.5 18L17 20.5','M5 19L19 5M12 5H19V12M7 11L13 17','M4 6L8 16L11 7C12 12 13 16 16 17C19 18 20 14 17 13C14 13 13 17 15 20',
 'M4 10L7 7L10 10L13 7L16 10L19 7M4 16L7 13L10 16L13 13L16 16L19 13','M6 4C10 8 10 16 6 20M18 4C14 8 14 16 18 20M5 12H19'];
const BODY_ART={sun:'M12 6a6 6 0 1 0 .01 0M12 11.2a.8 .8 0 1 0 .01 0',moon:'M15 4A8 8 0 1 0 15 20A6.5 6.5 0 1 1 15 4Z',asc:'M4 19H20M12 16V5M8 9L12 5L16 9',mercury:'M12 7a4 4 0 1 0 .01 0M12 15V21M9 18.5H15M8 3C8 6 16 6 16 3',
 venus:'M12 4a5 5 0 1 0 .01 0M12 14V21M9 18H15',mars:'M10 9a5 5 0 1 0 .01 0M13.5 10.5L19 5M14.5 5H19V9.5',jupiter:'M6 8C8 4 13 5 12 9C11 12 8 14 6 15H18M15 6V20',saturn:'M8 4V16M5 7H11M8 11C10 8 15 9 15 13C15 16 13 17 13 19C13 20.5 15 21 16 20'};
function chip(path,cls,label){const s=document.createElement('span');s.className='zchip '+cls;s.setAttribute('role','img');s.setAttribute('aria-label',label);
 s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';return s}
function signChip(s){return chip(SIGN_ART[s.i],'z'+s.element,s.name)}
function bodyChip(b){return chip(BODY_ART[b],'zbody',BODY_NAME[b])}
/* ---------- the CHARTS page in the moon box ---------- */
let chartSel='cat';
function chartsShow(){tr={k:'charts',step:'charts',cards:[],open:[]};tarotTabs();const st0=tStage();st0.innerHTML='<div class="chwrap"><div class="chcard"></div></div>';tSay('');
  // FEWER BOXES (Jackie, Nov 17: "too many buttons ... the charts page (with the sun moon boxes plus the selection menu)"): the people
  // are plain names along the top row, the picked one filled in; sun, moon and rising are one plain row with no boxes; the
  // note about where the charts come from is the last line of the chart, not a strip along the bottom
  const pk=tarotEl.querySelector('.tpick');pk.innerHTML='<div class="chpeople"></div>';tStage().querySelector('.chcard').textContent='Loading the sky…';
  citiesLoad().catch(()=>{}).finally(()=>{if(!tarotEl||tr.k!=='charts')return;chartsDraw()})}
function chartsDraw(){const P=chartPeople(),pe=tarotEl.querySelector('.chpeople');pe.innerHTML='';if(!P.find(p=>p.k===chartSel))chartSel=P[0].k;
  for(const p of P){const b=document.createElement('button');b.type='button';b.className='chp'+(p.k===chartSel?' on':'');b.textContent=p.name;
    b.addEventListener('click',e=>{e.stopPropagation();sfx('tick');chartSel=p.k;chartsDraw()});pe.appendChild(b)}
  const p=P.find(p=>p.k===chartSel),card=tarotEl.querySelector('.chcard');card.innerHTML='';card.scrollTop=0;
  if(p.k==='you'&&!p.t){chartForm(card);return}
  const c=chartOf(p),now=Date.now(),add=(cls,txt)=>{const d=document.createElement('div');d.className=cls;d.textContent=txt;card.appendChild(d);return d};
  add('chname',p.name);
  add('chborn',(p.k==='you'||p.k==='cat'?'Born ':'Sprouted ')+(p.about?'about ':'')+(p.k==='you'?new Date(p.when+'T12:00').toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'})+(st.you.time?', '+st.you.time:''):fmtWhen(p.t,p.tz))+(p.place?' · '+p.place.n:''));
  const big=document.createElement('div');big.className='chbig';
  for(const b of ['sun','moon','asc']){const s=c[b],d=document.createElement('div');d.className='chb';
    d.innerHTML='<span class="chl"></span><span class="chs"></span>';const l=d.querySelector('.chl'),n=d.querySelector('.chs');l.append(bodyChip(b),document.createTextNode(BODY_NAME[b]));
    if(s)n.append(signChip(s),document.createTextNode(s.name));else n.textContent='—';big.appendChild(d)}
  card.appendChild(big);
  if(p.noTime){const m0=skySign(skyLon('moon',p.t-12*36e5)),m1=skySign(skyLon('moon',p.t+12*36e5));if(m0.i!==m1.i)add('chnote','Without a birth time, the moon could be in '+m0.name+' or '+m1.name+' (it changed signs that day).')}
  if(!c.asc)add('chnote',p.k==='you'?'Add your birth time and city to see your rising sign.':'');
  add('chh','Today');add('chtoday',horoscope(p,now));
  // your own tab is about you and nobody else (Jackie, Nov 25: "i don't want my horoscope page to say anything about the other guys on my individual tab only theirs"): how you get on with the cat or a monster is on their tab
  const others=p.k==='you'?[]:chartPeople().filter(q=>q.k!==p.k&&q.t);if(others.length){add('chh','Together');for(const q of others){const tg=together(p,q,now);if(!tg)continue;const d=add('chtog','');
    const h=document.createElement('b');h.textContent=(p.k==='you'?'You':p.name)+' & '+(q.k==='you'?'you':q.name)+'. ';d.append(h,document.createTextNode(tg.today+' '+tg.always))}}
  add('chh','The whole chart');
  for(const b of ['sun','moon','asc','mercury','venus','mars','jupiter','saturn']){const s=c[b];if(!s)continue;const d=add('chrow','');
    const h=document.createElement('b');h.textContent=BODY_NAME[b]+' in '+s.name+(s.rx?' (retrograde)':'')+'. ';const t=document.createElement('span');t.append(h,document.createTextNode(chartLine(p,b,c)));d.append(bodyChip(b),signChip(s),t)}
  if(p.k==='you'){const e=document.createElement('button');e.type='button';e.className='tmore chedit';e.textContent='Change my birth details';e.addEventListener('click',ev=>{ev.stopPropagation();chartForm(card)});card.appendChild(e)}
  add('chnote','These charts use the real positions of the planets and the traditional astrological meanings.')}
// your birth details: a date, a time if you know it, and the city you were born in
function chartForm(card){card.innerHTML='';const y=st.you||{};let city=y.place||null;
  card.innerHTML='<div class="chname">Your birth chart</div><div class="chnote">Your birthday stays on this phone (and in your backup file), nowhere else.</div>'+
    '<label class="chf">Birthday<input type="date" class="chdate"></label><label class="chf">Birth time, if you know it<input type="time" class="chtime"></label>'+
    '<label class="chf">City you were born in<input type="text" class="chcity" autocomplete="off" placeholder="Start typing…"></label><div class="chsug"></div>'+
    '<div class="chbtns"><button type="button" class="tsb chsave">Show my chart</button></div>';
  const D=card.querySelector('.chdate'),T=card.querySelector('.chtime'),C=card.querySelector('.chcity'),S=card.querySelector('.chsug');
  D.value=y.date||'';T.value=y.time||'';C.value=city?cityLabel(city):'';const today=tarotToday();D.max=today;D.min='1900-01-01'; // the phone's own date picker doesn't always obey these (iPhone lets you scroll past today), so the date is checked again below
  const warn=document.createElement('div');warn.className='chnote chwarn';card.querySelector('.chbtns').before(warn);
  const okDate=()=>{const v=D.value;warn.textContent=!v?'':v>today?'That day hasn’t happened yet. Pick your birthday.':v<D.min?'Pick a year from 1900 on.':'';return !!v&&!warn.textContent};
  D.addEventListener('change',okDate);D.addEventListener('input',okDate);
  for(const el of [D,T,C])['click','pointerdown','keydown'].forEach(ev=>el.addEventListener(ev,e=>e.stopPropagation()));
  C.addEventListener('input',()=>{city=null;S.innerHTML='';const go=()=>{for(const m of citySearch(C.value)){const b=document.createElement('button');b.type='button';b.className='chpick';b.textContent=cityLabel(m);
      b.addEventListener('click',e=>{e.stopPropagation();city={n:m.n,lat:m.lat,lon:m.lon,tz:m.tz,country:m.country,region:m.region};C.value=cityLabel(m);S.innerHTML=''});S.appendChild(b)}};
    if(CITIES)go();else citiesLoad().then(go).catch(()=>{})});
  card.querySelector('.chsave').addEventListener('click',e=>{e.stopPropagation();if(!D.value){D.focus();return}if(!okDate()){sfx('tick');return}sfx('tick');
    st.you={date:D.value,time:T.value||null,place:city};save();chartSel='you';chartsDraw()})}

;/* ======== js/iching.js ======== */
'use strict';
/* THE MOON BOX: THE I CHING (Jackie, Nov 17: "then let's work on I Ching"). The third thing in the box (js/tarot.js has the
   box and its menu). The I Ching, or Book of Changes (易經), is a Chinese book of 64 six-line figures called hexagrams, each
   with a short text, put together about 3,000 years ago.
   THE COIN METHOD, as it has been done in China for over a thousand years: toss three coins six times. The side with writing
   counts 2 and the plain side counts 3 (the usual Chinese way; some books turn it around). Each toss adds up to
     6  a broken line that is changing      (1 toss in 8)
     7  a solid line                        (3 in 8)
     8  a broken line                       (3 in 8)
     9  a solid line that is changing       (1 in 8)
   and draws one line, from the bottom up. The six lines make the hexagram. If any lines are changing, flipping them makes a
   second hexagram, which is where things are heading. No question is asked (as with the tarot).
   WHAT IS SHOWN: the hexagram with its Chinese name, how it is said and a short English name; its meaning in plain words,
   written for the game from the Judgment; on its page, the two three-line halves (trigrams), the Judgment in the original
   Chinese, James Legge's English of it (The Yî King, Sacred Books of the East vol. 16, 1882, public domain), and for each
   changing line the original line text with Legge's English.
   THE TEXT (data/iching.json, loaded only when the I Ching is opened): the Chinese is from Chinese Wikisource (周易). Legge's
   hexagrams 1 to 32 are from English Wikisource (proofread); 33 to 64 are from two Internet Archive scans of the 1882 book,
   compared with each other and tidied by hand, so a stray scanning slip is possible there. Legge's own spelling of the
   Chinese names (Khien, Kwâi) is kept inside his words.
   ONCE A DAY, like the tarot: today's six tosses are kept (localStorage 'mp-iching') and shown again until tomorrow. */
const ICHING_KEY='mp-iching';
const TRIGRAM={'111':'heaven','000':'earth','100':'thunder','010':'water','001':'mountain','011':'wind','101':'fire','110':'lake'};
// Legge's words are left off a page where they are rough (noses cut off, concubines, blood, prisoners, "a female who is bold"):
// Jackie, Nov 17. The original Chinese still shows. His "there will be evil" stays; it is how he says bad luck (凶).
const ICH_HARSH=/\b(nose|noses|buttocks|concubine|blood|bloody|kill\w*|slay\w*|slain|death|die|dies|dying|dead|corpse\w*|robbers?|criminal|culprit\w*|punish\w*|branded|cut off|cutting off|shaving|wounded|wounds|captive\w*|prison\w*|fetter\w*|cangue|ghosts|pregnant|female|widow\w*|perish\w*|destroy\w*)\b/i;
const ICH_ORD=['first','second','third','fourth','fifth','top'];
let ICH=null,ichP=null,ich=null;
function ichingLoad(){return ichP||(ichP=fetch('data/iching.json').then(r=>r.json()).then(j=>{ICH=j;return j}).catch(e=>{ichP=null;throw e}))}
function ichingHex(bits){return ICH.find(h=>h.b===bits)}
// today's hexagrams, one for each thing a reading can be about (Jackie, Nov 25; the tarot's topics, js/tarot.js). A save from when there was
// one hexagram a day is read as the one about everything.
function ichingLog(){let s=null;try{s=JSON.parse(localStorage.getItem(ICHING_KEY)||'{}')}catch(e){}if(!s||s.day!==tarotToday())return {};
  const okL=l=>Array.isArray(l)&&l.length===6&&l.every(v=>v>=6&&v<=9),c={};if(okL(s.lines))c.all=s.lines;for(const t in (s.casts||{}))if(TOPICS[t]&&okL(s.casts[t]))c[t]=s.casts[t];return c}
function ichingKeep(topic,lines){const c=ichingLog();c[topic]=lines;try{localStorage.setItem(ICHING_KEY,JSON.stringify({day:tarotToday(),casts:c}))}catch(e){}}
function ichingToday(){if(!ICH)return [];const c=ichingLog();return Object.keys(TOPICS).filter(t=>c[t]).map(t=>({topic:t,name:ichingName(ichingPair(c[t]).first)+', '+ichingPair(c[t]).first.en}))}
// back from a hexagram: to the coins and what to ask about. false = nothing to go back to here
function ichingBack(){if(!ich||ich.lines.length!==6)return false;ichingShow();return true}
// the two hexagrams of a reading: the one thrown, and (if any lines are changing) the one it turns into
function ichingPair(lines){const a=lines.map(v=>v%2?'1':'0').join(''),chg=lines.map((v,i)=>v===6||v===9?i:-1).filter(i=>i>=0);
  const b=lines.map(v=>v===6?'1':v===9?'0':v%2?'1':'0').join('');return {first:ichingHex(a),second:chg.length?ichingHex(b):null,chg}}
// the figure: six lines, the first at the bottom. 6 and 8 are broken, 7 and 9 solid; 6 and 9 are changing; null is not thrown yet
function ichingFig(vals,cls,plain){const d=document.createElement('div');d.className='ihex '+(cls||'');
  for(let i=5;i>=0;i--){const v=vals[i],l=document.createElement('div');l.className='iline'+(v==null?' iempty':v%2?' iyang':' iyin')+(!plain&&(v===6||v===9)?' ichg':'');
    l.appendChild(document.createElement('span'));if(v!=null&&v%2===0)l.appendChild(document.createElement('span'));d.appendChild(l)}
  return d}
function ichingIcon(){return ichingFig([7,8,8,8,7,8],'iicon')}
function ichingName(h){return h.k+'. '+h.zh+' '+h.py}
function ichingShow(topic,from){tr={k:'iching',step:'iching',cards:[],open:[]};tarotTabs();tStage().innerHTML='';tSay('Opening the book…');
  ichingLoad().then(()=>{if(!tarotEl||!tr||tr.k!=='iching')return;const c=ichingLog(),left=Object.keys(TOPICS).filter(t=>!c[t]);
    if(topic&&c[topic]){ich={lines:c[topic].slice(),again:true,busy:false,topic,from};ichingResult();return} // one you have had today: straight to it
    ich={lines:[],again:false,busy:false,topic:left.includes(tarotTopic)?tarotTopic:(left[0]||null)};ichingDraw()}).catch(()=>{if(tarotEl&&tr&&tr.k==='iching')tSay('The book wouldn’t open. It needs the internet the first time.')})}
// a coin: the side with writing (開元通寶, the Tang dynasty coin) or the plain side
function ichingCoin(face){const c=document.createElement('div');c.className='icoin'+(face===2?' iw':face===3?' ip':'');
  if(face===2)['開','元','通','寶'].forEach((ch,i)=>{const s=document.createElement('i');s.className='ic'+i;s.textContent=ch;s.lang='zh-Hant';c.appendChild(s)});return c}
function ichingDraw(faces){const st0=tStage();st0.innerHTML='';const row=document.createElement('div');row.className='istage';
  const fig=ichingFig(ich.lines.concat(Array(6-ich.lines.length).fill(null)),'imain');
  const side=document.createElement('div');side.className='iside';const coins=document.createElement('div');coins.className='icoins';
  for(let i=0;i<3;i++)coins.appendChild(ichingCoin(faces?faces[i]:0));
  const b=document.createElement('button');b.type='button';b.className='tsb itoss';b.textContent=ich.lines.length?'Toss again ('+(ich.lines.length+1)+' of 6)':'Toss the coins';
  b.addEventListener('click',e=>{e.stopPropagation();ichingToss()});side.append(coins,b);row.append(fig,side);st0.appendChild(row);
  if(!ich.lines.length){const c=ichingLog(),tp=document.createElement('div');tp.className='ttopics itopics'; // what to ask about, as in the tarot: a ticked one opens today's hexagram for it
    for(const [id,T] of Object.entries(TOPICS)){const had=!!c[id],t=document.createElement('button');t.type='button';t.className='ttopic'+(id===ich.topic?' on':'')+(had?' thad':'');t.dataset.t=id;t.textContent=T.n+(had?' ✓':'');
      t.addEventListener('click',e=>{e.stopPropagation();if(ich.busy||ich.lines.length)return;sfx('tick');if(had){ichingShow(id);return}tarotTopic=ich.topic=id;tp.querySelectorAll('.ttopic').forEach(x=>x.classList.toggle('on',x===t))});tp.appendChild(t)}
    st0.appendChild(tp);b.disabled=!ich.topic}
  if(!ich.lines.length)tSayNote(ich.topic?'Pick what to ask about. Then toss three coins six times. Each toss draws one line, from the bottom up.':'You have a hexagram for each of these today. Tap one to see it again.','The I Ching, or Book of Changes, was put together in China about 3,000 years ago. Tossing coins for it is at least a thousand years old.')}
// one toss: three coins, each 2 (writing) or 3 (plain); faces can be given (tests)
function ichingToss(faces){if(!ich||ich.busy||ich.lines.length>=6||!ich.topic)return;sfx('paper');const f=faces||[0,1,2].map(()=>tarotRand(2)?3:2),sum=f[0]+f[1]+f[2];ich.busy=true;
  const land=()=>{if(!tarotEl||!tr||tr.k!=='iching')return;ich.busy=false;ich.lines.push(sum);sfx('tick');
    const n=f.filter(v=>v===2).length,what=sum===6?'a broken line that is changing':sum===7?'a solid line':sum===8?'a broken line':'a solid line that is changing';
    if(ich.lines.length===6){ichingKeep(ich.topic,ich.lines);ichingResult();return}
    ichingDraw(f);tSay((n===3?'Three sides with writing':n===0?'Three plain sides':n===1?'One side with writing and two plain':'Two sides with writing and one plain')+' add up to '+sum+'. That is '+what+'.')};
  if(tsCalm()){land();return}
  tarotEl.querySelectorAll('.icoin').forEach(c=>c.classList.add('ispin'));const t=tarotEl.querySelector('.itoss');if(t)t.disabled=true;setTimeout(land,520)}
// the reading: the hexagram thrown and, if lines are changing, the one it turns into; tap either for its page
function ichingResult(){const P=ichingPair(ich.lines),st0=tStage();st0.innerHTML='';const row=document.createElement('div');row.className='ires';
  const pick=(h,vals,w,plain)=>{const b=document.createElement('button');b.type='button';b.className='ipick';b.dataset.w=w;b.setAttribute('aria-label','More about '+h.en);
    const z=document.createElement('div');z.className='izh';z.lang='zh-Hant';z.textContent=h.zh;const n=document.createElement('div');n.className='iname';n.textContent=h.k+'. '+h.py+', '+h.en;
    b.append(ichingFig(vals,'imain',plain),z,n);b.addEventListener('click',e=>{e.stopPropagation();ichingRead(w)});return b};
  row.appendChild(pick(P.first,ich.lines,0,false));
  if(P.second){const a=document.createElement('div');a.className='iarrow';a.textContent='→';a.setAttribute('aria-hidden','true');row.append(a,pick(P.second,ich.lines.map(v=>v===6?7:v===9?8:v),1,true))}
  st0.appendChild(row);
  const list=a=>a.length===1?a[0]:a.slice(0,-1).join(', ')+' and '+a[a.length-1],nums=P.chg.map(i=>i+1);
  ich.story='Your hexagram is '+P.first.en+'. '+P.first.m;
  ich.turn=P.second?(nums.length===6?'All six lines are':nums.length===1?'Line '+nums[0]+' is':'Lines '+list(nums)+' are')+' changing, so it turns into '+P.second.en+'. '+P.second.m:'No lines are changing, so this one hexagram is the whole reading.';
  const s=tarotEl.querySelector('.tsay');s.innerHTML='';const sp=document.createElement('span');sp.className='tsumtx';sp.textContent=ich.story+' '+ich.turn;
  const note=document.createElement('div');note.className='tnote';note.appendChild(document.createTextNode((ich.again?'This is today’s reading'+(ich.topic&&ich.topic!=='all'?' about '+TOPICS[ich.topic].of:'')+'. ':'')+'Tap a hexagram for more about it. A new one comes tomorrow.'));s.append(sp,note);
  if(sp.scrollHeight>sp.clientHeight+2){const b=document.createElement('button');b.type='button';b.className='tmore';b.textContent='Read all of it';b.addEventListener('click',e=>{e.stopPropagation();ichingRead(-1)});note.appendChild(b)}}
// a page: the whole summary (w = -1), the hexagram thrown (0) or the one it turns into (1)
function ichingRead(w){const P=ichingPair(ich.lines),old=tarotEl.querySelector('.tread');if(old)old.remove();sfx('tick');
  const r=document.createElement('div');r.className='tread tsb'+(w<0?' tsumfull':' iread');const txt=document.createElement('div');txt.className='ttext';
  const add=(cls,t,bold,zh)=>{const d=document.createElement('div');d.className=cls;if(bold){const b=document.createElement('b');b.textContent=bold+' ';d.appendChild(b)}
    if(zh){const z=document.createElement('span');z.className='iorig';z.lang='zh-Hant';z.textContent=zh+' ';d.appendChild(z)}if(t)d.appendChild(document.createTextNode(t));txt.appendChild(d)};
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  if(w<0){add('tname','I Ching');add('tmean',ich.story);add('tlore',ich.turn)}
  else{const h=w?P.second:P.first,lo=TRIGRAM[h.b.slice(0,3)],up=TRIGRAM[h.b.slice(3)];
    r.appendChild(ichingFig(w?ich.lines.map(v=>v===6?7:v===9?8:v):ich.lines,'ibig',!!w));
    add('tname',ichingName(h)+', '+h.en);add('tmean',h.m);
    add('tlore',lo===up?cap(lo)+' doubled. The lower three lines and the upper three are the same.':cap(lo)+' below and '+up+' above. Each half of a hexagram is one of eight three-line figures.','The two halves.');
    add('tlore','','The original.',h.jz);
    if(!ICH_HARSH.test(h.je))add('tlore twaite','“'+h.je+'”','James Legge, 1882.');
    if(!w&&P.chg.length){add('tlore','This hexagram is how things stand. The changing lines show what is moving, and the second hexagram shows where it is heading.','How to read it.');
      if(P.chg.length===6&&h.xz)add('tlore twaite','“'+h.xe+'”','All six lines changing.',h.xz);
      for(const i of P.chg){if(ICH_HARSH.test(h.le[i]))add('tlore','This line is a rough one in the old book, so its English is left out.','The '+ICH_ORD[i]+' line, changing.',h.lz[i]);else add('tlore twaite','“'+h.le[i]+'”','The '+ICH_ORD[i]+' line, changing.',h.lz[i])}}
    else if(!w)add('tlore','No lines are changing, so this hexagram is the whole reading.','How to read it.');
    else add('tlore','This is what the first hexagram turns into once its changing lines flip. It shows where things are heading.','How to read it.');
}
  r.append(txt);r.addEventListener('click',e=>e.stopPropagation());tarotEl.querySelector('.tbox').appendChild(r)}

;/* ======== js/sampler.js ======== */
'use strict';
/* The sampler on the top shelf (Jackie, Nov 16): tap it and its own app, sampler.html, opens over the room.
   The app is a separate page in a frame, so nothing of it loads until it is opened, and closing it throws
   the whole thing away (the record that was playing, the pads, its audio). The game keeps none of it. */
const SAMPLER={x:1220,y:140,w:186,h:88}; // the same box as the 'drum' fidget in js/fidgets.js
let samplerEl=null;
function samplerOpen(){return !!(samplerEl&&samplerEl.isConnected);} // its pads light up in the room while its screen is open
function openSampler(){
 if(samplerEl)return;
 radioHold(true); // the radio goes quiet while the sampler is open
 samplerEl=document.createElement('div');samplerEl.className='screen sampler';
 const f=document.createElement('iframe');f.src='sampler.html?v='+encodeURIComponent(window.MP_VERSION||''); /* the version is in the address so a phone never shows an old copy of the sampler */f.title='The sampler';f.setAttribute('allow','autoplay');
 samplerEl.appendChild(f);ui.appendChild(samplerEl);}
function closeSampler(){if(!samplerEl)return;samplerEl.remove();samplerEl=null;radioHold(false);}
addEventListener('message',e=>{if(e.data==='mp-sampler-close'&&samplerEl&&e.source===samplerEl.firstChild.contentWindow)closeSampler();});

;/* ======== js/scores.js ======== */
'use strict';
/* YOUR SOUNDTRACKS (Jackie, Nov 27: the Kalimbasizer "has the option to track old public domain silents and shorts", "and maybe it has
   the option to upload somewhere accessible that could be saved for the movie room"). A recording made on the Kalimbasizer while a
   film plays is kept on this device, under that film, and the movie room can play it with the film. Nothing leaves the device.
   Kept in the browser's own database (IndexedDB), which holds sound files; used by kalimba.html and js/movieroom.js. */
const SCORES_DB='mp-scores',SCORES_STORE='s';
function scoresOpen(){return new Promise((res,rej)=>{let r;try{r=indexedDB.open(SCORES_DB,1);}catch(e){rej(e);return;}r.onupgradeneeded=()=>{r.result.createObjectStore(SCORES_STORE);};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function scoresDo(mode,fn){return scoresOpen().then(db=>new Promise((res,rej)=>{const tx=db.transaction(SCORES_STORE,mode),q=fn(tx.objectStore(SCORES_STORE));tx.oncomplete=()=>{db.close();res(q&&q.result);};tx.onerror=tx.onabort=()=>{db.close();rej(tx.error);};}));}
const scoreKey=f=>f.id+(f.f?'/'+f.f:''); // one soundtrack a film
/* A SOUNDTRACK IS MADE OF PARTS (Jackie, Nov 27: "you should be able to record in parts and record the parts easily that will
   assemble into a single recording you can save into a finished movie"; "or multi track lol"). Each part is a short recording with
   the moment of the film it starts at. Together they are one soundtrack: one entry in Your films, one file to share. Where parts
   cover the same moment they are all heard, one over the other, so a second pass adds to the first. A soundtrack kept before parts
   existed is one part from the film's start.
   (The parts are kept side by side, not melted into one sound file: a phone has no quick way to do that, and played in step with
   the film they sound the same.) */
function scoreParts(r){if(!r)return [];if(r.parts&&r.parts.length)return r.parts;return r.blob?[{t:0,dur:r.dur||0,blob:r.blob,mime:r.mime||r.blob.type||''}]:[];}
const scoreBytes=r=>scoreParts(r).reduce((n,p)=>n+((p.blob&&p.blob.size)||0),0),scoreEnd=r=>scoreParts(r).reduce((n,p)=>Math.max(n,p.t+p.dur),0);
function scoreCover(P){const S=P.map(p=>[p.t,p.t+p.dur]).sort((a,b)=>a[0]-b[0]);let n=0,e=-1;for(const[a,b]of S){if(b<=e)continue;n+=b-Math.max(a,e);e=b;}return n;} // seconds of film with sound, counting overlaps once
/* A part may be a song from the sampler laid under the film (Jackie, Nov 27: "yes we should build a way to work a sampler piece into a
   film score", "maybe you can like layer into kalimba", "i think for the sampler you can crop it or loop it but that's it"). Such a
   part carries the song's name, and loop when it is to go round and round for the whole of its stretch: its sound is one pass
   only, however long it runs, so a loop under a whole film costs no more room than the song itself. */
function scorePart(p){const o={t:p.t,dur:p.dur,blob:p.blob,mime:p.mime};if(p.loop)o.loop=1;if(p.name)o.name=String(p.name).slice(0,40);return o;}
function scorePut(f,take){const parts=scoreParts(take).map(scorePart);return scoresDo('readwrite',s=>s.put({parts,dur:scoreEnd({parts}),created:take.created||Date.now(),meta:take.meta||'',film:f.t,title:'',by:take.by||'',card:take.card||0},scoreKey(f)));}
/* Plays every part that belongs to the film's current moment. sync(t, playing) is called often while a film runs. */
function scorePlayer(rec){const P=scoreParts(rec).map(p=>{const a=new Audio(URL.createObjectURL(p.blob));a.loop=!!p.loop;return {t:p.t,dur:p.dur,loop:!!p.loop,a};});
 return {n:P.length,sync(t,playing){for(const p of P){const on=playing&&t>=p.t&&t<p.t+p.dur;if(!on){if(!p.a.paused)try{p.a.pause();}catch(e){}continue;}const L=p.loop&&isFinite(p.a.duration)&&p.a.duration>0?p.a.duration:0,want=L?(t-p.t)%L:t-p.t,off=Math.abs(p.a.currentTime-want);if(off>.35&&!(L&&L-off<.35))try{p.a.currentTime=want;}catch(e){}if(p.a.paused){const q=p.a.play();if(q&&q.catch)q.catch(()=>{});}}},
  vol(x){for(const p of P)try{p.a.volume=x;p.a.muted=!x;}catch(e){}},stop(){for(const p of P)try{p.a.pause();}catch(e){}},free(){this.stop();for(const p of P)URL.revokeObjectURL(p.a.src);}};}
/* SO IT NEVER FILLS A PHONE (Jackie, Nov 27: "how do we make sure this doesn't kill anyones phone cumulatively overtime"). A
   soundtrack is recorded small (about a quarter of a megabyte a minute), there is one a film, and all of them together may take
   no more than SCORES_MAX; past that, one has to be removed before another is kept. scoreList gives each one's size so the
   movie room can show it. The films themselves are never stored: they stream. */
const SCORES_MAX=40*1048576;
function scoreList(){return Promise.all([scoresDo('readonly',s=>s.getAllKeys()),scoresDo('readonly',s=>s.getAll())]).then(([K,V])=>K.map((k,i)=>({key:k,title:V[i].title||'',by:V[i].by||'',film:V[i].film||'',dur:scoreEnd(V[i])||V[i].dur||0,size:scoreBytes(V[i]),parts:scoreParts(V[i]).length,created:V[i].created||0,card:V[i].card||0,from:V[i].from||0})).sort((a,b)=>b.created-a.created)).catch(()=>[]);}
function scoreDropKey(k){return scoresDo('readwrite',s=>s.delete(k));}
function scoreGetKey(k){return scoresDo('readonly',s=>s.get(k)).catch(()=>null);}
/* PASSING ONE ON (Jackie, Nov 27: "we need to be able to share them via whatever with other people and then for them to be able to
   like load it into their own things so that they can like watch the movie with other people's scores"). A soundtrack goes out as
   one small file: the letters MPS1, the length of a short description (which film, who scored it, the card colour, and where each
   part starts and how big it is), the description, then the parts' sound one after another. Someone else adds the file in their movie room and it is kept beside their own, under
   the film's key with '#' and a few letters after it, so it never replaces theirs. Nothing is sent anywhere by the game itself. */
const scoreFilmKey=k=>String(k).split('#')[0];
function scoreFile(k){return scoreGetKey(k).then(r=>{if(!r)return null;const P=scoreParts(r),head=new TextEncoder().encode(JSON.stringify({v:2,key:scoreFilmKey(k),film:r.film||'',by:r.by||'',card:r.card||0,parts:P.map(p=>{const o={t:+p.t.toFixed(2),dur:+p.dur.toFixed(2),size:p.blob.size,mime:p.mime||p.blob.type||''};if(p.loop)o.loop=1;if(p.name)o.name=p.name;return o;})})),n=new Uint8Array(4);new DataView(n.buffer).setUint32(0,head.length);
 const name=((r.film||'soundtrack')+(r.by?' scored by '+r.by:'')).replace(/[^\w \-]+/g,'').trim().slice(0,60)||'soundtrack';return new File([new TextEncoder().encode('MPS1'),n,head].concat(P.map(p=>p.blob)),name+'.mpscore',{type:'application/octet-stream'});});}
function scoreFromFile(file){return file.arrayBuffer().then(buf=>{const u=new Uint8Array(buf),bad=()=>{throw new Error('not a soundtrack');};if(u.length<12||String.fromCharCode(u[0],u[1],u[2],u[3])!=='MPS1')bad();const n=new DataView(buf).getUint32(4);if(n>20000||8+n>=u.length)bad();
 const h=JSON.parse(new TextDecoder().decode(u.subarray(8,8+n)));if(!h||typeof h.key!=='string')bad();
 const L=Array.isArray(h.parts)?h.parts:[{t:0,dur:+h.dur||0,size:u.length-8-n,mime:h.mime}],parts=[];let o=8+n; /* a file from before parts is one part from the start */
 if(!L.length||L.length>200)bad();for(const q of L){const size=q.size|0;if(size<=0||o+size>u.length||!/^audio\//.test(q.mime||''))bad();{const part={t:Math.max(0,+q.t||0),dur:Math.max(0,+q.dur||0),mime:q.mime,blob:new Blob([u.subarray(o,o+size)],{type:q.mime})};if(q.loop)part.loop=1;if(q.name)part.name=String(q.name).slice(0,40);parts.push(part);}o+=size;}
 return {key:h.key,film:String(h.film||'').slice(0,80),by:String(h.by||'').slice(0,30),card:Math.max(0,Math.min(3,h.card|0)),parts};});}
function scoreAdd(rec){return scoreList().then(L=>{if(L.reduce((n,q)=>n+q.size,0)+scoreBytes(rec)>SCORES_MAX)throw new Error('full');const k=rec.key+'#'+Math.random().toString(36).slice(2,8);
 return scoresDo('readwrite',s=>s.put({parts:rec.parts,dur:scoreEnd(rec),created:Date.now(),meta:'',film:rec.film,title:'',by:rec.by,card:rec.card,from:1},k)).then(()=>k);});}
function scoreRoom(f,size){return scoreList().then(L=>L.filter(q=>q.key!==scoreKey(f))/* your own one for a film replaces your last; other people's stay */.reduce((n,q)=>n+q.size,0)+size<=SCORES_MAX);} // is there room for this one, replacing the film's old one?
const scoreSize=n=>n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB';
function scoreGet(f){return scoresDo('readonly',s=>s.get(scoreKey(f))).catch(()=>null);}
function scoreDrop(f){return scoresDo('readwrite',s=>s.delete(scoreKey(f)));}
function scoreKeys(){return scoresDo('readonly',s=>s.getAllKeys()).catch(()=>[]);}

;/* ======== js/moviebooks.js ======== */
'use strict';
/* THE BOX SET'S THREE BOOKS (Jackie, Nov 26: the box set is "maybe just full of lord of the rings and tolkien knowledge", "can we
   have like an elvish language book"). Written for the game in plain words: facts about the books, the languages and the films.
   Nothing is quoted from J. R. R. Tolkien's own writing or from the films, which are still under copyright; single Elvish words
   are given with their meanings. The old poems and sagas named in the first book are all centuries old. */
const MV_BOXSET=[
 {id:'old',t:'The Old Stories Behind It',by:'Fantasy trilogy trivia',pages:[
  'J. R. R. Tolkien taught old languages at Oxford. The stories of Middle-earth grew out of poems and sagas that were already a thousand years old when Tolkien read them.',
  'An Old Norse poem called the Völuspá has a long list of dwarves. In it are Durin, Thorin, Fili, Kili, Bifur, Bofur, Bombur, Nori, Dori, Ori, Gloin and Oin. One name in the list is Gandalf.',
  'The Old English poem Beowulf ends with a dragon asleep on a hoard of gold. A thief steals one cup from the hoard, and the dragon wakes and burns the countryside. Readers of The Hobbit will know what happens next.',
  'In the Norse saga of the Volsungs there is a ring with a curse on it, taken from a dwarf, and a broken sword that is forged again for the hero Sigurd.',
  'The Kalevala is the great poem of Finland. Tolkien loved it as a student, and its unlucky hero Kullervo became one of the first stories Tolkien ever wrote.',
  'An Old English poem has a line in praise of Earendel, the brightest of angels, sent over Middle-earth to men. Tolkien wondered who Earendel was, and began to write an answer. Middle-earth is an old word for the world we live in.']},
 {id:'elvish',t:'A First Book of Elvish',by:'Fantasy trilogy trivia',pages:[
  'Tolkien made languages before making stories. There are two main Elvish languages. Quenya is the old one, kept for songs and ceremony, a little like Latin. Sindarin is the one the Elves speak every day.',
  'Tolkien wanted Quenya to sound like Finnish, with many vowels and long flowing words. Sindarin was made to sound like Welsh, softer and full of consonants that change.',
  'A few words. In Sindarin: mellon is friend, galadh is tree, ithil is the moon, anor is the sun, mîr is a jewel. In Quenya: elen is a star, isil is the moon, anar is the sun.',
  'Most names are two words joined. Mordor is black land. Gondor is stone land. Minas Tirith is tower of guard. Moria is black pit. Mithrandir, the Elves’ name for Gandalf, is grey pilgrim.',
  'Legolas is green leaves. Elrond is star dome. Arwen is noble maiden. Once you know a handful of pieces, you can take many names apart.',
  'The flowing Elvish letters are called tengwar. Their shapes follow the mouth: letters made in the same part of the mouth look alike, and adding a second bow or a longer stem changes the sound in a regular way.']},
 {id:'films',t:'How the Films Were Made',by:'Fantasy trilogy trivia',pages:[
  'The three films were directed by Peter Jackson and shot in New Zealand. All three were filmed in one long stretch, before anyone knew whether the first would be a success.',
  'Hobbits are small and wizards are tall, but the actors were much the same height. The film-makers used forced perspective: the actor playing the hobbit sat much farther from the camera, on furniture built larger, so that the two looked like different sizes in one shot.',
  'The great cities and towers were often models, some of them so large that the crew called them bigatures. A camera moving slowly past a model as tall as a room can make it look like a mountain fortress.',
  'Gollum was played by the actor Andy Serkis, whose movements and face were recorded and used to drive a figure made in a computer. It was one of the first times a film did this for a main character.',
  'The workshop made thousands of pieces of armour and weapons by hand. Much of the chain mail was made from rings of plastic pipe, linked one at a time and then painted to look like metal.',
  'The third film, The Return of the King, won eleven Academy Awards, every one it was put forward for. Only two other films have ever won as many.']}];

;/* ======== js/movieroom.js ======== */
'use strict';
/* THE MOVIE ROOM (Jackie, Nov 26: "a movie room where you can actually watch public domain films - like a home theater with a big
   screen you're facing"). A first version to try the screen: the room's picture (movieroom/room.png, tools/movieroom_build.py) lies
   over a film that plays behind its see-through screen. The curtains are closed until a film starts ("closed by default until you
   start watching"), draw open like the study room's, and close again when it ends. Everything you touch here is about watching.
   The film streams from the Internet Archive, so it needs a connection; it plays muted (the copy's music is not known to be free).
   You get here from the Leave button (below). */
const MV={W:1670,H:941,screen:{x:424,y:118,w:824,h:468},curtain:{x:366,y:98,w:940,h:504},step:260};
/* THE COLLECTION (Jackie, Nov 26: "a movie collection with reels, vhs, and bluray"). Shelves of films, each opened by tapping its things on the left-hand shelving; a shelf can hold more than one
   collection, shown as buttons at the top of its list. Every film is public domain in the United States (published before 1931) and its Internet
   Archive copy was confirmed to exist (research_notes/movieroom/channels.md). They are silent films and play muted. None has been
   watched all the way through yet, so this list is a first shelf, to be checked. id = the Archive's item, f = its file. */
const MV_SHELVES=[
 {id:'reel',name:'Trick films and fairy tales',about:'Trick films and fairy stories from the first years of cinema.',pic:'movieroom/acc_reel.png',at:[{x:112,y:400,w:66,h:76}],films:[
  {t:'A Trip to the Moon',by:'Georges Méliès, France, 1902',len:'11 min',id:'ATripToTheMoon20Fps',f:'TripToTheMoon20Fps_512kb.mp4'},
  {t:'The Impossible Voyage',by:'Georges Méliès, France, 1904',len:'20 min',id:'The_Impossible_Voyage',f:'The_Impossible_Voyage_512kb.mp4'},
  {t:'The Kingdom of the Fairies',by:'Georges Méliès, France, 1903',len:'17 min',id:'silent-le-royaume-des-fes-aka-the-kingdom-of-the-fairies',f:'Le royaume des fes AKA The Kingdom of the Fairies.mp4'},
  {t:'The Mermaid',by:'Georges Méliès, France, 1904',len:'4 min',id:'la-sirene-1904-georges-melies',f:'La Sirène - (1904) - Georges Méliès.ia.mp4'},
  {t:'The Electric Hotel',by:'Segundo de Chomón, 1908',len:'7 min',id:'silent-the-electric-hotel',f:'The Electric Hotel.mp4'},
  {t:'Alice in Wonderland',by:'Hepworth and Stow, Britain, 1903',len:'8 min',id:'Alice_in_Wonderland_1903',f:'Alice_in_Wonderland_1903_512kb.mp4'}]},
 {id:'vhs',name:'Early cartoons and puppets',about:'Early cartoons, cut paper and puppets from Japan, Russia, Germany, France and America.',pic:'movieroom/acc_vhs.png',at:[{x:178,y:380,w:124,h:96}],films:[
  {t:'The Dull Sword',by:'Jun’ichi Kōuchi, Japan, 1917',len:'4 min',id:'namakura-gatana-1917',f:'Namakura Gatana 1917 restoration.ia.mp4'},
  {t:'The Animal Olympics',by:'Yasuji Murata, Japan, 1928',len:'13 min',id:'dobutsu-olympic-taikai_1928',f:'dobutsu-olympic-taikai_1928.ia.mp4'},
  {t:'The Insects’ Christmas',by:'Ladislas Starevich, Russia, 1913',len:'7 min',id:'silent-rozhdestvo-obitateley-lesa-aka-the-insects-christmas',f:'Rozhdestvo obitateley lesa AKA The Insect\'s Christmas.mp4'},
  {t:'Cinderella',by:'Lotte Reiniger, Germany, 1922',len:'13 min',id:'silent-aschenputtel-aka-cinderella',f:'Aschenputtel AKA Cinderella.mp4'},
  {t:'Gertie the Dinosaur',by:'Winsor McCay, America, 1914',len:'12 min',id:'silent-gertie-the-dinosaur',f:'Gertie the Dinosaur.mp4'},
  {t:'Fantasmagorie',by:'Émile Cohl, France, 1908',len:'1 min',id:'silent-fantasmagorie-aka-a-fantasy',f:'Fantasmagorie AKA A Fantasy.mp4'}]},
 {id:'bluray',name:'Silent comedies',about:'Silent comedies.',pic:'movieroom/acc_bluray.png',at:[{x:304,y:380,w:64,h:96}],films:[
  {t:'One Week',by:'Buster Keaton, America, 1920',len:'25 min',id:'silent-one-week',f:'One Week.mp4'},
  {t:'The Scarecrow',by:'Buster Keaton, America, 1920',len:'18 min',id:'silent-the-scarecrow',f:'The Scarecrow.mp4'},
  {t:'The Boat',by:'Buster Keaton, America, 1921',len:'23 min',id:'silent-the-boat',f:'The Boat.mp4'},
  {t:'The Rink',by:'Charlie Chaplin, America, 1916',len:'24 min',id:'silent-the-rink',f:'The Rink.mp4'}]},
 {id:'swim',name:'Sea life',about:'Sea creatures, divers and plain waves, from 1900 to 1929.',pic:'movieroom/acc_reel.png',at:[{x:270,y:250,w:98,h:100}],films:[
  {t:'Hyas and Stenorhynchus',by:'Jean Painlevé, France, 1929',len:'10 min',id:'painleve-jean-hyas-et-stenorinques',f:'Painleve-Jean_Hyas-et-stenorinques.mp4'},
  {t:'The Pearl Fisher',by:'Pathé, France, 1907',len:'8 min',id:'silent-le-pcheur-de-perles-aka-the-pearl-fisher',f:'Le pcheur de perles AKA The Pearl Fisher.mp4'},
  {t:'Romance of Pearl Culture in Japan',by:'filmed in Ise, Japan, 1922',len:'10 min',id:'RomanceOfPearlCultureInJapan1922',f:'RomanceOfPearlCultureInJapan1922.mp4'},
  {t:'Sea Effects',by:'France, 1906',len:'2 min',id:'silent-effets-de-mer',f:'Effets de mer.mp4'},
  {t:'Rough Sea',by:'1900',len:'1 min',id:'silent-rough-sea',f:'Rough Sea.mp4'}]},
 {id:'small',name:'Flowers and insects',about:'Flowers, butterflies and insects, some real and some puppets.',pic:'movieroom/acc_reel.png',with:'swim',films:[
  {t:'Fruits and Flowers',by:'Gaumont, France, 1912, in early colour',len:'3 min',id:'1912-chronochrome-gaumont-flowers',f:'1912 Chronochrome Gaumont Flowers.ia.mp4'},
  {t:'The Ant and the Grasshopper',by:'Ladislas Starevich, Russia, about 1911',len:'5 min',id:'LadislasStarevichTheAntAndTheGrasshopper1911',f:'Ladislas Starevich - The Ant And The Grasshopper (1911).mp4'},
  {t:'The Beautiful Leukanida',by:'Ladislas Starevich, Russia, 1912',len:'9 min',id:'1912LadislasStarevichTheBeautifulLeukanida.3gp',f:'1912 Ladislas Starevich - The Beautiful Leukanida.mp4'},
  {t:'A Butterfly’s Metamorphosis',by:'Gaston Velle, France, 1904',len:'2 min',id:'silent-la-mtamorphose-du-papillon-aka-a-butterflys-metamorphosis',f:'La mtamorphose du papillon AKA A Butterfly\'s Metamorphosis.mp4'},
  {t:'The Tulips',by:'Segundo de Chomón, France, 1907',len:'4 min',id:'LesTulipes',f:'1907SegundoDeChomnLesTulipestheTulips.mp4'}]},
 {id:'colour',name:'Early colour films',about:'Films painted by hand, frame by frame, and the first tries at real colour.',pic:'movieroom/acc_reel.png',with:'reel',films:[
  {t:'Annabelle Butterfly Dance',by:'Edison, America, 1894',len:'1 min',id:'annabelle-butterfly-dance-1894',f:'Annabelle Butterfly Dance (1894).mp4'},
  {t:'Serpentine Dance by Mme Bob Walter',by:'Alice Guy, France, 1897',len:'2 min',id:'danse-serpentine-par-mme-bob-walter',f:'Danse serpentine par Mme Bob Walter.ia.mp4'},
  {t:'Creation of the Serpentine',by:'Segundo de Chomón, France, 1908',len:'5 min',id:'CrationDeLaSerpentine',f:'SegundoDeChomnCrationDeLaSerpentine1908CreationOfTheSerpentine_512kb.mp4'},
  {t:'Loie Fuller',by:'Pathé, France, 1902',len:'2 min',id:'silent-loie-fuller',f:'Loie Fuller.mp4'},
  {t:'A Trip to Jupiter',by:'Segundo de Chomón, France, 1909',len:'8 min',id:'silent-le-voyage-sur-jupiter-aka-a-trip-to-jupiter',f:'Le voyage sur Jupiter AKA A Trip to Jupiter.mp4'},
  {t:'Venice, Queen of the Adriatic',by:'Gaumont, France, 1912, in early colour',len:'8 min',id:'1912-chronochrome-gaumont-venice',f:'1912 Chronochrome Gaumont Venice.ia.mp4'}]}];
const MV_REMOTE={x:1326,y:380,w:54,h:96};
const mvSrc=f=>f.src?(f.loop&&/noaa\.gov/.test(f.src)?f.src+'?t='+Math.floor(Date.now()/12e5):f.src)/* only the satellite loops are asked for afresh; the Internet Archive refuses a file's address with anything added to it, which is why the television channels said they could not start */:'https://archive.org/download/'+encodeURIComponent(f.id)+'/'+f.f.split('/').map(encodeURIComponent).join('/'); /* a file in a folder of its item keeps its slash */// a live loop is asked for afresh every twenty minutes
let mvFilm=null; /* nothing is on until you choose (Jackie, Nov 27: "when the screen opens by tapping IT shouldn't automatically play anything it should be black until you select") */
let mvEl=null,mvState='closed',mvTimer=0;
function movieRoomOpen(){return !!(mvEl&&mvEl.isConnected);}
function mvPct(b){return 'left:'+(b.x/MV.W*100)+'%;top:'+(b.y/MV.H*100)+'%;width:'+(b.w/MV.W*100)+'%;height:'+(b.h/MV.H*100)+'%';}
/* The curtains draw like the study room's (Jackie, Nov 27: "Should we have the curtains animated like in the plant room?"): the picture of
   the closed curtains is uncovered from each side toward the middle in twelve whole steps, and covered again the same way to
   open. k is how far shut they are, 0 to 1. While they move the state is 'half'. */
const MV_SWEEP=12,MV_SWEEP_MS=36;
function mvCurtainK(k){if(!mvEl)return;const p=100-k*50,L=mvEl.querySelectorAll('.mvcurtL'),R=mvEl.querySelectorAll('.mvcurtR');L.forEach(e=>{e.style.clipPath='inset(0 '+p+'% 0 0)';e.hidden=k<=0;});R.forEach(e=>{e.style.clipPath='inset(0 0 0 '+p+'%)';e.hidden=k<=0;}); /* each half is two pictures: the curtain, and over it the cloth alone, which is what a chosen colour is laid on */mvEl.dataset.k=k;}
function mvSet(s){mvState=s;if(!mvEl)return;mvEl.dataset.state=s;if(s==='closed')mvCurtainK(1);else if(s==='open')mvCurtainK(0);
 const w=mvEl.querySelector('.mvseats');if(w&&w.hidden){mvSeats();w.hidden=false;}mvLightApply();} // the monsters sit down as soon as you come in
let mvSweepT=[];function mvCurtains(open,then){mvSweepT.forEach(clearTimeout);mvSweepT=[];clearTimeout(mvTimer);mvSet('half');for(let i=1;i<=MV_SWEEP;i++)mvSweepT.push(setTimeout(()=>{mvCurtainK(open?1-i/MV_SWEEP:i/MV_SWEEP);if(i===MV_SWEEP){mvSet(open?'open':'closed');if(then)then();}},i*MV_SWEEP_MS));} // every step is set at once, so they keep their order however time is stepped
/* word of trouble goes away by itself after eight seconds, and at once when a picture starts playing; it never stays up */
let mvTroubleOn=false;function mvTrouble(t){mvNote(t,true);mvTroubleOn=true;clearTimeout(mvNoteT);mvNoteT=setTimeout(mvTroubleOver,8000);}function mvTroubleOver(){if(!mvTroubleOn)return;mvTroubleOn=false;mvNote('');}
let mvNoteT=0;function mvNote(t,stay){const n=mvEl&&mvEl.querySelector('.mvnote');if(!n)return;clearTimeout(mvNoteT);mvTroubleOn=false;n.textContent=t||'';n.hidden=!t;if(t){const b=mvEl.querySelector('.mvchb');if(b)b.hidden=true;} /* a note and the channel's words share the bottom of the screen, so one makes way for the other (Jackie, Nov 27: "make sure that no buttons or text things cover each other") */if(t&&!stay)mvNoteT=setTimeout(()=>{n.hidden=true;},5000);} // a film's name shows for a few seconds; trouble stays
/* Jackie, Nov 27: "you can open the curtains but I think you should be able to close them too by clicking the screen and only
   control playback with the remote". A tap on the curtains or the screen opens or closes the curtains and nothing else; closing
   them pauses the film where it is. The remote starts and pauses the film, and opens the curtains first if they are closed. */
function mvLoad(){const v=mvEl.querySelector('video'),f=mvFilm,src=mvSrc(f);if(v.dataset.film!==src){v.src=src;v.dataset.film=src;}
 if(mvSeekTo>0){const t=mvSeekTo,go=()=>{try{v.currentTime=Math.min(t,Math.max(0,(v.duration||t)-3));}catch(e){}};mvSeekTo=0;if(v.readyState>=1)go();else v.addEventListener('loadedmetadata',go,{once:true});
  /* some phones drop a jump made before the picture has started, so the programme began at its very start (Jackie, Dec 2: "not all content pops up 20 seconds into it"): when it first plays, a picture still at the start is moved again */
  v.addEventListener('playing',()=>{if(v.dataset.film===src&&v.currentTime<t-2)go();},{once:true});} // a channel is joined part-way through
 v.loop=!!f.loop;if(mvMode==='mine'&&!mvHasScore(f))mvMode='film';v.muted=!mvVol||mvMode!=='film'||!!f.mute;return v;}
let mvBegun=null; // the film or channel item that has been started since the room was opened
/* A LITTLE TICKET WHEN A FILM THAT CAN EARN ONE BEGINS (Jackie, Nov 27: "maybe show a little movie ticket and notify someone when they
   start a movie that's eligible for a ticket"). A film from the library that has not been watched to its end yet earns a ticket
   when it is; a channel does not, and neither does a film whose ticket is already in the drawer. When such a film starts, a small
   yellow ticket shows at the top of the screen for a few seconds and says so, once for that film each time you come in. When the
   film ends, a note says the ticket is in the drawer. */
let mvTixFor=null,mvTixT=0;
function mvTicketDue(f){return !!(f&&f.f&&!f.loop&&f.chan==null&&!mvSeen().includes(f.id));}
function mvTicketHint(){const f=mvFilm,e=mvEl&&mvEl.querySelector('.mvtix');if(!e)return;if(!mvTicketDue(f)||mvTixFor===f)return;mvTixFor=f;e.hidden=false;clearTimeout(mvTixT);mvTixT=setTimeout(()=>{e.hidden=true;},7000);}
function mvTicketOff(){const e=mvEl&&mvEl.querySelector('.mvtix');if(e)e.hidden=true;clearTimeout(mvTixT);}
function mvStart(){const v=mvLoad(),p=v.play();mvBegun=mvFilm;mvTicketHint();mvCardShow();mvEl.dataset.paused='';mvLightApply();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='AbortError')return;mvTrouble('The film could not start. It needs a connection.');});} /* starting something else before the last thing had begun also ends up here, as an AbortError, which is no trouble at all: it used to put the message up and leave it there (Jackie, Nov 27: "sometimes a 'the film could not start it needs a connection' gets stuck on screen i hate it") */
function mvScreen(){if(!mvEl||mvState==='half')return;if(mvInterEnd())return;if(mvState==='closed'&&mvStillGo())return;const v=mvEl.querySelector('video');sfx('paper');
 if(mvState==='closed'){if(mvFilm&&mvBegun===mvFilm){mvLoad();mvCurtains(true,mvStart);}else{mvEl.dataset.paused=v.paused?'1':'';mvCurtains(true);}} /* opening the curtains on something already chosen starts it playing again from where it stopped (Jackie, Nov 27: "make the video automatically start playing again when you reopen the curtain in a single session without having to press play again"); only something that has already been playing since you came in does this; otherwise the curtains open on a still or black screen, as before */
 else{v.pause();mvEl.dataset.paused='1';mvCurtains(false);}}
function mvPlay(){if(!mvEl||mvState==='half')return;if(mvInterEnd())return;if(mvState==='closed'&&mvStillGo())return;const v=mvEl.querySelector('video'),f=mvFilm;
 if(!f){mvPick();mvNote('Choose something to watch.');return;}
 if(mvState==='closed'){mvNote(f.chan!=null?'':f.t+', '+f.by); /* a channel says what it is on the screen itself, so the cream note stays away and does not cover it */sfx('paper');mvLoad();mvCurtains(true,mvStart);return;}
 if(v.paused)mvStart();else{v.pause();mvEl.dataset.paused='1';mvLightApply();}}
/* A CHANNEL DOES NOT PLAY ALL NIGHT TO NOBODY. A channel goes from one thing to the next without end, and on a phone's own data that is about
   225 MB an hour. When two hours have gone by with no touch anywhere in the movie room, the curtains close as the thing that was on finishes, with the
   next thing ready; a tap on the screen carries on. A film from the library is never stopped, and nothing is ever cut off part way. */
const MV_STILL_MS=2*3600*1000;let mvTouchAt=0,mvStillCh=null;
function mvStill(){const ch=mvChan,v=mvEl.querySelector('video');try{v.pause();}catch(e){}mvEl.dataset.paused='1';
 mvCurtains(false,()=>{if(!mvEl||mvChan!==ch)return;mvStillCh=ch;mvNote('The channel had been on for two hours, so the curtains closed. Tap the screen to keep watching.',true);});}
function mvStillGo(){const ch=mvStillCh;if(!ch||!mvEl)return false;mvStillCh=null;mvTouchAt=Date.now();mvNote('');if(mvChan!==ch)return false;mvTune(ch,true);return true;} // the next thing on that channel begins
// a film stops when the game is hidden (another app, a locked phone) so it does not go on fetching; it waits, paused, for play
document.addEventListener('visibilitychange',()=>{if(!document.hidden||!mvEl)return;const v=mvEl.querySelector('video');if(v&&!v.paused&&mvState==='open'){v.pause();mvEl.dataset.paused='1';mvLightApply();}});
function mvEnd(){if(!mvEl||mvState==='closed'||!mvFilm)return;if(mvChan&&!mvChan.live){if(Date.now()-mvTouchAt>MV_STILL_MS)mvStill();else mvTune(mvChan,true);return;} /* on a channel something else simply begins, from its start */const won=mvTicketDue(mvFilm),wt=mvFilm.t;if(!mvFilm.loop&&mvFilm.f)mvSeenAdd(mvFilm);mvTicketOff();
 const v=mvEl.querySelector('video');v.pause();mvEl.dataset.paused='';mvCurtains(false,()=>{try{v.currentTime=0;}catch(e){}mvNote(won?'🎟️ Your ticket for '+wt+' is in the ticket drawer.':'');});}
/* THE WATCHERS (Jackie, Nov 26: "when they sit down to watch, you see them from the backside a little bit kind of like MST3K").
   While the curtains are open, the monsters sit on the couch as dark shapes against the screen, their lower halves
   hidden behind the couch back (Jackie, later the same day: "Maybe it's just your monster(s)"; the cat has its own places, below). A dark shape from behind is the same as from the front, so each monster's own picture is used,
   filled in dark. They are drawn once when the film starts. */
const MV_SEAT={top:697,dark:'#0a060d',xs:[835,535,1135],show:.66,box:{teen:[125,170],adult:[170,230]}}; /* seats well apart, and each monster at its own size: a teenager is smaller than a grown one. Kids and younger stay in the study room (Jackie, Nov 27: "the monsters should be seated a bit further apart and should be relative to their actual sizes, although babies can't go") */ // small enough that only the tops of their heads reach the screen (Jackie, Nov 27: "the plant needs to be smaller so the screen is less obscured")
function mvShadow(src,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=MV_SEAT.dark;x.fillRect(0,0,w,h);return c;}
let mvWho=[]; // who is on the couch: {id, name, x (seat), pic (dark shape), hop (pixels up, for a moment)}
function mvSeats(){const c=mvEl&&mvEl.querySelector('.mvseats');if(!c)return;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
 if(!mvWho.length&&st.started)for(const p of allRaw()){if(p.stage==null||p.stage<6||mvWho.length>=MV_SEAT.xs.length)continue; // seeds, sprouts and kids stay in the study room
  let pic=null;const bx=MV_SEAT.box[p.stage>=8?'adult':'teen'];try{pic=plantPortrait(p.id,bx[0],bx[1]);}catch(e){}if(pic&&pic.width>1)mvWho.push({id:p.id,name:p.name||'The monster',ge:p.ge||0,lc:p.lc||0,x:MV_SEAT.xs[mvWho.length],pic:mvShadow(pic,pic.width,pic.height),hop:0});}
 for(const w of mvWho)x.drawImage(w.pic,Math.round(w.x-w.pic.width/2),Math.round(MV_SEAT.top-w.pic.height*MV_SEAT.show)-w.hop);
 c.dataset.n=mvWho.length;}
function mvHop(w,n=2){let k=0;const up=()=>{w.hop=6;mvSeats();setTimeout(()=>{w.hop=0;mvSeats();if(++k<n)setTimeout(up,130);},130);};up();} // a happy hop: six pixels up and down again, whole pixels
/* THE CAT IN THE MOVIE ROOM (Jackie, Nov 26: "The cat can come in that room and sleep and interact on the floor or in the back of
   the couch", "On the back"). Each time you come in, the cat is asleep in one of three places: along the top of the couch back, or
   on the floor at either end of the rug. A tap wakes it and it sits up; a tap while it sits is a pet (its two petted poses, swapped);
   left alone for a while it goes back to sleep. Its own pictures, swapped whole; it is not a dark shape. */
const MV_CAT_SPOTS=[{x:1000,y:702,k:.44,sleep:['loaf2','curl1']},{x:205,y:912,k:.62,sleep:['curl1','side1']},{x:1475,y:912,k:.62,sleep:['curl1','loaf2']}],MV_CAT_NAP=12000;
let mvCat=null,mvCatT=0;
function mvCatShow(name,flip){const im=mvEl&&mvEl.querySelector('.mvcat'),f=typeof CATF!=='undefined'&&CATF[name];if(!im||!f||!mvCat)return;
 const put=()=>{const w=f.naturalWidth*mvCat.k,h=f.naturalHeight*mvCat.k;im.src=f.src;im.dataset.pose=name;im.style.cssText='left:'+((mvCat.x-w/2)/MV.W*100)+'%;top:'+((mvCat.y-h)/MV.H*100)+'%;width:'+(w/MV.W*100)+'%;height:'+(h/MV.H*100)+'%'+(flip?';transform:scaleX(-1)':'');im.hidden=false;};
 if(ok(f))put();else f.addEventListener('load',put,{once:true});}
function mvCatSleep(){if(!mvCat)return;if(mvCat.guest){mvCatLeave();return;}mvCat.awake=false;mvCatShow(mvCat.nap);}
/* THE CAT ONLY VISITS FOR POPCORN (Jackie, Nov 28: "I think the cat should only be in the movie room for popcorn when it arrives and then it leaves once it's done").
   The cat no longer lives in this room. When the machine starts popping it walks in from the left, plays in the popcorn, washes, and walks out again.
   The one other time it is here is when it has stormed off from the study (js/tantrum.js) and is waiting to be found. */
function mvCatSulking(){return typeof cat!=='undefined'&&cat.sulk&&cat.state==='away';}
function mvCatWalk(to,then){if(!mvCat||!mvEl)return;const d=to-mvCat.x;if(Math.abs(d)<8){then();return;}mvCat.x=Math.round(mvCat.x+Math.max(-70,Math.min(70,d)));mvCat.wf=mvCat.wf===1?2:1;{const nm=(d<0?'walkL':'walk')+mvCat.wf;mvCatShow(nm,d<0&&CATF[nm]===CATF['walk'+mvCat.wf]);} /* this cat has no picture of its own for walking left: it is the walk to the right, which must be turned round, or the cat leaves the room walking backward (Jackie, Dec 2: "sometimes the cat walks backward int he movie room") */mvCatT=setTimeout(()=>mvCatWalk(to,then),150);}
function mvCatArrive(){if(mvCat||!mvEl||!st.started)return;const C=MV_CATPLAY,sp=MV_CAT_SPOTS[1];mvCat={x:-90,y:C.y,k:C.k,sleep:sp.sleep,nap:sp.sleep[0],awake:true,guest:true,walking:true};mvCatWalk(C.x0+60,()=>{mvCat.walking=false;mvCatPlayGo();});}
function mvCatLeave(){if(!mvCat||!mvEl)return;clearTimeout(mvCatT);mvCat.playing=false;mvCat.walking=true;mvCatWalk(-140,()=>{const im=mvEl.querySelector('.mvcat');if(im)im.hidden=true;mvCat=null;});}
function mvCatResume(){if(!mvCat)return;mvCat.playing=true;mvCatPlayStep();}
function mvCatTap(){if(!mvCat||mvCat.walking)return;clearTimeout(mvCatT);sfx('tick');if(mvCatSulking()){if(mvCat.playing){mvCatT=setTimeout(mvCatPlayStep,400);return;}mvCat.awake=true;mvCatShow('sit1',true);mvNote(catName()+' is still cross and turns away. Some popcorn might help.');mvCatT=setTimeout(mvCatSleep,MV_CAT_NAP);return;} /* found sulking here after a tantrum in the study (js/tantrum.js). Jackie, Nov 28: "He might also be in there if he's mad at you and then you have to do something to coax him back": a pet is not enough now, popcorn is what wins it round (mvCatPlayStep) */
 mvCat.playing=false;
 if(!mvCat.awake){mvCat.awake=true;mvCatShow('sit1');}
 else{mvCatShow('pet1');setTimeout(()=>{if(mvCat&&mvCat.awake)mvCatShow('pet2');},260);setTimeout(()=>{if(mvCat&&mvCat.awake)mvCatShow('sit2');},700);}
 mvCatT=mvCat.guest?setTimeout(mvCatResume,2200):setTimeout(mvCatSleep,MV_CAT_NAP);}
function mvCatEnter(){if(!st.started||!mvCatSulking()){mvCat=null;return;}const sp=MV_CAT_SPOTS[Math.floor(Math.random()*MV_CAT_SPOTS.length)];mvCat={...sp,nap:sp.sleep[Math.floor(Math.random()*sp.sleep.length)],awake:false};mvCatSleep();}
/* SOUND AND LIGHTS (Jackie, Nov 27: "Maybe the far right gold knob can control lighting (I'd like to be able to turn the room way down
   during a movie) and the receiver can do audio"). The receiver on the right-hand shelf turns the film's sound off and on; sound
   starts on ("I want sound on movies etc if available"). The music on these copies was added by whoever uploaded them and is not
   known to be free to use; she chose sound knowing that.
   The gold knob on the wall steps the room's light down: up, low, lower, nearly out, and round to up again. While a film is
   playing the room is never brighter than low, as before. Everything but the screen dims: the room, the curtains, the cat and
   what is on the couch. Light may blend (RULES), so this is a plain darkening. */
/* The knob is the room's own picture at every setting (Jackie, Nov 27: "the lights on and lights off switches are dif tho": with the lights up it had been covered by a differently drawn knob from the accessories sheet). A small dark mark on its dial shows the setting: at the top for up, then round to the right, the bottom and the left as the lights go down. */
const MV_KNOB_C={x:1624,y:323},MV_KNOB_AT=[[0,-13],[13,0],[0,13],[-13,0]];
const MV_KNOB={x:1592,y:290,w:64,h:68},MV_KNOB_TAP={x:1566,y:272,w:104,h:108},MV_LAMPS=[{x:0,y:112,w:100,h:170},{x:1570,y:112,w:100,h:158}], /* the knob's picture is small, and on a phone it was about a quarter of an inch across: too small to hit reliably (Jackie, Nov 27: "the light switch still isnt working"). Its tap area is now well over twice the size, and a tap on either wall lamp does the same thing. */MV_LIGHTS=[1,.62,.34,.14],MV_LIGHT_SAY=['Lights up.','Lights low.','Lights lower.','Lights nearly out.'];let mvSound=true,mvLight=0;
function mvSoundSet(on){mvVol=on?(mvVol||MV_VOL_MAX):0;mvSoundApply();}
function mvLightApply(){if(!mvEl)return;const v=mvEl.querySelector('video'),playing=mvState==='open'&&mvEl.dataset.paused!=='1'&&v&&v.getAttribute('src');
 const lv=playing?Math.max(mvLight,1):mvLight;mvEl.style.setProperty('--mvb',MV_LIGHTS[lv]);mvEl.dataset.light=lv;{const t=mvEl.querySelector('.mvknobtick'),p=MV_KNOB_AT[mvLight];t.style.cssText=mvPct({x:MV_KNOB_C.x+p[0]-4,y:MV_KNOB_C.y+p[1]-4,w:8,h:8});}mvEl.querySelectorAll('.mvsconce').forEach(e=>{e.hidden=lv!==0;});} // the wall lamps are lit only while the lights are right up; in the base picture they are off
function mvLightStep(){mvLight=(mvLight+1)%MV_LIGHTS.length;sfx('tick');mvLightApply();mvNote(MV_LIGHT_SAY[mvLight]);}
/* THE KALIMBASIZER (Jackie, Nov 27: "I think I'd like to replace the books with the kalimbasizer, where it has the option to track old
   public domain silents and shorts", "i mean the lotr boxset not the books", "I do like a monster-plant custom version of
   kalimbasizer"). Her kalimba instrument, in the game's own copy (kalimba.html), opens from the box set's place on the bottom right
   shelf, over the room, as the sampler does in the study room. In it you choose a film and SCORE IT: the film and the recorder
   start together, and what you play is kept on this device as that film's soundtrack (js/scores.js).
   The receiver then has three settings where a film has one: the film's own sound, your soundtrack, and off. Your soundtrack
   plays in step with the film: it starts, pauses and stops with it. */
let kalEl=null,mvScores=new Set(),mvMode='film',mvScoreP=null,mvScoreKey='';
function mvScoresLoad(){return scoreKeys().then(k=>{mvScores=new Set(k);});}
let mvScorePick=''; /* which soundtrack to play for a film that has more than one (yours, and others added from files): the one chosen in Your films, else your own, else the first there is */
function mvScoreFor(f){if(!f)return '';const fk=scoreKey(f);if(mvScorePick&&scoreFilmKey(mvScorePick)===fk&&mvScores.has(mvScorePick))return mvScorePick;if(mvScores.has(fk))return fk;for(const k of mvScores)if(scoreFilmKey(k)===fk)return k;return '';}
function mvHasScore(f){return !!mvScoreFor(f);}
function mvScoreStop(){if(mvScoreP)mvScoreP.stop();}
/* A soundtrack is a set of parts on the film's timeline (js/scores.js); the player sounds whichever belong to the moment. It is
   asked again each time the film reports its place, so parts start and stop as the film reaches them. */
function mvScoreTick(){if(!mvEl||!mvScoreP||mvMode!=='mine')return;const v=mvEl.querySelector('video');mvScoreP.sync(v.currentTime,!v.paused&&mvState==='open');}
function mvSoundApply(){if(!mvEl)return;const v=mvEl.querySelector('video'),mine=mvMode==='mine'&&mvHasScore(mvFilm);v.muted=!mvVol||mvMode!=='film'||!!(mvFilm&&mvFilm.mute);try{v.volume=mvVol/MV_VOL_MAX;}catch(e){}mvSound=mvVol>0;
 if(!mine){mvScoreStop();return;}
 const k=mvScoreFor(mvFilm);if(mvScoreKey===k&&mvScoreP){mvScoreP.vol(mvVol/MV_VOL_MAX);mvScoreTick();return;}
 mvScoreStop();scoreGetKey(k).then(t=>{if(!t||!mvEl||mvScoreFor(mvFilm)!==k)return;if(mvScoreP)mvScoreP.free();mvScoreP=scorePlayer(t);mvScoreP.vol(mvVol/MV_VOL_MAX);mvScoreKey=k;mvScoreTick();});}
/* THE RECEIVER SWITCHES THE SOUND OFF AND ON (Jackie, Nov 27: it had been made to step the volume down and up, then "Sound knob
   doesn't work well", "turn it back to on off"). A tap turns the sound off; the next turns it on again, at full. Whether a film
   plays its own sound or your soundtrack is not chosen here: a film picked from Your films plays your soundtrack, and the same
   film picked from its shelf plays its own. */
const MV_VOL_MAX=1;let mvVol=MV_VOL_MAX;
function mvSoundStep(){sfx('tick');mvVol=mvVol?0:MV_VOL_MAX;mvSoundApply();mvNote(mvVol?'Sound on.':'Sound off.');}
function mvKalimbaFilms(){return MV_SHELVES.filter(q=>!q.talk).concat(MV_MORE);} function mvKalimbaSrc(f){return mvSrc(f);} // what the Kalimbasizer's page asks this one for (a page can call another page's functions, not read its constants)
function kalimbaOpen(){return !!(kalEl&&kalEl.isConnected);}
function openKalimba(){if(kalEl||!mvEl)return;mvTrayClose();const v=mvEl.querySelector('video');if(!v.paused){v.pause();mvEl.dataset.paused='1';mvLightApply();}mvScoreStop();
 if(typeof radioHold==='function')radioHold(true);kalEl=document.createElement('div');kalEl.className='screen sampler kalimba';
 const f=document.createElement('iframe');f.src='kalimba.html?v='+encodeURIComponent(window.MP_VERSION||'')+'&film='+encodeURIComponent(mvFilm&&mvFilm.f?mvFilm.id:''); /* the version is in the address so a phone fetches the instrument afresh after every update (Jackie, Nov 27: "kalimba score is still the same": its page was the one thing not tied to the version, so phones kept an old copy) */f.title='Kalimba-Score';f.setAttribute('allow','autoplay');kalEl.appendChild(document.createElement('i'));kalEl.appendChild(document.createElement('i'));kalEl.appendChild(f);document.body.appendChild(kalEl);document.documentElement.classList.add('kal-open');kalFit();} /* it covers the whole screen, whichever way the phone is held, and while it is open the "turn your phone sideways" screen stays away: it is played upright, for the thumbs (Jackie, Nov 27: "I think we need to switch kalimba-score to a vertical for thumb comfort") */
/* A phone turned from sideways to upright while the game is on its home screen can go on reporting the old, shorter height, which
   left a dark strip under the instrument. So the instrument's ground is sized from the screen itself there, and again whenever
   the phone turns. In a browser tab, where the screen is taller than the page, the page's own height is used. */
function kalFit(){if(!kalEl)return;const alone=navigator.standalone===true||(window.matchMedia&&(matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches));
 let top=0;{const p=document.createElement('div');p.style.cssText='position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden';document.body.appendChild(p);top=p.getBoundingClientRect().height||0;p.remove();}
 const vh=Math.max(innerHeight,document.documentElement.clientHeight,(window.visualViewport&&visualViewport.height)||0),full=Math.max(screen.width,screen.height),up=window.matchMedia&&matchMedia('(orientation: portrait)').matches;
 kalEl.style.height=(alone&&up?Math.min(vh+top,full):vh)+'px';kalEl.style.bottom='auto';} // from the home screen, upright, the page reports itself shorter than the screen by the clock bar: that much is added back, never past the screen's own height
['resize','orientationchange'].forEach(ev=>addEventListener(ev,()=>{kalFit();setTimeout(kalFit,350);}));
function closeKalimba(){if(!kalEl)return;kalEl.remove();kalEl=null;document.documentElement.classList.remove('kal-open');if(typeof radioHold==='function')radioHold(false);mvScoresLoad();}
addEventListener('message',e=>{if(!kalEl||e.source!==kalEl.querySelector('iframe').contentWindow)return;if(e.data==='mp-kalimba-close')closeKalimba();else if(e.data==='mp-kalimba-score'){mvScoreStop();mvScoreKey='';mvScoresLoad();}});
/* THE REMOTE (Jackie, Nov 27: "the remote can maybe change to a streaming live tv that you find", then "Let's build the remote"). It
   opens a small panel: start or pause what is on the screen, and Live, a short list of live pictures from public bodies.
   Two kinds (research_notes/movieroom/live_streams.md):
   - the weather satellites' pictures, which are plain public-domain video files that NOAA renews every few minutes. They play on
     the room's own screen like a film, round and round, and are fetched afresh every twenty minutes;
   - NASA's and the Geological Survey's live cameras, which are public domain but are only given out through YouTube's player.
     YouTube does not allow anything to be drawn over its player, or the player to be small, so these open as a close-up of the
     screen: the player alone, large, with nothing of the room in front of it. Their addresses change whenever the owner restarts
     a stream, so they are kept together here to be corrected. */
const MV_LIVE=[
 {id:'goes-wide',t:'The Earth from space',by:'NOAA weather satellite, the last few hours',src:'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/SECTOR/taw/GEOCOLOR/GOES19-TAW-GEOCOLOR-900x540.mp4',loop:true}, /* the widest view the satellite gives as a film: the Americas, the Atlantic and the west of Africa and Europe, in place of one corner of one country (Jackie, Dec 2: "Swap the content in the weather channel for something more universal"); it was the Pacific Northwest */
 /* only one weather satellite (Jackie, Nov 28: "I only want one of those weather channels"); North America from space was taken off.
    The test card is a file on the Internet Archive under a Creative Commons attribution licence. The old television shows that
    were listed here are now in movieroom/channels.json with the rest (tools/tv_lineup.py). */
 {id:'tv-test',t:'Test card',by:'Television test patterns, 1950s · Internet Archive',src:'https://archive.org/download/IMB_SF_R30_C9/IMB_SF_R30_C9_512kb.mp4',loop:true}];
/* The live cameras that were here (NASA's and the Geological Survey's) are only given out through YouTube's player, which had to
   open as a close-up; they were taken off. What follows is how that close-up worked, kept in case a camera comes back. */
/* A live camera on the room's own screen (Jackie, Nov 27: "Can you not figure out a way to kind of incorporate the youtube ones into
   the screen w/o a popup?"). YouTube's rules stand: its player may not be smaller than 200 pixels either way, and nothing may be
   drawn over it. On a phone the room's screen is smaller than that. So the room leans in: the curtains open, the whole room is
   enlarged about the middle of its screen until the screen nearly fills the view, and the player is set exactly in the screen at
   its real size, with nothing over it (the monsters' heads fall just below it). Back steps the room out again. */
const MV_TV={x:500,y:164,w:670,h:377}; // the largest 16:9 that is clear of the curtains, in the room's own pixels
let mvTvEl=null;
function mvTvClose(){if(!mvTvEl)return;mvTvEl.remove();mvTvEl=null;const st2=mvEl&&mvEl.querySelector('.mvstage');if(st2){st2.style.transform='translateY(-50%)';st2.style.transformOrigin='';}if(mvEl)delete mvEl.dataset.tv;}
function mvTvPlace(){if(!mvTvEl||!mvEl)return;const st2=mvEl.querySelector('.mvstage'),H=mvEl.getBoundingClientRect(),k=H.width/MV.W,sh=MV.H*k; // k: screen pixels to one room pixel before leaning in
 const f=Math.max(1,Math.min(H.width*.94/(MV_TV.w*k),H.height*.86/(MV_TV.h*k))),cx=(MV_TV.x+MV_TV.w/2)*k,cy=(MV_TV.y+MV_TV.h/2)*k,top0=H.height/2-sh/2;
 st2.style.transformOrigin=cx+'px '+cy+'px';st2.style.transform='translate('+(H.width/2-cx)+'px,'+(H.height/2-(top0+cy))+'px) translateY(-50%) scale('+f+')';
 const w=Math.max(200,MV_TV.w*k*f),h=Math.max(200,MV_TV.h*k*f);mvTvEl.style.cssText='left:'+(H.width/2-w/2)+'px;top:'+(H.height/2-h/2)+'px;width:'+w+'px;height:'+h+'px';}
function mvTv(ch){mvTrayClose();mvTvClose();const v=mvEl.querySelector('video');if(!v.paused){v.pause();mvEl.dataset.paused='1';mvLightApply();}mvScoreStop();
 const show=()=>{if(!mvEl)return;mvTvEl=document.createElement('div');mvTvEl.className='mvtv';mvTvEl.innerHTML='<iframe title="" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><button type="button" class="mvrbtn mvtvx">Back</button>';
  const f=mvTvEl.querySelector('iframe');f.title=ch.t;f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(ch.yt)+'?autoplay=1&playsinline=1&rel=0';mvTvEl.querySelector('.mvtvx').onclick=mvTvClose;mvEl.appendChild(mvTvEl);mvEl.dataset.tv='1';mvTvPlace();mvNote('');sfx('tick');};
 if(mvState==='closed')mvCurtains(true,show);else show();}
addEventListener('resize',()=>mvTvPlace());
function mvLiveOn(ch){if(ch.yt){mvTv(ch);return;}mvChoose(ch);} // a satellite loop is shown like a film
/* THE REMOTE AND THE CHANNELS (Jackie, Nov 27: "i'd like it to be more like a real one ... pull a lot more random videos to turn into
   playlists for channels as well as actual channels that we can do an up down button to randomly tune into and maybe an onscreen
   tv guide ... and then we could have the film library button as well ... play pause forward rewind etc would be for the active
   title so it would have to be on the side i guess so most of the screen is visible"; "maybe there's an onscreen tv guide and
   then you have to type in a specific number on the remote like a channel to get there").
   A CHANNEL is a number, a name and a playlist (movieroom/channels.json, made by tools/channels_build.py; the old television and
   the satellite loops are added here). Tuning to a channel lands on something from its playlist, a long film part-way through as on a real set, and when it ends
   something else begins (see mvChanPick).
   THE REMOTE is a slim panel down the right of the room, so the screen stays in view. It has a number pad (type a channel's
   number), channel up and down, back ten seconds, play or pause, on ten seconds, GUIDE and the film library.
   THE GUIDE is drawn on the screen itself: every channel with its number, its name and what kind of thing it shows. A tap on a
   row tunes to it, or its number can be typed on the remote. */
let MV_MORE=[]; /* shelves of the film library made from the channels (Jackie, Nov 27: "don't forget to include titles there and in the film library", "as well as super super short films", "in both"): the very short first films, each to be watched from its start or scored */
let MV_CH=[],mvChan=null,mvSeekTo=0,mvRemEl=null,mvDigits='',mvDigitT=0,mvGuideT=0;
/* the lineup (Jackie, Nov 28, "Great" to the proposed channels and names): 2 Cartoons, 3 Comedy, 4 Mystery, 5 Spooky, 6 Space,
   7 Westerns, 8 Kids, 9 Music, 10 Nature, 11 How-to, 12 Weather, 13 One-Minute Films, 14 Test Card. Each has its own subject, and
   none shows what is in the film library except the one-minute films ("none of the content on the channels crosses over the film
   library, except very, very rarely"). */
/* THE DIAL IS LAID OUT LIKE CABLE (Jackie, Dec 2: "Let's reorder the channels", "Let's mimic actual cable order style"). The low
   numbers are the broadcast stations, with gaps between them as on a real dial: old television, cartoons, the arts station, the
   odd independent one, the weather and the news. Music was folded into Culture, the public-television kind of station (Jackie, Dec 2: "Fold Music into Culture or make it like PBS or something"). Then the cable tier in its usual blocks: music in the twenties, home and food,
   then science and the outdoors, then history. The test card is far up at 99. The numbers in movieroom/channels.json are the
   channels' own, which the tools that build the lineup go by; MV_DIAL gives each the number shown on the remote. */
const MV_DIAL={3:2/* Rerun TV */,2:4/* Cartoons */,17:5/* Performances, the one performance channel: Music Videos (was 22) and Variety Acts (was 6) are folded into it (Jackie, Dec 2: "Let's have one perforamnce channel") */,23:6/* Variety Shows: whole hosted shows with many acts, from Performances and Rerun TV (Jackie, Dec 2: "start a new variety show channel with those kinds of shows with many different acts and a host") */,19:7/* Blind Box, was Odd Films */,20:11/* News */,15:22/* Music Videos, back as a channel of single songs of five minutes or less with short pieces about music between runs of them (Jackie, Dec 2) */,16:24/* Video Art */,18:27/* Food */,11:28/* How-to */,22:30/* Industry (first called The Works): the factory and how-it-works films that were on Nexterday (Jackie, Dec 2: "New channel") */,7:31/* Science Films */,6:32/* Space */,10:33/* Nature */,5:34/* Travelogue */,4:36/* Nexterday */};
const MV_SHORT_N=13,
 MV_CH_LIVE=[{n:9,name:'Weather',about:'The Earth from space, the last few hours',live:MV_LIVE[0]},{n:99,name:'Test Card',about:'Nothing is on',live:MV_LIVE[1]}];
function mvChannelsSet(j){const L=((j&&j.channels)||[]).map(c=>({n:c.n,name:c.name,about:c.about,list:(c.list||[]).slice(),ads:c.ads})); /* a channel may bring its own commercials (Jackie, Nov 28: Culture gets "news reels and related ads") */
 {const lenOf=d=>d<90?Math.round(d)+' sec':Math.round(d/60)+' min',mk=(c,it)=>({id:it.id||('tv:'+it.t),f:it.f,src:it.src,t:it.t,by:c.name+(it.y?', '+it.y:''),len:lenOf(it.d),d:it.d}),sh=L.find(c=>c.n===MV_SHORT_N);MV_MORE=[];
  if(sh&&sh.list.length)MV_MORE.push({id:'short',name:'One-minute films',pic:'movieroom/acc_reel.png',about:'The very first films, a minute or less each.',films:sh.list.map(it=>mk(sh,it)).sort((a,b)=>a.d-b.d)});
  /* what the channels show stays on the channels (Jackie, Nov 27: "the channels should not be in the film archive tho"); only the one-minute films are also a shelf */}
 const ads=(L.find(c=>c.n===0)||{list:[]}).list; /* old commercials are programmed in between the films, two at a time, as a station would (Jackie, Nov 27: "old commercials programmed in") */
 for(const c of L){const A=c.ads&&c.ads.length?c.ads:ads;if(c.n===0||c.n===MV_SHORT_N||!A.length)continue; /* none on the one-minute films: a commercial is as long as the film (Jackie, Nov 28: "the one minute films channel doesn't have any commercials because they're too long for that format") */const out=[];c.list.forEach((it,k)=>{out.push(it);for(let j=0;j<2;j++)out.push(Object.assign({ad:1},A[(k*2+j+c.n*5)%A.length]));});c.list=out;}
 MV_CH=L.filter(c=>c.n>0&&c.n!==MV_SHORT_N&&c.list.length).map(c=>Object.assign(c,{n:MV_DIAL[c.n]||c.n})).concat(MV_CH_LIVE).sort((a,b)=>a.n-b.n);} /* the one-minute films are not a channel any more: they are kept for the film library, where they are a shelf of their own (Jackie, Dec 2: "Get rid of one minute movies and reserve them for the film catalogue") */
/* THE LIBRARY'S SECOND HELPING (Jackie, Nov 27: "I want a much bigger film library", "including film and tv that have fallen into
   public domain before their time and other ephemera as good as what you've already found", "a larger quantity of viewing
   options"). movieroom/library.json, made and checked by tools/library_build.py, holds more collections: abstract films, Dada,
   city films, puppets and silhouettes, early records of far places, industrial films, odd sponsored films, colour cartoons,
   features and 1950s science fiction whose copyrights lapsed, and two long silents. They join the six collections above in the
   library's list. A film marked mute plays without its copy's sound (a modern score, or a record with its own term). Tonight's
   film is still drawn from the first six only, and Scorimba (the film scorer, called Kalimba-Score until Jackie renamed it on Nov 27) is offered only the silent ones. */
function mvLibrarySet(j){if(!j||!Array.isArray(j.shelves))return;for(const sh of j.shelves){if(MV_SHELVES.some(q=>q.id===sh.id))continue;MV_SHELVES.push({id:sh.id,name:sh.name,about:sh.about,pic:'movieroom/acc_reel.png',extra:1,talk:sh.films.some(f=>!f.mute),films:sh.films});}}
fetch('movieroom/library.json?v='+encodeURIComponent(window.MP_VERSION||'')).then(r=>r.ok?r.json():null).then(mvLibrarySet).catch(()=>{});
mvChannelsSet(null);fetch('movieroom/channels.json?v='+encodeURIComponent(window.MP_VERSION||'')) /* the version is in the address so a phone never keeps an old channel list (Jackie, Dec 2: "it's still not called performances") */.then(r=>r.ok?r.json():null).then(j=>{if(j)mvChannelsSet(j);}).catch(()=>{});
/* what a channel is showing at a moment: {it, i, off (seconds in), left (seconds to go), next} */
function mvOnAir(ch,at){if(ch.live)return {it:{t:ch.about,d:0},off:0,left:0,next:null,live:true};const L=ch.list,tot=L.reduce((a,b)=>a+b.d,0);let p=((at===undefined?Date.now()/1000:at)+ch.n*977)%tot,i=0;while(p>=L[i].d){p-=L[i].d;i++;}return {it:L[i],i,off:p,left:L[i].d-p,next:L[(i+1)%L.length]};}
function mvChanFilm(ch,it){return ch.live?Object.assign({},ch.live,{chan:ch.n}):{id:it.id,f:it.f,src:it.src,t:(it.ad?'Commercial Break: ':'')+it.t /* Jackie, Dec 2: "Note in the info when something is a commercial., Maybe with Commercial Break:" */,by:'Channel '+ch.n+' · '+ch.name+(it.y?' · '+it.y:'')+(it.by&&!it.ad?' · '+it.by:''),len:mvClock(it.d),chan:ch.n};}
function mvBanner(ch,title){const b=mvEl&&mvEl.querySelector('.mvchb');if(!b)return;if(mvEl.querySelector('.mvguide')){b.hidden=true;return;}{const n=mvEl.querySelector('.mvnote');if(n)n.hidden=true;}b.innerHTML='<b></b><span></span>';b.querySelector('b').textContent=ch.n+'  '+ch.name;b.querySelector('span').textContent=title||'';b.hidden=false;clearTimeout(mvBanner.t);mvBanner.t=setTimeout(()=>{b.hidden=true;},4000);}
/* A channel lands on something different each time (Jackie, Nov 27: "i wish ... the channels started on random things when you
   switched back to them from the playlist of possibilities ... including commercials"). Tuning in picks any item of the channel's
   playlist, commercials among them, never the one just seen; a long one is joined part-way through, a short one or a commercial
   from its start. When it ends another is picked. (At first each channel followed the clock, so going back found the same film.)
   Where you come in is the channel's doing, not yours ("the viewer shouldn't be able to control where they catch it"): back and
   on do nothing on a channel. But a channel you have left is still showing the same thing for MV_CH_HOLD seconds, moved along by
   the time you were away, so you can go back and catch it ("if they leave the channel after watching, they should be able to
   catch it again for like 5 minutes"). She thought a further rule about having watched ten seconds "may be too convoluted", so
   there is only that rule, and one more she added: "if you watched for more than 5 minutes you should be allowed to pick up where
   you left off". So a channel watched for MV_CH_KEEP seconds or more keeps your exact place in what was on, however long you
   are away. */
const MV_CH_HOLD=300,MV_CH_KEEP=300,MV_CH_IN=20;
function mvChanLeave(){const ch=mvChan;if(!ch||ch.live||!mvEl)return;const now=Date.now()/1000,v=mvEl.querySelector('video');ch.leftAt=now;if(ch.on&&ch.since&&now-ch.since>=MV_CH_KEEP)ch.resume={it:ch.on.it,pos:v.currentTime||0};}
function mvChanPick(ch,fromStart){if(ch.live)return {it:{t:ch.about,d:0},off:0};const now=Date.now()/1000;
 if(!fromStart&&ch.resume){const r=ch.resume;ch.resume=null;if(r.pos<r.it.d-3){ch.on={it:r.it,t0:now-r.pos};return {it:r.it,off:r.pos};}} // watched five minutes or more before leaving: it picks up exactly where you left it
 /* Going back finds what was on, further along by the time you were away, for as long as it would really still be running (Jackie,
    Dec 2: "when switching channels you should be able to go back to what was playing before", "in a normal feeling way time wise -
    like a french thing was playing on space channel that i flipped past then when i went back it was something else"). It was
    meant to for five minutes, but never did (see mvTune); now it does, and until the programme's own end, not a fixed five minutes. */
 if(!fromStart&&ch.on&&ch.leftAt){const pos=now-ch.on.t0;if(pos<ch.on.it.d-3)return {it:ch.on.it,off:pos};}
 /* Fewer commercials, and tuning in lands in the middle of whatever is on (Jackie, Nov 28: "it should randomly start, like in the
    middle of something", then "It's OK if [it] lands in the middle of an ad. It's just that I think you might have to reduce the
    frequency of ads if it's constantly landing on them"). A break of one or two commercials comes after about eight minutes of
    programmes, not after every one. Tuning in finds a commercial about one time in eight, as often as one is on; otherwise a
    programme, a short one likelier. Either way it starts from its beginning: joining part-way through made the
    picture wait while the file was fetched from the middle (Jackie, Nov 28: "starting in the middle of programs causes a lag, so let's
    not do that"). Going back to a channel you just left still finds the same thing further along, as she asked on Nov 27. */
 const L=ch.list,segs=L.filter(x=>x.seg&&!x.ad),shows=L.filter(x=>!x.ad&&!x.seg),ads=L.filter(x=>x.ad),last=ch.on&&ch.on.it,BREAK=480;
 const any=(P,w)=>{let t=0;for(const x of P)t+=w(x);let r=Math.random()*t;for(const x of P){r-=w(x);if(r<=0)return x;}return P[P.length-1];},fresh=P=>P.length>1?P.filter(x=>x!==last):P;
 let it,off=0;
 if(fromStart&&ads.length&&last&&(last.ad?(ch.brk||0)<(ch.brkN||1):(ch.prog||0)>=BREAK)){if(!last.ad){ch.brk=0;ch.brkN=1+(Math.random()<.5?1:0);ch.prog=0;}it=any(fresh(ads),()=>1);ch.brk=(ch.brk||0)+1;}
 else if(!fromStart&&ads.length&&Math.random()<.125){it=any(ads,()=>1);ch.brk=1;ch.brkN=1;ch.prog=0;}
 /* A SHORT PIECE ABOUT MUSIC AFTER A RUN OF MUSIC VIDEOS (Jackie, Dec 2: "let's also have a music video channel with short segments on music and stuff after 5-10 music videos"). A channel whose list has pieces marked seg plays one of them after every five to ten of its ordinary programmes, then counts again. */
 else if(segs.length&&shows.length&&(ch.run||0)>=(ch.runN||(ch.runN=5+Math.floor(Math.random()*6)))){it=any(fresh(segs),()=>1);ch.run=0;ch.runN=5+Math.floor(Math.random()*6);}
 else{if(segs.length)ch.run=(ch.run||0)+1;it=any(fresh(shows.length?shows:L),x=>(x.d||0)<=900?2:1); /* short pieces come up twice as often as long episodes, so flipping keeps finding something strange (Jackie, Nov 28: "it was just like getting enraptured by the channels before, and now it just feels like [MeTV] or [Nick at Nite]") */ch.prog=(fromStart?ch.prog||0:Math.random()*BREAK)+(it.d||0);}
 /* Tuning in lands a little way into the programme (Jackie, Dec 2: "start channels like 20 seconds into the thing its playing"), past
    the titles and close enough to the start that the picture does not wait. A commercial, or anything under a minute and a half,
    still starts from its beginning, and so does whatever follows when a programme ends. */
 if(!fromStart&&!it.ad&&(it.d||0)>=90)off=MV_CH_IN;
 ch.on={it,t0:now-off};return {it,off};}
function mvTune(ch,fromStart){if(!mvEl||!ch)return;mvTicketOff();if(mvChan&&mvChan!==ch)mvChanLeave();if(mvChan!==ch||!ch.since)ch.since=Date.now()/1000;mvChan=ch;const a=mvChanPick(ch,fromStart),f=mvChanFilm(ch,a.it);ch.leftAt=0; /* leftAt is cleared only after the pick: cleared before it, as it was, the pick could never tell you had been away, so going back always found something new */mvSeekTo=a.off;mvRemShow();mvGuideClose();if(!fromStart)sfx('tick'); /* no click when one thing follows another on a channel, only when you change it yourself (Jackie, Nov 27: "no click between segments in channels") */
 if(mvState==='open'&&!mvInter){mvFilm=f;mvEl.dataset.paused='';mvMode='film';mvStart();mvBanner(ch,ch.live?ch.about:f.t);mvNote('');}
 else{mvChoose(f);mvChan=ch;setTimeout(()=>mvBanner(ch,ch.live?ch.about:f.t),900);}}
/* STAY TUNED (Jackie, Dec 2: "Maybe there should be an old school stay tuned type image while the video loads on channels"). While a
   channel's picture is being fetched the screen shows a card of colour bars with STAY TUNED and the channel's name, in place of a
   black screen. It goes the moment the picture plays. Drawn by the style sheet; only on channels, not on films from the library. */
function mvStand(ev){const c=mvEl&&mvEl.querySelector('.mvstand');if(!c)return;const v=mvEl.querySelector('video');
 const wait=ev==='loadstart'||ev==='waiting'||ev==='stalled',show=wait&&!!mvChan&&!!v.getAttribute('src')&&(ev==='loadstart'||!v.paused)&&v.readyState<3;
 if(wait&&!show)return;
 /* it comes only after four seconds of waiting (it was one, then two), and once up it stays at least one second (Jackie, Dec 2: "anytime the stay tuned card comes up it should last for a minimum of one second. And it should appear after one second not two"): a picture that comes quickly never shows the card, and the card never flashes by */
 if(!show){clearTimeout(mvStandT);mvStandT=0;if(c.hidden)return;if(mvStandHoldT){mvStandGo=true;return;}c.hidden=true;return;}
 mvStandGo=false;if(!c.hidden||mvStandT)return;mvStandT=setTimeout(()=>{mvStandT=0;const c2=mvEl&&mvEl.querySelector('.mvstand'),v2=mvEl&&mvEl.querySelector('video');if(!c2||!mvChan||!v2.getAttribute('src')||v2.readyState>=3)return;c2.querySelector('span').textContent='Channel '+mvChan.n+' · '+mvChan.name;c2.hidden=false;mvStandGo=false;clearTimeout(mvStandHoldT);mvStandHoldT=setTimeout(()=>{mvStandHoldT=0;if(mvStandGo){mvStandGo=false;const c3=mvEl&&mvEl.querySelector('.mvstand');if(c3)c3.hidden=true;}},MV_STAND_MIN);},MV_STAND_MS);}
let mvStandT=0,mvStandHoldT=0,mvStandGo=false;const MV_STAND_MS=4000 /* four seconds: the archive usually takes two to five to bring a picture, so two showed the card nearly every time (Jackie, Dec 2: "Wait four seconds") */,MV_STAND_MIN=1000; /* two seconds again, with the one-second minimum kept (Jackie, Dec 2: "now I want it to only come on and for AT LEAST one whole second after two seconds of no or partial/limited signal") */
function mvTuneBy(d){if(!MV_CH.length)return;const i=mvChan?MV_CH.indexOf(mvChan):(d>0?-1:0);mvTune(MV_CH[((i+d)%MV_CH.length+MV_CH.length)%MV_CH.length]);}
function mvDigit(k){mvDigits=(mvDigits+k).slice(-2);mvRemShow();sfx('tick');clearTimeout(mvDigitT);mvDigitT=setTimeout(()=>{const n=+mvDigits;mvDigits='';const ch=MV_CH.find(c=>c.n===n);if(ch)mvTune(ch);else{mvNote('Nothing is on channel '+n+'.');mvRemShow();}},mvDigits.length>=2?350:1300);}
/* REWIND AND FAST FORWARD (Jackie, Nov 27: "change the >> button and << button to fast forward and rewind not next", "but only for
   films not tv"). The two keys used to jump ten seconds. Now a press starts the film running back or on at about eight times
   its speed, in steps, with the picture showing as it goes; the same key again, or play, watches from there. It stops by itself
   at either end. A channel cannot be wound, as before. */
let mvScanT=0,mvScanDir=0;const MV_SCAN_MS=250,MV_SCAN_STEP=2;
function mvScanStop(play){if(!mvScanT)return false;clearInterval(mvScanT);mvScanT=0;mvScanDir=0;const v=mvEl&&mvEl.querySelector('video');if(v&&play!==false&&mvState==='open')v.play().catch(()=>{});mvNote('');mvRemShow();return true;}
function mvScan(dir){if(!mvEl||!mvFilm||mvState!=='open')return;if(mvChan){mvNote('A channel can’t be wound back or on.');sfx('tick');return;}const v=mvEl.querySelector('video');if(mvScanDir===dir){mvScanStop();return;}mvScanStop(false);
 mvScanDir=dir;v.pause();sfx('tick');mvNote(dir>0?'Fast forward. Press it again, or play, to watch from here.':'Rewinding. Press it again, or play, to watch from here.');
 mvScanT=setInterval(()=>{if(!mvEl||!mvEl.isConnected||mvState!=='open'){mvScanStop(false);return;}const d=v.duration||0,t=v.currentTime+dir*MV_SCAN_STEP;if(t<=0||(d&&t>=d-1)){try{v.currentTime=Math.max(0,d?Math.min(d-1,t):t);}catch(e){}mvScanStop();return;}try{v.currentTime=t;}catch(e){}},MV_SCAN_MS);mvRemShow();}
function mvSkip(d){if(!mvEl||!mvFilm||mvState!=='open')return;if(mvChan){mvNote('A channel can’t be wound back or on.');sfx('tick');return;}const v=mvEl.querySelector('video');try{v.currentTime=Math.max(0,Math.min((v.duration||1e9)-1,v.currentTime+d));}catch(e){}sfx('tick');}
function mvRemShow(){if(!mvRemEl)return;{const bk=mvRemEl.querySelector('[data-a=back]'),fw=mvRemEl.querySelector('[data-a=fwd]');if(bk)bk.classList.toggle('on',mvScanDir<0);if(fw)fw.classList.toggle('on',mvScanDir>0);}{const on=mvState!=='closed'&&mvFilm,tv=mvRemEl.querySelector('[data-a=tv]'),fm=mvRemEl.querySelector('[data-a=film]');if(tv)tv.classList.toggle('on',!!(on&&mvChan));if(fm)fm.classList.toggle('on',!!(on&&!mvChan));}const v=mvEl.querySelector('video'),on=mvState==='open'&&!v.paused,d=mvRemEl.querySelector('.mvremd');
 d.textContent=mvDigits?'CH '+mvDigits+'_':mvChan?'CH '+mvChan.n+' · '+mvChan.name:mvFilm?mvFilm.t:'Nothing on';mvRemEl.querySelector('.mvrplay').textContent=on?'⏸':'▶';}
/* THE POWER KEY (Jackie, Nov 27: "and also a power button for the screen so someone knows what to do to start"). The first key on the
   remote. With the screen dark it tunes to the channel last watched, or the first one; with something on, it stops it and the
   curtains close. */
function mvPower(){if(!mvEl)return;mvScanStop(false);mvTicketOff();const v=mvEl.querySelector('video');if(mvState!=='closed'&&mvFilm){mvChanLeave();v.pause();mvEl.dataset.paused='';mvGuideClose();sfx('tick');mvCurtains(false,()=>{mvNote('The screen is off.');mvRemShow();});return;}
 if(MV_CH.length)mvTune(mvChan||MV_CH[0]);else if(mvFilm)mvPlay();else mvNote('The channels are still warming up. Try again in a moment.');}
/* THE INFORMATION KEY, a circled i where the film library's key was (Jackie, Nov 27: "maybe an information button instead of the
   library", "circled i"). It says what is on at the bottom of the screen, where the channel's words go: the title, who made it or
   which channel it is on, and how long it runs. With the screen dark it says how to start. */
function mvInfo(){const b=mvEl&&mvEl.querySelector('.mvchb');if(!b)return;sfx('tick');mvGuideClose();{const n=mvEl.querySelector('.mvnote');if(n)n.hidden=true;}b.innerHTML='<b></b><span></span>';const on=mvState!=='closed'&&mvFilm;
 b.querySelector('b').textContent=on?mvFilm.t:'Nothing is on';b.querySelector('span').textContent=on?[mvFilm.by,mvFilm.len].filter(Boolean).join(' · '):'Press POWER to turn the screen on.';b.hidden=false;clearTimeout(mvBanner.t);mvBanner.t=setTimeout(()=>{b.hidden=true;},6000);}
function mvRemote(){if(!mvEl)return;if(mvRemEl){mvRemClose();return;}mvTrayClose();sfx('tick');mvRemEl=document.createElement('div');mvRemEl.className='mvrem';
 mvRemEl.innerHTML='<button type="button" class="mvremx" aria-label="Put the remote down">×</button><div class="mvremd"></div>'+
  '<div class="mvremrow one two"><button type="button" class="mvrk mvrpower" data-a="power" aria-label="Turn the screen on or off">POWER</button><button type="button" class="mvrk mvrcast" data-a="cast" aria-label="Send the film to a TV">CAST</button></div>'+ /* a key that sends what is on to a real television (Jackie, Dec 2: "I would like to screencast the movie room to a tv", then "Yes, add it"); it is always there, and in a browser that cannot do it the key says so (Jackie, Dec 2: "I still can't cast", "It's not on the remote.") */
  '<div class="mvremrow chrow"><button type="button" class="mvrk" data-a="up" aria-label="Channel up">CH ▲</button><button type="button" class="mvrk" data-a="down" aria-label="Channel down">CH ▼</button></div>'+
  '<div class="mvrempad">'+[1,2,3,4,5,6,7,8,9].map(k=>'<button type="button" class="mvrk" data-k="'+k+'">'+k+'</button>').join('')+'<button type="button" class="mvrk mvrguide" data-a="guide" aria-label="Guide">≡</button><button type="button" class="mvrk" data-k="0">0</button><button type="button" class="mvrk mvrinfo" data-a="info" aria-label="What is on">ⓘ</button></div>'+
  '<div class="mvremrow modes"><button type="button" class="mvrk" data-a="tv" aria-label="Television channels">TV</button><button type="button" class="mvrk" data-a="film" aria-label="Film library">FILM</button></div>'+ /* two wide keys under the numbers to go between the channels and the films in the library (Jackie, Nov 27: "maybe have a wide tv and a wide film button below the numbers to switch between tv and the films we have in the film catalogue") */ /* smaller number keys, and no key for the film library: the films are on the shelf (Jackie, Nov 27: "on the remote, the numbers can be a little smaller, and maybe no link to the dvds and stuff") */
  '<div class="mvremrow three"><button type="button" class="mvrk" data-a="back" aria-label="Rewind">⏪</button><button type="button" class="mvrk mvrplay" data-a="play" aria-label="Play or pause">▶</button><button type="button" class="mvrk" data-a="fwd" aria-label="Fast forward">⏩</button></div>';
 mvRemEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.classList.contains('mvremx')){mvRemClose();return;}if(b.dataset.k!==undefined){mvDigit(b.dataset.k);return;}const a=b.dataset.a;
  if(a==='power')mvPower();else if(a==='cast')mvCast();else if(a==='tv'){if(MV_CH.length)mvTune(mvChan||MV_CH[0]);}else if(a==='film'){mvGuideClose();mvPick();}else if(a==='info')mvInfo();else if(a==='up')mvTuneBy(1);else if(a==='down')mvTuneBy(-1);else if(a==='guide')mvGuide();else if(a==='back')mvScan(-1);else if(a==='fwd')mvScan(1);else if(a==='play'){if(mvScanStop())return;if(!mvFilm&&MV_CH.length)mvTune(MV_CH[0]);else mvPlay();setTimeout(mvRemShow,60);}});
 mvEl.querySelector('.mvstage').appendChild(mvRemEl);mvRemShow();mvCastWatch();}
/* SENDING THE FILM TO A TELEVISION (Jackie, Dec 2: "I would like to screencast the movie room to a tv"). The CAST key asks the browser
   for its own list of televisions: AirPlay in Safari, Cast in Chrome. Only the film goes to the television, where it fills the screen;
   the room, the channel's name and the cards stay on the phone, which goes on working as the remote. The key is lit while a
   television has the film. */
function mvCastCan(){const v=document.createElement('video');return !!v.webkitShowPlaybackTargetPicker||!!(v.remote&&v.remote.prompt);}
function mvCastLit(){const v=mvEl&&mvEl.querySelector('video'),b=mvRemEl&&mvRemEl.querySelector('.mvrcast');if(v&&b)b.classList.toggle('on',!!(v.webkitCurrentPlaybackTargetIsWireless||(v.remote&&v.remote.state==='connected')));}
function mvCastWatch(){const v=mvEl&&mvEl.querySelector('video');if(!v)return;v.onwebkitcurrentplaybacktargetiswirelesschanged=mvCastLit;if(v.remote){v.remote.onconnect=mvCastLit;v.remote.ondisconnect=mvCastLit;}mvCastLit();}
function mvCast(){const v=mvEl&&mvEl.querySelector('video');if(!v)return;sfx('tick');if(!mvCastCan()){mvNote('This browser cannot send a film to a TV. Safari can send to an Apple TV, and Chrome can send to a Chromecast.');return;}if(!mvFilm||!(v.currentSrc||v.src)){mvNote('Put something on first, then send it to a TV.');return;}
 if(v.webkitShowPlaybackTargetPicker){v.webkitShowPlaybackTargetPicker();return;}
 if(v.remote&&v.remote.prompt)v.remote.prompt().then(mvCastLit).catch(e=>{const n=e&&e.name;if(n==='NotFoundError')mvNote('No TV was found on this network.');else if(n!=='NotAllowedError'&&n!=='AbortError')mvNote('This one could not be sent to a TV.');});}
function mvRemClose(){if(mvRemEl){mvRemEl.remove();mvRemEl=null;}mvGuideClose();}
function mvGuideClose(){clearInterval(mvGuideT);const g=mvEl&&mvEl.querySelector('.mvguide');if(g)g.remove();}
function mvGuide(){if(!mvEl)return;if(mvEl.querySelector('.mvguide')){mvGuideClose();return;}mvTicketOff();{const b=mvEl.querySelector('.mvchb');if(b)b.hidden=true;}const g=document.createElement('div');g.className='mvguide';g.style.cssText=mvPct(MV.screen);
 const draw=()=>{const now=new Date(),a=null,hm=x=>String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0');g.innerHTML='<div class="mvgh"><b>TV GUIDE</b><span>'+hm(now)+'</span></div>'+MV_CH.map((c,i)=>'<button type="button" class="mvgrow'+(c===mvChan?' on':'')+'" data-i="'+i+'"><i></i><b></b><span></span><em></em></button>').join('');
  g.querySelectorAll('.mvgrow').forEach(b=>{const c=MV_CH[+b.dataset.i];b.querySelector('i').textContent=c.n;b.querySelector('b').textContent=c.name;b.querySelector('span').textContent=c.about;b.querySelector('em').textContent=''; /* the guide is of channels, not of what is on (Jackie, Nov 27: "the tv guide can be for channels not shows") */b.onclick=e=>{e.stopPropagation();mvTune(c);};});};
 draw();g.addEventListener('click',mvGuideClose);mvEl.querySelector('.mvstage').appendChild(g);clearInterval(mvGuideT);mvGuideT=setInterval(()=>{if(mvEl&&mvEl.querySelector('.mvguide'))draw();else clearInterval(mvGuideT);},5000);if(mvState==='closed')mvScreen();}
/* THE THINGS ON THE SHELVES (Jackie, Nov 27: "I want to work on all the stuff in the shelves they should work"). Each does one thing:
   the popcorn machine and the stack of buckets offer five kinds of popcorn; the machine pops for a moment, a bucket lands on the couch,
     and every monster in the room that is old enough to eat is a little fuller;
   the soda fountain and the cups offer four drinks; the tap pours, a cup lands on the couch, and nobody in the room is thirsty;
   the 3D glasses turn the film amber, blue or rose, as silent films were often tinted, and then plain again;
   the row of books opens the books about film, and the box set opens its three books, each read a page at a time. */
const MV_CORN=[['butter','Butter popcorn'],['caramel','Caramel popcorn'],['cheese','Cheese popcorn'],['seaweed','Trash popcorn'],['charcoal','Gravel popcorn']]/* the flavours are butter, caramel, cheese, trash and gravel (Jackie, Nov 27); the last two were seaweed and charcoal and keep those pictures and inner names */,
 MV_SODA=[['yellow','Honeysuckle tea'],['red','Cherry soda'],['blue','Beetle brew'],['swamp','Swamp fizz']], /* Jackie's names (Nov 27): "they'll be honeysuckle tea, cherry soda, beetle brew, and swamp fizz" */MV_TINTS=['','amber','blue','rose'],MV_TINT_NAME={'':'No tint.',amber:'Amber tint.',blue:'Blue tint.',rose:'Rose tint.'},
 MV_SPOTS={machine:{x:126,y:162,w:148,h:186},buckets:{x:1316,y:504,w:66,h:88},fountain:{x:1326,y:178,w:150,h:170},cups:{x:1480,y:176,w:78,h:172},glasses:{x:1384,y:540,w:80,h:52},boxset:{x:1470,y:496,w:82,h:96},books:{x:110,y:500,w:260,h:92}},
 MV_ON={corn:{x:560,y:697,k:.42},cup:{x:1262,y:697,k:.4},pop:{x:124,y:160,w:152,h:192},popPic:{x:156,y:208,w:92,h:94},pour:{x:1322,y:174,w:158,h:176}};
let mvTrayEl=null,mvPopT=0,mvBooks=null,mvTint=0;
function mvTrayClose(){if(mvTrayEl){mvTrayEl.remove();mvTrayEl=null;}}
function mvPanel(cls,html){mvTrayClose();mvPickClose();const el=document.createElement('div');el.className='screen mvpick '+cls;el.innerHTML='<div class="mvpbox">'+html+'<button type="button" class="mvpx" aria-label="Close">×</button></div>';
 el.querySelector('.mvpx').onclick=mvTrayClose;el.onclick=e=>{if(e.target===el)mvTrayClose();};ui.appendChild(el);mvTrayEl=el;return el;}
function mvOver(cls,src,box,ms,under){if(!mvEl)return null;const one=cls.split(' ').pop();let im=mvEl.querySelector('.'+one);if(!im){im=document.createElement('img');im.className='mvover '+cls;im.alt='';im.draggable=false;mvEl.querySelector('.mvstage').insertBefore(im,mvEl.querySelector(under?'.mvseats':'.mvcat'));} // under: behind the monsters on the couch
 im.src=src;im.style.cssText=mvPct(box);im.hidden=false;if(ms)setTimeout(()=>{im.hidden=true;},ms);return im;}
function mvOnCouch(cls,src,at,under){const im=mvOver(cls,src,{x:at.x,y:at.y,w:0,h:0},0,under);if(!im)return null;const fit=()=>{const w=im.naturalWidth*at.k,h=im.naturalHeight*at.k;im.style.cssText=mvPct({x:at.x-w/2,y:at.y-h,w,h})+(at.sink?';clip-path:inset(0 0 '+(at.sink/h*100).toFixed(1)+'% 0)':'')+(im.onclick?';pointer-events:auto;cursor:pointer':'');};if(im.complete&&im.naturalWidth)fit();else im.addEventListener('load',fit,{once:true});return im;} // it is there at once and takes its size when its picture arrives
/* POPCORN AND SODA, SECOND VERSION (Jackie, Nov 27: "I don't like this 'popcorn for the couch' and 'cherry soda for the couch' and then
   they're placed randomly -- let's think of a more fun use for these", then of five ideas, "I like all of the popcorn and soda
   options").
   - Pop it yourself: hold the machine and kernels pop while you hold. Hold too long and it overflows: kernels spill to the floor
     and the cat comes awake for them. Let go (or just tap) and you choose the kind.
   - Hand it to someone: with more than one monster on the couch you tap the one it is for; the bucket or cup sits beside that
     monster. Each monster has a favourite popcorn that follows its nature, found by trying; given its favourite, it hops.
   - Throw it at the screen: tap a monster that has popcorn and kernels arc up, bounce off the screen and drop behind the couch. One
     goes astray toward the cat, which pounces.
   - Soda burps: a monster with a soda lets a bubble go now and then, the colour of its soda, and it floats up.
   - Intermission: halfway through a film longer than fifteen minutes the curtains close for a minute and the lights come up.
   All of the motion is small squares on the room's pixel grid, moved by whole pixels. */
const MV_FAV=w=>w.ge>.3?'caramel':w.ge<-.3?'charcoal':w.lc>.3?'butter':w.lc<-.3?'cheese':'seaweed';
const MV_SODA_COL={red:'#e23b2e',blue:'#2f7fe0',yellow:'#f2c230',swamp:'#7d8a3a'};
let mvFx=[],mvFxOn=false,mvHeld=null,mvPopping=null,mvBurpT=0;
function mvFxLoop(){const c=mvEl&&mvEl.querySelector('.mvfx');if(!c){mvFxOn=false;return;}const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const U=4;
 for(const p of mvFx){if(p.pop){mvPopStep(p);mvPopDraw(x,p,U);continue;}p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.life--;
  if(p.hitY!=null&&p.vy<0&&p.y<=p.hitY){p.vy=Math.abs(p.vy)*.25;p.vx*=-.5;p.hitY=null;} // it meets the screen and drops
  if(p.floor!=null&&p.y>=p.floor&&p.vy>0){p.y=p.floor;p.vy=p.vy>2?-p.vy*.35:0;p.vx*=.6;if(p.land){const f=p.land;p.land=null;f();}}
  if(p.sway)p.vx=Math.sin(p.life/11)*.5;
  const X=Math.round(p.x/U)*U,Y=Math.round(p.y/U)*U;x.fillStyle=p.c;
  if(p.b){x.fillRect(X-4,Y-8,8,16);x.fillRect(X-8,Y-4,16,8);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(X-4,Y-4,4,4);}else{x.fillRect(X-4,Y-4,8,8);x.fillStyle='#fff8e6';x.fillRect(X-4,Y-4,4,4);}}
 mvFx=mvFx.filter(p=>p.life>0&&p.y<p.end);
 const now=performance.now();if(now>mvBurpT){mvBurpT=now+rnd(5000,10000);const L=mvWho.filter(w=>w.soda);if(L.length){const w=L[Math.floor(Math.random()*L.length)];mvFx.push({x:w.x+rnd(-10,10),y:MV_SEAT.top-w.pic.height*MV_SEAT.show-6,vx:0,vy:-1.1,g:0,sway:true,life:230,end:1e9,b:true,c:MV_SODA_COL[w.soda]});}}
 if(mvFx.length||mvWho.some(w=>w.soda)||mvPopping||mvPopFly)requestAnimationFrame(mvFxLoop);else mvFxOn=false;}
/* POPCORN THAT FLIES (Jackie, Nov 27: "when popcorn is popping i want it to fly out of the machine and bounce off the floor lightly
   with real popcorn physics and i want it to be for a hot minute"). Starting the machine sets it popping for MV_POP_FOR: slowly at
   first, then a rush, then stragglers, as a real pan does. Each piece leaves the top of the machine at its own speed and angle,
   falls under gravity with a little drag, and bounces on the floor a few times. A popped kernel is light and lumpy, so each bounce
   keeps well under half its height and kicks it a little sideways, and it tumbles (its picture swaps between shapes) until it
   settles. It lies there a few seconds and is gone. Pieces that land beside the couch may land anywhere on that floor; pieces that
   carry past the couch's arm land on the strip of floor in front of it. Whole-pixel moves and picture swaps only. */
const MV_POP_FOR=45000,MV_POP_G=.42,MV_POP_SHAPES=[[[0,0],[4,-4],[-4,-4],[0,-8]],[[0,0],[4,0],[-4,-4],[4,-4]],[[0,0],[-4,0],[0,-4],[4,-8]]];let mvPopFly=null,mvPopFlyT=0;
function mvPopFloor(p){return p.x<430||p.x>1250?p.f1:p.f2;}
function mvPopStep(p){if(p.rest){p.life--;return;}p.vy+=MV_POP_G;p.vx*=.992;p.vy*=.998;p.x+=p.vx;p.y+=p.vy;const fl=mvPopFloor(p);
 if(p.x<16){p.x=16;p.vx=Math.abs(p.vx)*.4;}if(p.x>MV.W-16){p.x=MV.W-16;p.vx=-Math.abs(p.vx)*.4;}
 if(p.y>=fl&&p.vy>0){p.y=fl;p.n++;if(p.vy<2.2||p.n>5){p.rest=true;p.vx=p.vy=0;p.life=rnd(240,420);if(p.land){const f=p.land;p.land=null;f();}}
  else{p.vy=-p.vy*p.e;p.vx=p.vx*.62+rnd(-1,1)*Math.abs(p.vy)*.3;p.s=(p.s+1)%MV_POP_SHAPES.length;}}}
function mvPopDraw(x,p,U){const X=Math.round(p.x/U)*U,Y=Math.round(p.y/U)*U,S=MV_POP_SHAPES[p.s];if(p.rest&&p.life<40&&p.life%8<4)return; // it blinks away at the end
 x.fillStyle='#b98a3e';for(const[a,b]of S)x.fillRect(X+a-2,Y+b-2,8,8);x.fillStyle=p.c;for(const[a,b]of S)x.fillRect(X+a-4,Y+b-4,8,8);x.fillStyle='#fffdf2';x.fillRect(X+S[1][0]-4,Y+S[1][1]-4,4,4);}
function mvPopOne(){const o=MV_ON.pop;mvFx.push({pop:true,x:o.x+76+rnd(-34,34),y:o.y+34,vx:rnd(-2.5,9.5)*(Math.random()<.85?1:.4),vy:rnd(-13,-6),e:rnd(.28,.46),n:0,s:Math.floor(rnd(0,3)),f1:rnd(772,930),f2:rnd(918,936),life:900,end:1e9,c:Math.random()<.2?'#fff3c4':'#f6e3a1',land:Math.random()<.04?()=>mvCatPounce(300):null});if(mvFx.length>260)mvFx.shift();mvFxGo();}
function mvPopFlyGo(){const now=performance.now();setTimeout(mvCatPlayGo,1200);if(mvPopFly){mvPopFly.t0=Math.min(mvPopFly.t0,now-MV_POP_FOR*.15);mvPopFly.end=now+MV_POP_FOR*.85;return;} /* started again while popping: it keeps going from the rush */mvPopFly={t0:now,end:now+MV_POP_FOR};
 const tick=()=>{if(!mvPopFly||!mvEl)return;const t=performance.now(),k=(t-mvPopFly.t0)/(mvPopFly.end-mvPopFly.t0);if(k>=1){mvPopFly=null;return;}
  mvPopOne();if(k>.15&&k<.7&&Math.random()<.45)mvPopOne();if(Math.random()<.12)sfx('tick');
  const gap=k<.15?420-k/.15*340:k<.7?80:80+(k-.7)/.3*620;mvPopFlyT=setTimeout(tick,gap*rnd(.6,1.4));};tick();}
function mvFxGo(){if(!mvFxOn){mvFxOn=true;requestAnimationFrame(mvFxLoop);}}
function mvKernel(x,y,vx,vy,o){mvFx.push(Object.assign({x,y,vx,vy,g:.5,life:400,end:MV_SEAT.top-2,c:'#f6e3a1'},o||{}));if(mvFx.length>220)mvFx.shift();mvFxGo();}
/* THE CAT PLAYS IN THE POPCORN (Jackie, Nov 27: "i want the cat to play in the popcorn more too", "like so cute a lot"). It used to
   pounce once, now and then. Now, a moment after the machine starts, the cat wakes, comes down to the floor by the machine and
   plays for as long as popcorn is flying or lying there: it stalks a piece, pounces on it, leaps at one in the air, bows, and
   eats the ones it catches, which are then gone. It follows the pieces left and right, facing the way it goes. When the floor
   is clear it washes and goes back to sleep. A tap on the cat stops the game for a pet. Its own pictures, swapped whole and
   moved in whole steps; nothing is drawn. */
const MV_CATPLAY={x0:120,x1:400,y:912,k:.62,reach:48,step:90};
function mvCatPlayGo(){if(!mvEl)return;if(!mvCat){mvCatArrive();return;}if(mvCat.playing||mvCat.walking)return;clearTimeout(mvCatT);const sp=MV_CAT_SPOTS[1];Object.assign(mvCat,{x:Math.max(MV_CATPLAY.x0,Math.min(MV_CATPLAY.x1,mvCat.y>800?mvCat.x:sp.x)),y:MV_CATPLAY.y,k:MV_CATPLAY.k,nap:sp.sleep[Math.floor(Math.random()*sp.sleep.length)],playing:true,awake:true,ate:0});mvCatShow('sit1');mvCatT=setTimeout(mvCatPlayStep,500);}
function mvCatPlayStep(){if(!mvEl||!mvCat||!mvCat.playing)return;const C=MV_CATPLAY,P=mvFx.filter(p=>p.pop&&p.x>C.x0-40&&p.x<C.x1+40&&p.y>730&&!(p.rest&&p.life<=40)),rest=P.filter(p=>p.rest);
 if(!mvPopFly&&!rest.length){mvCat.playing=false;mvCatShow('groom1');setTimeout(()=>{if(mvCat&&!mvCat.playing&&mvCat.awake)mvCatShow('groom2');},700);setTimeout(()=>{if(mvCat&&!mvCat.playing&&mvCat.awake)mvCatShow('sit1');},1500);if(mvCatSulking()){cat.sulk=false;cat.awayT=0;mvNote(catName()+' has cheered up and will come back to the study with you.');}else if(mvCat.ate&&mvEl.querySelector('.mvnote').hidden&&!mvInter)mvNote((typeof catName==='function'?catName():'The cat')+' ate '+mvCat.ate+' piece'+(mvCat.ate===1?'':'s')+' of popcorn.');mvCatT=setTimeout(mvCatSleep,mvCat.guest?2600:MV_CAT_NAP);return;}
 const L=rest.length&&Math.random()<.65?rest:P,t=L.length?L[Math.floor(Math.random()*L.length)]:null;let pose='playbow',flip=mvCat.left,wait=rnd(420,760);
 if(t){const dx=t.x-mvCat.x;flip=dx<0;if(t.rest&&Math.abs(dx)<C.reach){pose='playbow'; /* head down over the piece; the eating picture shows a tin of food, which is wrong here (Jackie, Nov 27) */t.life=1;mvCat.ate++;wait=720;if(Math.random()<.5)sfx('tick');}
  else{mvCat.x=Math.round(Math.max(C.x0,Math.min(C.x1,mvCat.x+Math.max(-C.step,Math.min(C.step,dx)))));pose=t.rest?(Math.abs(dx)>C.step?'stalk':'pounce'):(Math.random()<.6?(dx<0?'leap_l':'leap_r'):'pounce');if(pose==='leap_l'||pose==='leap_r')flip=false;}}
 else pose=['playbow','stalk','sit1'][Math.floor(Math.random()*3)];
 mvCat.left=flip;mvCatShow(pose,flip&&pose!=='sit1');mvCatT=setTimeout(mvCatPlayStep,wait);}
function mvCatPounce(x){if(!mvCat||mvCat.playing||mvCat.walking)return;clearTimeout(mvCatT);mvCat.awake=true;if(mvCat.y<800){mvCatShow('sit1');mvCatT=setTimeout(mvCatSleep,MV_CAT_NAP);return;} /* on the couch's back it only looks up */mvCatShow(x<mvCat.x?'leap_l':'pounce');setTimeout(()=>{if(mvCat&&mvCat.awake)mvCatShow('sit1');},900);mvCatT=setTimeout(mvCatSleep,MV_CAT_NAP);}
/* holding the machine */
function mvPopDown(){if(mvPopping)return;const t0=performance.now();mvPopping={t0,spilled:false};mvOver('mvpop','movieroom/acc_machine_pop.png',MV_ON.popPic); /* the room's own machine with its glass full, over the glass only (tools/popcorn_machine.py). It was a separate, larger drawing of another machine laid over the whole thing, which covered a garland hanging in front of the awning (Jackie, Dec 2: "the popcorn machine is different and illogically obscures decoration when its popping") */sfx('tick');mvFxGo();mvPopFlyGo();
 const tick=()=>{if(!mvPopping||!mvEl)return;const held=performance.now()-mvPopping.t0;
  mvKernel(MV_ON.pop.x+76+rnd(-30,30),MV_ON.pop.y+120,rnd(-1.5,1.5),rnd(-5,-2),{g:.4,life:26,end:1e9}); // popping inside the glass
  if(held>3200){if(!mvPopping.spilled){mvPopping.spilled=true;mvNote('It’s overflowing.');} // over the top, down to the floor on the left, for the cat
   mvKernel(MV_ON.pop.x+rnd(10,140),MV_ON.pop.y+150,rnd(-3.5,-1),rnd(-4,-1),{end:1e9,floor:rnd(880,925),life:900,land:Math.random()<.2?()=>mvCatPounce(140):null});}
  mvPopT=setTimeout(tick,90);};tick();}
const MV_POP_MIN=1300; // a tap still pops for a moment before the kinds are offered (Jackie, Nov 27: "the popcorn doesn't pop": on a phone a tap was over before anything showed)
function mvPopPicOff(){if(mvPopFly){setTimeout(mvPopPicOff,500);return;}if(mvPopping)return;const im=mvEl&&mvEl.querySelector('.mvpop');if(im)im.hidden=true;}
function mvPopUp(){if(!mvPopping||mvPopping.ending)return;const left=MV_POP_MIN-(performance.now()-mvPopping.t0),end=()=>{if(!mvPopping)return;clearTimeout(mvPopT);mvPopping=null;if(mvEl)mvOffer('corn');mvPopPicOff();}; /* the machine's popping picture stays while pieces are still flying out */
 if(left>0){mvPopping.ending=true;setTimeout(end,left);}else end();}
/* choosing, then handing over */
let mvPourN=0;function mvPourShow(c){mvOver('mvpour','movieroom/soda_stream_'+c+'.png',{x:(MV_POUR[c]||MV_POUR.red)-24,y:276,w:48,h:38},1800);}
function mvOffer(kind){if(!mvWho.length){if(kind==='soda')mvPourShow(['red','blue','yellow'][mvPourN++%3]); /* the fountain still pours when you touch it, a tap at a time, as the machine still pops (Jackie, Dec 2: "now the soda fountain doesn't pour", "when there's no one in there even", "I want to see it just no menu") */return;} /* nobody in the room: no menu and no note, for popcorn and for drinks (Jackie, Dec 2: "When you touch the popcorn don't say 'there's no onne here to have it' - same with drinks - just don't show the menu") */ /* with no monster in the room the buckets offer nothing; the machine still pops (Jackie, Nov 27: "i don't want the popcorn to offer me selections if there's no monster in there. but i do want thepopping !!") */const L=kind==='corn'?MV_CORN:MV_SODA,pre=kind==='corn'?'acc_corn_':'acc_cup_';
 const el=mvPanel('mvoffer','<div class="mvplist"><h2>'+(kind==='corn'?'Popcorn':'Soda')+'</h2><div class="mvtiles">'+L.map(([id,name])=>'<button type="button" class="mvtile" data-id="'+id+'"><img'+(id==='swamp'?' class="mvswamp"':'')+' src="movieroom/'+pre+(id==='swamp'?'yellow':id)+'.png" alt="" draggable="false"><span>'+name+'</span></button>').join('')+'</div></div>');
 el.querySelectorAll('.mvtile').forEach(b=>b.onclick=()=>{const it=L.find(q=>q[0]===b.dataset.id);mvHand(kind,it[0],it[1].replace(/ \(.*/,''));});}
function mvHand(kind,id,name){mvTrayClose();if(kind==='soda'){const c=id==='swamp'?'yellow':id;mvPourShow(c);} /* a stream under the tap that was chosen, on the room's own fountain (tools/soda_pour.py). It was a separate, larger drawing of another fountain laid over the whole thing, which covered a garland hanging in front of it, as the popping machine did */
 if(!mvWho.length)return;
 if(mvWho.length===1){mvGive(mvWho[0],kind,id,name);return;}
 mvHeld={kind,id,name};mvNote('Who is the '+name.toLowerCase()+' for? Tap a monster.',true);mvEl.dataset.give='1';}
const MV_CORN_SINK=24; /* the bucket sits this far down behind the couch's back, its foot hidden, so it reads as held in a lap and not stood on the couch (Jackie, Dec 2: "make the popcorn lower that the plant is holding") */
function mvGive(w,kind,id,name){mvHeld=null;if(mvEl)delete mvEl.dataset.give;sfx('chime');const y=MV_SEAT.top;
 /* the bucket and the cup stand side by side on the monster's right, clear of the monster and of each other; the seats are far enough apart that the next monster is clear of them too (Jackie, Nov 27: "if the monsters are separate the popcorn and drinks may not overlap - just don't let them overlap") */
 const edge=w.x+w.pic.width/2;
 if(kind==='corn'){w.corn=id;mvOnCouch('mvcorn mvcorn'+w.id,'movieroom/acc_corn_'+id+'.png',{x:edge+31,y:y+MV_CORN_SINK,k:.36,sink:MV_CORN_SINK});const fav=MV_FAV(w)===id;
  if(st.started)withPlant(w.id,()=>{st.full=clamp((st.full||0)+.35,0,1);});if(fav){mvHop(w,3);mvNote(w.name+' loves '+name.toLowerCase()+'. Tap '+w.name+' to throw some.');}else mvNote(w.name+' has the '+name.toLowerCase()+'. Tap '+w.name+' to throw some.');
  const b=mvEl.querySelector('.mvcorn'+w.id);if(b){b.onclick=()=>mvThrow(w);b.style.pointerEvents='auto';b.style.cursor='pointer';}}
 else{w.soda=id;mvOnCouch('mvcup mvcup'+w.id,'movieroom/acc_cup_'+(id==='swamp'?'yellow':id)+'.png',{x:w.x-w.pic.width/2-26,y:y+MV_CORN_SINK,k:.34,sink:MV_CORN_SINK});/* the cup sits down with the bucket, on the monster's other side (Jackie, Dec 2: "Lower the cup", "maybe put it on the other side of the monster") */mvBurpT=performance.now()+2500;mvFxGo();
  if(st.started)withPlant(w.id,()=>{st.needs.thirst=0;});mvNote(w.name+' has the '+name.toLowerCase()+'.');{const c=mvEl.querySelector('.mvcup'+w.id);if(c)c.classList.toggle('mvswamp',id==='swamp');}}
 if(st.started)save();}
function mvWhoTap(i){const w=mvWho[i];if(!w)return;if(mvHeld){mvGive(w,mvHeld.kind,mvHeld.id,mvHeld.name);return;}if(w.corn)mvThrow(w);else mvHop(w,1);} // a monster with popcorn throws some when tapped
/* intermission */
const MV_INTER={min:900,ms:60000};let mvInter=null,mvInterDone='';
function mvInterCheck(){if(!mvEl||mvInter||!mvFilm||mvFilm.loop)return;const v=mvEl.querySelector('video'),k=v.dataset.film;if(!(v.duration>MV_INTER.min)||mvInterDone===k||v.paused||v.currentTime<v.duration/2||v.currentTime>v.duration/2+20)return;
 mvInterDone=k;mvInter={light:mvLight};v.pause();mvEl.dataset.paused='1';mvLight=0;mvCurtains(false,()=>{mvNote('Intermission. Tap the screen to go on.',true);});mvInter.t=setTimeout(mvInterEnd,MV_INTER.ms);}
function mvInterEnd(){if(!mvInter)return false;clearTimeout(mvInter.t);mvLight=mvInter.light;mvInter=null;mvNote('');mvCurtains(true,mvStart);return true;}
/* throwing popcorn at the screen */
function mvThrow(w){if(!w.corn)return;sfx('tick');const x0=w.x+w.pic.width/2,y0=MV_SEAT.top-60,sc=MV.screen;
 for(let i=0;i<6;i++){const tx=sc.x+rnd(.2,.8)*sc.w;mvKernel(x0,y0,(tx-x0)/rnd(26,34),rnd(-17,-13),{hitY:sc.y+rnd(.25,.8)*sc.h});}
 if(mvCat)mvKernel(x0,y0,(mvCat.x-x0)/40,-12,{end:1e9,floor:mvCat.y-6,life:500,land:()=>mvCatPounce(x0)});mvHop(w,1);}
function mvGlasses(){mvTint=(mvTint+1)%MV_TINTS.length;if(mvEl)mvEl.dataset.tint=MV_TINTS[mvTint];sfx('tick');mvNote(MV_TINT_NAME[MV_TINTS[mvTint]]);}
/* reading: a book's pages one at a time */
/* THE MOVIE ROOM'S BOOKS OPEN LIKE BOOKS (Jackie, Nov 27: "make sure that every page in every book in both rooms look great and make
   sense in terms of publishing and reformat as necessary"). A book opens on two facing pages. The first left page is its title
   page: the title, who wrote it and when, and for the old books a line saying it is an extract in the author's own words. The
   words are then set out a few sentences to a page, never breaking a sentence, so every page fits its paper on a phone; a page
   that begins a new paragraph of the original is indented. Each page has its number at the foot. If the last page is a left
   page, a printer's flower closes the book on the right. Tap the right page (or Next) to turn on, the left (or Back) to go back. */
const MV_PAGE_CHARS=225;
function mvBookPages(book){if(book._pp)return book._pp;const P=[{t:book.t,by:book.by,note:book.own?'':'An extract, in the author’s own words'}];
 for(const para of book.pages){let S=para.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g)||[para];let cur='',first=true;
  S=S.flatMap(q=>{const out=[];while(q.length>MV_PAGE_CHARS){let k=Math.max(q.lastIndexOf(', ',MV_PAGE_CHARS),q.lastIndexOf('; ',MV_PAGE_CHARS),q.lastIndexOf(': ',MV_PAGE_CHARS));if(k<MV_PAGE_CHARS*.4)k=q.lastIndexOf(' ',MV_PAGE_CHARS)-1;out.push(q.slice(0,k+2));q=q.slice(k+2);}out.push(q);return out;}); // a sentence too long for one page turns the page at a comma
  for(const q of S){if(cur&&(cur+q).length>MV_PAGE_CHARS){P.push({x:cur.trim(),par:first});first=false;cur='';}cur+=q;}
  if(cur.trim())P.push({x:cur.trim(),par:first});}
 if(P.length%2)P.push({orn:1});return book._pp=P;}
function mvBookPage(el,pg,n){el.textContent='';el.className='mvbp '+(n%2?'mvbr':'mvbl');if(!pg)return;
 if(pg.t){el.classList.add('mvbtitle');const b=document.createElement('b');b.textContent=pg.t;const s=document.createElement('span');s.textContent=pg.by;el.append(b,s);if(pg.note){const k=document.createElement('i');k.textContent=pg.note;el.appendChild(k);}return;}
 if(pg.orn){el.classList.add('mvborn');el.textContent='❦';return;}
 const p=document.createElement('p');p.className='mvrtext'+(pg.par&&n>1?' par':'');p.textContent=pg.x;const f=document.createElement('span');f.className='mvfolio';f.textContent=n;el.append(p,f);}
function mvRead(book,i=0){const P=mvBookPages(book),n=P.length;i=clamp(i-(i%2),0,n-2);
 const el=mvPanel('mvread','<div class="mvplist"><h2 hidden></h2><div class="mvbook"><div class="mvbp"></div><div class="mvbp"></div></div><div class="mvrfoot"><button type="button" class="mvrbtn mvrprev">Back</button><span></span><button type="button" class="mvrbtn mvrnext">'+(i<n-2?'Next':'Close the book')+'</button></div></div>');
 el.querySelector('h2').textContent=book.t;const B=el.querySelectorAll('.mvbp');mvBookPage(B[0],P[i],i);mvBookPage(B[1],P[i+1],i+1);el.querySelector('.mvrfoot span').textContent=i?'Pages '+i+' and '+(i+1)+' of '+(n-1):'';
 const back=()=>mvRead(book,i-2),on=()=>i<n-2?mvRead(book,i+2):mvTrayClose();const pv=el.querySelector('.mvrprev');pv.disabled=i===0;pv.onclick=back;el.querySelector('.mvrnext').onclick=on;B[0].onclick=()=>{if(i>0)back();};B[1].onclick=on;sfx('paper');}
function mvShelfOfBooks(title,about,books){const el=mvPanel('mvbooks','<img src="movieroom/acc_book_open.png" alt="" draggable="false"><div class="mvplist"><h2>'+title+'</h2><p>'+about+'</p>'+
  /* the three trilogy books sit together under one heading, Fantasy trilogy trivia, and are not told apart by the colour of their cases any more (Jackie, Dec 2: "combine the three tolkien books in the movie room bokoshelf into one category that doesn't say red noe blue one etc and bare just under 'fantasy trilogy trivia'") */
  books.map((b,i)=>(b.own&&!(books[i-1]&&books[i-1].own)?'<h3 class="mvphead">Fantasy trilogy trivia</h3>':'')+'<button type="button" class="mvpfilm" data-i="'+i+'"><b></b><span></span></button>').join('')+'</div>');
 el.querySelectorAll('.mvpfilm').forEach(b=>{const k=books[+b.dataset.i];b.querySelector('b').textContent=k.t;const sp=b.querySelector('span');if(k.own)sp.remove();else sp.textContent=k.by;b.onclick=()=>mvRead(k);});}
function mvBoxSet(){mvShelfOfBooks('The box set','Fantasy trilogy trivia.',MV_BOXSET);}
MV_BOXSET.forEach(k=>k.own=true); /* written for the game, so their title pages do not call them extracts */
function mvFilmBooks(){mvShelfOfBooks('Books about film','Old books about the movies, in their own words, and some fantasy trilogy trivia.',(mvBooks||[]).concat(MV_BOXSET));} // the box set's three books live here now that the Kalimbasizer has its place
fetch('movieroom/books.json?v='+encodeURIComponent(window.MP_VERSION||'')).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.books)mvBooks=j.books.filter(b=>b.pages&&b.pages.length).map(b=>({t:b.title,by:b.by+', '+b.year,pages:b.pages}));}).catch(()=>{});
function mvThingsWire(){const st2=mvEl.querySelector('.mvstage'),add=(k,label,fn)=>{const b=document.createElement('button');b.type='button';b.className='mvhot mvthing';b.dataset.k=k;b.setAttribute('aria-label',label);b.style.cssText=mvPct(MV_SPOTS[k]);b.onclick=fn;st2.insertBefore(b,mvEl.querySelector('.mvnote'));};
 {const b=document.createElement('button');b.type='button';b.className='mvhot mvthing mvlightshot';b.dataset.k='lights';b.setAttribute('aria-label','String lights');b.style.cssText=mvPct({x:380,y:0,w:910,h:44});b.onclick=mvLightsTap;st2.insertBefore(b,st2.querySelector('.mvhot')||mvEl.querySelector('.mvnote'));} /* the strand across the top, between the shelves; first among the tappable things so anything it crosses is still tapped first */
 add('machine','Popcorn',()=>{});add('buckets','Popcorn',()=>mvOffer('corn'));{const m=st2.querySelector('.mvthing[data-k=machine]');m.onclick=null;m.style.touchAction='none';m.addEventListener('pointerdown',e=>{e.preventDefault();try{m.setPointerCapture(e.pointerId);}catch(x){}mvPopDown();});['pointerup','pointercancel'].forEach(ev=>m.addEventListener(ev,mvPopUp));m.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')mvOffer('corn');});}
 mvWho.forEach((w,i)=>{const b=document.createElement('button');b.type='button';b.className='mvhot mvwho';b.dataset.i=i;b.setAttribute('aria-label',w.name);const h=w.pic.height*MV_SEAT.show;b.style.cssText=mvPct({x:w.x-w.pic.width/2,y:MV_SEAT.top-h,w:w.pic.width,h});b.onclick=()=>mvWhoTap(i);st2.insertBefore(b,mvEl.querySelector('.mvnote'));});add('fountain','Soda',()=>mvOffer('soda'));add('cups','Soda',()=>mvOffer('soda'));
 for(const k in MV_DRAWERS){MV_SPOTS['dr_'+k]=MV_DRAWERS[k];add('dr_'+k,{decor:'The decorations drawer',lights:'The string lights drawer',blankets:'The blankets drawer',curtains:'The curtains drawer',tickets:'The ticket stubs drawer',lost:'Lost and found'}[k]||'A drawer',()=>mvDrawer(k));}
 add('glasses','Tint the film',mvGlasses);add('boxset','Scorimba',openKalimba);add('books','Books about film',mvFilmBooks);mvEl.dataset.tint=MV_TINTS[mvTint];}
/* THE DRAWERS (Jackie, Nov 27: "Maybe we should put something in each drawer in the movie room"; "Decorations go in a drawer. Cat toys
   in another. String lights in another."). The room has six drawers. Three are used so far:
   - the left-hand unit's drawer holds the decorations: choose an occasion and its garland hangs across the back of the couch
     and its floor piece stands at the left end of the rug (the screen is never covered);
   - the first drawer under the screen holds the cat's toys: choose one and the cat wakes to play with it;
   - the right-hand unit's drawer holds the string lights: a strand along the top of the wall, behind the plants, twinkling as
     in the study room.
   What is up is remembered with the save (mvDecor, mvLights). */
const MV_DRAWERS={decor:{x:118,y:604,w:246,h:60},lights:{x:412,y:606,w:200,h:50},blankets:{x:627,y:606,w:200,h:50},curtains:{x:842,y:606,w:202,h:50},tickets:{x:1058,y:606,w:200,h:50},lost:{x:1312,y:604,w:250,h:60}}/* THE SIX DRAWERS, left to right: decorations, string lights, blankets, curtains, ticket stubs, lost and found (Jackie, Nov 27: "we need 4 drawers because i got rid of toys", then "i like curtains, lost and found, blankets, and ticket stubs") *//* the cat toys drawer was taken out (Jackie, Nov 27: "get rid of toys"); the toy code below is kept, unused, in case it comes back *//* the first three drawers from the left, in the order you would dress a room: decorations, then string lights, then the cat's toys (Jackie, Nov 27: "we also want the drawers to be logically organized left to right"); the other three are empty for now */,MV_TOP_MASK=new Image();MV_TOP_MASK.src='movieroom/topmask.png';
let mvLightsT=0;
function mvLightsDraw(){const c=mvEl&&mvEl.querySelector('.mvlights');if(!c)return;const x=c.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,c.width,c.height);let n=st.mvLights;
 if(!n||typeof LIGHTS_IMG==='undefined')return;if(LIGHTS_OLD[n])n=st.mvLights=LIGHTS_OLD[n];if(n==='auto')n=lightsAuto(); /* Seasonal: with the movie room's decorations, or the time of year */const on=LIGHTS_IMG[n+'_on'],off=LIGHTS_IMG[n+'_off'];if(!ok(on)||!ok(off)||!MV_TOP_MASK.complete)return;const ox=35,oy=6;x.drawImage(st.mvLightsOff?off:on,ox,oy);if(st.mvLightsOff){x.globalCompositeOperation='destination-in';x.drawImage(MV_TOP_MASK,0,0);return;}
 const B=LIGHTS_META&&LIGHTS_META[n]&&LIGHTS_META[n].bulbs;if(B)for(const i of lightsOut(B.length)){const [bx,by,bw,bh]=B[i];x.clearRect(ox+bx,oy+by,bw,bh);x.drawImage(off,bx,by,bw,bh,ox+bx,oy+by,bw,bh);}
 x.globalCompositeOperation='destination-in';x.drawImage(MV_TOP_MASK,0,0);}
/* A TAP ON THE STRING LIGHTS TURNS THEM OFF AND ON (Jackie, Dec 2: "Make it so you can turn off the string lights by clicking them in the
   movie room"). They stay hanging, unlit, until tapped again; choosing a strand from the drawer lights it. */
function mvLightsTap(){if(!st.mvLights){mvNote('The string lights are in their drawer.');return;}st.mvLightsOff=!st.mvLightsOff;if(st.started)save();mvLightsDraw();sfx('tick');mvNote(st.mvLightsOff?'The string lights are off.':'The string lights are on.');}
function mvLightsSet(n){st.mvLights=n||'';st.mvLightsOff=false;if(st.started)save();mvLightsDraw();sfx(n?'chime':'tick');mvNote(n?'The string lights are up.':'The string lights are back in the drawer.');}
/* WHERE THE MOVIE ROOM'S DECORATIONS GO (Jackie, Nov 27: "garland across top left and top right unit and decoration on left side a
   little below the shelving and kinda larger but not huge"). The garland hangs twice, once along the top of each shelf unit, so
   the screen and the couch are left clear. The floor piece stands on the floor at the left, just below the left unit, at
   MV_DECOR.fk times its size in the study. (They used to be one garland along the couch's back and a small floor piece in the
   front left corner.) */
/* SIZES CHECKED AGAINST THE ROOM (Jackie, Nov 28: "the big pumpkin is too big and overlaps the couch slightly at the very least. It
   should be behind it"). Every piece now stands lower and a little further left, clear of the decorations drawer above it and
   of the couch beside it; the big pumpkin and the tree are drawn at MV_DECOR.pk and .tk times their pictures, close to the
   other pieces' size; and the couch's own left arm (movieroom/couch_arm.png, tools/couch_arm.py) is laid over the piece, so
   anything that does reach the couch goes behind it. */
const MV_DECOR={gl:{x:238,y:196,k:1.05},gr:{x:1437,y:196,k:1.05},f:{x:180,y:850},fk:1.4,pk:.5,tk:.62},MV_ARM_AT={x:280,y:690,w:122,h:251};
const MV_POUR={red:1363,blue:1400,yellow:1436}; // the middle of each tap's end in the room's picture
const MV_LEAVES={l:{x:60,y:90,w:330,h:210},r:{x:1280,y:90,w:330,h:210}}; // where the shelf plants' leaves are in the room's picture (tools/shelf_leaves.py)
function mvDecorShow(){if(!mvEl)return;if(typeof decorOld==='function')decorOld('mvDecor');const id=st.mvDecor,gd=((id&&typeof DECOR_SETS!=='undefined'&&DECOR_SETS.find(q=>q.id===id))||{}).garland||'';for(const c of ['.mvgarland','.mvgarland2','.mvleafl','.mvleafr','.mvfloorpiece','.mvarm']){const e=mvEl.querySelector(c);if(e)e.hidden=true;}
 if(gd){const g1=mvOnCouch('mvgarland','decor/g_'+gd+'.png',MV_DECOR.gl,true),g2=mvOnCouch('mvgarland2','decor/g_'+gd+'.png',MV_DECOR.gr,true),l1=mvOver('mvleafl','movieroom/leaves_l.png',MV_LEAVES.l,0,true),l2=mvOver('mvleafr','movieroom/leaves_r.png',MV_LEAVES.r,0,true);if(g2&&l1&&l2){g2.after(l1);l1.after(l2);}} /* the leaves that trail down from the plants on top of the shelves are laid back over the garlands (tools/shelf_leaves.py), so a garland hangs behind them (Jackie, Dec 2: "the leaves of the plants in the movie room are being obscured by decoration") */const s=id&&typeof DECOR_SETS!=='undefined'&&DECOR_SETS.find(q=>q.id===id),fl=s&&s.floor;
 if(fl){const fp=mvOnCouch('mvfloorpiece',fl==='pumpkin'?'pumpkin1.png':fl==='tree'?'tree1.png':'decor/'+fl+'.png',{x:MV_DECOR.f.x,y:MV_DECOR.f.y,k:fl==='pumpkin'?MV_DECOR.pk:fl==='tree'?MV_DECOR.tk:MV_DECOR.fk},true),arm=mvOver('mvarm','movieroom/couch_arm.png',MV_ARM_AT,0,true);if(fp&&arm)fp.after(arm);}}
function mvDecorSet(id){st.mvDecor=id||'';if(st.started)save();mvDecorShow();mvLightsDraw();sfx(id?'chime':'tick');mvNote(id?'The decorations are out.':'The decorations are back in the drawer.');} /* a set is its thing for the floor and its garland, which hangs on both shelf units (Jackie, Nov 27: "I don't want them separate, I want sets") */
/* THE BLANKETS DRAWER (Jackie, Nov 27: "i like curtains, lost and found, blankets, and ticket stubs"). Six throws from her sheet take
   the place of the cream throw over the left end of the couch's back. Each is one picture laid over the room's own, covering
   the old throw with a patch of bare couch and the new throw on it (tools/decor2_build.py); the cream one is the room's
   picture with nothing over it. Monsters and the cat on the couch are drawn in front, as before. */
const MV_BLANKET_AT={x:430,y:676,w:210,h:204},MV_BLANKETS=[['','Cream with blue bands'],['check','Red check'],['daisy','Daisies'],['knit','Green cable knit'],['patch','Patchwork'],['cloud','Clouds'],['moon','Moon and stars']];
function mvBlanketApply(){if(!mvEl)return;const id=MV_BLANKETS.some(q=>q[0]===st.mvBlanket)?st.mvBlanket:'',e=mvEl.querySelector('.mvblanket');if(!id){if(e)e.hidden=true;return;}mvOver('mvblanket','movieroom/blanket_'+id+'.png',MV_BLANKET_AT,0,true);}
function mvBlanketSet(id){st.mvBlanket=id||'';if(st.started)save();mvBlanketApply();sfx('paper');mvNote('A different blanket is over the couch.');}
/* THE DRAWERS' MENUS (Jackie, Nov 27: "within the drawers the menus should be neat with each image tightly managed"). All three
   are the same grid of equal tiles: a picture held inside a box of one size, with its name underneath. A decoration shows its floor
   piece, a strand shows its first few bulbs, a toy shows itself. Taking things down is the first tile when something is up. */
function mvDrawerTile(id,name,pic,on){return '<button type="button" class="mvdt'+(on?' on':'')+'" data-id="'+id+'"><i'+(pic?' style="background-image:url('+pic+')"':'')+(pic&&pic.includes('lights_')?' class="strand"':'')+'>'+(pic?'':'📦')+'</i>'/* a tile with no picture of its own shows an emoji that fits, here the box things go back into (Jackie, Nov 27: "Use relevant emojis" where a crude stand-in was drawn; it was a plain cross) */+'<span>'+name+'</span></button>';}
function mvDecorPic(s){return s.floor==='pumpkin'?PUMPKIN[0].src:s.floor==='tree'?TREE[0].src:'decor/'+s.floor+'.png';}
/* TICKET STUBS: one for every film watched to its end, kept in the drawer. */
function mvTickets(){const seen=mvSeen(),all=MV_SHELVES.concat(MV_MORE).flatMap(s=>s.films),got=[];for(const id of seen){const f=all.find(q=>q.id===id);if(f&&!got.includes(f))got.push(f);}
 const el=mvPanel('mvdrawer','<div class="mvplist"><h2>Ticket stubs</h2><p>Watch an entire film from your library and collect a ticket, stored here.'+(got.length?' You have '+got.length+' of '+new Set(all.map(f=>f.id)).size+'.':'')+'</p>' /* Jackie, Nov 27: "Change the ticket drawer description to something like watch an entire film from your library and collect a ticket stored here" */+'<div class="mvstubs">'+got.map((f,i)=>'<div class="mvstub" data-i="'+i+'"><i>ADMIT ONE</i><b></b><span></span></div>').join('')+'</div></div>');
 el.querySelectorAll('.mvstub').forEach(d=>{const f=got[+d.dataset.i];d.querySelector('b').textContent=f.t;d.querySelector('span').textContent=f.by;});}
/* THE CURTAINS' COLOUR (Jackie, Nov 27, choosing the drawers: "i like curtains, lost and found, blankets, and ticket stubs"). The
   screen's curtains can be red velvet (as painted), midnight blue, forest green, old gold or plum. Nothing is redrawn: the
   painted red is turned to the other colour, on the closed and half-open curtains and on the open ones at the sides of the screen
   (a second copy of the room picture, cut to the curtains' place, carries the colour there). Kept with the game's settings. */
const MV_CURT=[['','Red velvet','#c8202a',''],['blue','Midnight blue','#27408f','hue-rotate(228deg) saturate(.85) brightness(.78)'],['green','Forest green','#2f7a3c','hue-rotate(118deg) saturate(.8) brightness(.74)'],['gold','Old gold','#d9a520','hue-rotate(44deg) saturate(1.15) brightness(1.22)'],['plum','Plum','#7a2f7a','hue-rotate(292deg) saturate(.8) brightness(.8)']];
function mvCurtApply(){if(!mvEl)return;const c=MV_CURT.find(q=>q[0]===(st.mvCurt||''))||MV_CURT[0],t=mvEl.querySelector('.mvroomtint');mvEl.style.setProperty('--mvcf',c[3]||'none');mvEl.dataset.curt=c[0];if(t)t.hidden=!c[3];}
function mvCurtSet(id){st.mvCurt=id||'';if(st.started)save();mvCurtApply();sfx('paper');const c=MV_CURT.find(q=>q[0]===st.mvCurt)||MV_CURT[0];mvNote('The curtains are '+c[1].toLowerCase()+'.');}
function mvCurtDrawer(){const el=mvPanel('mvdrawer','<div class="mvplist"><h2>Curtains</h2><div class="mvdgrid">'+MV_CURT.map(c=>'<button type="button" class="mvdt'+((st.mvCurt||'')===c[0]?' on':'')+'" data-id="'+c[0]+'"><i class="swatch" style="background:'+c[2]+'"></i><span>'+c[1]+'</span></button>').join('')+'</div></div>');
 el.querySelectorAll('.mvdt').forEach(b=>b.onclick=()=>{mvTrayClose();mvCurtSet(b.dataset.id);});}
/* LOST AND FOUND: one small thing somebody left behind, a different one each day, the same all day. Only to look at. */
const MV_LOST=[['🧦','One sock.','Nobody has come back for it.'],['🧤','A single mitten.','It is very small.'],['🔑','A key.','It does not fit anything in this room.'],['🪙','A coin from another country.','It has a fish on it.'],['🎟️','Half a ticket.','The film on it finished years ago.'],['🧢','A cap.','There is popcorn in it.'],['☂️','An umbrella.','It only opens halfway.'],['🕶️','A pair of dark glasses.','Somebody wore them in the dark.'],['🧣','A long scarf.','It still smells of butter.'],['🔦','A torch.','The battery is nearly flat.'],['📎','A paper clip, bent into a heart.',''],['🖍️','A crayon.','It is the colour called Macaroni.'],['🪥','A toothbrush.','Whoever left it planned to stay.'],['🧩','One jigsaw piece.','It is all sky.'],['🪀','A yo-yo.','The string is in a knot.'],['📮','A postcard that was never sent.','It only says “The film was long.”'],['🪮','A comb.','It is missing three teeth.'],['🧸','A small bear.','It has been here longest.'],['🕰️','A watch.','It is exactly one hour wrong.'],['🍬','A sweet, still wrapped.','Best left wrapped.'],['🪶','A feather.','No bird has been in.'],['🎈','A balloon, mostly flat.',''],['🧲','A fridge magnet shaped like a pear.',''],['📏','A ruler.','Somebody measured the screen.'],['🪩','A very small mirror ball.',''],['🧷','A safety pin.','It held something up once.'],['🥄','A spoon.','There is no ice cream here.'],['🎀','A ribbon.','It was round a present.'],['🪁','A kite tail.','Only the tail.'],['🔔','A bell with no clapper.','It is very quiet.'],['🧵','A reel of red thread.','It matches the curtains.']];
function mvLostNow(){const d=new Date();return MV_LOST[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%MV_LOST.length];}
function mvLostDrawer(){const o=mvLostNow(),box=mvPanel('mvdrawer','<div class="mvplist mvlost"><h2>Lost and found</h2><div class="mvlostbig" aria-hidden="true">'+o[0]+'</div><p><b></b> <span></span></p><p class="mvlostnote">Check back tomorrow. Something else may turn up.</p></div>');const el=box.querySelector('.mvlost');el.querySelector('b').textContent=o[1];el.querySelector('span').textContent=o[2];sfx('paper');}
function mvDrawer(k){let h='',pick;if(k==='tickets'){mvTickets();return;}if(k==='curtains'){mvCurtDrawer();return;}if(k==='lost'){mvLostDrawer();return;}
 if(k==='decor'){const t=s=>mvDrawerTile(s.id,s.name,mvDecorPic(s),st.mvDecor===s.id);pick=mvDecorSet;
  h='<h2>Decorations</h2><div class="mvdgrid">'+DECOR_GROUPS.map(([gn],i)=>'<div class="mvhead">'+gn+'</div>'+(i===0&&st.mvDecor?mvDrawerTile('','Take them down',''):'')+DECOR_SETS.filter(q=>q.group===gn).map(t).join('')).join('')+'</div>';}
 else if(k==='blankets'){pick=mvBlanketSet;h='<h2>Blankets</h2><div class="mvdgrid">'+MV_BLANKETS.map(([id,n])=>mvDrawerTile(id,n,'movieroom/blanket_'+(id||'cream')+'_icon.png',(st.mvBlanket||'')===id)).join('')+'</div>';}
 else if(k==='lights'){pick=mvLightsSet;h='<h2>String lights</h2><div class="mvdgrid">'+(st.mvLights?mvDrawerTile('','Take them down',''):'')+[['auto','Seasonal']].concat(LIGHTS_KINDS).map(([id,n])=>mvDrawerTile(id,n,'decor/lights_'+(id==='auto'?lightsAuto():id)+'_on.png',st.mvLights===id)).join('')+'</div>';}
 else{pick=id=>mvToy(CUB_TOYS.find(t=>t.id===id));h='<h2>Cat toys</h2><div class="mvdgrid">'+CUB_TOYS.map(t=>mvDrawerTile(t.id,t.name,CUB_IMG[t.id].src)).join('')+'</div>';}
 const el=mvPanel('mvdrawer','<div class="mvplist">'+h+'</div>');el.querySelectorAll('.mvdt').forEach(b=>b.onclick=()=>{mvTrayClose();pick(b.dataset.id);});}
/* THE CAT PLAYS ON THE FLOOR (Jackie, Nov 27: "the cat interacts weird with the toys in the movie room and also pops over the couch
   so it doesn't look natural when they are in front of the couch"). A toy used to be set down wherever the cat was, so with the
   cat asleep along the couch's back the toy and the playing cat hung in front of the couch. Now a cat on the couch's back hops
   down to the floor beside the couch first, on whichever side is nearer, and the toy is set on the floor next to it. It naps
   there afterwards. Popcorn landing only makes a cat on the floor pounce; on the couch's back it just looks up. */
function mvCatDown(){if(!mvCat||mvCat.y>800)return;const sp=mvCat.x<835?MV_CAT_SPOTS[1]:MV_CAT_SPOTS[2];Object.assign(mvCat,{x:sp.x,y:sp.y,k:sp.k,nap:sp.sleep[Math.floor(Math.random()*sp.sleep.length)]});}
function mvToy(t){if(!mvCat||mvCat.walking){mvNote('The cat is not here.');return;}mvCatDown();const left=mvCat.x>835?-1:1;mvOnCouch('mvtoy',CUB_IMG[t.id].src,{x:mvCat.x+left*86,y:mvCat.y,k:mvCat.k*1.1});sfx('chime');
 clearTimeout(mvCatT);mvCat.awake=true;let at=0;for(const [pose,sec] of t.seq){if(!at)mvCatShow(pose);else setTimeout(()=>{if(mvCat&&mvCat.awake)mvCatShow(pose);},at*1000);at+=sec;} // the same poses, in the same order, as with that toy in the study room
 if(t.pic)setTimeout(()=>{const im=mvEl&&mvEl.querySelector('.mvtoy');if(im)im.src=CUB_IMG[t.pic].src;},300);mvCatT=setTimeout(mvCatSleep,MV_CAT_NAP);
 const who=typeof catName==='function'?catName():'The cat';mvNote(who+' '+t.say);}
/* TONIGHT'S FILM, AND WHAT YOU HAVE SEEN. The button at the top of the film menu puts on tonight's film: one of the collection, the
   same all day and a different one tomorrow. A film watched to its end is remembered on this device and marked "seen" in its list. */
const MV_AMP={x:1392,y:398,w:156,h:78},MV_SEEN_KEY='monsterplant.films.seen';
function mvSeen(){try{return JSON.parse(localStorage.getItem(MV_SEEN_KEY)||'[]');}catch(e){return [];}}
function mvSeenAdd(f){try{const L=mvSeen();if(!L.includes(f.id)){L.push(f.id);localStorage.setItem(MV_SEEN_KEY,JSON.stringify(L));}}catch(e){}}
function mvTonight(){const all=MV_SHELVES.filter(q=>!q.extra).flatMap(s=>s.films),d=new Date(),n=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return all[n%all.length];}
/* THE LIBRARY, CONDENSED (Jackie, Dec 2: "let's rethink how the film library is organized and condense"; she took the seven shelves
   by kind "plus Scorable Films and Locally Scored Films", and added "maybe there's a description for each category as well as
   film"). The collections above and in movieroom/library.json stay as they are underneath (the things on the shelving, tonight's
   film and Scorimba still use them); the library's menu shows them joined into seven shelves, then One-minute films, then
   Scorable films (every silent film, which Scorimba can score) and Locally scored films (what was Your films). MV_ABOUT is one
   line about each film, shown under its title. */
const MV_GROUPS=[
 ['magic','Magic and fairy tales','Trick films, fairy stories and hand-painted colour from the first years of cinema.',['reel','colour']],
 ['toons','Cartoons and puppets','Cartoons, cut paper, silhouettes and puppets, from 1908 to the 1940s.',['vhs','shadows','toons']],
 ['strange','Strange and beautiful','Abstract films of moving shapes, and playful Dada shorts. Some of these flicker and flash.',['light','dreams']],
 ['world','The real world','Cities, far places, the sea, flowers and insects, filmed before 1930.',['city','faraway','swim','small']],
 ['works','How things work','Factories, telephones and instruments, and short films made to sell or teach something.',['machine','odd']],
 ['comedy','Comedies','Silent comedies.',['bluray']],
 ['feature','Feature films','Long films for a long sitting: classic features, 1950s monster movies and two silents. The old ones carry the attitudes of their day, and the monster movies are not for the smallest viewers.',['matinee','late','long']]];
const MV_ABOUT={
 'ATripToTheMoon20Fps':'Astronomers ride a cannon shell to the moon, meet the moon people and fall home into the sea.',
 'The_Impossible_Voyage':'A club of travellers sets off by train, car and submarine, and flies straight into the sun.',
 'silent-le-royaume-des-fes-aka-the-kingdom-of-the-fairies':'A witch carries off a princess, and a prince follows through storms and under the sea.',
 'la-sirene-1904-georges-melies':'A magician fills a fish tank from a top hat, and a mermaid appears in it.',
 'silent-the-electric-hotel':'A couple checks into a hotel where the luggage unpacks itself and the brushes do their own work.',
 'Alice_in_Wonderland_1903':'The first film of Alice, with the rabbit hole, the tea party and the Queen’s procession. Parts are damaged.',
 'namakura-gatana-1917':'A samurai buys a blunt sword and loses every fight. The oldest Japanese cartoon that survives.',
 'dobutsu-olympic-taikai_1928':'Animals hold a sports day in cut paper.',
 'silent-rozhdestvo-obitateley-lesa-aka-the-insects-christmas':'A Father Christmas ornament climbs down from the tree and throws a party for the insects and a frog.',
 'silent-aschenputtel-aka-cinderella':'The fairy tale told in black paper silhouettes cut with scissors.',
 'silent-gertie-the-dinosaur':'A cartoonist calls a dinosaur out of a cave and asks for tricks. Gertie mostly does as Gertie likes.',
 'silent-fantasmagorie-aka-a-fantasy':'A chalk-line figure tumbles through one changing shape after another. One of the first cartoons.',
 'silent-one-week':'Newlyweds build a house from a kit after someone renumbers the crates.',
 'silent-the-scarecrow':'Two farmhands share a one-room house where everything folds, swings or hangs on a string.',
 'silent-the-boat':'A family launches a home-made boat, and everything that can go wrong at sea does.',
 'silent-the-rink':'A clumsy waiter turns out to be a wonderful roller skater.',
 'painleve-jean-hyas-et-stenorinques':'Small crabs dress themselves in seaweed, and a worm opens like a flower.',
 'silent-le-pcheur-de-perles-aka-the-pearl-fisher':'A diver dreams of a sea floor with shell-women and giant fish, in stencilled colour.',
 'RomanceOfPearlCultureInJapan1922':'Divers and oyster workers at a pearl farm in Japan.',
 'silent-effets-de-mer':'Nothing but waves breaking on rocks.',
 'silent-rough-sea':'A minute of heavy waves coming in.',
 '1912-chronochrome-gaumont-flowers':'Bowls of fruit and vases of flowers turning slowly, in true colour from 1912.',
 'LadislasStarevichTheAntAndTheGrasshopper1911':'The old fable acted by real insects made into puppets.',
 '1912LadislasStarevichTheBeautifulLeukanida.3gp':'Stag beetles fight a medieval war over a beetle queen.',
 'silent-la-mtamorphose-du-papillon-aka-a-butterflys-metamorphosis':'A caterpillar becomes a butterfly with hand-coloured wings.',
 'LesTulipes':'Dancers bloom out of giant tulips.',
 'annabelle-butterfly-dance-1894':'A dancer swirls a wide skirt like wings, tinted by hand frame by frame.',
 'danse-serpentine-par-mme-bob-walter':'A dancer spins long silk sleeves into waves.',
 'CrationDeLaSerpentine':'A devil invents a dance, and one dancer becomes a stage full of swirling silk.',
 'silent-loie-fuller':'A bat flies in and turns into a dancer whose silk changes colour.',
 'silent-le-voyage-sur-jupiter-aka-a-trip-to-jupiter':'A king dreams of climbing a ladder past the moon and Saturn to Jupiter.',
 '1912-chronochrome-gaumont-venice':'Canals, gondolas and palaces in true colour, filmed in 1912.',
 'silent-opus-ii':'Soft painted shapes swell and slide across the dark.',
 'silent-opus-iii':'Sharp blocks and bars pulse like machinery.',
 'silent-opus-iv':'Stripes and waves flicker faster and faster.',
 'silent-rhythmus-23':'White and grey squares grow, shrink and cross.',
 'Filmstudie1925':'Floating eyes, faces and circles drift through each other.',
 'study-no.-6-studie-nr.-6-oskar-fischinger-1930-480p':'Chalk-white streaks dart and curl across black.',
 'tusalava_1929':'Cell-like shapes grow, join and swallow each other.',
 '1930LAZSLOMOHOLYNAGYEINLICHTSPIEL':'A turning metal sculpture throws moving shadows and reflections.',
 'zweigroschenzauber-aka-two-pence-magic_1929':'An advertisement for a picture magazine, built from shapes that rhyme with each other.',
 'ghosts_before_breakfast':'Hats fly off, teacups break and mend, and beards come and go.',
 'silent-entracte':'A cannon dances, a game of chess gets rained on and a funeral turns into a chase.',
 'silent-la-folie-du-docteur-tube-aka-the-madness-of-doctor-tube':'A scientist invents a powder that bends everyone out of shape.',
 'inflation_1928':'Banknotes pile up and the zeros multiply.',
 'the-life-and-death-of-9413-a-hollywood-extra_1928':'An actor arrives in Hollywood and becomes a number, in a film made on a kitchen table.',
 'la-tour_1928':'The Eiffel Tower, looked at from the ground to the top.',
 'tudes-de-mouvements-aka-studies-in-movement_1928':'Paris traffic, filmed from the street.',
 'silent-kino-pravda-no-19--chernoe-more--ledovityi-okean--moskva':'A newsreel journey from the Black Sea to the Arctic and back to Moscow.',
 'tokyo-march-1929-480p':'What is left of a lost film: Tokyo streets, a geisha and a hit song.',
 'twentyfourdollar-island_1928':'Manhattan’s harbour, bridges and towers.',
 'Moydodir':'A child who will not wash is chased through the city by an angry washstand.',
 'silent-tale-of-crab-temple':'A silhouette film in which crabs defeat a snake demon.',
 'oira-no-yakyu_1930':'Rabbits play tanuki at baseball.',
 'sarumasamune-aka-the-monkey-masamune_1930':'A courier saves a monkey from a hunter and is rewarded with a famous sword.',
 'jido-shoka-eiga-muramatsuri_1930':'A sing-along in cut paper, with a bouncing ball.',
 'silent-the-frogs-who-wanted-a-king':'The frogs ask for a king and get a log, and then a stork.',
 'silent-danse-macabre':'A short ballet with a drawn figure of Death.',
 'silent-the-ghost-of-slumber-mountain':'A hermit’s ghost lends a magic telescope that shows dinosaurs.',
 'RomanceDoVendedorDeFrutasChina1922':'A fruit seller rigs a staircase to win a doctor’s daughter. The oldest complete Chinese film.',
 'ViagensDeCornlioPires1925':'A Brazilian folklorist films the countryside and its people.',
 'paseoaplayaanchachile1903':'A picnic with dancing in Valparaíso. The oldest Chilean film that survives.',
 'JaffaGateJerusalem1897':'A crowd passing through a city gate in 1897.',
 'silent-danseuses-cambodgiennes-du-roi-norodom':'Court dancers perform outdoors.',
 '1911-kinemacolor-nubia-wadi-halfa-and-the-second-cataract':'The Nile and its banks in early natural colour.',
 'trip-to-brazil-charles-urban-ing-1910':'Emigrants on an ocean liner from Genoa to Rio.',
 'SteelASy1936':'Ore becomes molten steel, then rails, wire and beams.',
 'MasterHa1936':'Foundry workers and toolmakers in a car factory, cut to an orchestra.',
 '74PrinciplesOfElectroMagnetismParts1and2':'Iron filings and drawn field lines show how magnets and coils work.',
 'SoundWavesAn':'What sound is, and how instruments make it.',
 'gov.dod.dimoc.25029':'From the first photographs of a running horse to high-speed cameras.',
 'Skylab-SpaceStationI':'The first American space station and the crews who lived in it.',
 'CaseofSp1940':'A man wishes all springs away, and a cartoon sprite grants the wish.',
 'Hired1940':'A sales manager learns how to train a new salesman.',
 'OutofThi1954':'An angel and a devil argue over a bread salesman.',
 'HomeEcon1951':'Students choose home economics at college in 1951.',
 'BrazilGe1942':'How a big Brazilian newspaper is made each day.',
 'GraciasA1944':'A thank-you film about the goods Latin America supplied in the 1940s.',
 'TheGrainThatBuiltAHemisphere':'The story of corn, from wild grass to farms across the Americas.',
 'SomewhereInDreamland_24':'Two poor children dream of a land made of sweets and toys.',
 'the_cobweb_hotel':'A spider runs a hotel for flies, and the guests fight back.',
 'Dancing_On_The_Moon_1935':'Animal couples take a rocket to the moon for their honeymoon.',
 'Christmas_Comes_But_Once_A_Year_1936':'An inventor turns kitchen things into toys for the children of an orphanage.',
 'BalloonLand_450':'A town of balloon people is attacked by the Pincushion Man.',
 'JackFrost_':'A bear cub who will not hibernate runs away into the winter.',
 'The_Sunshine_Makers_1935':'Cheerful gnomes bottle sunshine and share it with their gloomy neighbours.',
 '24.-to-spring-1936':'Gnomes under the ground mine the colours for spring.',
 'the-dover-boys-at-pimento-university':'Three college brothers rescue their fiancée from a villain, with great style.',
 'his_girl_friday':'A newspaper editor tries to stop a star reporter from quitting, at top speed.',
 'little_princess':'A girl at a London boarding school loses everything and keeps believing her father will return.',
 'my_favorite_brunette':'A baby photographer is mistaken for a detective.',
 'TheFlyingDeuces':'Two friends join the Foreign Legion to forget a heartbreak.',
 'meet_john_doe_ipod':'A reporter invents a letter from a desperate man, then has to find someone to play the part.',
 'The_Killer_Shrews':'Giant shrews, played by dogs in costume, trap people on an island.',
 'giant_gila_monster':'A giant lizard troubles a small town of hot-rod teenagers.',
 'Phantom_Planet':'An astronaut lands on an asteroid of tiny people and shrinks to their size.',
 'plan-9-from-outer-space':'Aliens raise the dead, with flying saucers on strings.',
 'Killers_from_space':'A scientist is taken by aliens with ping-pong-ball eyes.',
 'Phantom_From_Space':'Investigators chase an invisible visitor in a spacesuit.',
 'The_Little_Shop_of_Horrors.mpeg':'A florist’s helper raises a plant that keeps asking to be fed.',
 '1929-days-of-youth':'Two students like the same girl and follow her on a ski trip. The earliest Ozu film that survives.',
 'peopleOnSundaymenschenAmSonntag1930':'Five Berliners, played by themselves, spend a Sunday at the lake.',
 'Irwin-RiceKiss':'Two stage actors kiss. It caused a scandal in 1896.',
 'LeMonstre':'A magician makes a skeleton dance and grow.',
 'LeChaudronInfernal':'Demons stir a cauldron and ghosts rise out of it.',
 'ThomasEdisonHorseDrawnFireEngines':'Fire engines gallop past the camera.',
 'star_theatre_1901':'A theatre is taken down in two minutes by time-lapse, then put back up.',
 'SF125':'An express train rushes past a track crew.',
 'LaFlammeMerveilleuse':'A magician conjures with a flame.',
 'dance1895':'A dancer swirls a wide skirt.',
 '11-arrival-of-a-train-at-la-ciotat':'A train pulls into a station. Among the first films ever shown.',
 'LaSortieDeLUsineLumireLyon':'Workers leave a factory at the end of the day. The first film the Lumières showed.',
 'CEP_00_002':'Skaters on a frozen pond in a city park.',
 'CEP00089':'A moving train snatches a mail bag from a hook.',
 'LhommeOrchestre':'One performer becomes a whole band of seven.',
 'CEP00090':'Trolley cars passing on a city street.'};
function mvShown(){const used=new Set(MV_GROUPS.flatMap(g=>g[3])),G=MV_GROUPS.map(([id,name,about,from])=>({id,name,about,from,films:from.flatMap(k=>(MV_SHELVES.find(q=>q.id===k)||{films:[]}).films)})).filter(g=>g.films.length);
 const sc={id:'scorable',name:'Scorable films',about:'Silent films you can score. Tap the kalimba on the shelf, choose one of these and press Record.',films:[...new Map(mvKalimbaFilms().flatMap(q=>q.films).map(f=>[f.id,f])).values()]};
 return G.concat(MV_SHELVES.filter(q=>!used.has(q.id)),MV_MORE,sc,MV_MINE);} // a collection that is in no shelf yet shows under its own name
/* choosing a film: a tap on the reels, the tapes or the discs opens that shelf's list */
let mvPickEl=null,mvLast=MV_SHELVES[0];
function mvPickClose(){if(mvPickEl){mvPickEl.remove();mvPickEl=null;}}
function mvChoose(f){mvPickClose();mvStillCh=null;const v=mvEl.querySelector('video');mvFilm=f;if(f.chan==null){mvChanLeave();mvChan=null;clearTimeout(mvDigitT);mvDigits='';} /* something from the library or the shelves: no channel is on, and it stays off when the film ends (Jackie, Dec 2: "Stay off"); a channel number half typed on the remote is dropped too, so it cannot tune in over the film a moment later */if(mvRemEl)setTimeout(mvRemShow,50);
 const start=()=>{try{v.pause();}catch(e){}mvEl.dataset.paused='';mvSet('closed');mvPlay();};
 if(mvState==='closed')start();else{v.pause();mvCurtains(false,start);}} // a film already showing: the curtains close on it first
/* YOUR FILMS (Jackie, Nov 27: "when it records we can elect to add it to our own film library section with a custom title card").
   The film menu's last tab lists the films you have played a soundtrack for on the Kalimbasizer, each under the title you gave it,
   with how long it is and how much room it takes. Choosing one plays the film with your sound, after its title card. Remove takes
   one off this device. All of them together are held to SCORES_MAX (js/scores.js), and the films themselves are never stored. */
const MV_MINE={id:'mine',name:'Locally scored films',pic:'movieroom/acc_reel.png',about:'Films that you or a friend scored, kept on this device.',films:[]},MV_CARDS=[['#1C1C1B','#FBF8F1'],['#F2B8A2','#1C1C1B'],['#BFD8B8','#1C1C1B'],['#C9C3E6','#1C1C1B']];
let mvCardNext=null,mvCardT=0;
const mvFilmByKey=k=>{k=scoreFilmKey(k);for(const sh of MV_SHELVES.concat(MV_MORE))for(const f of sh.films)if(scoreKey(f)===k)return f;return null;};
const mvClock=d=>Math.floor(d/60)+':'+String(Math.floor(d%60)).padStart(2,'0');
function mvCardShow(){const c=mvEl&&mvEl.querySelector('.mvcard'),q=mvCardNext;mvCardNext=null;if(!c||!q||!mvFilm||scoreKey(mvFilm)!==scoreFilmKey(q.key))return;const col=MV_CARDS[q.card]||MV_CARDS[0];
 c.style.background=col[0];c.style.color=col[1];c.innerHTML='<b></b><span></span>';c.querySelector('b').textContent=q.film;c.querySelector('span').textContent=q.by?'scored by '+q.by:''; /* no title for the soundtrack itself (Jackie, Nov 27: "No song title, it's just the score"): the card reads like the film's own, with who scored it */ /* the film's own title is the biggest thing on the card (Jackie, Nov 27: "the title of the movie has to be bigger than anything"); the name you gave your soundtrack and who scored it go under it */ /* Jackie, Nov 27: the card "shouldn't say played by or played on the kalimbasizer, instead it should say scored by and then whatever the player's chosen name is"; with no name given, that part is left off */c.hidden=false;clearTimeout(mvCardT);mvCardT=setTimeout(()=>{c.hidden=true;},3500);}
/* Share hands the soundtrack's file to the phone's own share sheet (messages, mail, AirDrop, whatever is there); where there is no
   share sheet it is saved as a download. Adding one reads a file someone sent: it must be for a film in this collection and fit. */
function mvShare(k){scoreFile(k).then(file=>{if(!file)return;if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:file.name}).catch(()=>{});return;}
 const u=URL.createObjectURL(file),a=document.createElement('a');a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);mvNote('Saved as a file you can send.');}).catch(()=>mvNote('It could not be shared.',true));}
function mvAddFile(file){return scoreFromFile(file).then(rec=>{if(!mvFilmByKey(rec.key)){mvNote('That soundtrack is for a film that is not in this collection.',true);return;}
 return scoreAdd(rec).then(()=>mvScoresLoad()).then(()=>{mvNote('Added '+rec.film+(rec.by?', scored by '+rec.by:'')+'.');mvPickMine();});}).catch(e=>mvNote(e&&e.message==='full'?'Locally scored films is full. Remove one first.':'That file is not a soundtrack.',true));}
function mvPickMine(){scoreList().then(L=>{if(!mvPickEl)return;const box=mvPickEl.querySelector('.mvmine');if(!box)return;const used=L.reduce((n,q)=>n+q.size,0);
 box.innerHTML=(L.length?L.map((q,i)=>'<div class="mvminerow"><button type="button" class="mvpfilm" data-i="'+i+'"><b></b><span></span></button><button type="button" class="mvrbtn mvmines" data-i="'+i+'">📤 Share</button><button type="button" class="mvrbtn mvminex" data-i="'+i+'">🗑️ Remove</button></div>').join(''):'<p>Nothing here yet. Tap the kalimba on the shelf, choose a film, and press Record.</p>')+'<button type="button" class="mvrbtn mvmineadd">📥 Add a soundtrack someone sent you</button><input type="file" class="mvminefile" hidden><p class="mvmineuse">Using '+scoreSize(used)+' of '+scoreSize(SCORES_MAX)+'.</p>';
 box.querySelectorAll('.mvmines').forEach(b=>b.onclick=()=>mvShare(L[+b.dataset.i].key));const fi=box.querySelector('.mvminefile');box.querySelector('.mvmineadd').onclick=()=>fi.click();fi.onchange=()=>{if(fi.files&&fi.files[0])mvAddFile(fi.files[0]);};
 box.querySelectorAll('.mvpfilm').forEach(b=>{const q=L[+b.dataset.i],f=mvFilmByKey(q.key);b.querySelector('b').textContent=q.film;b.querySelector('span').textContent=(q.by?'scored by '+q.by+' · ':'')+mvClock(q.dur)+(q.parts>1?' · '+q.parts+' parts':'')+' · '+scoreSize(q.size);b.disabled=!f;b.onclick=()=>{mvMode='mine';mvScorePick=q.key;mvCardNext=q;mvChoose(f);};});
 box.querySelectorAll('.mvminex').forEach(b=>b.onclick=()=>{const q=L[+b.dataset.i];scoreDropKey(q.key).then(()=>{if(mvScoreKey===q.key){mvScoreStop();mvScoreKey='';}return mvScoresLoad();}).then(()=>{mvNote('Removed from Locally scored films.');mvPickMine();});});});}
function mvPick(sh){if(!mvEl)return;mvPickClose();sfx('tick');sh=sh||mvLast;const seen=mvSeen(),sibs=mvShown();sh=sibs.find(q=>q.id===sh.id)||sibs.find(q=>q.from&&q.from.includes(sh.id))||sibs[0];mvLast=sh; /* one menu for the whole collection, whichever film thing was tapped (Jackie, Nov 27: "maybe we need all those movie clicks to lead to the same menu"); it opens on the collection you last looked at */mvPickEl=document.createElement('div');mvPickEl.className='screen mvpick';
 /* THE FILM LIBRARY'S OWN PAGE (Jackie, Nov 27: "in the film library i want it to say film library at the top and clearly organize the
    library so the ui and menu are compelling and clean"). A title bar that says Film library, with tonight's film on its right;
    under it the collections in one column down the left, each with how many films it holds, and the chosen collection's films on
    the right. It had been a picture of a reel beside a row of wrapping tabs with the collection's name as the only heading. */
 mvPickEl.innerHTML='<div class="mvpbox mvlib"><div class="mvlibhead"><h1>Film library</h1></div><div class="mvlibbody">'+
  '<div class="mvptabs">'+sibs.map(q=>'<button type="button" class="mvptab'+(q===sh?' on':'')+'" data-id="'+q.id+'" data-n="'+q.films.length+'">'+q.name+'</button>').join('')+'</div>'+
  '<div class="mvplist"><h2>'+sh.name+'</h2><p>'+sh.about+'</p>'+(sh===MV_MINE?'<div class="mvmine"></div>':'')+
  sh.films.map((f,i)=>'<button type="button" class="mvpfilm" data-i="'+i+'"><b>'+f.t+'</b><span>'+f.by+' · '+f.len+(seen.includes(f.id)?' · seen':'')+'</span>'+(MV_ABOUT[f.id]?'<i>'+MV_ABOUT[f.id]+'</i>':'')+'</button>').join('')+'</div></div><button type="button" class="mvpx" aria-label="Close">×</button></div>';
 mvPickEl.querySelectorAll('.mvpfilm').forEach(b=>b.onclick=()=>{mvMode='film';mvChoose(sh.films[+b.dataset.i]);});mvPickEl.querySelector('.mvpx').onclick=mvPickClose;/* no "Tonight's film" button (Jackie, Nov 27: "I don't want a 'tonight's film' either") */mvPickEl.querySelectorAll('.mvptab').forEach(b=>b.onclick=()=>mvPick(sibs.find(q=>q.id===b.dataset.id)));if(sh===MV_MINE)mvPickMine();
 mvPickEl.onclick=e=>{if(e.target===mvPickEl)mvPickClose();};ui.appendChild(mvPickEl);}
/* WALKING OVER (Jackie, Dec 2: "We also need a loading screen for the movie room", "Maybe it should say like walking over", then
   "I think the walking over cover should last like 2 seconds"). Each time the movie room is opened a cover in the look of the
   game's own loading screen says "Walking over" for two seconds. If the room's pictures are still being fetched after that it
   stays until they are in, eight seconds at most. */
const MV_WALK_MS=2000;
function mvLoadCover(){if(!mvEl)return;const el=mvEl,ims=[...el.querySelectorAll('img')].filter(i=>i.getAttribute('src')&&!i.hidden&&!(i.complete&&i.naturalWidth));
 const c=document.createElement('div');c.className='mvload';c.setAttribute('role','status');c.innerHTML='<i class="ostars"></i><i class="ostars o2"></i><div class="open tsscreen"><img class="osprout" src="seedling_sprout1.png" alt=""><h1>Movie Room</h1><p>Walking over<span class="ldots"><i>.</i><i>.</i><i>.</i></span></p></div>';el.appendChild(c);
 let left=ims.length,timeUp=false;const done=()=>{if(c.parentNode)c.remove();},one=()=>{if(--left<=0&&timeUp)done();};ims.forEach(i=>{i.addEventListener('load',one,{once:true});i.addEventListener('error',one,{once:true});});setTimeout(()=>{timeUp=true;if(left<=0)done();},MV_WALK_MS);setTimeout(done,8000);}
function openMovieRoom(){
 if(mvEl)return;
 mvEl=document.createElement('div');mvEl.className='screen movieroom';mvTouchAt=Date.now();mvEl.addEventListener('pointerdown',()=>{mvTouchAt=Date.now();},true);
 mvEl.innerHTML='<div class="mvstage"><video playsinline preload="none" style="'+mvPct(MV.screen)+'"></video><div class="mvcard" hidden style="'+mvPct(MV.screen)+'"></div><div class="mvchb" hidden style="'+mvPct(MV.screen)+'"></div><div class="mvstand" hidden style="'+mvPct(MV.screen)+'"><i></i><b>STAY TUNED</b><span></span></div>'+'<div class="mvtix" hidden style="'+mvPct(MV.screen)+'"><div class="mvstub"><i>🎟️ ADMIT ONE</i><span>Watch this film to the end to collect its ticket.</span></div></div>'+
  '<img class="mvroom" src="movieroom/room.png" alt="" draggable="false"><img class="mvroomtint" src="movieroom/room_curtains.png" alt="" draggable="false" hidden><img class="mvcurtain mvcurtL" src="movieroom/curtain_closed.png" alt="" draggable="false" style="'+mvPct(MV.curtain)+'"><img class="mvcurtain mvcurtR" src="movieroom/curtain_closed.png" alt="" draggable="false" style="'+mvPct(MV.curtain)+'"><img class="mvcurtain mvcurtint mvcurtL" src="movieroom/curtain_cloth.png" alt="" draggable="false" style="'+mvPct(MV.curtain)+'"><img class="mvcurtain mvcurtint mvcurtR" src="movieroom/curtain_cloth.png" alt="" draggable="false" style="'+mvPct(MV.curtain)+'">'+
  '<canvas class="mvseats" width="'+MV.W+'" height="'+MV.H+'" hidden></canvas>'+'<canvas class="mvfx" width="'+MV.W+'" height="'+MV.H+'"></canvas>'+'<canvas class="mvlights" width="'+MV.W+'" height="100"></canvas>'+
  '<button type="button" class="mvtap" aria-label="Open or close the curtains" style="'+mvPct(MV.curtain)+'"></button>'+
  MV_SHELVES.map((sh,i)=>(sh.at||[]).map(r=>'<button type="button" class="mvhot" data-shelf="'+i+'" aria-label="'+sh.name+'" style="'+mvPct(r)+'"></button>').join('')).join('')+
  '<img class="mvover mvsconce" src="movieroom/sconce_l_lit.png" alt="" draggable="false" style="'+mvPct({x:0,y:100,w:106,h:200})+'"><img class="mvover mvsconce" src="movieroom/sconce_r_lit.png" alt="" draggable="false" style="'+mvPct({x:1564,y:100,w:106,h:200})+'">'+
  '<i class="mvknobtick"></i>'+
  '<button type="button" class="mvhot mvknob" aria-label="Room lights" style="'+mvPct(MV_KNOB_TAP)+'"></button>'+MV_LAMPS.map(r=>'<button type="button" class="mvhot mvlamp" aria-label="Room lights" style="'+mvPct(r)+'"></button>').join('')+
  '<button type="button" class="mvhot mvamp" aria-label="Receiver: sound on or off" style="'+mvPct(MV_AMP)+'"></button>'+
  '<button type="button" class="mvhot mvremote" aria-label="The remote" style="'+mvPct(MV_REMOTE)+'"></button>'+
  '<img class="mvcat" alt="The cat" draggable="false" hidden>'+
  '<div class="mvnote" hidden></div><button type="button" class="mvback" aria-label="Go to another room">🚪 Rooms</button></div>';
 const v=mvEl.querySelector('video');v.addEventListener('ended',mvEnd);['loadstart','waiting','stalled','playing','canplay','pause','emptied','error'].forEach(ev=>v.addEventListener(ev,()=>mvStand(ev)));['play','pause','seeked','ended'].forEach(ev=>v.addEventListener(ev,()=>mvSoundApply()));['play','pause'].forEach(ev=>v.addEventListener(ev,()=>mvRemShow()));v.addEventListener('timeupdate',mvScoreTick);v.addEventListener('timeupdate',mvInterCheck);v.addEventListener('error',()=>{if(v.getAttribute('src'))mvTrouble('The film could not be reached. It needs a connection.');});v.addEventListener('playing',mvTroubleOver);
 mvEl.querySelector('.mvtap').onclick=mvScreen;mvEl.querySelector('.mvremote').onclick=mvRemote;mvEl.querySelector('.mvknob').onclick=mvLightStep;mvEl.querySelectorAll('.mvlamp').forEach(b=>b.onclick=mvLightStep);mvEl.querySelector('.mvamp').onclick=mvSoundStep;mvEl.querySelectorAll('.mvhot[data-shelf]').forEach(b=>b.onclick=()=>mvPick());mvEl.querySelector('.mvback').onclick=openRooms;
 mvEl.querySelector('.mvcat').onclick=mvCatTap;ui.appendChild(mvEl);mvLoadCover();mvSet('closed');mvCurtApply();mvBlanketApply();mvSoundApply();mvCatEnter();mvThingsWire();mvLightApply();mvScoresLoad();mvDecorShow();mvLightsDraw();MV_TOP_MASK.complete||MV_TOP_MASK.addEventListener('load',mvLightsDraw,{once:true});clearInterval(mvLightsT);mvLightsT=setInterval(mvLightsDraw,LIGHTS_TWINK);}
function closeMovieRoom(){if(!mvEl)return;mvStillCh=null;mvBegun=null;mvTixFor=null;clearTimeout(mvTixT);clearInterval(mvLightsT);if(mvInter){clearTimeout(mvInter.t);mvLight=mvInter.light;mvInter=null;}clearTimeout(mvPopT);clearTimeout(mvPopFlyT);mvPopFly=null;mvRemEl=null;mvChan=null;clearTimeout(mvStandT);mvStandT=0;clearTimeout(mvStandHoldT);mvStandHoldT=0;mvStandGo=false;clearInterval(mvGuideT);clearTimeout(mvDigitT);mvDigits='';mvPopping=null;mvHeld=null;mvFx=[];mvWho=[];mvScoreStop();closeKalimba();mvTvClose();mvSweepT.forEach(clearTimeout);mvSweepT=[];mvPickClose();mvTrayClose();clearTimeout(mvCatT);mvCat=null;clearTimeout(mvTimer);const v=mvEl.querySelector('video');try{v.pause();v.removeAttribute('src');v.load();}catch(e){}mvEl.remove();mvEl=null;mvState='closed';}
/* LEAVING A ROOM (Jackie, Nov 26: "Maybe somewhere in each room there's a leave button basically and you can then choose a room from a
   screen"). Each room has a Leave button; it opens a screen with a picture of every room, and a tap on one takes you there. Pausing a
   film is left to the film: leaving the movie room stops it. */
const ROOMS=[{id:'main',name:'The study room',pic:'movieroom/thumb_main.png'},{id:'movie',name:'The movie room',pic:'movieroom/thumb_movie.png'}];
let roomsEl=null;
function roomNow(){return movieRoomOpen()?'movie':'main';}
function closeRooms(){if(roomsEl){roomsEl.remove();roomsEl=null;}}
/* THE RADIO GOES OFF WHEN YOU LEAVE ITS ROOM (Jackie, Dec 2: "The radio keeps playing after you move to another room. Have it
   automatically turn off."). It is the study's radio, so going to any other room switches it off, and its panel is closed. It stays
   off when you come back, until you turn it on. */
function goRoom(id){closeRooms();if(id===roomNow())return;if(roomNow()==='main'&&typeof radio!=='undefined'){radio.hold=false;if(typeof radioPanelClose==='function')radioPanelClose();if(radio.on)radioOff(false);}if(id==='movie')openMovieRoom();else closeMovieRoom();sfx('paper');}
function openRooms(){
 if(roomsEl)return;const v=mvEl&&mvEl.querySelector('video');if(v&&!v.paused){v.pause();mvEl.dataset.paused='1';}
 roomsEl=document.createElement('div');roomsEl.className='screen rooms';const here=roomNow();
 roomsEl.innerHTML='<h2 class="rmtitle">Where would you like to go?</h2><div class="rmrow">'+ROOMS.map(r=>'<button type="button" class="rmcard" data-id="'+r.id+'"><img src="'+r.pic+'" alt="" draggable="false"><span>'+r.name+(r.id===here?' (you are here)':'')+'</span></button>').join('')+'</div>';
 roomsEl.querySelectorAll('.rmcard').forEach(b=>b.onclick=()=>goRoom(b.dataset.id));ui.appendChild(roomsEl);}
document.getElementById('leaveBtn').addEventListener('click',e=>{e.stopPropagation();openRooms();});

;/* ======== js/decor.js ======== */
'use strict';
/* HOLIDAY DECORATIONS (Jackie, Nov 25). They are kept in the cupboard at the bottom of the right bookcase: open it, choose
   Decorations, and pick what to decorate for. Any set can go up on any day, one at a time, and it is remembered.
   After a first round of art that had no fixed places, Jackie had it started over: "we start over completely with decorations with a
   fresh prompt and all new categories based on fit", for four spaces: "Desk, window hanging, shelves, and floor where pumpkin is".
   Every occasion has one thing for each (art_src/decor/, cut and sized by tools/decor_build.py into decor/<id>_<space>.png):
     w  the window: a garland with little lights, hung across the top of the window, in front of the glass and behind the curtains
     s  the shelf: a small upright thing in the cubby of the left bookcase, in the framed cat's place (the frame is put away meanwhile)
     d  the desk: a low, wide thing between the radio and the desk lamp (drawn, but not put up: see DECOR_USE)
     f  the floor: a large thing on the crate, or in the front corner while the bassinet is out. Autumn's is the pumpkin and
        Christmas's is the tree, which rock and sway when tapped (js/seasonal.js)
   The garland's lights blink now and then. Nothing else here can be tapped or played with: several of these things are sacred to
   the people who keep the day, so they are shown plainly. */
/* SECOND ROUND (Jackie, Nov 27: "let's start completely over with decorations and string lights", after "maybe get chat to make a
   beach ball? and then rethink everything in that way -- like things that indicate a season or holiday or fun event", and
   "WHEN WE ARE CONSIDERING DECORATIONS WE SHOULD CONSIDER MORE REASONS TO DECORATE THAN HOLIDAYS"). The thirty sets are gone.
   A set is now one object standing on the floor (decor/t_<id>.png, cut by tools/decor2_build.py), chosen from four
   groups, with a garland for the window (decor/g_<id>.png; see DECOR_GARLAND below). Nothing goes in the bookcase cubby any more, so the
   framed cat stays where it is. The big pumpkin and the big tree, which rock and sway when tapped (js/seasonal.js), are kept as
   two more things to put out. Names follow reports/Respectful seasonal and holiday decor.md: a holiday's object is listed under
   the holiday's own name. */
const DECOR_GROUPS=[['Seasons and weather',[['boots','Rain boots'],['beachball','Beach ball'],['leaves','Raked leaves'],['sledge','Sledge'],['umbrellas','Umbrella stand'],['stormlamp','Storm lantern'],['fan','Fan'],['pinwheels','Pinwheels'],
  ['moonlamp','Moon lamp'],['seedlings','Seedlings'],['squash','Pumpkins and squash'],['pumpkin','The big pumpkin'],['sunflower','Sunflower'],['firewood','Firewood'],['sandbucket','Sand bucket'],['picnic','Picnic']]],
 ['Home and hobbies',[['present','A birthday'],['newhome','New home'],['trophy','A win'],['sickday','Sick day'],['catbox','A box for the cat'],['backpack','Back to school'],['movienight','Movie night'],['fort','Blanket fort'],
  ['boardgame','Game night'],['teatray','Tea'],['ballgame','Game day'],['crafts','Crafts'],['books','Reading day'],['mop','Cleaning day']]],
 ['Holidays, January to July',[['newyear','New Year'],['kumquat','Lunar New Year'],['valentine','Valentine’s Day'],['peach','Peach blossom'],['holi','Holi'],['hyacinth','Nowruz'],['eggtree','Easter'],['waterjar','Songkran'],
  ['eidlantern','Eid'],['irises','Children’s Day'],['lotus','Vesak'],['hibiscus','Juneteenth'],['midsummer','Midsummer'],['pride','Pride'],['tanabata','Tanabata'],['morningglory','Summer festival']]],
 ['Holidays, August to December',[['pampas','Mid-Autumn'],['bojagi','Chuseok'],['rangoli','Diwali'],['jackolantern','Halloween'],['marigolds','Day of the Dead'],['dreidel','Hanukkah'],['winterlantern','Winter lights'],['smalltree','Christmas'],['tree','The big tree'],
  ['kwanzaa','Kwanzaa'],['applepie','Harvest'],['snowglobe','Snow globe'],['poinsettia','Poinsettia'],['presents','Presents'],['paperlantern','Paper lantern'],['mandarins','Mandarins'],['skates','Ice skates']]]];
/* Jackie, seeing the cut sheet, Nov 27: "no telescope, guitar, globe". Those three are out of the list and their pictures are not kept.
   Two pieces were first held back, the morning glory (its bamboo frame ends in two small crosses) and the moon garland (a star
   beside each crescent); asked about them she said "all are fine", so both are in. */
/* SETS, NOT SEPARATE PICKS (Jackie, Nov 27, after a first build where the garland had its own list: "No I don't want them separate, I
   want sets lol"). Every decoration is a set again: its thing for the floor and the garland that goes with it, put out and put
   away together by one choice. Thirteen garlands serve the sixty-two sets, so related sets share one. */
const DECOR_GARLAND={boots:'rain',beachball:'citrus',leaves:'leaves',sledge:'snow',umbrellas:'rain',stormlamp:'rain',fan:'citrus',pinwheels:'bunting',moonlamp:'moons',seedlings:'blossom',squash:'leaves',pumpkin:'leaves',sunflower:'citrus',firewood:'evergreen',sandbucket:'citrus',picnic:'citrus',
 present:'bunting',newhome:'bunting',trophy:'bunting',sickday:'hearts',catbox:'hearts',backpack:'leaves',movienight:'lanterns',fort:'lanterns',boardgame:'bunting',teatray:'blossom',ballgame:'bunting',crafts:'blossom',books:'leaves',mop:'citrus',
 newyear:'bunting',kumquat:'lanterns',valentine:'hearts',peach:'blossom',holi:'blossom',hyacinth:'blossom',eggtree:'eggs',waterjar:'blossom',eidlantern:'lanterns',irises:'blossom',lotus:'lanterns',hibiscus:'bunting',midsummer:'blossom',pride:'pennants',tanabata:'lanterns',morningglory:'lanterns',
 pampas:'moons',bojagi:'leaves',rangoli:'marigold',jackolantern:'bats',marigolds:'marigold',dreidel:'snow',winterlantern:'evergreen',smalltree:'evergreen',tree:'evergreen',kwanzaa:'snow',applepie:'leaves',snowglobe:'snow',poinsettia:'evergreen',presents:'bunting',paperlantern:'lanterns',mandarins:'lanterns',skates:'snow'};
const DECOR_SETS=[].concat(...DECOR_GROUPS.map(([group,L])=>L.map(([id,name])=>({id,name,group,garland:DECOR_GARLAND[id],floor:id==='pumpkin'||id==='tree'?id:'t_'+id}))));
const GARLAND_KINDS=[['blossom','Blossom'],['citrus','Orange and lemon'],['leaves','Autumn leaves'],['snow','Snowflakes'],['rain','Rain and clouds'],['moons','Moons'],['hearts','Hearts'],['eggs','Painted eggs'],['bats','Bats'],['evergreen','Evergreen and bows'],['marigold','Marigolds'],['pennants','Rainbow pennants'],['lanterns','Paper lanterns'],['bunting','Birthday bunting']];
const DECOR_IMG={};for(const s of DECOR_SETS)if(s.floor[1]==='_')DECOR_IMG[s.floor]=img('decor/'+s.floor+'.png');for(const [id] of GARLAND_KINDS)DECOR_IMG['g_'+id]=img('decor/g_'+id+'.png');
// what a save from the thirty old sets turns into: the nearest new set
const DECOR_OLD={lny:'kumquat',hina:'peach',nowruz:'hyacinth',blossom:'peach',easter:'eggtree',songkran:'waterjar',eid:'eidlantern',kodomo:'irises',vesak:'lotus',juneteenth:'hibiscus',obon:'',autumn:'pumpkin',midautumn:'pampas',chuseok:'bojagi',diwali:'rangoli',halloween:'jackolantern',muertos:'marigolds',harvest:'applepie',advent:'winterlantern',hanukkah:'dreidel',solstice:'snowglobe',christmas:'tree',birthday:'present'};
function decorOld(k){const o=DECOR_OLD[st[k]];if(o!==undefined)st[k]=o||null;}
function decorNow(){decorOld('decor');return DECOR_SETS.find(s=>s.id===st.decor)||null;}
function decorOffered(){return DECOR_SETS;}
function decorBoxes(){return [];} // nothing stands on the shelf or the desk in this round
// what stands on the floor spot: 'pumpkin', 'tree' or the name of a decoration picture (drawn by js/seasonal.js)
function decorFloor(){const s=decorNow();return s?s.floor:null;}
function decorInCubby(){return false;} // the framed cat keeps its place
function drawDecor(){}
function garlandNow(){const d=decorNow();return d?d.garland:'';} // the garland of the set that is out
// the garland's little lights blink now and then (Jackie: "1 light animation for every occasion"): every 6 to 16 seconds they go dim and
// bright three times, a frame swap between the garland's two pictures. Not with reduced motion.
const LIGHTS_GAP=[6000,16000],LIGHTS_STEP=160;let lightsAt=0;
function lightsDim(){const now=performance.now();if(!lightsAt)lightsAt=now+rnd(LIGHTS_GAP[0],LIGHTS_GAP[1]);if(now<lightsAt)return false;const k=Math.floor((now-lightsAt)/LIGHTS_STEP);if(k>=6){lightsAt=now+rnd(LIGHTS_GAP[0],LIGHTS_GAP[1]);return false;}return k%2===0;}
/* INSIDE THE WINDOW (Jackie: "garland and stuff should go behind the curtains, but in front of the windows ... they're like inside").
   The garland is drawn only through the shape of the window's opening between the open curtains (decor/winmask.png), and before the
   closed curtains are drawn, so cloth always covers it. */
const WIN_AT={x:240,y:118,cx:444,top:150,lx:444,ly:560},WIN_MASK=img('decor/winmask.png');
/* STRING LIGHTS ALONG THE TOP OF THE WALL (Jackie, Nov 26: "we could have string lights all the way across the top very small";
   asked which, "Across"). One strand runs the width of the room just under the ceiling, drawn only through the bare wallpaper there
   (decor/topmask.png), so it passes behind the hanging plants and covers nothing. It replaces the garland that hung on the
   right-hand wall; the occasion's garland stays in the window. Her sheet has six strands, each drawn lit and dark
   (tools/lights_build.py): warm white on ordinary days, and one of the others while the room is decorated for an occasion.
   While lit, two bulbs at a time show their dark picture for a
   moment, a twinkle made of whole frame swaps; with reduced motion they hold still. */
const WALL_AT={x:1040,y:34,cx:1240,top:40},WALL_MASK=img('decor/wallmask.png'); // the right-hand wall's shape, kept for anything hung there later
const LIGHTS_AT={x:35,y:38},TOP_AT={x:0,y:30},TOP_MASK=img('decor/topmask.png'),LIGHTS_TWINK=1700,LIGHTS_OUT=2;
const LIGHTS_KINDS_IDS=['warm','blossom','sunshine','leaves','snow','rainbow','redgold','orange','bluewhite','lantern'],LIGHTS_OLD={multi:'rainbow',star:'warm',pastel:'blossom',ember:'orange'}; /* the second sheet's ten strands (Jackie, Nov 27); a save that names one of the first six gets the nearest of these */
const LIGHTS_IMG={};let LIGHTS_META=null;LIGHTS_KINDS_IDS.forEach(n=>{LIGHTS_IMG[n+'_on']=img('decor/lights_'+n+'_on.png');LIGHTS_IMG[n+'_off']=img('decor/lights_'+n+'_off.png');});
fetch('decor/lights.json').then(r=>r.json()).then(j=>{LIGHTS_META=j;}).catch(()=>{});
const lightsCv=document.createElement('canvas');
const LIGHTS_KINDS=[['warm','Warm white'],['blossom','Blossom'],['sunshine','Sunshine'],['leaves','Falling leaves'],['snow','Snow day'],['rainbow','Rainbow'],['redgold','Red and gold'],['orange','Orange and purple'],['bluewhite','Blue and white'],['lantern','Paper lanterns']];
/* SEASONS AND HOLIDAYS (Jackie, Nov 27: "for the string lights choose seasonal for the general seasonal choice and then break up the
   decoration categories into seasonal (spring summer fall winter), and then specific holidays"). Four of the thirty sets are the
   seasons' own; the rest are holidays. The lights' "Seasonal" choice goes with whatever is up, and with the time of year when
   nothing is: pastel in spring, many colours in summer, orange and purple in autumn, gold stars in winter. */
/* STRING LIGHTS ARE NOT PART OF A SET (Jackie, Nov 27: "string lights aren't included in decoration packages"). Putting decorations out never changes the strand. "Seasonal" goes by the time of year alone: blossom in spring, sunshine in summer, falling leaves in autumn, snow day in winter. */
const LIGHTS_SEASON={spring:'blossom',summer:'sunshine',autumn:'leaves',winter:'snow'};
function lightsAuto(){return LIGHTS_SEASON[typeof seasonNow==='function'?seasonNow():'winter']||'warm';}
function lightsStrand(){if(LIGHTS_OLD[st.lightsKind])st.lightsKind=LIGHTS_OLD[st.lightsKind];if(st.lightsKind&&LIGHTS_IMG[st.lightsKind+'_on'])return st.lightsKind;return lightsAuto();} // a strand you chose yourself stays up; otherwise it follows the decorations
function lightsPick(id){st.lightsKind=id||'';if(st.noLights)st.noLights=false;st.lightsDark=false;sfx('chime');const n=(LIGHTS_KINDS.find(q=>q[0]===id)||[])[1];tell(n?'The string lights are '+n.toLowerCase()+'.':'The string lights follow the season.',{kind:'info',key:'decor',now:true});save();}
/* Always lit, day and night, unless you turn them off by tapping them; tap again and they are lit again (Jackie, Nov 27: "I want the
   string lights to always be lit up and twinkles here and there or you can turn them off i guess if you click them"). Off, the
   strand hangs dark; taking it down altogether is still in the cupboard. */
const LIGHTS_TAP={x:250,y:36,w:1170,h:60}; // the stretch of strand between the two hanging plants
function lightsLit(){return !st.lightsDark;}
function lightsTap(){st.lightsDark=!st.lightsDark;sfx('tick');tell(st.lightsDark?'The string lights are off.':'The string lights are on.',{kind:'info',key:'decor',now:true});save();}
function lightsOut(n){if(n&&typeof tantrumWild==='function'&&tantrumWild()){const k=Math.floor(performance.now()/170),out=[];let h=(k*2654435761)>>>0;for(let i=0;i<Math.ceil(n/2);i++){h=(Math.imul(h^(h>>>15),2246822519)+i*374761393)>>>0;out.push(h%n);}return out;} /* in a tantrum half the bulbs go dark, different ones every instant */
  // which bulbs are dark this moment: a few, chosen afresh every LIGHTS_TWINK ms, the same ones for the whole of that time
 if((typeof tsCalm==='function'&&tsCalm())||!n)return [];const k=Math.floor(performance.now()/LIGHTS_TWINK),out=[];let h=(k*2654435761)>>>0;
 for(let i=0;i<LIGHTS_OUT;i++){h=(Math.imul(h^(h>>>15),2246822519)+i*374761393)>>>0;out.push(h%n);}return out;}
function lightsSet(on){st.noLights=!on;sfx('tick');tell(on?'The string lights are up.':'The string lights are back in the cupboard.',{kind:'info',key:'decor',now:true});save();} // they can be taken down like the other decorations (Jackie, Nov 27: "we also need to be able to turn off the decorations")
function drawStringLights(){if(!st.started||st.noLights||!ok(TOP_MASK))return;const n=lightsStrand(),on=LIGHTS_IMG[n+'_on'],off=LIGHTS_IMG[n+'_off'];if(!ok(on)||!ok(off))return;
 const cv=lightsCv;if(cv.width!==TOP_MASK.naturalWidth){cv.width=TOP_MASK.naturalWidth;cv.height=TOP_MASK.naturalHeight;}const x=cv.getContext('2d'),ox=LIGHTS_AT.x-TOP_AT.x,oy=LIGHTS_AT.y-TOP_AT.y;
 x.globalCompositeOperation='source-over';x.clearRect(0,0,cv.width,cv.height);const dark=litPic(off,lightAt(W/2,LIGHTS_AT.y+40));
 if(!lightsLit())x.drawImage(dark,ox,oy);
 else{x.drawImage(on,ox,oy);const B=LIGHTS_META&&LIGHTS_META[n]&&LIGHTS_META[n].bulbs;if(B)for(const i of lightsOut(B.length)){const [bx,by,bw,bh]=B[i];x.clearRect(ox+bx,oy+by,bw,bh);x.drawImage(dark,bx,by,bw,bh,ox+bx,oy+by,bw,bh);}}
 x.globalCompositeOperation='destination-in';x.drawImage(TOP_MASK,0,0);g.drawImage(cv,TOP_AT.x,TOP_AT.y);}
const GARLANDS=[[WIN_AT,WIN_MASK,document.createElement('canvas')]];
function drawGarland(n){if(!st.started)return;const id=garlandNow(),[at,mask,cv]=GARLANDS[n];if(!id||!ok(mask))return;
 const im=DECOR_IMG['g_'+id];if(!ok(im))return;
 if(cv.width!==mask.naturalWidth){cv.width=mask.naturalWidth;cv.height=mask.naturalHeight;}const x=cv.getContext('2d');
 x.globalCompositeOperation='source-over';x.clearRect(0,0,cv.width,cv.height);x.drawImage(litPic(im,lightAt(at.lx||at.cx,at.ly||at.top+im.naturalHeight)),at.cx-at.x-Math.round(im.naturalWidth/2),at.top-at.y); // lit from the wall under the sill: the panes themselves are sky, which reads as full light even at night
 x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0);g.drawImage(cv,at.x,at.y);}
function drawDecorWindow(){drawGarland(0);}
function drawDecorWall(){drawStringLights();} // the top of the wall: the string lights (the garland no longer hangs on the right-hand wall)
function decorSet(id){const s=DECOR_SETS.find(q=>q.id===id);st.decor=s?s.id:null;sfx(s?'chime':'tick');tell(s?'The decorations are out.':'The decorations are back in the cupboard.',{kind:'info',key:'decor',now:true});save();}

;/* ======== js/cupboard.js ======== */
'use strict';
/* TOFU'S CUPBOARD (Jackie, Nov 18: the star door at the bottom of the right bookcase is "Tofu's cupboard"; the toys are Jackie's sheet,
   Nov 23). A tap opens it (the star door is out of the way and a couple of the toys show inside) and a small tray holds what is kept inside: a ball of yarn, a felt mouse, a feather wand, a jingle
   ball and a tin of cat treats. Press one and drag it to the cat, as a treat is dragged to a monster. What the cat does is posture
   only, from its own drawn poses (play bow, pounce, stalk, leap, eating): never an expression.
   - A cat that trusts you plays with it for a couple of seconds, then sits. It will wake up for a toy.
   - A shy cat only watches (and trusts you a little more for being left alone with it).
   - Play uses up a little of the cat's patience, like petting: after a few goes it has had enough until it has rested.
   - A cat that has walked off in a huff is not in the mood.
   Let go anywhere else and the toy goes back in the cupboard. */
const CUB_TOYS=[
 {id:'yarn',name:'ball of yarn',say:'pounces on the ball of yarn.',seq:[['playbow',.5],['pounce',.45],['playbow',.4],['pounce',.45],['sit1',.6]]},
 {id:'mouse',name:'felt mouse',say:'stalks the felt mouse and pounces.',seq:[['stalk',.9],['pounce',.5],['stalk',.5],['pounce',.5],['sit1',.5]]},
 {id:'wand',name:'feather wand',say:'leaps at the feather wand.',seq:[['sit1',.4],['leap_r',.45],['sit1',.3],['leap_r',.45],['sit1',.5]],high:true},
 {id:'bell',name:'jingle ball',say:'bats the jingle ball about.',seq:[['stand_side',.5],['pounce',.4],['stand_side',.5],['pounce',.4],['sit1',.5]],sfx:'chime'},
 {id:'tin',name:'tin of treats',say:'eats a few treats.',seq:[['eat',2.2],['sit2',.4],['sit1',.5]],pic:'tin_open',sfx:'crunch'}];
const CUB_IMG={};['yarn','mouse','wand','bell','tin','tin_open'].forEach(n=>CUB_IMG[n]=img('cub_'+n+'.png'));
const cub={item:null,x:0,y:0,over:false,t:0};let cubEl=null;const CUB_HIDE=4000;
function cubIsOpen(){return !!cubEl||!!cub.item;}
/* The cupboard keeps two kinds of thing (Jackie, Nov 25: "in the cabinet we can choose cat stuff or decorations"). A tap on the star door
   asks which; Cat toys shows the toys to drag to the cat, as before, and Decorations lists what the room can be decorated for (js/decor.js). */
function cubTray(){if(cubEl){cubEl.remove();}cubEl=document.createElement('div');cubEl.className='ttray tsb';
 cubEl.addEventListener('pointerdown',e=>e.stopPropagation());cubEl.addEventListener('click',e=>e.stopPropagation());ui.appendChild(cubEl);return cubEl;}
function cubBtn(txt,fn,cls){const b=document.createElement('button');b.type='button';b.className='cubpick'+(cls?' '+cls:'');b.textContent=txt;b.addEventListener('click',e=>{e.stopPropagation();sfx('tick');fn();});return b;}
function cubOpen(){sfx('tick');if(!cubEl){const el=cubTray();el.dataset.k='pick';el.append(cubBtn('Cat toys',cubToys),cubBtn('Decorations',cubDecor),cubBtn('String lights',cubLights));}cubPlace();cub.t=performance.now();}
function cubToys(){const el=cubTray();el.dataset.k='toys';
  for(const s of CUB_TOYS){const b=document.createElement('button');b.type='button';b.className='ttreat';b.dataset.id=s.id;b.setAttribute('aria-label',s.name);
   const im=document.createElement('img');im.src=CUB_IMG[s.id].src;im.alt='';im.draggable=false;b.appendChild(im);
   b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cubGrab(s,e);});el.appendChild(b);}
 cubPlace();cub.t=performance.now();}
/* STRING LIGHTS have their own list (Jackie, Nov 27: "string lights should be a separate menu in the cabinet"): take them down or hang
   them, turn them off or on, and choose the strand. "Seasonal" is the strand that goes with whatever the room is
   decorated for, and with the time of year when it is not; any other choice stays up whatever the occasion. */
function cubLights(){const el=cubTray();el.dataset.k='lights';el.classList.add('cubdecor','cublightsmenu');
 el.appendChild(cubBtn(st.noLights?'Hang the string lights':'Take the string lights down',()=>{lightsSet(!!st.noLights);cubClose();},'cubdown'));
 if(!st.noLights)el.appendChild(cubBtn(st.lightsDark?'Turn them on':'Turn them off',()=>{lightsTap();cubClose();},'cubdown'));
 for(const [id,name] of [['','Seasonal']].concat(LIGHTS_KINDS)){const b=cubBtn(name,()=>{lightsPick(id);cubClose();},(st.lightsKind||'')===id?'on':'');b.dataset.id=id||'auto';el.appendChild(b);}
 cubPlace();cub.t=performance.now();}
// the list of what to decorate for. Taking things down comes first, where it is seen without scrolling (Jackie, Nov 27: "I need the
// option to remove decorations"; it had been the last of thirty-one buttons); the set that is up is marked
function cubPic(b,src){const im=document.createElement('img');im.src=src;im.alt='';im.draggable=false;b.prepend(im);return b;} // each choice shows its own picture beside its name
function cubDecor(){const el=cubTray();el.dataset.k='decor';el.classList.add('cubdecor','cubpics');
 if(decorNow())el.appendChild(cubBtn('Take the decorations down',()=>{decorSet(null);cubClose();},'cubdown'));
 for(const [group] of DECOR_GROUPS){const h=document.createElement('div');h.className='cubhead';h.textContent=group;el.appendChild(h);
  for(const s of DECOR_SETS.filter(q=>q.group===group)){const b=cubPic(cubBtn(s.name,()=>{decorSet(s.id);cubClose();},st.decor===s.id?'on':''),s.floor==='pumpkin'?PUMPKIN[0].src:s.floor==='tree'?TREE[0].src:'decor/'+s.floor+'.png');b.dataset.id=s.id;el.appendChild(b);}}
 cubPlace();cub.t=performance.now();}
function cubPlace(){if(!cubEl)return;const w=cubEl.offsetWidth,h=cubEl.offsetHeight;if(cubEl.dataset.k==='decor'){cubEl.style.left=Math.round(clamp((CUPBOARD.x+CUPBOARD.w)*S-w,4,W*S-w-4))+'px';cubEl.style.top=Math.round(Math.max(48,(H*S-h)/2))+'px';return;} // the long list stands beside the cupboard, in the middle of the screen's height
  // along the bottom, ending under the cupboard, clear of the bottom edge like the treat tray
 cubEl.style.left=Math.round(clamp((CUPBOARD.x+CUPBOARD.w)*S-w,4,W*S-w-4))+'px';cubEl.style.top=Math.round(trayTop(h))+'px';}
function cubClose(){if(cubEl){cubEl.remove();cubEl=null;}}
cv.addEventListener('pointerdown',()=>{if(!cub.item)cubClose();}); // tap away
addEventListener('resize',()=>setTimeout(cubPlace,50));
function cubPos(e){const [x,y]=toGame(e);cub.x=x+(rightHand()?-30:30)/S;cub.y=y-46/S;cub.over=catHit(cub.x,cub.y)||catHit(x,y);}
function cubGrab(s,e){cub.item=s;cubPos(e);cub.t=performance.now();sfx('pop');addEventListener('pointermove',cubMove);addEventListener('pointerup',cubUp);addEventListener('pointercancel',cubUp);}
function cubMove(e){if(cub.item){cubPos(e);chaseStart();}}
/* THE CAT CHASES THE FEATHER (Jackie, Nov 28: "we should make the feather tool play time a little more fun too, like maybe you can like
   follow the feather as you like drag it around or something, and if it catches it then you know what you tell me"). While the
   feather wand is in your hand and the cat is willing, the cat comes down to the floor and runs after it wherever you drag
   it, turning to face it. Bring the feather within reach and the cat pounces, or leaps if it is high, and catches it: a pop,
   a heart, a little trust, and it holds the catch for a moment before you can tease it again. Hold the feather too high and
   the cat sits and watches it. After five catches, or when its patience runs low, it is happily worn out and the wand goes
   back in the cupboard. A shy cat or a cat in a huff does not chase. Its own pictures, swapped whole and moved in whole steps. */
const CHASE={speed:330,reach:74,high:290,hold:.6,max:5,near:900};
function chaseOk(){return !!cub.item&&cub.item.id==='wand'&&catTrust()>=TRUST_SHY&&!patLow()&&!cat.huff&&!['annoyed','settle','loafwake','fedup','away','mad','play','pet'].includes(cat.state)&&!st.night;}
function chaseStart(){if(cat.state==='chase'||!chaseOk()||Math.abs(cub.x-cat.x)>CHASE.near)return;if(cat.state==='sleep'&&catTrust()<TRUST_FOND)return; /* only a cat that is fond of you wakes for it */
 const woke=cat.state==='sleep';cat.state='chase';cat.t=0;cat.path=null;cat.caught=0;cat.chaseHold=0;cat.chaseF='sit1';cat.chaseFlip=false;cat.spot='floor';cat.y=SURFACE.floor;cat.sc=catSc(DEPTH.floor);cat.x=Math.round(clamp(cat.x,90,W-90));
 tell(catName()+(woke?' wakes up and':'')+' is after the feather.',{kind:'info',who:'cat'});}
function chaseEnd(tired){const N=catName();cat.state='wake';cat.t=1.2;cat.chaseHold=0;if(tired){tell(N+' caught the feather '+cat.caught+' times and is happily worn out.',{kind:'info',who:'cat'});if(cub.item){cub.over=false;cubUp();}}}
function chaseStep(dt){if(!cub.item||cub.item.id!=='wand'){chaseEnd(false);return;}if(cat.chaseHold>0){cat.chaseHold-=dt;return;}
 const dx=cub.x-cat.x,up=cat.y-cub.y;cat.dir=dx<0?-1:1;
 if(Math.abs(dx)>CHASE.reach){cat.x=Math.round(clamp(cat.x+Math.sign(dx)*Math.min(Math.abs(dx)-CHASE.reach+4,CHASE.speed*dt),90,W-90));cat.chaseF='walk';cat.chaseFlip=dx<0;return;}
 if(up>CHASE.high){cat.chaseF='sit1';cat.chaseFlip=false;return;} // too high to reach: it sits and watches
 cat.caught++;cat.chaseHold=CHASE.hold;const leap=up>150;cat.chaseF=leap?(dx<0?'leap_l':'leap_r'):'pounce';cat.chaseFlip=!leap&&dx<0;sfx('pop');const b=catBox();if(b)burst('heart',b.x+b.w/2,b.y,1);trustGain(.012);patHit(.07);
 if(cat.caught===1)tell(catName()+' caught the feather!',{kind:'info',who:'cat'});if(typeof bump==='function')bump('catPlays');
 if(cat.caught>=CHASE.max||patLow())setTimeout(()=>{if(cat.state==='chase')chaseEnd(true);},CHASE.hold*1000);}
function chaseFrame(){return cat.chaseF==='walk'?CATF['walk'+(Math.floor(T*8)%2+1)]:CATF[cat.chaseF]||CATF.sit1;}
function cubUp(){removeEventListener('pointermove',cubMove);removeEventListener('pointerup',cubUp);removeEventListener('pointercancel',cubUp);
 const s=cub.item,over=cub.over;cub.item=null;cub.over=false;cub.t=performance.now();if(!s)return;if(over)cubGive(s);else sfx('tick');}
// the cat is offered a toy
/* A TREAT ALWAYS MAKES IT UP (Jackie, Nov 28: her friend "is trying to play with a cat, but she thinks it's mad at her because it like won't
   play with anything and it won't let her pet it, so how does she get it back to normal"). Two different cats look like that: a
   new, shy cat that does not trust you yet, and a cat that has been petted or pestered past its patience. Neither said what
   to do. Now the tin of treats works on both, whatever mood the cat is in: a shy cat creeps over, eats, and trusts you a
   good deal more; a cat in a huff forgives you and its patience is full again. And every line that turns you down now says
   how to put it right. */
function cubTreat(s){const N=catName(),shy=catTrust()<TRUST_SHY,huffy=!!cat.huff||patLow()||['annoyed','settle','loafwake','fedup'].includes(cat.state)||(cat.pester||0)>0;if(cat.state==='away'||cat.state==='mad')return false;
 if(cat.state==='walk'){cat.path=[];cat.pauseT=0;cat.stutter=0;}cat.state='play';cat.t=0;cat.play={toy:s,len:s.seq.reduce((a,q)=>a+q[1],0)};patFull();cat.pester=0;cat.huff=0;cat.huffN=0;cat.shyT=0;trustGain(shy?.12:.05);sfx(s.sfx||'pop');setTimeout(()=>sfx('purr'),1800);
 tell(shy?N+' creeps over and eats a few treats. '+N+' trusts you a little more.':huffy?N+' forgives you and eats a few treats.':N+' eats a few treats.',{kind:'info',who:'cat'});if(typeof bump==='function')bump('catPlays');save();return true;}
function cubGive(s){const N=catName(),say=t=>tell(t,{kind:'info',who:'cat'});if(s.id==='tin'&&cubTreat(s))return;
 if(['annoyed','settle','loafwake','fedup'].includes(cat.state)||cat.huff){say(N+' is not in the mood for the '+s.name+'. Give '+N+' a minute alone, or a treat from the tin.');return;}
 if(catTrust()<TRUST_SHY){if(cat.state==='sleep'){say(N+' sleeps on.');return;}
  if(cat.state!=='walk'){cat.state='look';cat.t=0;cat.lookNap=0;cat.faceX=null;}trustGain(.03);say(N+' is still shy and watches the '+s.name+' from a safe distance. Treats from the tin help.');return;}
 if(patLow()){say(N+' has had enough play for now. A nap or a treat will fix that.');return;}
 const woke=cat.state==='sleep';if(cat.state==='walk'){cat.path=[];cat.pauseT=0;cat.stutter=0;}
 cat.state='play';cat.t=0;cat.play={toy:s,len:s.seq.reduce((a,q)=>a+q[1],0)};patHit(.18);trustGain(.03);sfx(s.sfx||'pop');if(s.id==='tin')setTimeout(()=>sfx('purr'),1800);
 say(woke?N+' wakes up and '+s.say:N+' '+s.say);if(typeof bump==='function')bump('catPlays');save();}
// the frame of its play right now (js/cat.js catFrame)
function cubFrame(){const P=cat.play;if(!P)return CATF.sit1;let t=cat.t;for(const[f,d]of P.toy.seq){if(t<d)return CATF[f]||CATF.sit1;t-=d;}return CATF.sit1;}
// the toy beside the cat while it plays: on the floor by its front paws, the wand held above (drawn from js/cat.js drawCat)
function drawCubToy(b){const P=cat.play;if(!P)return;const im=CUB_IMG[P.toy.pic||P.toy.id];if(!ok(im))return;const k=cat.sc*.5,w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k);
 const sit=CATF.sit1,sw=ok(sit)?sit.naturalWidth*cat.sc*catK(sit):b.w,x=Math.round(cat.x+sw*.5+6),y=P.toy.high?Math.round(cat.y-sw*.7-h):Math.round(cat.y-h);
 g.drawImage(litPic(im,catLit),x,y,w,h);}
// the toy in your hand, and the tray tidying itself away
function drawCub(){if(cubEl&&cubEl.dataset.k!=='decor'&&!cub.item&&performance.now()-cub.t>CUB_HIDE)cubClose(); // the list of decorations stays until you choose or tap away
 if(!cub.item)return;const im=CUB_IMG[cub.item.id];if(!ok(im))return;
 const k=.4,w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k);g.drawImage(im,Math.round(cub.x-w/2),Math.round(cub.y-h/2),w,h);}

;/* ======== js/viewerdata.js ======== */
'use strict';
// made by tools/viewer_build.py from tools/viewer_captions.py: do not edit by hand
const VIEW_CARDS=[{"f":"card01.jpg","t":"The girl in the moon","by":"Exhibit Supply Company","d":"about 1923","s":[22,25,516,26,456,497]},
 {"f":"card02.jpg","t":"A sail with the moon","by":"Littleton View Co.","d":"about 1890","s":[85,36,502,34,405,414]},
 {"f":"card03.jpg","t":"On the moon’s bright crescent I sail","by":"Littleton View Co.","d":"about 1890","s":[89,21,505,20,410,475]},
 {"f":"card04.jpg","t":"My sweetheart’s the Man in the Moon","by":"Littleton View Co.","d":"about 1890","s":[100,13,518,2,315,497]},
 {"f":"card05.jpg","t":"Full moon","by":"T. W. Ingersoll","d":"about 1898","s":[111,73,346,72,168,166]},
 {"f":"card06.jpg","t":"The moon","by":"Warren De la Rue","d":"about 1858","s":[173,3,538,2,307,387]},
 {"f":"card07.jpg","t":"The moon","by":"Alfred S. Campbell","d":"about 1896","s":[42,47,319,45,252,233]},
 {"f":"card08.jpg","t":"The ghost","by":"Melander & Bro.","d":"about 1870","s":[83,30,506,24,416,468]},
 {"f":"card09.jpg","t":"The haunted lane","by":"Melander & Bro.","d":"1889","s":[80,47,498,43,400,417]},
 {"f":"card10.jpg","t":"The ghosts, in Ganter’s Cave","by":"Ben Hains","d":"about 1900","s":[90,64,509,64,365,431]},
 {"f":"card11.jpg","t":"The Ghost Chamber, Oregon Caves","by":"Keystone View Company","d":"about 1899","s":[88,33,505,30,410,478]},
 {"f":"card12.jpg","t":"The sick kitten","by":"a photographer in America","d":"about 1870","s":[54,2,466,6,408,617]},
 {"f":"card13.jpg","t":"A dog on the grass and a cat on the stairs","by":"a photographer in America","d":"about 1870","s":[81,4,503,2,416,498]},
 {"f":"card14.jpg","t":"The truth it was: she kissed the cat","by":"Berry, Kelley & Chadwick","d":"about 1906","s":[98,47,502,42,398,458]},
 {"f":"card15.jpg","t":"The House of Hoo-Hoo, home of the great black cat","by":"C. L. Wasson","d":"about 1904","s":[82,25,500,26,412,467]},
 {"f":"card16.jpg","t":"Prairie dog at Prairie Dog Town, Abilene, Kansas","by":"Alexander Gardner","d":"1867","s":[60,30,482,25,420,423]},
 {"f":"card17.jpg","t":"The dog performance, Saratoga","by":"George Stacy","d":"about 1865","s":[97,30,505,27,402,455]},
 {"f":"card18.jpg","t":"The Minnesota dog team in Seattle","by":"Keystone View Company","d":"about 1898","s":[2,3,329,2,309,326]},
 {"f":"card19.jpg","t":"In Steeplechase Park, Coney Island","by":"H. C. White Co.","d":"about 1904","s":[81,19,505,22,418,476]},
 {"f":"card20.jpg","t":"Children’s delight: driving a goat team in Central Park","by":"William H. Rau","d":"about 1904","s":[98,25,505,21,400,477]},
 {"f":"card21.jpg","t":"The king of beasts, a lion in the Central Park zoo","by":"William H. Rau","d":"about 1904","s":[90,21,503,21,406,480]},
 {"f":"card22.jpg","t":"The faithful ship of the desert, a camel in the Central Park zoo","by":"William H. Rau","d":"about 1904","s":[88,26,503,21,408,477]},
 {"f":"card23.jpg","t":"Thaddeus Lowe in his balloon","by":"a photographer in America","d":"1862","s":[60,184,488,185,340,316]},
 {"f":"card24.jpg","t":"The children’s friend, a balloon seller at Coney Island","by":"H. C. White Co.","d":"about 1904","s":[89,28,505,22,410,471]},
 {"f":"card25.jpg","t":"A balloon ascension in Dawson, the Klondike","by":"William H. Rau","d":"1900","s":[38,20,480,17,438,482]},
 {"f":"card26.jpg","t":"The circus ring, Luna Park, Coney Island","by":"American Stereoscopic Company","d":"1904","s":[79,20,502,20,416,476]},
 {"f":"card27.jpg","t":"Trained bears riding a merry-go-round pulled by a pony","by":"H. C. White Co.","d":"1904","s":[79,23,504,22,418,479]},
 {"f":"card28.jpg","t":"The elephant now goes round, Luna Park, Coney Island","by":"Underwood & Underwood","d":"about 1904","s":[81,23,503,25,416,486]},
 {"f":"card29.jpg","t":"The great elephant, Coney Island","by":"Kilburn Brothers","d":"1890","s":[75,36,489,40,410,417]},
 {"f":"card30.jpg","t":"Elephant Bazaar, Coney Island","by":"Alfred S. Campbell","d":"about 1897","s":[85,31,476,35,389,429]},
 {"f":"card31.jpg","t":"Elephants, Central Park, New York","by":"Alfred S. Campbell","d":"1896","s":[55,26,491,33,434,400]},
 {"f":"card32.jpg","t":"A Swiss guide cutting steps up the great glacier, British Columbia","by":"a publisher in America","d":"1904","s":[137,20,543,9,375,464]},
 {"f":"card33.jpg","t":"Storm on the great glacier, British Columbia","by":"a publisher in America","d":"1900","s":[48,22,471,22,419,469]},
 {"f":"card34.jpg","t":"Dancing pavilion on the stump of a big tree","by":"Hayward & Muzzall","d":"about 1870","s":[75,55,498,62,416,431]},
 {"f":"card35.jpg","t":"Father of the Forest, Calaveras Grove, California","by":"Clark, Lake & Co.","d":"about 1870","s":[65,4,503,2,432,461]},
 {"f":"card36.jpg","t":"Inside one big tree, looking at another, Calaveras Grove","by":"Underwood & Underwood","d":"1902","s":[127,67,538,69,334,429]},
 {"f":"card37.jpg","t":"The pyramids of Cheops and Chefren","by":"a publisher in America","d":"1903","s":[100,22,509,22,401,478]},
 {"f":"card38.jpg","t":"The Sphinx and the pyramid of Khufu, Giza","by":"Keystone View Company","d":"about 1906","s":[94,28,504,23,404,474]},
 {"f":"card39.jpg","t":"The Grand Gallery in the heart of the Great Pyramid","by":"Keystone View Company","d":"about 1926","s":[81,21,505,24,418,472]},
 {"f":"card40.jpg","t":"Pyramid of the Sun from the Pyramid of the Moon, Teotihuacan","by":"Keystone View Company","d":"1900","s":[77,21,504,20,420,481]},
 {"f":"card41.jpg","t":"The lotus flower, a game played by Japanese children","by":"Underwood & Underwood","d":"about 1904","s":[78,2,503,2,418,507]},
 {"f":"card42.jpg","t":"Two daughters playing the koto, Tokyo","by":"H. C. White Co.","d":"about 1906","s":[93,24,503,20,404,474]},
 {"f":"card43.jpg","t":"A Japanese sans souci, Arashiyama","by":"C. H. Graves","d":"about 1902","s":[125,5,503,2,372,466]},
 {"f":"card44.jpg","t":"A toy shop in Tokyo","by":"R. Y. Young","d":"1901","s":[84,20,505,21,414,477]},
 {"f":"card45.jpg","t":"A toy seller’s stock, Tokyo","by":"H. C. White Co.","d":"1906","s":[84,103,503,97,412,351]},
 {"f":"card46.jpg","t":"A sleigh ride at Prospect Point, Niagara Falls","by":"Strohmeyer & Wyman","d":"1893","s":[100,23,496,20,315,480]},
 {"f":"card47.jpg","t":"A sleigh ride through Wonderland","by":"Strohmeyer & Wyman","d":"1893","s":[103,30,505,23,396,466]},
 {"f":"card48.jpg","t":"Sleighing in summer on ox sledges, Madeira","by":"Underwood & Underwood","d":"1913","s":[87,24,492,23,398,470]},
 {"f":"card49.jpg","t":"The skeleton room, National Museum, Washington","by":"H. C. White Co.","d":"about 1900","s":[86,24,502,30,410,469]},
 {"f":"card50.jpg","t":"Skeleton leaves","by":"John P. Soule","d":"1874","s":[85,33,502,34,410,476]},
 {"f":"card51.jpg","t":"Thomas Scott Baldwin’s airship, close up","by":"International Stereograph Co.","d":"1905","s":[65,26,484,27,417,457]},
 {"f":"card52.jpg","t":"The François airship in mid-air, St. Louis","by":"H. C. White Co.","d":"about 1905","s":[48,18,470,23,418,474]},
 {"f":"card53.jpg","t":"Starting for the skies in an airship, Jamestown Exposition","by":"Underwood & Underwood","d":"1907","s":[39,2,480,5,376,507]},
 {"f":"card54.jpg","t":"Clouds of steam from the crater of Asama, Japan","by":"Underwood & Underwood","d":"1904","s":[70,26,476,23,404,456]},
 {"f":"card55.jpg","t":"Peering into the crater of Aso San, Japan","by":"H. C. White Co.","d":"1906","s":[87,27,504,28,410,475]},
 {"f":"card56.jpg","t":"Watching steam and boiling mud erupt on a volcano","by":"Underwood & Underwood","d":"1904","s":[84,21,497,23,366,481]},
 {"f":"card57.jpg","t":"Snowy owl","by":"E. S. M. Haines","d":"about 1870","s":[97,22,505,20,402,476]},
 {"f":"card58.jpg","t":"Long-eared owl","by":"E. S. M. Haines","d":"about 1870","s":[97,23,501,19,398,478]},
 {"f":"card59.jpg","t":"Great horned owl","by":"E. S. M. Haines","d":"about 1870","s":[89,32,489,20,343,470]},
 {"f":"card60.jpg","t":"Two-storey camel wagons at Agra, India","by":"a publisher in America","d":"1903","s":[95,22,501,23,400,480]},
 {"f":"card61.jpg","t":"Ships of the desert: camels on an avenue outside Agra","by":"a publisher in America","d":"1907","s":[80,27,504,29,418,472]},
 {"f":"card62.jpg","t":"Icebergs at Niagara, at the foot of the American Fall","by":"London Stereoscopic Company","d":"1860","s":[120,20,504,19,378,463]},
 {"f":"card63.jpg","t":"A stranded iceberg on the coast of Labrador","by":"Keystone View Company","d":"about 1924","s":[85,25,506,20,414,398]},
 {"f":"card64.jpg","t":"The great 36-inch telescope, Lick Observatory","by":"Underwood & Underwood","d":"about 1902","s":[99,41,499,39,394,462]},
 {"f":"card65.jpg","t":"The Crossley Reflector, a mirror for the stars","by":"Underwood & Underwood","d":"about 1902","s":[100,39,501,40,394,462]}];

;/* ======== js/viewer.js ======== */
'use strict';
/* THE VIEWFINDER (Jackie, Nov 17: "a viewfinder where you can like look at it and see cool fun ... random public domain images";
   Nov 23: "i thought we were just looking at those double image pictures"). The wood and brass viewer on the lower wall shelf is a
   stereoscope, and what it shows is stereo cards: the real double-picture cards people slid into viewers like it from the 1850s to
   the 1920s. A tap clicks its lever and opens it on a card, held in the viewer's wooden slide. Tap the card (or the arrows) for the
   next one. Each card is shown whole and as it is (never pixelated, cropped or recoloured), with its title, who published it and
   when. All are in the public domain, from the Library of Congress's stereograph collection, and are kept with the game (viewer/),
   so it works with no internet and nothing about the player is sent anywhere. The list is js/viewerdata.js. */
const VIEW_FROM='Library of Congress';
let viewEl=null,viewI=-1,viewBusy=false;
function viewShow(){if(!viewEl)return;const v=VIEW_CARDS[viewI],im=viewEl.querySelector('.vwpic'),cap=viewEl.querySelector('.vwcap');
 im.alt=v.t;im.src='viewer/'+v.f;cap.innerHTML='';
 const a=document.createElement('div');a.className='vwt';a.textContent=v.t;const b=document.createElement('div');b.className='vwby';b.textContent=[v.by,v.d].filter(Boolean).join(', ')+'. '+VIEW_FROM+'.';
 cap.appendChild(a);cap.appendChild(b);if(v.s){const h=document.createElement('div');h.className='vwby vwhint';h.textContent='Tap the card to look through the viewer.';cap.appendChild(h);}const nx=VIEW_CARDS[(viewI+1)%VIEW_CARDS.length];if(nx){const p=new Image();p.src='viewer/'+nx.f;}} // the next card is fetched ahead
// the card is pulled out (the slide is empty for a beat) and the next one is dropped in: two frame swaps, no slide or fade
function viewStep(n){if(viewBusy||!viewEl)return;viewLookEnd(true);viewBusy=true;sfx('paper');const L=VIEW_CARDS.length,sl=viewEl.querySelector('.vwslide');sl.classList.add('vwout');
 setTimeout(()=>{viewI=(viewI+n+L)%L;viewShow();if(viewEl){sl.classList.remove('vwout');sfx('tick');}viewBusy=false;},170);}
function openViewer(){if(viewEl||typeof VIEW_CARDS==='undefined'||!VIEW_CARDS.length)return;
 if(viewI<0)viewI=Math.floor(Math.random()*VIEW_CARDS.length)-1; // a different card to start on each time you play
 viewEl=document.createElement('div');viewEl.className='screen viewer';
 viewEl.innerHTML='<button type="button" class="tsb vwx" aria-label="Close">×</button>'+
  '<div class="vwrow"><button type="button" class="vwarrow" data-k="prev" aria-label="Previous card">‹</button>'+
  '<div class="vwslide"><span class="vwclip vwc1"></span><span class="vwclip vwc2"></span><img class="vwpic" alt="" draggable="false"></div>'+
  '<button type="button" class="vwarrow" data-k="next" aria-label="Next card">›</button></div><div class="vwcap"></div>';
 viewEl.addEventListener('click',e=>{if(e.target===viewEl)closeViewer();});
 viewEl.querySelector('.vwx').addEventListener('click',e=>{e.stopPropagation();closeViewer();});
 viewEl.querySelectorAll('.vwarrow').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();viewStep(b.dataset.k==='next'?1:-1);}));
 viewEl.querySelector('.vwslide').addEventListener('click',e=>{e.stopPropagation();viewLook();}); // tap the card: look through the viewer (the arrows change the card)
 viewEl.querySelector('.vwpic').addEventListener('error',()=>{if(viewEl)viewEl.querySelector('.vwcap').textContent='That card did not load.';});
 ui.appendChild(viewEl);viewBusy=false;viewI=(viewI+1)%VIEW_CARDS.length;viewShow();}
function closeViewer(){if(!viewEl)return;viewLookEnd(true);viewEl.remove();viewEl=null;sfx('tick');}
/* LOOKING THROUGH IT (Jackie, Nov 25: "Is there any way to kind of simulate the experience of looking through the viewer"). A stereo card
   is two photographs taken a few inches apart, one for each eye, and the viewer's lenses merge them into one picture with depth. A flat
   screen cannot do that, so the old trick is used: the view swaps between the left picture and the right one a few times a second, and
   near things shift while far things hold still. Tap the card and the screen goes dark but for the shape you see through a pair of
   lenses, with the one picture filling it. Tap again to step back to the card. A frame swap only; with reduced motion the left
   picture is shown still. Where the two pictures line up on each card is worked out by tools/viewer_build.py (the card's 's'). */
const VIEW_SWAP=0; /* 0 = the view holds still (Jackie, Nov 25: "I don't like the viewing experience, it would be more 3d not moving"); it was 240 ms between swaps */const VIEW_LAYER=.5; /* how strongly the right photograph lies over the left (Jackie, Nov 26: "I want to layer") */let viewLookT=0,viewEye=0;
function viewLookDraw(){const lk=viewEl&&viewEl.querySelector('.vwlook');if(!lk)return;const v=VIEW_CARDS[viewI],im=viewEl.querySelector('.vwpic'),c=lk.querySelector('canvas');if(!v.s||!im.naturalWidth)return;
 const[lx,ly,rx,ry,w,h]=v.s;if(c.width!==w||c.height!==h){c.width=w;c.height=h;}c.parentNode.style.setProperty('--ar',(w/h).toFixed(4)); // the frame takes the photograph's own shape, so all of it shows
 const g=c.getContext('2d');g.globalAlpha=1;g.drawImage(im,lx,ly,w,h,0,0,w,h);g.globalAlpha=VIEW_LAYER;g.drawImage(im,rx,ry,w,h,0,0,w,h);g.globalAlpha=1;} // the card's two photographs, one laid over the other where they line up: what is at the matched distance is sharp, nearer and farther things double a little
function viewLook(){if(!viewEl||viewEl.querySelector('.vwlook'))return;const v=VIEW_CARDS[viewI];if(!v.s)return;sfx('tick');
 const lk=document.createElement('div');lk.className='vwlook';lk.innerHTML='<div class="vwhood"><canvas></canvas></div>';
 lk.addEventListener('click',e=>{e.stopPropagation();viewLookEnd();});viewEl.appendChild(lk);viewEye=0;viewLookDraw();
 if(VIEW_SWAP&&!(typeof tsCalm==='function'&&tsCalm()))viewLookT=setInterval(()=>{viewEye^=1;viewLookDraw();},VIEW_SWAP);}
function viewLookEnd(quiet){if(viewLookT){clearInterval(viewLookT);viewLookT=0;}const lk=viewEl&&viewEl.querySelector('.vwlook');if(lk){lk.remove();if(!quiet)sfx('tick');}}

;/* ======== js/moonlore.js ======== */
'use strict';
/* WHAT TONIGHT'S MOON IS CALLED IN DIFFERENT TRADITIONS (Jackie, Nov 25: the moon card should carry "the evening's astrological significance or
   features in different cultures"). Everything here is worked out from the date and where the moon is, and every line only
   describes: it names the night and says what a tradition holds about it. Nothing is predicted and nobody is told what to do.

   - The Hawaiian moon calendar names each night of the lunar month (about thirty). Night 1, Hilo, is the first thin crescent;
     the last, Muku, is the dark moon.
   - The nakshatras are the 27 lunar mansions of Indian astronomy: equal parts of the moon's path measured against the stars
     (so the sky's slow drift since antiquity, the ayanamsa, is taken off first; the Lahiri value is used).
   - The manazil are the 28 lunar mansions of Arabic astronomy; here 28 equal parts from the start of Aries, as astrologers counted
     them. Both sets of mansions were named for stars, but with equal parts and the sky's drift the moon is often no longer beside
     the star a mansion is named for, so the lines say "named for", never that the moon is near it.
   - The Hebrew day in the phone's calendar changes at midnight, though the real day begins at sundown, so Passover and Sukkot
     are matched on the day before (the 14th) and worded "begins at sundown tonight".
   - Japan has names for the nights around the full moon, counted by the day of the lunar month.
   - The lunar dates and the festivals come from the phone's own Chinese, Hebrew and Islamic calendars (Intl.DateTimeFormat).
     Islamic months really begin when the crescent is seen, so that date is given as "about". */
const HAWAII_NIGHTS=[ // names and meanings from Pukui and Elbert's dictionary; what each night is held to be for from Handy and Handy and from Kepelino, who do not always agree, so the lines say "generally", "by some accounts" or nothing. Present tense: the calendar is in use.
 ['Hilo','the first night, named for the faint twisted thread of the new crescent'],
 ['Hoaka','the second night. Its name means crescent'],
 ['Kū Kahi','the first of four Kū nights'],
 ['Kū Lua','the second of four Kū nights'],
 ['Kū Kolu','the third of four Kū nights'],
 ['Kū Pau','the last of four Kū nights'],
 ['ʻOle Kū Kahi','the first of four ʻOle nights. ʻOle means nothing, and these are generally held to be poor nights for planting and fishing'],
 ['ʻOle Kū Lua','the second of four ʻOle nights, generally held to be poor nights for planting and fishing'],
 ['ʻOle Kū Kolu','the third of four ʻOle nights, generally held to be poor nights for planting and fishing'],
 ['ʻOle Pau','the last of four ʻOle nights'],
 ['Huna','the eleventh night. Its name means hidden, and by some accounts it is a night for planting root crops'],
 ['Mōhalu','the twelfth night. Its name means to open, like a flower'],
 ['Hua','the thirteenth night. Its name means fruit, egg and seed, and by some accounts it is a good night for planting'],
 ['Akua','the fourteenth night. Its name means god'],
 ['Hoku','the fifteenth night, the full moon'],
 ['Māhealani','the sixteenth night, when the moon is still full'],
 ['Kulu','the seventeenth night. Its name may mean to drop'],
 ['Lāʻau Kū Kahi','the first of three Lāʻau nights. Lāʻau means tree, wood and medicine, and by some accounts these are nights for gathering medicinal plants'],
 ['Lāʻau Kū Lua','the second of three Lāʻau nights'],
 ['Lāʻau Pau','the last of three Lāʻau nights'],
 ['ʻOle Kū Kahi','the first of three more ʻOle nights, which most accounts hold to be poor for fishing'],
 ['ʻOle Kū Lua','the second of three more ʻOle nights, which most accounts hold to be poor for fishing'],
 ['ʻOle Pau','the last ʻOle night of the month'],
 ['Kāloa Kū Kahi','the first of three Kāloa nights, named for the god Kanaloa'],
 ['Kāloa Kū Lua','the second of three Kāloa nights, named for the god Kanaloa'],
 ['Kāloa Pau','the last of three Kāloa nights, named for the god Kanaloa'],
 ['Kāne','the twenty-seventh night, named for the god Kāne'],
 ['Lono','the twenty-eighth night, named for the god Lono'],
 ['Mauli','the twenty-ninth night, the last sliver of the old moon'],
 ['Muku','the last night. Its name means cut off, and the moon is not seen']];
const NAKSHATRAS=[['Ashwini','the horse riders'],['Bharani','the bearer'],['Krittika','the cutters, named for the Pleiades'],['Rohini','the red one, named for the star Aldebaran'],['Mrigashira','the deer’s head'],['Ardra','the moist one'],
 ['Punarvasu','the two that bring back good things'],['Pushya','the nourisher'],['Ashlesha','the embrace'],['Magha','the bountiful one'],['Purva Phalguni','the former reddish one'],['Uttara Phalguni','the latter reddish one'],
 ['Hasta','the hand'],['Chitra','the bright one, named for the star Spica'],['Swati','named for the star Arcturus'],['Vishakha','the forked branch'],['Anuradha','the one that follows Radha'],['Jyeshtha','the eldest, named for the star Antares'],
 ['Mula','the root'],['Purva Ashadha','the former unconquered one'],['Uttara Ashadha','the latter unconquered one'],['Shravana','hearing'],['Dhanishtha','the wealthiest'],['Shatabhisha','needing a hundred healers'],
 ['Purva Bhadrapada','the former lucky feet'],['Uttara Bhadrapada','the latter lucky feet'],['Revati','the wealthy one']];
const MANAZIL=[['al-Sharaṭān','the two signs'],['al-Buṭayn','the little belly'],['al-Thurayyā','the Pleiades'],['al-Dabarān','the follower, named for the star Aldebaran'],['al-Haqʿa','the hair whorl'],['al-Hanʿa','the brand mark'],['al-Dhirāʿ','the forearm'],
 ['al-Nathra','the tip of the lion’s nose'],['al-Ṭarf','the lion’s glance'],['al-Jabha','the forehead'],['al-Zubra','the mane'],['al-Ṣarfa','the change of weather'],['al-ʿAwwāʾ','the howler'],['al-Simāk al-Aʿzal','the unarmed Simāk, named for the star Spica'],
 ['al-Ghafr','the covering'],['al-Zubānā','the claws'],['al-Iklīl','the crown'],['al-Qalb','the heart, named for the star Antares'],['al-Shawla','the scorpion’s raised tail'],['al-Naʿāʾim','the ostriches'],['al-Balda','the empty place'],
 ['Saʿd al-Dhābiḥ','the lucky star of the slaughterer'],['Saʿd Bulaʿ','the lucky star of the swallower'],['Saʿd al-Suʿūd','the luckiest of the lucky stars'],['Saʿd al-Akhbiya','the lucky star of the tents'],
 ['al-Fargh al-Muqaddam','the front spout of the bucket'],['al-Fargh al-Muʾakhkhar','the rear spout of the bucket'],['Baṭn al-Ḥūt','the belly of the fish']];
// Japan's names for the nights of the lunar month (by its day)
const JAPAN_NIGHTS={3:['mikazuki','the third-day moon, the thin crescent'],13:['jūsan’ya','the thirteenth night'],15:['jūgoya','the fifteenth night, the full-moon night'],
 16:['izayoi','the sixteenth night. Its name means hesitating, because the moon rises a little later'],17:['tachimachizuki','the moon you wait for standing up'],18:['imachizuki','the moon you wait for sitting down'],
 19:['nemachizuki','the moon you wait for lying down'],20:['fukemachizuki','the moon you wait for late into the night']};
// festivals by the day of a lunar calendar: [month, day, line]
const MOON_FESTS={chinese:[[1,1,'Today is Lunar New Year’s Day in China, Korea, Vietnam and many other places, give or take a day.'],[1,15,'Tonight is the Lantern Festival in China, the first full moon of the year.'],
  [5,5,'Today is the Dragon Boat Festival in China, and Dano in Korea.'],[7,7,'Tonight is Qixi in China and Chilseok in Korea, the night the weaver and the cowherd meet across the Milky Way.'],
  [7,15,'Tonight is the Ghost Festival in China, when food is set out and paper offerings are burned for the dead.'],[8,15,'Tonight is the Mid-Autumn Festival in China, Chuseok in Korea and moon viewing night in Japan.'],
  [9,9,'Today is the Double Ninth Festival in China, a day for climbing hills and honouring the old.']],
 hebrew:[[/^Nisan/i,14,'Passover begins at sundown tonight.'],[/^Tishr/i,14,'Sukkot begins at sundown tonight.'],[/^Adar( II)?$/i,14,'Today is Purim.'],[/^Sh[e’']?vat/i,15,'Today is Tu BiShvat, the new year of the trees.']], // month names are matched loosely: browsers spell them a little differently (Tishri, Tishrei); in a leap year Purim is in Adar II, never Adar I
 islamic:[[9,1,'About now Ramadan begins, when the new crescent is seen.'],[10,1,'About now is Eid al-Fitr, the feast at the end of the Ramadan fast.'],[12,10,'About now is Eid al-Adha, the feast of the sacrifice.']]};
const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd','th','th','th','th','th','th'][n%10]);
function calParts(cal,t){try{const p=new Intl.DateTimeFormat('en-u-ca-'+cal,{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date(t)),g=k=>(p.find(x=>x.type===k)||{}).value||'';
  const m=g('month'),leap=/bis|L/i.test(m);return {day:parseInt(g('day'),10),month:parseInt(m,10),leap,name:new Intl.DateTimeFormat('en-u-ca-'+cal,{month:'long'}).format(new Date(t))};}catch(e){return null}}
function hawaiiNight(t){const n=Math.round(moonAge(t));return n<1||n>29?30:n;} // 1 to 30
function nakshatraAt(t){const y=new Date(t).getUTCFullYear()+new Date(t).getUTCMonth()/12,ay=23.853+.013969*(y-2000),lon=((skyLon('moon',t)-ay)%360+360)%360;return Math.floor(lon/(360/27))%27;}
function manzilAt(t){const lon=((skyLon('moon',t))%360+360)%360;return Math.floor(lon/(360/28))%28;}
function moonTraditions(t){t=t??Date.now();const out=[];
 const h=HAWAII_NIGHTS[hawaiiNight(t)-1];out.push({where:'Hawaiʻi',say:'In the Hawaiian moon calendar tonight is about '+h[0]+', '+h[1]+'.'});
 const ch=calParts('chinese',t);
 if(ch&&!ch.leap&&JAPAN_NIGHTS[ch.day]){const j=JAPAN_NIGHTS[ch.day];out.push({where:'Japan',say:'In Japan tonight’s moon is called '+j[0]+', '+j[1]+'.'+(ch.day===13&&ch.month===9?' In the ninth month it is the second moon viewing night of autumn.':'')});}
 const nk=NAKSHATRAS[nakshatraAt(t)];out.push({where:'India',say:'In Indian astrology the moon is in '+nk[0]+', '+nk[1]+'. It is one of 27 lunar mansions.'});
 const mz=MANAZIL[manzilAt(t)];out.push({where:'Arabic',say:'In Arabic astrology the moon is in '+mz[0]+', '+mz[1]+'. It is one of 28 lunar mansions.'});
 const he=calParts('hebrew',t),is=calParts('islamic-umalqura',t),d=[];
 if(ch)d.push('the '+ORD(ch.day)+' day of the '+ORD(ch.month)+(ch.leap?' (leap)':'')+' month in the Chinese calendar');
 if(he)d.push('the '+ORD(he.day)+' of '+he.name+' in the Hebrew calendar');
 if(is)d.push('about the '+ORD(is.day)+' of '+is.name+' in the Islamic calendar');
 if(d.length)out.push({where:'Calendars',say:'It is '+(d.length>1?d.slice(0,-1).join(', ')+' and '+d[d.length-1]:d[0])+'.'});
 const fest=[];if(ch&&!ch.leap)for(const[m,dd,s]of MOON_FESTS.chinese)if(ch.month===m&&ch.day===dd)fest.push(s);
 if(he)for(const[m,dd,s]of MOON_FESTS.hebrew)if(m.test(he.name)&&he.day===dd)fest.push(s);
 if(is)for(const[m,dd,s]of MOON_FESTS.islamic)if(is.month===m&&is.day===dd)fest.push(s);
 return {lines:out,fest};}

;/* ======== js/moonpage.js ======== */
'use strict';
/* THE MOON PAGE (Jackie, Nov 25: "Let's redo the moon thing", then a page "plus the evening's astrological significance or features in
   different cultures"). A tap on the moon dial opens one card about tonight's moon: its picture (the same little moon that hangs in
   the window, drawn large), its phase and how lit it is, what that does tonight, and then what tonight's moon
   is in several traditions, Western astrology among them, each on the same footing (js/moonlore.js). A festival is listed only on its own night. Nothing is sent anywhere:
   it is all worked out on the phone from the date. */
let moonEl=null;
/* THE MOON'S PICTURE (Jackie, Nov 25: "find images to represent the moon from classic public domain", "to replace the shitty one of for
   instance a waning gibbous"; shown the candidates: "Yes, Hevelius"). Johannes Hevelius watched the moon from a rooftop in Danzig and
   engraved it night by night through a whole month for the book Selenographia (1647). The 28 plates are kept with the game, each cut
   to the moon and otherwise untouched (moon/hNN.jpg, tools/moon_plates.py; scans from the Bibliothèque nationale de France, public
   domain). The page shows the plate nearest tonight's moon, by its age in days. Hevelius drew the moon as it stands in the northern
   sky; south of the equator the picture is turned upside down, which is how the moon looks from there. */
const MOON_PLATE_AGE=[0.0, 1.09, 2.18, 3.28, 4.37, 5.46, 6.55, 7.65, 8.74, 9.83, 10.92, 12.02, 13.11, 14.2, 15.3, 16.25, 17.19, 18.14, 19.08, 20.03, 20.98, 21.92, 22.87, 23.82, 24.76, 25.71, 26.65, 27.6];
function moonPlate(t){const a=moonAge(t);let best=0,bd=99;MOON_PLATE_AGE.forEach((p,i)=>{const d=Math.min(Math.abs(p-a),MOON_MONTH-Math.abs(p-a));if(d<bd){bd=d;best=i;}});return 'moon/h'+String(best+1).padStart(2,'0')+'.jpg';}
function moonSouth(){try{const h=typeof homePlace==='function'?homePlace():null;return !!h&&h.lat<0;}catch(e){return false;}}
// Only tonight (Jackie, Nov 25: "stay in the present and skip any reference to tomorrow's moon unless it explicitly affects today's reading"):
// no countdown to the next full or new moon, and no word on when the moon changes sign.
function moonPhaseLines(t){const name=moonName(t),lit=Math.round(moonLit(t)*100);
 return [name==='new moon'?'Tonight is the new moon, when the sky is dark.':name==='full moon'?'Tonight is the full moon.':/quarter/.test(name)?'Tonight the moon is at its '+name+', half lit.':'Tonight the moon is a '+name+', '+lit+'% lit.'];}
/* WHAT TONIGHT'S MOON DOES (Jackie, Nov 25: "I love significance -- I need to care ... what does that affect? tides? moods?"). Three plain
   lines for tonight's phase: the tides (the sun and moon pull together at new and full moon and against each other at the half moons),
   when the moon is up and how dark the night is, and what Western astrologers hold the phase to be good for, said as their view. */
const MOON_DOES={
 'new moon':['The sun and moon pull the sea in the same direction tonight, so the tides are about at their strongest. High tides are higher and low tides lower.','The moon is up in the daytime, so the night is at its darkest. It is the best night for seeing stars.','Astrologers call the new moon a time for beginning things.'],
 'waxing crescent':['The tides are getting gentler each day as the moon moves out of line with the sun.','The moon is low in the west after sunset and sets in the evening. The rest of the night is dark.','Astrologers call a growing moon a time for starting things and building them up.'],
 'first quarter':['The sun and moon pull the sea at right angles tonight, so the tides are about at their gentlest.','The moon is high at sunset and sets around midnight.','Astrologers call the first half moon a time for decisions and for pushing on.'],
 'waxing gibbous':['The tides are getting stronger each day as the moon comes into line with the sun.','The moon is up for most of the night and sets before dawn.','Astrologers call a growing moon a time for starting things and building them up.'],
 'full moon':['The sun and moon pull the sea along the same line tonight, so the tides are about at their strongest. High tides are higher and low tides lower.','The moon rises at sunset and is up all night. It is bright enough to cast shadows.','Astrologers call the full moon the time when things come to a head and feelings run high. People have long blamed it for restless nights. Studies have not found that it changes how people behave. A few have found people sleep a little less in the nights before it, and others have found nothing.'],
 'waning gibbous':['The tides are getting gentler each day as the moon moves out of line with the sun.','The moon rises after dark and is still up in the morning.','Astrologers call a shrinking moon a time for finishing things and letting them go.'],
 'last quarter':['The sun and moon pull the sea at right angles tonight, so the tides are about at their gentlest.','The moon rises around midnight and is high at dawn. The evening is dark.','Astrologers call the last half moon a time for clearing out and tidying up.'],
 'waning crescent':['The tides are getting stronger each day as the moon comes into line with the sun.','The moon rises in the last hours before dawn, so most of the night is dark.','Astrologers call a shrinking moon a time for finishing things and letting them go.']};
function moonSignLines(t){if(typeof skyChart!=='function')return [];const sky=skyChart(t).moon;return ['In Western astrology the moon is in '+sky.name+', '+SIGN_IS[sky.i]+'.'];}
function openMoonPage(){if(moonEl)return;const t=Date.now(),el=document.createElement('div');moonEl=el;el.className='screen moonpg';
 const add=(p,tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;p.appendChild(e);return e;};
 const x=add(el,'button','tsb mpx','×');x.type='button';x.setAttribute('aria-label','Close');
 const card=add(el,'div','tsb mpcard');
 const top=add(card,'div','mptop');
 const fig=add(top,'div','mpfig'),im=add(fig,'img','mppic');im.alt='';im.draggable=false;im.src=moonPlate(t);if(moonSouth())im.classList.add('mpsouth');add(fig,'div','mpcredit','Johannes Hevelius, 1647');
 const tt=add(top,'div','mptt');const nm=moonName(t);add(tt,'h2','mph',nm[0].toUpperCase()+nm.slice(1));
 for(const s of moonPhaseLines(t))add(tt,'p','',s);
 /* Each line sits in its own little rounded box with a coloured tag saying what it is about (Jackie, Nov 25: "each little thing ... in its
    own cute little rounded box like on its own card in that card ... a lot more kawaii AND cool"). The colours are flat pastels with the
    game's dark outline; a tag's colour goes with its box. */
 const box=(grid,tag,text,tint)=>{const b=add(grid,'div','mpitem mp'+tint);add(b,'span','mpchip',tag);add(b,'p','',text);return b;};
 const sect=(title)=>{add(card,'h3','mpsub',title);return add(card,'div','mpgrid');};
 const D=MOON_DOES[nm]||[],g1=sect('What it does tonight');[['Tides','aqua'],['Sky','lilac'],['Astrologers say','pink']].forEach(([tag,tint],k)=>{if(D[k])box(g1,tag,D[k],tint);});
 if(typeof moonTraditions==='function'){const E=moonTraditions(t);
  if(E.fest.length){const g=sect('Tonight');for(const s of E.fest)box(g,'Festival',s,'gold');}
  const g2=sect('Tonight’s moon in different traditions'),cal=E.lines.filter(l=>l.where==='Calendars'),trad=E.lines.filter(l=>l.where!=='Calendars'); /* no tradition is the default one and the rest "elsewhere" (Jackie, Nov 25): Western astrology is one box among the others, in A to Z order of where each comes from */
  for(const s of moonSignLines(t))trad.push({where:'Western',say:s});trad.sort((a,b)=>a.where.localeCompare(b.where));
  const TAG={Arabic:['Arabic','sand'],'Hawaiʻi':['Hawaiian','mint'],India:['Indian','peach'],Japan:['Japanese','pink'],Western:['Western','lilac']};
  for(const l of trad){const[tag,tint]=TAG[l.where]||[l.where,'sand'];box(g2,tag,l.say,tint);}
  if(cal.length){const g3=sect('Today’s date');for(const l of cal)box(g3,'Calendars',l.say,'aqua');}}
 el.addEventListener('click',e=>{if(e.target===el)closeMoonPage();});x.addEventListener('click',e=>{e.stopPropagation();closeMoonPage();});
 ui.appendChild(el);}
function closeMoonPage(){if(!moonEl)return;moonEl.remove();moonEl=null;sfx('tick');}

;/* ======== js/input.js ======== */
'use strict';
/* Input: pointer/mouse/keyboard, tapping and dragging plants, what each spot in the room does. */
const drag={on:false,down:false,sx:0,sy:0,justDropped:false};
/* ---------- input ---------- */
function toGame(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/S,(e.clientY-r.top)/S];}
const inR=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
const alphaCache=new Map();function alphaAt(im,u,v){let a=alphaCache.get(im.src);if(!a){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);try{a=x.getImageData(0,0,c.width,c.height).data;}catch(e){a=null;}alphaCache.set(im.src,a||0);}if(!a)return 255;u=Math.floor(u);v=Math.floor(v);if(u<0||v<0||u>=im.naturalWidth||v>=im.naturalHeight)return 0;return a[(v*im.naturalWidth+u)*4+3];}
// tap only on the plant's painted pixels (with a little slack), so things peeking out behind it stay clickable
function onPlantPx(x,y){if(st.stage<0||behindCurtain())return false;const b=plantBox();if(!b.img||!ok(b.img))return onPlant(x,y);const sx=b.img.naturalWidth/b.w,sy=b.img.naturalHeight/b.h;for(const[dx,dy]of[[0,0],[10,0],[-10,0],[0,10],[0,-10]])if(alphaAt(b.img,(x+dx-b.x)*sx,(y+dy-b.y)*sy)>40)return true;return false;}
function onPlant(x,y){if(st.stage<0||behindCurtain())return false;const b=plantBox();return x>=b.x-10&&x<=b.x+b.w+10&&y>=b.y-10&&y<=baseY()+4;}
// over a book you can open, the cursor is a magnifying glass (Jackie, Nov 17); the same checks, in the same order, as the tap below
function overBook(x,y){return st.started&&st.stage>=0&&!held.tool&&!onPlantPx(x,y)&&!sillHit(x,y)&&!catHit(x,y)&&!inR(x,y,DRAWERS)&&!inR(x,y,MOONBOX)&&onBookshelf(x,y);}
cv.addEventListener('mousemove',e=>{[mx,my]=toGame(e);cv.style.cursor=held.tool?'none':overBook(mx,my)?'zoom-in':'pointer';});
cv.addEventListener('mouseleave',()=>{mx=my=-99;});
function focusPlantAt(x,y,box){if(!(st.others||[]).length)return;const hk=box==='can'?holdK(x,y):1,hit=()=>st.stage>=0&&(box==='can'?pourOver(x,y,hk):box?onPlant(x,y):onPlantPx(x,y));
 let best=-2,by=-1;eachPlant(i=>{if(hit()&&baseY()>by){by=baseY();best=i;}});if(best>=0){swapIn(best);ACT=st.id;}}
let canFresh=0;
cv.addEventListener('pointerdown',e=>{const [fx0,fy0]=toGame(e);if(st.started)focusPlantAt(fx0,fy0,held.tool==='can'?'can':!!held.tool);if(!st.started||st.stage<0||held.tool)return;const [x,y]=toGame(e);if(!st.night&&!onPlantPx(x,y)&&(inR(x,y,CAN)||inR(x,y,COOLER))&&!document.querySelector('.screen')&&!bubble){canTake(x,y);mx=x;my=y;canFresh=performance.now();return;} /* the cup is in your hand as soon as you touch the cooler, so you can drag straight to a plant */if(onPlantPx(x,y)){drag.down=true;drag.id=st.id;drag.sx=x;drag.sy=y;}});
cv.addEventListener('pointermove',e=>{const [x,y]=toGame(e);mx=x;my=y;if(drag.down&&!drag.on&&Math.hypot(x-drag.sx,y-drag.sy)>14){drag.on=true;drag.from={perch:st.perch,free:st.free&&{...st.free},seed:(st.place||{}).seed};sfx('soil');closeBubble();}});
addEventListener('pointerup',e=>{if(!drag.down)return;drag.down=false;if(!drag.on)return;drag.on=false;drag.justDropped=true;
 const gp=stageGroup();
 const from=drag.from||{};
 if(gp!=='seed'){const was=spotKey(); // kids, teens, adults: onto a free piece of furniture their age fits on, if you drop it near one; anywhere else, the floor
  const near=PERCH[ageName()].filter(k=>(k===was||!perchTaken(k))&&spaceFree(k)).map(k=>[k,k==='chair'&&inR(mx,my,CHAIR)?0:Math.hypot(mx-SPOT[k].x,my-SPOT[k].y)]).sort((a,b)=>a[1]-b[1])[0]; // anywhere over the armchair (back or seat) counts as the chair
  if(near&&near[1]<130){st.perch=near[0];st.walk=null;pickChair();sfx(near[0]===was?'tick':'pop');save();return;}
  const h=plantBoxRaw().h,spot=nearestClearFloor(mx,my+h*.15); // the clear bit of floor nearest where you let go
  if(spot){st.perch=null;st.free=spot;sfx('pop');}else{st.perch=from.perch;if(from.free)st.free=from.free;sfx('tick');} // nowhere clear: back where you picked it up
  st.walk=null;pickChair();spotKey();save();return;}
 let best=null,bd=1e9;for(const k of GROUPS[gp]){if(otherPos().some(q=>q.k===k))continue;const sp=SPOT[k];const d=Math.hypot(mx-sp.x,my-sp.y);if(d<bd){bd=d;best=k;}} // seeds: the nearest free one, never a taken pot spot
 if(!best)best=from.seed||spotKey();
 st.place=st.place||{};const was=spotKey();st.place[gp]=best;sfx(best===was?'tick':'pop');save();});
cv.addEventListener('contextmenu',e=>{e.preventDefault();held.tool=null;});
addEventListener('keydown',e=>{if(e.key==='Escape'){held.tool=null;closeBubble();}});
cv.addEventListener('click',e=>{if(drag.justDropped){drag.justDropped=false;return;}if(!st.started||st.stage<0)return;const [x,y]=toGame(e);closeBubble();sfx('tick');
 if(!held.tool&&!onPlantPx(x,y)&&sillHit(x,y)){sillTap();return;} // what Sloth's paw left on the windowsill
 if(!held.tool&&!onPlantPx(x,y)&&catHit(x,y)){petCat(x);return;}
 if(!held.tool&&!onPlantPx(x,y)&&inR(x,y,DRAWERS)){openArchive();return;} // the drawers hold the files of past monsters (Jackie, Nov 8); the journal opens from a name tag
 if(!held.tool&&!onPlantPx(x,y)&&seasonPoke(x,y))return; // the pumpkin or the tree, sitting on the book stack (js/seasonal.js)
 if(!held.tool&&!onPlantPx(x,y)&&inR(x,y,MOONBOX)){fidgetPoke(x,y);openTarot();return;} // the moon box on the right bookcase: a tarot reading (js/tarot.js), day or night
 if(!held.tool&&!onPlantPx(x,y)&&inR(x,y,CUPBOARD)){cubOpen();return;} // the star door: Tofu's cupboard (js/cupboard.js)
 if(!held.tool&&!onPlantPx(x,y)&&onBookshelf(x,y)){openBooks(bookZone(x,y).books);return;} // any book: both bookcases, the crate book, the book stack
 if(!held.tool&&!st.noLights&&typeof lightsTap==='function'&&inR(x,y,LIGHTS_TAP)){lightsTap();return;} // the string lights along the top of the wall: a tap turns them off or on (js/decor.js)
 if(!held.tool&&!onPlantPx(x,y)&&inR(x,y,SAMPLER)){openSampler();return;} // the sampler on the top shelf opens its own app (js/sampler.js), day or night
 if(!held.tool&&!onPlantPx(x,y)&&inR(x,y,RADIO)){radioTap();fidgetPoke(x,y);return;} // the radio on the desk: on or off (js/radio.js), day or night
 /* GOODNIGHT IS AT THE BASSINET (Jackie, Nov 27: "make clicking the bed a goodnight situation and then make clicking the journal a
    goodnight potential too but never the couch"; the bed she meant was the monsters' bassinet, not the cat's bed, which had been
    given the question by mistake: "the pet bed shouldn't signal a goodnight it should bounce. only the bassinet and the chair
    when someone's in it"). By day a tap on the bassinet, anywhere the monster in it is not, asks whether to settle in for the
    night; the journal has a Goodnight button too (js/journal.js). The armchair asks only while someone is in it, a monster or
    the cat; empty, it does nothing. The cat's bed bounces like any other thing in the room. */
 /* goodnight is only in the journal now: a tap on the bassinet or the occupied armchair no longer asks (Jackie, Dec 2: "Change goodnight option to only if you click the journal not the bed or chair etc") */
 if(!held.tool&&!onPlantPx(x,y)&&fidgetPoke(x,y))return; // doodads work day or night
 if(st.night){ // night: lights and curtains still work; wake only on purpose
  if(inR(x,y,FLOOR)||inR(x,y,FLOOR_POLE)){st.lamp=!st.lamp;sfx(st.lamp?'chime':'sigh');save();return;}
  if(inR(x,y,LAMP)){st.desk=st.desk===false;save();return;}
  if(inR(x,y,WALL_LAMP)){st.wall=st.wall===false;save();return;}
  if(inR(x,y,WIN)){st.curtain=st.curtain==='open'?'closed':'open';sfx('paper');save();return;}
  openBubble(x-120,y-90,'Wake up for a new day?'+tsChoices(CHOICES.wake),{y:()=>{closeBubble();wake();},n:closeBubble});return;} // any other tap asks whether to wake up
 if(held.tool==='can'){if(performance.now()-canFresh<700)return; /* the tap that picked it up never pours */
  faceAt(x);const id=canTarget(x,y);if(id!=null){canPour(id,x,y);return;} /* a tap on a plant, or with the spout over it, pours */
  if(inR(x,y,CAN)||inR(x,y,COOLER)){held.tool=null;sfx('tick');return;} /* tapped back onto the cooler: put down */
  tell('Hold the cup over a plant and it pours.',{kind:'teach',key:'canHow'});return;} /* a miss keeps the cup in your hand */
 const on=held.tool?onPlant(x,y):onPlantPx(x,y);
 if(held.tool&&on){useTool(x,y);return;}
 if(held.tool){held.tool=null;return;}
 if(on){if(growTap())return; /* ready to grow up: it grows now (js/growup.js) */pet();return;}
 if(inR(x,y,CAN)||inR(x,y,COOLER)){canTake(x,y);canFresh=performance.now();return;} // the water cooler: you take the cup, filled, to water with
 // treats only come from the mini fridge (Jackie, Nov 18; it was the SNACKS cabinet)
 if(inR(x,y,JAR)){openSnacks(x,y);return;}
 if(inR(x,y,WIN)){st.curtain=st.curtain==='open'?'closed':'open';sfx('paper');return;}
 if(inR(x,y,FLOOR)||inR(x,y,FLOOR_POLE)){st.lamp=!st.lamp;sfx('tick');sfx(st.lamp?'chime':'sigh');save();return;}
 if(inR(x,y,LAMP)){st.desk=st.desk===false;sfx('tick');save();return;}
 if(inR(x,y,WALL_LAMP)){st.wall=st.wall===false;sfx('tick');save();return;}

});
function chairTaken(){return allRaw().some(p=>p.stage>=0&&(p.perch==='chair'||p.id===chairId))||(typeof cat!=='undefined'&&cat.spot==='chair');} // a monster sitting or napping in the armchair, or the cat on it

;/* ======== js/start.js ======== */
'use strict';
/* Start: title screen, seed quiz, welcome back, goodnight and morning. */
// quiz: four traits, each with a pool of cute questions; answer index -> bit
const QUIZ=[
 [['Rainy day or sunny day?','Rainy day','Sunny day'],['Pick a cloud shape:','A fluffy puff','A pointy wisp'],['Pebble or crystal?','A smooth pebble','A sharp crystal']],
 [['Nap in a teacup or a hammock?','A teacup','A hammock'],['Hide under a mushroom or a tall fern?','A mushroom','A tall fern'],['Snack size?','A tiny crumb','A long noodle']],
 [['Whisper a secret or giggle loudly?','Giggle loudly','Whisper a secret'],['Stretch up or flop down?','Stretch up','Flop down'],['Morning bird or sleepy moth?','Morning bird','Sleepy moth']],
 [['Honey toast or a pickle?','Honey toast','A pickle'],['Smooth stone or crunchy leaf?','Smooth stone','Crunchy leaf'],['Bubble bath or leaf pile?','Bubble bath','Leaf pile']]];

/* ---------- day cycle ---------- */
function tuckIn(){if(st.stage>=4)setTimeout(()=>earnPot('moon'),2600);closeBubble();held.tool=null;sfx('sigh');const start=st.dayT,t0=performance.now();
 const step=()=>{const k=Math.min(1,(performance.now()-t0)/2500);if(!clockLive())st.dayT=start+(.9-start)*k; // on the real clock the room goes dark when everyone's asleep
 if(k<1)requestAnimationFrame(step);else{st.night=true;st.nightAt=Date.now();tell('Good night, sleep tight.',{kind:'important'});}};step();}
function wake(){eachPlant(()=>{if(st.stage>=0)wakePlant();});wakeRoom();goMorning();}
function wakePlant(){const q=['thirst','attention','light'].filter(n=>st.met[n]).length/3;
 st.lc=clamp(st.lc+(Object.keys(st.met).length>=2?.05:-.05),-1,1);const ng=st.nge||0,nl=st.nlc||0;st.ge=ng+(st.ge-ng)*.9;st.lc=nl+(st.lc-nl)*.9; // drifts back toward its NATURE, not toward bland
 st.lastNight=st.stage>=4&&q>=.99?'well':''; // wakeRoom names who slept well; growing happens on the clock now (Tamagotchi time), not here
 st.met={};st.lightGood=0;st.needs.thirst=Math.max(st.needs.thirst,.65);
 // COMMITMENT (Jackie): a charm stays while you keep giving its treat; after KEEP days without it, the charm drifts away (it comes back faster: 3 treats)
 const KEEP=3,FADE_WORD={solar:'sunny',peat:'moss',cotton:'sugar',pizza:'pizza',plants:'flower',fossil:'dino',blood:'blood'};st.tLast=st.tLast||{};const faded=[];
 for(const t of SNACKS){if((st.traits||[]).includes(t.trait)&&st.day-(st.tLast[t.id]||st.day)>KEEP){st.traits=st.traits.filter(x=>x!==t.trait);st.dormant=(st.dormant||[]).concat(t.trait);st.treats[t.id]=0;if(st.wear===t.trait)st.wear=null;faded.push(t);}}
 if(faded.length){const fw=who();setTimeout(()=>tell(fw+', no longer a '+faded.map(t=>FADE_WORD[t.id]).join(' or ')+'-monster? Try a new snack for a new accessory and trait.',{kind:'info'}),5500);}
}
function wakeRoom(){st.day++;st.dayT=clockLive()?clockDayT():0;st.night=false;st.lastMorning=morningOf();sfx('chime');patFull(); // the cat's patience is full each morning
 const d=new Date(),season=seasonNow();
 const slept=allRaw().filter(q=>q.stage>=4&&q.lastNight),all=allRaw().filter(q=>q.stage>=4); // who slept well, by name
 const well=!slept.length?'':slept.length>1&&slept.length===all.length?' Both slept well and their dreams were pleasant and relaxing.':' '+slept.map(q=>nameOf(q,true)).join(' and ')+(slept.length>1?' slept well and their dreams were':' slept well and its dreams were')+' pleasant and relaxing.';
 tell(`Morning! Day ${st.day}.`+well,{kind:'important'});slothArrive();save();}
/* ---------- start + quiz ---------- */
/* WELCOME BACK (Jackie, Nov 7): it tells you what happened while you were away, in fun ways that fit each monster's nature, mood
   and friendships, and EVERYTHING it says is really there in the room: the game makes it happen first, then says it.
   Away a while (30+ min): everyone got a little thirsty (they're paler); one thing per monster or pair, picked from what's true of them:
     friends -> they scooted close together;  bickering -> they're sulking on opposite sides (grumpy faces, then they make up);
     very chaotic -> bouncing in moon gravity;  chaotic -> wandered to a new spot;  away 6+ hours -> one dozed off (Zzz).
   The cat: curls up by a monster it naps with (or a sweet one, once fond of you); keeps far away from a spooky one; else naps somewhere.
   The greeting is a small thing the monster does right then (a heart, a nod, a wiggle, a sly grin, a bounce), not a claim about before. */
const AREA=x=>x<520?'by the window':x<980?'by the armchair':'by the desk';
function onFloor(q){let f=false;withPlant(q.id,()=>{f=st.stage>=4&&spotKey()==='free'&&!st.float;});return f;}
function moveTo(q,x){withPlant(q.id,()=>{const c=nearestClearFloor(clamp(x,FLOOR_X0+80,FLOOR_X1-80),st.free?st.free.y:FLOOR_FRONT);if(c){st.free=c;st.walk=null;}});}
function awayStory(away){const bits=[],P=allRaw().filter(q=>q.stage>=4),cap=t=>t.charAt(0).toUpperCase()+t.slice(1),nm=q=>nameOf(q,true);
 if(away>30){eachPlant(()=>{if(st.stage>=0)st.needs.thirst=Math.max(st.needs.thirst,.55);});const n=allRaw().filter(q=>q.stage>=0).length;bits.push(n===2?'Both got a little thirsty.':allNames(true).text+' got a little thirsty.');}
 let used=new Set();
 if(away>30&&P.length===2&&onFloor(P[0])&&onFloor(P[1])){const [a,b]=P,r=rel(a,b);
  if(r==='friends'){let wa=0,wb=0;withPlant(a.id,()=>{wa=plantBoxRaw().w;});withPlant(b.id,()=>{wb=plantBoxRaw().w;});const gap=wa/2+wb/2+30; // side by side, never overlapping
   let x=a.free.x+(a.free.x<835?gap:-gap);if(x>FLOOR_X1-60||x<FLOOR_X0+60)x=a.free.x-(a.free.x<835?gap:-gap);withPlant(b.id,()=>{st.free={x:Math.round(x),y:a.free.y};st.walk=null;});used=new Set([a.id,b.id]);bits.push(nm(a)+' and '+nm(b)+' scooted close together.');}
  else if(r==='bicker'){const left=a.free.x<=b.free.x?a:b,right=left===a?b:a;moveTo(left,FLOOR_X0+120);moveTo(right,FLOOR_X1-120);for(const q of [a,b])withPlant(q.id,()=>{st.grump=6;});used=new Set([a.id,b.id]);
   bits.push(nm(a)+' and '+nm(b)+' are sulking on opposite sides of the room.');setTimeout(()=>{sfx('chime');for(const q of [a,b])withPlant(q.id,()=>{const bb=plantBox();burst('heart',bb.x+bb.w/2,bb.y-20,2);});tell('…and they made up. They always do.',{kind:'info',key:'madeup'});},7000);}}
 if(away>30)for(const q of P){if(used.has(q.id)||bits.length>=3)continue;let said='';
  withPlant(q.id,()=>{const p=pers(),floor=spotKey()==='free'&&!st.float;
   if(p.l==='chaotic'&&floor&&st.lc<=-.6){st.float={h:0,vh:280,vx:(Math.random()<.5?-1:1)*55};said=who()+' is bouncing around in moon gravity. Drag '+who()+' back down!';}
   else if(p.l==='chaotic'&&floor){const x=st.free.x<835?rnd(1000,1350):rnd(300,650),c=nearestClearFloor(x,st.free.y);if(c&&Math.abs(c.x-st.free.x)>200){st.free=c;st.walk=null;said=who()+' wandered over '+AREA(c.x)+'.';}}
   else if(away>360&&!said){st.nap=45;said=who()+' dozed off waiting for you.';}});
  if(said){bits.push(said);used.add(q.id);}}
 // the cat: by a monster it naps with (or a sweet one once fond of you), far from a spooky one, else somewhere cozy
 const bond=q=>((st.catBond||{})[q.id]||{}).bond||0,sweet=P.find(q=>q.ge>.33)||null,spooky=P.find(q=>q.ge<-.33)||null;
 const buddy=P.slice().sort((x,y)=>bond(y)-bond(x)).find(q=>bond(q)>0)||(catTrust()>=TRUST_FOND?sweet:null);
 let ps=null;if(buddy)withPlant(buddy.id,()=>{ps=plantSideSpot();});
 if(ps){CAT_SPOTS.byplant=ps;cat.spot='byplant';cat.x=ps.x;cat.y=ps.y;cat.sc=ps.sc;cat.pose='loaf';cat.state='sleep';cat.nap=rnd(40,90);cat.pets=0;bits.push(catName()+' curled up next to '+nm(buddy)+'.');}
 else{const ks=Object.keys(CAT_SPOTS).filter(k=>k!=='byplant'&&k!=='front'&&catSpotFree(k));let k=ks[Math.floor(Math.random()*ks.length)],far=false;
  if(spooky&&ks.length){let sx=0;withPlant(spooky.id,()=>{const b=plantBox();sx=b.x+b.w/2;});k=ks.slice().sort((x,y)=>Math.abs(CAT_SPOTS[y].x-sx)-Math.abs(CAT_SPOTS[x].x-sx))[0];far=Math.abs(CAT_SPOTS[k].x-sx)>500;}
  if(k){const sp=CAT_SPOTS[k];cat.spot=k;cat.x=sp.x;cat.y=sp.y;cat.sc=sp.sc;cat.pose=sp.poses[0];cat.state='sleep';cat.nap=rnd(40,90);
   bits.push(far?catName()+' is napping as far from '+nm(spooky)+' as possible.':catName()+' napped on '+({bed:'the cat bed',rug:'the rug',chair:'the armchair',sill:'the windowsill',crate:'the milk crate',books:'the floor by the fridge'})[k]+'.');}}
 return bits;}
// the greeting: something the monster does right now, so you see it
function greetNow(){if(st.stage<4)return '';const p=pers(),b=plantBox(),W=who();
 if(p.g==='evil'){st.spookT=1.4;return W+' gives you a sly little grin.';}
 if(p.g==='good'){burst('heart',b.x+b.w/2,b.y-20,3);return W+' sends you a little heart.';}
 if(p.l==='chaotic'){st.tidyT=1.2;return W+' does a happy wiggle.';}
 if(p.l==='lawful'){st.bonkT=.5;st.bonkDir=1;return W+' gives you a small, proper nod.';}
 plantBoing(b.x+b.w/2);return W+' perks up.';}
function welcomeBack(){const away=LOADED_LAST_SEEN?(Date.now()-LOADED_LAST_SEEN)/60000:0;const bits=catchUp(away*60).concat(awayStory(away)); // grown first, so the rest sees the new ages
 setTimeout(()=>{if(st.stage>=4){const b=plantBox();plantBoing(b.x+b.w/2);sfx('giggle');}
  const A=allNames(true),t=!A.text||away<2?'Welcome back!':away<60?'Welcome back! '+A.text+' missed you.':away<1440?'Welcome back! '+A.text+(A.plural?' are':' is')+' so happy to see you.':'You\'re back! '+A.text+' waited for you.';
  const g=Math.random()<.5?greetNow():'';
  tell(t+(g?' '+g:''),{kind:'important'}); // short captions, one after another: the hello, then each thing that happened
  bits.forEach((x,i)=>tell((i===0?'While you were away: ':'')+x,{kind:'important',key:'away'+i}));},400);save();}
function startFlow(){
 if(st.started&&st.stage>=0){const s=screen(`<h1>Monster Plant</h1><p class="vername">Prototype V2: Two Rooms and Some Basics</p><p>Welcome back. Day ${st.day}.</p><div class="opts"><button data-k="go">Continue</button><button data-k="new">Start over</button></div>`,{go:d=>{d.remove();audioInit();ksPersist();welcomeBack();},new:d=>{d.remove();audioInit();ksCopy('before starting over');st=fresh();quiz();}});ksStart(s);return;} // starting over keeps a copy first (js/keepsafe.js)
 const s0=screen(`<h1>Monster Plant</h1><p>Prototype V2: Two Rooms and Some Basics</p><p>Sound on. A few silly questions decide which seed you get.</p><div class="opts"><button data-k="go">Begin</button><button data-k="load">Load a backup</button></div>`,{go:d=>{d.remove();audioInit();ksPersist();quiz();},load:()=>ksLoadFile()});ksOffer(s0);ksStart(s0);} // a backup file, or a copy still on this phone (js/keepsafe.js)
// THE OPENING (Jackie, Nov 4): every new game starts in the daytime, curtains open, both lamps off
function openingRoom(){Object.assign(st,{dayT:.3,night:false,curtain:'open',lamp:false,desk:false});curK=0;}
function quiz(){openingRoom();const picks=QUIZ.map(pool=>pool[Math.floor(Math.random()*pool.length)]);let bits=0,i=0;
 const ask=()=>{const q=picks[i];sfx('pop');
  screen(`<p class="tssmall">Question ${i+1} of 4</p><h1>${q[0]}</h1><div class="opts"><button data-k="a">${q[1]}</button><button data-k="b">${q[2]}</button></div>`,{a:d=>{d.remove();next(0);},b:d=>{d.remove();next(1);}});};
 const next=v=>{bits=bits*2+v;i++;if(i<4)ask();else plantSeed(bits);};ask();}
// a second plant only ever comes from Sloth's note (plants.js), never from the start screen (Jackie, Nov 7)
function plantSeed(sp){
 giveNature(st);st.species=sp;
 nameStep(st,()=>{st.started=true;st.stage=0;st.timer=0;if(!st.catBornAt)st.catBornAt=Date.now();openingRoom();if(clockLive()&&!brightHours(clockDayT())){st.lamp=true;st.desk=true;st.wall=true;} /* begun in the evening or at night: the lamps are on, so the first room is not a dark one (Jackie, Nov 25) */sfx('soil');
  tell(seedHello(st.name),{kind:'important'});save();});}
function seedHello(n){return 'Hello, '+n+'! Your little seed is on the window sill growing, or move it to the desk and turn on the lamp.';}
// its name is picked for it (js/names.js) and shared in the hello; rename it anytime by tapping its name in the journal (no naming screens)
function nameStep(p,done){if(!p.name)p.name=makeName(p);done();}

;/* ======== js/debug.js ======== */
'use strict';
/* Debug drawer (right side). Opening it switches to TEST MODE: a copy of the real save; nothing done here touches the real game. */
/* ---------- TEST MODE (Jackie): debug must never change the real game ----------
   Open: snapshot the real save (and the cat), then everything happens on that copy; saves go to TEST_KEY (saving.js).
   "Back to my game": the snapshot comes back exactly. "Keep these changes in my real game": only when asked (tap twice).
   Anything the game schedules for later while testing (a seed arriving, a title cheer) is dropped if test mode ends first. */
let dbgOpen=false,dbgHidden=false,dbgPid=null,testEpoch=0,realSnap=null;
const _setTimeout=window.setTimeout;
window.setTimeout=function(f,d,...a){if(!TESTING||typeof f!=='function')return _setTimeout.call(window,f,d,...a);const ep=testEpoch;return _setTimeout.call(window,()=>{if(TESTING&&testEpoch===ep)f(...a);},d);};
const plainCat=()=>JSON.stringify(cat,(k,v)=>v instanceof HTMLImageElement?undefined:v);
function enterTest(){save();realSnap={st:JSON.stringify(st),cat:plainCat(),byplant:CAT_SPOTS.byplant?{...CAT_SPOTS.byplant}:null,rugX:CAT_SPOTS.rug.x,screens:[...document.querySelectorAll('.screen')]};
 TESTING=true;testEpoch++;dbgPid=st.id;document.body.classList.add('testing');}
function leaveTest(keep){if(!TESTING)return;testEpoch++;
 if(!keep){st=Object.assign(fresh(),JSON.parse(realSnap.st));for(const k of Object.keys(cat))delete cat[k];Object.assign(cat,JSON.parse(realSnap.cat));
  if(realSnap.byplant)CAT_SPOTS.byplant=realSnap.byplant;else delete CAT_SPOTS.byplant;CAT_SPOTS.rug.x=realSnap.rugX;}
 SEASON_OVERRIDE=null;FX_OFF.clear();PAUSED=false;lightMap=false;depthLines=false;dbgFx=null;if(keep){cat.force=null;cat.hold=false;} // back: the cat is exactly as he was
 held.tool=null;drag.on=false;parts.length=0;zzNow=null;nudgeKey=null;ACT=st.id;pickChair();cap.style.transition='none';capClear();_setTimeout(()=>{cap.style.transition='';},50);closeBubble();for(const sc of document.querySelectorAll('.screen'))if(!realSnap.screens.includes(sc))sc.remove(); // no test captions, bubbles or screens left on the real game
 TESTING=false;if(keep){st.mode='visit';save();}/* the real game always follows the real clock */realSnap=null;document.body.classList.remove('testing');try{localStorage.removeItem(TEST_KEY);}catch(e){}}

/* ---------- the drawer ---------- */
const dbg=document.getElementById('dbg'),dbgTab=document.getElementById('dbgTab');
const DRAWER_W=()=>Math.min(300,Math.round(innerWidth*.4));
function placeDrawer(){const w=DRAWER_W(),show=dbgOpen&&!dbgHidden;dbg.style.width=w+'px';dbg.classList.toggle('open',show);dbgTab.style.display=dbgOpen&&dbgHidden?'block':'none';FIT_RIGHT=show?w:0;fit();}
function openDbg(){if(!dbgOpen){enterTest();dbgOpen=true;dbgHidden=false;buildDbg();}else dbgHidden=false;placeDrawer();}
function closeDbg(keep){leaveTest(keep);dbgOpen=false;dbgHidden=false;dbg.innerHTML='';placeDrawer();}
document.getElementById('dbgBtn').addEventListener('click',e=>{e.stopPropagation();if(dbgOpen&&!dbgHidden)dbgHidden=true,placeDrawer();else openDbg();});
dbgTab.addEventListener('click',e=>{e.stopPropagation();openDbg();});
addEventListener('resize',()=>{if(dbgOpen)placeDrawer();});

// live controls: each knows how to read its value back, so the drawer always shows what the game is doing (skipped while you're dragging it)
let SYNC=[];
function dbgSync(){if(!dbgOpen)return;for(const f of SYNC)try{f();}catch(e){}const s=dbg.querySelector('#dStatus');if(s)s.innerHTML=statusLine();}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
const OPENS={};function group(parent,title,open,fill){const d=el('details','grp');d.open=OPENS[title]??open;d.ontoggle=()=>{OPENS[title]=d.open;};d.appendChild(el('summary','',esc(title)));const body=el('div','gbody');d.appendChild(body);fill(body);parent.appendChild(d);return d;}
function row(p,label){const r=el('div','row');if(label)r.appendChild(el('label','',esc(label)));p.appendChild(r);return r;}
function slider(p,label,min,max,step,get,set,fmt=v=>(+v).toFixed(2)){const r=row(p,label),i=el('input');Object.assign(i,{type:'range',min,max,step});const o=el('output');r.append(i,o);
 i.oninput=()=>{set(+i.value);o.textContent=fmt(+i.value);};SYNC.push(()=>{if(document.activeElement===i)return;const v=get();i.value=v;o.textContent=fmt(v);});return i;}
function seg(p,label,opts,get,set){const r=row(p,label),w=el('div','seg');r.appendChild(w);const bs=opts.map(([v,t])=>{const b=el('button','',esc(t));b.type='button';b.onclick=()=>{set(v);dbgSync();};w.appendChild(b);return [v,b];});
 SYNC.push(()=>{const g=get();for(const[v,b]of bs)b.classList.toggle('on',v===g);});}
function toggle(p,label,get,set){seg(p,label,[[true,'on'],[false,'off']],()=>!!get(),set);}
function pick(p,label,opts,get,set){const r=row(p,label),s=el('select');opts.forEach(([v,t])=>{const o=el('option','',esc(t));o.value=v;s.appendChild(o);});r.appendChild(s);s.onchange=()=>set(s.value);SYNC.push(()=>{if(document.activeElement!==s)s.value=String(get());});}
function btns(p,list){const r=el('div','btns');for(const[t,f]of list){const b=el('button','',esc(t));b.type='button';b.onclick=()=>{f();buildDbgSoon();};r.appendChild(b);}p.appendChild(r);return r;}
function chips(p,label,items,has,flip){const r=row(p,label),w=el('div','seg wrap');r.appendChild(w);const bs=items.map(([v,t])=>{const b=el('button','',esc(t));b.type='button';b.onclick=()=>{flip(v);dbgSync();};w.appendChild(b);return [v,b];});SYNC.push(()=>{for(const[v,b]of bs)b.classList.toggle('on',!!has(v));});}
let rebuildT=null;function buildDbgSoon(){clearTimeout(rebuildT);rebuildT=_setTimeout(()=>{if(dbgOpen)buildDbg();},60);}

// the plant being edited (tabs); edits go through withPlant so every plant keeps its own id, name, nature and history
const pRaw=()=>allRaw().find(q=>q.id===dbgPid)||st;
const onP=f=>{withPlant(pRaw().id,f);};
const AGE_OPTS=[[0,'seed'],[1,'sprout'],[4,'kid'],[6,'teen'],[8,'adult']];
// time of day and every monster's age with what's slowing its growing (Nov 10)
function clockText(){const d=nowDate();return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+(clockLive()?' (phone clock)':' (held)');}
function growText(q){return withPlantRet(q.id,()=>{if(st.stage>=8)return 'grown';const left=GROW_FOR[st.stage]-(st.timer||0),hd=growHolds();
 return `${Math.round((st.timer||0)/GROW_FOR[st.stage]*100)}% · ${left>=3600?(left/3600).toFixed(1)+' h':Math.ceil(left/60)+' min'} left · `+(hd.length?'half speed: '+hd.join(', '):'full speed')+(st.night?' (asleep)':'');});}
function withPlantRet(id,f){let r;withPlant(id,()=>{r=f();});return r;}
function statusLine(){const p=pRaw();return `<b>Day ${st.day}</b> · ${clockText()} · ${phase(st.dayT)}${st.night?' (asleep)':''}${PAUSED?' (paused)':''} · ${seasonNow()}${SEASON_OVERRIDE?' (set)':''} · plants ${plantCount()}<br>`+
 allRaw().filter(q=>q.stage>=0).map(q=>`${esc(nameOf(q,true))}: ${ageName(q.stage)} · ${growText(q)}`).join('<br>')+'<br>'+
 (p.stage>=0?`${esc(NAMES[p.species])}, ${ageName(p.stage)} · light ${(p.light||0).toFixed(2)} ${p.lightState} · gray ${(p.dryLv||0).toFixed(2)}/4 withered ${p.witherLv||0} burned ${p.burnLv||0} puddle ${p.puddleLv||0}`:'no plant yet')+
 `<br>cat: ${cat.state}${cat.force?' (holding '+cat.force+')':''} at ${cat.spot} · trust ${trustName(catTrust())} · patience ${patWord()}`;}
function trustName(t){return t>=TRUST_BFF?'BFF':t>=TRUST_FOND?'fond':t>=TRUST_SHY?'warming up':'shy';}

function buildDbg(){const sc=dbg.scrollTop;SYNC=[];dbg.innerHTML='';
 const head=el('div','dhead');head.appendChild(el('div','tm','TEST MODE'));
 const back=el('button','big','Back to my game');back.type='button';back.onclick=()=>closeDbg(false);
 const keep=el('button','keep','Keep these changes in my real game');keep.type='button';keep.onclick=()=>{if(keep.dataset.sure){closeDbg(true);return;}keep.dataset.sure=1;keep.textContent='Tap again to keep them for real';_setTimeout(()=>{if(keep.isConnected){delete keep.dataset.sure;keep.textContent='Keep these changes in my real game';}},4000);};
 const hide=el('button','','Hide');hide.type='button';hide.onclick=()=>{dbgHidden=true;placeDrawer();};
 const top=el('div','hrow');top.append(head.firstChild,back,hide);head.appendChild(top);head.appendChild(el('div','status',''));head.lastChild.id='dStatus';dbg.appendChild(head);
 const body=el('div','dbody');dbg.appendChild(body);body.appendChild(keep);

 group(body,'World',true,b=>{
  slider(b,'Time of day',0,.999,.001,()=>st.dayT,v=>{st.dayT=v;st.night=false;st.mode='actions';},v=>phase(v)+' '+v.toFixed(2));
  const hold=t=>()=>{st.dayT=t;st.night=false;st.mode='actions';}; // setting the time holds the clock there (test copy only)
  btns(b,[['Morning',hold(.1)],['Midday',hold(.37)],['Golden hour',hold(.6)],['Dusk',hold(.77)],['Night',hold(.92)]]);
  seg(b,'Season',[[null,'auto'],['spring','spring'],['summer','summer'],['autumn','autumn'],['winter','winter']],()=>SEASON_OVERRIDE,v=>{SEASON_OVERRIDE=v;});
  slider(b,'Day',1,60,1,()=>st.day,v=>{st.day=v;},v=>String(v));
  const SPEEDS=[1,2,5,10,20,60];slider(b,'Speed',0,SPEEDS.length-1,1,()=>Math.max(0,SPEEDS.indexOf(st.speed)),v=>{st.speed=SPEEDS[v];},v=>SPEEDS[v]+'x'+(SPEEDS[v]===2?' (normal)':''));
  toggle(b,'Pause time',()=>PAUSED,v=>{PAUSED=v;});
  seg(b,'Clock',[['visit','phone clock'],['actions','held']],()=>clockLive()?'visit':'actions',v=>{st.mode=v;});
  seg(b,'Curtains',[['open','open'],['closed','closed']],()=>st.curtain,v=>{st.curtain=v;});
  for(const L of LAMPS)toggle(b,L.name[0].toUpperCase()+L.name.slice(1),()=>lampOn(L),v=>{st[L.key]=v;}); // every lamp in LAMPS gets a switch
  toggle(b,'Light map',()=>lightMap,v=>{lightMap=v;});
  toggle(b,'Depth lines',()=>depthLines,v=>{depthLines=v;});});

 group(body,'Plants',true,b=>{
  const tabs=el('div','seg wrap tabs');allRaw().filter(q=>q.stage>=0).forEach((q,i)=>{const t=el('button','',esc((i+1)+'. '+NAMES[q.species]+' ('+ageName(q.stage)+')')); /* the age on each tab: you always see which plant you're changing */t.type='button';t.classList.toggle('on',q.id===pRaw().id);t.onclick=()=>{dbgPid=q.id;buildDbg();};tabs.appendChild(t);});b.appendChild(tabs);
  if(pRaw().stage<0){btns(b,[['Add plant',dbgAddPlant]]);return;}
  pick(b,'Species',NAMES.map((n,i)=>[i,(i+1)+' '+n]),()=>pRaw().species,v=>onP(()=>{st.species=+v;}));
  seg(b,'Age',AGE_OPTS,()=>pRaw().stage,v=>onP(()=>{st.stage=v;st.timer=0;st.walk=null;}));
  pick(b,'Eyes',EYE_NAMES.map((n,i)=>[i,(i+1)+' '+n]),()=>pRaw().eye,v=>onP(()=>{st.eye=+v;}));
  seg(b,'Likes',[['sun','sun'],['shade','shade'],['night','night']],()=>pRaw().pref,v=>onP(()=>{st.pref=v;}));
  slider(b,'Good ↔ evil (now)',-1,1,.01,()=>-pRaw().ge,v=>onP(()=>{st.ge=-v;}),v=>(v<-.33?'good ':v>.33?'evil ':'')+(-v).toFixed(2));
  slider(b,'Lawful ↔ chaotic (now)',-1,1,.01,()=>-pRaw().lc,v=>onP(()=>{st.lc=-v;}),v=>(v<-.33?'lawful ':v>.33?'chaotic ':'')+(-v).toFixed(2));
  slider(b,'Born good ↔ evil',-1,1,.01,()=>-(pRaw().nge||0),v=>onP(()=>{st.nge=-v;}),v=>(-v).toFixed(2));
  slider(b,'Born lawful ↔ chaotic',-1,1,.01,()=>-(pRaw().nlc||0),v=>onP(()=>{st.nlc=-v;}),v=>(-v).toFixed(2));
  slider(b,'Thirst',0,1,.01,()=>pRaw().needs.thirst,v=>onP(()=>{st.needs.thirst=v;}));
  slider(b,'Lonely (needs company)',0,1,.01,()=>pRaw().needs.attention,v=>onP(()=>{st.needs.attention=v;}));
  slider(b,'Fullness',0,1,.01,()=>pRaw().full||0,v=>onP(()=>{st.full=v;}));
  toggle(b,'Nap',()=>pRaw().nap>0,v=>onP(()=>{st.nap=v?1e6:0;}));
  const p=pRaw(),gp=p.stage<4?'seed':p.stage===4?'baby':'grown';
  if(gp!=='seed'){const age=ageName(p.stage),SN={crate:'milk crate',books:'by the fridge',chair:'armchair (awake)'};
   seg(b,'Spot',[['floor','floor']].concat(PERCH[age].map(k=>[k,SN[k]])),()=>{const q=pRaw();return q.perch||(q.perch===undefined&&age==='kid'?(q.place||{}).baby||'books':'floor');},v=>{onP(()=>{st.perch=v==='floor'?null:v;st.walk=null;st.nap=0;pickChair();});buildDbgSoon();});}
  if(gp!=='seed'&&!p.perch&&!(p.perch===undefined&&gp==='baby')){slider(b,'Rug x',FLOOR_X0,FLOOR_X1,1,()=>pRaw().free?pRaw().free.x:SPOT.rugC.x,v=>onP(()=>{spotKey();st.free.x=v;st.walk=null;}),v=>String(v));
   slider(b,'Rug y (back ↔ front)',FLOOR_BACK,FLOOR_FRONT,1,()=>pRaw().free?pRaw().free.y:SPOT.rugC.y,v=>onP(()=>{spotKey();st.free.y=v;st.walk=null;}),v=>String(v));
   btns(b,[['By the window',()=>onP(()=>{st.free={x:SPOT.rugL.x,y:SPOT.rugL.y};st.walk=null;})],['By the armchair',()=>onP(()=>{st.free={x:SPOT.rugC.x,y:SPOT.rugC.y};st.walk=null;})],['By the desk',()=>onP(()=>{st.free={x:SPOT.rugR.x,y:SPOT.rugR.y};st.walk=null;})]]);}
  else if(gp==='seed')seg(b,'Spot',GROUPS[gp].map(k=>[k,{sill:'windowsill',desk:'desk',crate:'milk crate',books:'by the fridge'}[k]]),()=>(pRaw().place||{})[gp],v=>onP(()=>{st.place=st.place||{};st.place[gp]=v;}));
  chips(b,'Charms',SNACKS.map(s=>[s.trait,s.trait]),t=>(pRaw().traits||[]).includes(t),t=>onP(()=>{st.traits=st.traits||[];st.traits=st.traits.includes(t)?st.traits.filter(x=>x!==t):st.traits.concat(t);if(st.wear&&!st.traits.includes(st.wear))st.wear=null;}));
  chips(b,'Titles',Object.entries(TITLES),t=>(pRaw().titles||[]).includes(t),t=>onP(()=>{st.titles=st.titles||[];st.titles=st.titles.includes(t)?st.titles.filter(x=>x!==t):st.titles.concat(t);}));
  b.appendChild(el('div','status',(()=>{const q=pRaw(),T=q.treats||{};return 'Treats: '+SNACKS.map(s=>esc(s.name)+' '+(T[s.id]||0)+'/'+TRAIT_AT).join(' · ')+'<br>Lately: '+esc((q.log||[]).join(', ')||'nothing yet')+'<br>Pots: '+esc((st.pots||[]).join(', ')||'none')+(q.potOn?' (on: '+esc(q.potOn)+')':'')+'<br>Today: water '+(q.met&&q.met.thirst?'✓':'·')+' light '+(q.met&&q.met.light?'✓':'·')+' company '+(q.met&&q.met.attention?'✓':'·');})())); // what the old journal showed
  btns(b,[['Reset quirks',()=>onP(()=>{st.quirks={};st.quirkT=null;})],['Grow one age',()=>onP(()=>{if(NEXT[st.stage]!=null){st.stage=NEXT[st.stage];st.timer=0;}})],['Grow up now',dbgGrowUp]]);
  btns(b,[['Add plant',dbgAddPlant],['Remove this plant',dbgRemovePlant],['Move out',dbgMoveOut],['Ask to go now',dbgAskGo],['Sloth, PhD letter now',dbgLetter],['Paw delivery now',dbgPaw],['Make two adults',dbgTwoAdults],['Breed now',dbgBreed],['End day',()=>{st.night=true;wake();}]]);});

 group(body,'Cat',true,b=>{
  slider(b,'Trust',0,1,.01,()=>catTrust(),v=>{st.catTrust=v;},v=>trustName(v)+' '+(+v).toFixed(2));
  b.appendChild(el('div','status',(()=>'With each monster (naps by it / spooky faces): '+(allRaw().filter(q=>q.stage>=0).map(q=>{const r=(st.catBond||{})[q.id]||{bond:0,hmph:0};return esc(q.name||NAMES[q.species])+' '+r.bond+' / '+r.hmph;}).join(' · ')||'none')+'<br>Naps: '+(Object.entries(st.catNaps||{}).map(([k,n])=>esc(k)+' '+n).join(' · ')||'none'))())); // the numbers behind his journal page
  seg(b,'State',[['sleep','sleeping'],['wake','awake'],['walk','walking'],['pet','petted'],['settle','settling'],['annoyed','had enough']],()=>cat.state==='loafwake'?'settle':cat.state,v=>dbgCatState(v));
  // patience (Nov 10): hidden in the game; here as a word in the status line (full / some / low). Test copy only, like everything in this drawer
  btns(b,[['Annoy cat',()=>{cat.pat=PAT.low-.05;cat.pets=petLikes();cat.touchT=0;}],['Calm cat',()=>{patFull();cat.touchT=99;}]]);
  toggle(b,'Walk there (off = put the cat there)',()=>dbgWalk,v=>{dbgWalk=v;});
  btns(b,['bed','rug','chair','sill','crate','books','byplant'].map(k=>[{bed:'Cat bed',rug:'Rug',chair:'Armchair',sill:'Windowsill',crate:'Milk crate',books:'Book stack',byplant:'By the plant'}[k],()=>dbgCatTo(k)]));
  pick(b,'Pose (holds it)',[['','(none: the cat does its own thing)']].concat(Object.keys(CATF).filter(n=>!n.startsWith('scratcher')).map(n=>[n,n])),()=>cat.force||'',v=>{cat.force=v||null;cat.hold=!!v;});});

 group(body,'Sounds',false,b=>{b.appendChild(el('div','note','Tap one to hear it. Struck through = switched off in the game (SFX_OFF in js/audio.js; all are off for now).'));
  const r=el('div','btns');for(const n of SFX_ALL){const k=el('button','',esc(n));k.type='button';if(SFX_OFF.has(n))k.style.textDecoration='line-through';k.onclick=()=>{if(!AC)audioInit();sfx(n,true);};r.appendChild(k);}b.appendChild(r);});
 group(body,'Effects and reactions',false,b=>{
  for(const[n,t]of[['hearts','Hearts'],['sparkles','Sparkles (listening)'],['sweat','Sweat'],['zzz','Zzz'],['flames','Little flame'],['puddle','Puddle'],['drops','Water drops']]){
   const r=row(b,t),w=el('div','seg');r.appendChild(w);
   const on=el('button','','on'),off=el('button','','off'),play=el('button','play','▶ replay');[on,off,play].forEach(x=>{x.type='button';w.appendChild(x);});
   on.onclick=()=>{FX_OFF.delete(n);dbgSync();};off.onclick=()=>{FX_OFF.add(n);dbgSync();};play.onclick=()=>dbgReplay(n);
   SYNC.push(()=>{on.classList.toggle('on',!FX_OFF.has(n));off.classList.toggle('on',FX_OFF.has(n));});}
  btns(b,[['Hop',()=>onP(()=>doMove('hop'))],['Bow',()=>onP(()=>doMove('bow'))],['Sway',()=>onP(()=>doMove('sway'))],['Grin',()=>onP(()=>doMove('grin'))],['Bob',()=>onP(()=>doMove('bob'))],
   ['Boing',()=>onP(()=>{const pb=plantBox();plantBoing(pb.x+pb.w*.3);})],['Idle wiggle',()=>{idleNext=1;}],['Cat purr',()=>{const cb=catBox();if(cb)burst('heart',cb.x+cb.w/2,cb.y,2);sfx('purr');}]]);});

 group(body,'Presets',false,b=>{
  const list=el('div','presets');b.appendChild(list);
  const all=Object.assign({},BUILT_IN,dbgPresets());
  for(const name of Object.keys(all)){const r=el('div','btns');const l=el('button','',esc('Load: '+name));l.type='button';l.onclick=()=>{loadPreset(all[name]);buildDbg();};r.appendChild(l);
   if(!BUILT_IN[name]){const d=el('button','',esc('Delete'));d.type='button';d.onclick=()=>{const P=dbgPresets();delete P[name];setPresets(P);buildDbg();};r.appendChild(d);}list.appendChild(r);}
  const r=row(b,'Save this setup as'),inp=el('input');inp.type='text';inp.placeholder='e.g. two adults at golden hour in winter';r.appendChild(inp);
  btns(b,[['Save preset',()=>{const n=inp.value.trim();if(!n)return;const P=dbgPresets();P[n]=snapPreset();setPresets(P);}],
   ['Reset to my real save',()=>{loadPreset({st:realSnap.st,cat:realSnap.cat});}],['Brand-new game (test only)',()=>{st=fresh();cat.state='sleep';closeDrawerForStart();}]]);});

 group(body,'Nudge (positions table, not your save)',false,b=>{b.innerHTML=NUDGE_HTML();buildNudge(b);});
 dbgSync();dbg.scrollTop=sc;}

// plants
function dbgAddPlant(){if(plantCount()>=MAX_PLANTS){say('Room for '+MAX_PLANTS+' plants at most.',3,true);return;}if(!st.started||st.stage<0){Object.assign(st,{started:true,stage:0});dbgPid=st.id;return;}const p=freshPlant();addPlant(p);dbgPid=p.id;}
function dbgRemovePlant(){const id=pRaw().id;if(plantCount()<=1){say('Keep at least one plant (or use Brand-new game).',3,true);return;}
 if(st.id===id)swapIn(0);st.others=st.others.filter(q=>q.id!==id);dbgPid=st.id;ACT=st.id;pickChair();}
// test mode only (Jackie, Nov 8): sends the plant being tended off to the files in the desk, on the copy; Back to my game undoes it
const DBG_PLACES=['Off to see the ocean','Staying with Sloth, PhD','Gone to live in the mountains'];let dbgPlace=0;
function dbgMoveOut(){if(!TESTING)return;moveOut(pRaw().id,DBG_PLACES[dbgPlace++%DBG_PLACES.length]);dbgPid=st.id;}
function dbgAskGo(){if(!TESTING)return;const q=pRaw();if(q.stage<8){say('Only adults ask to go.',3,true);return;}goAsk(q.id);}
function dbgLetter(){if(!TESTING)return;const q=pRaw();if(q.stage<8){say('Letters only ask for adults.',3,true);return;}letterClear();letterLand(q.id);}
function dbgTwoAdults(){while(plantCount()<2)addPlant(freshPlant());const ids=allRaw().filter(q=>q.stage>=0).slice(0,2).map(q=>q.id),xy=[[SPOT.rugL.x,SPOT.rugL.y],[SPOT.rugR.x,SPOT.rugR.y]];
 ids.forEach((id,i)=>withPlant(id,()=>{st.stage=8;st.nap=0;st.free={x:xy[i][0],y:xy[i][1]};st.walk=null;}));dbgPid=ids[0];}
function dbgBreed(){eachPlant(()=>{if(st.stage>=0){const k=spotKey();st._pos={id:st.id,g:stageGroup(),k,x:SPOT[k].x,y:SPOT[k].y};}});const A=allRaw().filter(q=>q.stage>=8);
 if(A.length>=2)crossPollinate(A[0],A[1]);else say('Breeding needs two adults.',3,true);}
// cat
let dbgWalk=true;
function dbgCatState(v){cat.force=null;cat.hold=false;cat.huff=0;
 if(v==='sleep'){cat.state='sleep';cat.t=5;cat.nap=rnd(60,150);if(!['curl','loaf','side'].includes(cat.pose))cat.pose='curl';}
 else if(v==='wake'){cat.state='wake';cat.t=1.3;}else if(v==='walk')catGo(catPick());else if(v==='pet'){cat.state='pet';cat.t=0;cat.belly=catTrust()>=TRUST_BFF&&Math.random()<.35;}
 else if(v==='settle'){cat.huffN=1;cat.huff=1;huffSettle();}else if(v==='annoyed')catLeave();}
function dbgCatTo(k){cat.force=null;cat.hold=false;if(k==='byplant'){const ps=plantSideSpot();if(!ps){say('The cat naps by a plant only when a teen or adult is on the rug.',4,true);return;}CAT_SPOTS.byplant=ps;}
 if(k==='rug'){const r=CAT_SPOTS.rug;r.x=floorX({...r,x:RUG_X})??RUG_X;}
 if(dbgWalk){catGo(k);return;}const s=CAT_SPOTS[k];Object.assign(cat,{spot:k,x:s.x,y:s.y,sc:s.sc,state:'sleep',pose:s.poses[0],t:5,nap:rnd(60,150),path:null,huff:0});}
// effect previews: shown over the plant for 3 s, whatever its state
let dbgFx=null;
function dbgReplay(n){FX_OFF.delete(n);dbgFx={n,t0:T};if(n==='hearts')onP(()=>{const pb=plantBox();burst('heart',pb.x+pb.w/2,pb.y,3);});if(n==='drops')onP(()=>{const pb=plantBox();burst('drop',pb.x+pb.w/2,pb.y+pb.h*.3,8);});dbgSync();}
function dbgFxDraw(){if(!dbgFx||!TESTING)return;if(T-dbgFx.t0>3){dbgFx=null;return;}const n=dbgFx.n;if(n==='hearts'||n==='drops')return;
 withPlant(pRaw().id,()=>{if(st.stage<0)return;const pb=plantBox();if(n==='puddle')fx('puddle',pb.x+pb.w/2,baseY()-12,1.5,0,FX_SCALE*clamp(pb.w/220,.5,1.7));
  else if(n==='zzz'){const f=FX.zzz[1];if(ok(f))g.drawImage(f,Math.round(pb.x+pb.w),Math.round(pb.y-40-(T-dbgFx.t0)*12),Math.round(f.naturalWidth*.5),Math.round(f.naturalHeight*.5));}
  else if(n==='flames')fx('flames',pb.x+pb.w/2,pb.y-30,5,0,.27);else fx(n,pb.x+pb.w+50,pb.y+pb.h*.4,3);});}
// presets: full setups kept on this device (never in the real save)
const PRESET_KEY='mp-presets';
function dbgPresets(){try{return JSON.parse(localStorage.getItem(PRESET_KEY))||{};}catch(e){return {};}}
function setPresets(P){try{localStorage.setItem(PRESET_KEY,JSON.stringify(P));}catch(e){}}
function snapPreset(){return {st:JSON.stringify(st),cat:plainCat(),season:SEASON_OVERRIDE,paused:PAUSED};}
function loadPreset(p){if(typeof p==='function'){p();return;}st=Object.assign(fresh(),migrateSave(JSON.parse(p.st)));for(const k of Object.keys(cat))delete cat[k];Object.assign(cat,JSON.parse(p.cat));
 SEASON_OVERRIDE=p.season||null;PAUSED=!!p.paused;dbgPid=st.id;ACT=st.id;pickChair();}
const BUILT_IN={
 'Two adults at golden hour in winter':()=>{dbgTwoAdults();eachPlant(()=>{st.lightState='ok';st.lightBad=0;});st.dayT=.6;st.night=false;st.curtain='open';SEASON_OVERRIDE='winter';},
 'A seed on the windowsill, morning':()=>{st=Object.assign(fresh(),{started:true,stage:0,id:st.id||1,others:[],place:{seed:'sill'},dayT:.1,mode:'actions',catTrust:st.catTrust,day:st.day});giveNature(st);dbgPid=st.id;ACT=st.id;},
 'BFF cat napping by an adult':()=>{if(pRaw().stage<6)onP(()=>{st.stage=8;st.nap=0;});st.catTrust=.95;dbgCatTo('byplant');}};
function closeDrawerForStart(){dbgHidden=true;placeDrawer();startFlow();} // a brand-new game starts with the title and quiz, still in test mode

// Nudge tool markup (kept from the old panel)
const NUDGE_HTML=()=>`<div class="nudge">1 px at a time; uses this plant's species. Saved on this device for every game.<br>
 <select id="nKind"><option value="plant">plant</option><option value="cat">cat</option></select>
 <span id="nPl">age <select id="nAge">${['seed','sprout','kid','teen','adult'].map(a=>`<option>${a}</option>`).join('')}</select> spot <select id="nSpot">${['sill','desk','crate','books','rug','chair'].map(a=>`<option>${a}</option>`).join('')}</select></span>
 <span id="nCt" style="display:none">pose <select id="nPose">${['curl','loaf','side','sit','pet','belly','walk'].map(a=>`<option>${a}</option>`).join('')}</select> spot <select id="nCSpot">${['bed','rug','chair','sill','crate','books','byplant','floor'].map(a=>`<option>${a}</option>`).join('')}</select></span>
 <button id="nShow" type="button">Show</button><br>
 <button data-n="-1,0" type="button">←</button><button data-n="1,0" type="button">→</button><button data-n="0,-1" type="button">↑</button><button data-n="0,1" type="button">↓</button><button data-n="0,0" type="button">reset</button> <span id="nVal">pick, then Show</span><br>
 <button id="nDone" type="button">Done</button><button id="nCopy" type="button">Copy table</button><textarea id="nOut" style="display:none;width:100%;height:60px;font-size:11px"></textarea></div>`;

/* ---------- LIGHT MAP (debug only): the light zones, and how much light each spot gets right now ---------- */
// asks the plants' own light (lightInfo, spotInfo, lightFeel, lightSources in light.js), so it shows exactly why a plant says too bright or too dark.
// cells = stepped colors by light level; yellow dots = the window's sun patch; orange rings = lamp grow-light circles (inner ring = right under);
// white outline = where the plant you're tending would be happy.
let lightMap=false,depthLines=false;
/* Depth lines (debug): where each spot touches the floor, and the size everything there is drawn at (one perspective curve, depthK in room.js) */
function drawDepthLines(){g.save();const pct=d=>Math.round(depthK(d)*100)+'%';
 const L=(y,x0,x1,col)=>{g.fillStyle=col;for(let x=x0;x<x1;x+=16)g.fillRect(x,Math.round(y)-1,10,3);};
 L(DEPTH_FRONT,0,W,C.fl2);lmText('front of the rug '+DEPTH_FRONT+' · 100%',150,DEPTH_FRONT+16,'left');
 L(DEPTH_BACK,0,W,C.fl2);lmText('back wall '+DEPTH_BACK+' · '+pct(DEPTH_BACK),20,DEPTH_BACK-16,'left');
 const at={sill:SPOT.sill.x,desk:SPOT.desk.x,crate:SPOT.crate.x,books:SPOT.books.x,chair:CHAIR_SEAT.x,bed:CAT_SPOTS.bed.x,floor:CAT_SPOTS.rug.x},row=[];
 for(const k in DEPTH){const d=DEPTH[k],x=at[k];L(d,x-70,x+70,C.ivory);g.fillStyle=C.ivory;g.fillRect(x-1,d-12,3,24);row.push([k,d,x]);}
 eachPlant(()=>{if(st.stage<0)return;const k=onChair()?'chair':spotKey();if(DEPTH[k]!=null)return;const d=plantDepth(),x=SPOT.free.x;L(d,x-90,x+90,C.coral);row.push([NAMES[st.species]+' on the rug',d,x]);});
 row.sort((a,b)=>a[2]-b[2]).forEach(([n,d,x],i)=>lmText(n+' '+Math.round(d)+' · '+pct(d),x,d+(i%2?30:-30)));
 lmText('Perspective: one size curve. 100% at the front of the rug, '+pct(DEPTH_BACK)+' at the back wall (horizon '+HORIZON+')',W/2,24);
 g.restore();}
const LM_STEPS=[[.1,'#1b1b4a'],[.2,'#2e3a8c'],[.3,'#3c6fb4'],[.45,'#4fa3a5'],[.6,'#8cc152'],[.75,'#e2d23c'],[.95,'#f5a524'],[99,'#ff6a3d']];
const lmColor=L=>LM_STEPS.find(s=>L<s[0])[1],LM_CELL=20,LM_MAX=1.2;
function lmVerdict(f){return f==='hi'?'too bright':f==='lo'?'too dark':'just right';}
function lmText(t,x,y,al='center'){g.font='16px Nunito, sans-serif';g.textAlign=al;g.textBaseline='middle';const w=Math.ceil(g.measureText(t).width)+12,x0=Math.round(al==='center'?x-w/2:x-6);
 g.fillStyle='rgba(25,16,27,.85)';g.fillRect(x0,Math.round(y-11),w,22);g.fillStyle=C.ivory;g.fillText(t,Math.round(x),Math.round(y)+1);}
function lmBox(x,y,w,h){g.fillStyle=C.ivory;g.fillRect(x,y,w,3);g.fillRect(x,y+h-3,w,3);g.fillRect(x,y,3,h);g.fillRect(x+w-3,y,3,h);}
function lmRing(x,y,rx,ry,col,dot){g.fillStyle=col;const n=Math.round((rx+ry)/4);for(let a=0;a<n;a++){const t=a/n*Math.PI*2;g.fillRect(Math.round(x+Math.cos(t)*rx-dot/2),Math.round(y+Math.sin(t)*ry-dot/2),dot,dot);}}
function drawLightMap(){const gp=st.stage>=0?stageGroup():'',xs=[],ys=[];g.save();
 for(let x=FLOOR_X0-20;x<FLOOR_X1+20;x+=LM_CELL)xs.push(x);for(let y=FLOOR_BACK-40;y<FLOOR_FRONT+20;y+=LM_CELL)ys.push(y);
 const I=ys.map(y=>xs.map(x=>lightInfo(x+LM_CELL/2,y+LM_CELL/2)));
 g.globalAlpha=.62;ys.forEach((y,j)=>xs.forEach((x,i)=>{g.fillStyle=lmColor(I[j][i].L);g.fillRect(x,y,LM_CELL,LM_CELL);}));g.globalAlpha=1;
 if(gp==='grown'){g.fillStyle=C.ivory;const f=(j,i)=>j>=0&&i>=0&&j<ys.length&&i<xs.length&&lightFeel(I[j][i],st.pref)==='ok';
  ys.forEach((y,j)=>xs.forEach((x,i)=>{if(!f(j,i))return;if(!f(j-1,i))g.fillRect(x,y,LM_CELL,3);if(!f(j+1,i))g.fillRect(x,y+LM_CELL-3,LM_CELL,3);if(!f(j,i-1))g.fillRect(x,y,3,LM_CELL);if(!f(j,i+1))g.fillRect(x+LM_CELL-3,y,3,LM_CELL);}));}
 for(const s of lightSources()){if(s.kind==='patch'){lmRing(s.x,s.y,s.rx,s.ry,C.fl3,s.harsh?8:5);lmText('sun patch'+(s.harsh?': too strong for shade & night now':''),s.x,s.y-s.ry-14);}
  else{lmRing(s.x,s.y,s.r,s.r,C.fl2,6);lmRing(s.x,s.y,s.core,s.core,C.fl2,3);lmText(s.name+' glow',s.x,s.y-s.r+14);}}
 for(const k of['sill','desk','crate','books']){const s=SPOT[k],i=spotInfo(k),x=s.x-60,y=s.y-20;g.globalAlpha=.65;g.fillStyle=lmColor(i.L);g.fillRect(x,y,120,24);g.globalAlpha=1;
  if((GROUPS[gp]||[]).includes(k)&&lightFeel(i,st.pref)==='ok')lmBox(x,y,120,24);lmText(k+' '+i.L.toFixed(2)+' · '+i.zone,s.x,s.y+20);}
 g.restore();}
function drawLightTags(){const rows=[],act=st.id;g.save();
 eachPlant(()=>{if(st.stage<0)return;const b=plantBox(),i=spotInfo(spotKey()),f=st.stage<1?'ok':lightFeel(i,st.pref),v=lmVerdict(f);
  const told=lmVerdict(st.lightState||'ok'),says=st.stage<1?' (seeds don\'t mind)':told!==v?' · it still says '+told:''; // too much light takes a while to bother it
  lmText(i.L.toFixed(2)+' '+v+' · '+i.zone+says+(st.night||st.nap>0?' (asleep)':''),b.x+b.w/2,Math.max(20,Math.round(b.y-14)));
  rows.push({name:NAMES[st.species]+' ('+STAGES[st.stage]+')',pref:st.pref,need:NEED[st.pref],L:i.L,act:st.id===act,v:v+says});});
 const src=lightSources(),patch=src[0],X=500,Y=8,BW=620,RH=36,h=168+rows.length*RH,bx=X+20,sx=v=>bx+Math.round(clamp(v,0,LM_MAX)/LM_MAX*BW);
 g.fillStyle='rgba(25,16,27,.88)';g.fillRect(X,Y,BW+40,h);g.fillStyle=C.ivory;g.textAlign='left';g.textBaseline='middle';g.font='16px Nunito, sans-serif';
 g.fillText('Light map · '+phase(st.dayT)+' ('+st.dayT.toFixed(2)+')'+(st.night?' · night':'')+' · curtains '+st.curtain+' · sun patch '+(patch.harsh?'harsh (midday)':'gentle'),bx,Y+16);
 g.fillText('Grow lights: '+LAMPS.map(p=>p.name+' '+(lampOn(p)?'on':'off')).join(' · ')+' · room light everywhere else',bx,Y+38);
 for(let i=0;i<LM_STEPS.length;i++){const a=i?LM_STEPS[i-1][0]:0;if(a>=LM_MAX)break;g.fillStyle=LM_STEPS[i][1];g.fillRect(sx(a),Y+54,sx(LM_STEPS[i][0])-sx(a),14);}
 g.font='13px Nunito, sans-serif';g.textAlign='center';g.fillStyle=C.ivory;for(const v of[0,.3,.6,.9,1.2]){g.fillRect(sx(v)-1,Y+68,2,5);g.fillText(v.toFixed(1),sx(v),Y+81);}
 g.textAlign='left';rows.forEach((r,i)=>{const y=Y+96+i*RH;g.fillStyle=C.vio;g.fillRect(sx(r.need),y,sx(LM_MAX)-sx(r.need),8);g.fillStyle=C.ivory;g.fillRect(sx(r.need),y-3,2,14);g.fillStyle=C.fl1;g.fillRect(sx(r.L)-2,y-5,4,18);
  g.fillStyle=C.ivory;g.fillText((r.act?'* ':'')+r.name+' likes '+r.pref+' (needs '+r.need.toFixed(2)+'+) · now '+r.L.toFixed(2)+' '+r.v,bx,y+21);});
 g.fillText('bar = light it\'s happy with · red tick = its light now · too bright only in midday sun or right under a lamp',bx,Y+h-48);
 g.fillText('yellow dots = the window\'s sun patch · orange rings = lamp grow light (inner ring = right under)',bx,Y+h-30);
 g.fillText('* = the one you\'re tending · white outline = where it would be happy',bx,Y+h-12);
 g.restore();}

/* ---------- NUDGE (debug): put one plant (species, age, spot) or the cat (pose, spot) in place, move it 1 px at a time ----------
   Each nudge is saved into NUDGE (js/nudges.js) at once and kept on this device; Copy table gives the text to paste into js/nudges.js for good. */
let nudgeKey=null;
const NUDGE_AGE={seed:0,sprout:1,kid:4,teen:6,adult:8},NUDGE_FITS={seed:['sill','desk'],sprout:['sill','desk'],kid:['crate','books','rug','chair'],teen:['crate','books','rug','chair'],adult:['rug','chair']};
const CAT_STATE={curl:'sleep',loaf:'sleep',side:'sleep',sit:'sniff',pet:'pet',belly:'pet',walk:'walk'};
function buildNudge(c){const q=s=>c.querySelector(s),kind=()=>q('#nKind').value;
 q('#nKind').onchange=()=>{q('#nPl').style.display=kind()==='plant'?'':'none';q('#nCt').style.display=kind()==='cat'?'':'none';};
 const show=()=>{const v=nudgeKey&&(nudgeKey.kind==='plant'?NUDGE.plant:NUDGE.cat)[nudgeKey.key];q('#nVal').textContent=nudgeKey?nudgeKey.key+': '+(v?v.join(', '):'0, 0'):'pick, then Show';};
 q('#nShow').onclick=()=>{if(kind()==='plant'){const age=q('#nAge').value,spot=q('#nSpot').value;
   if(!NUDGE_FITS[age].includes(spot)){say('A '+age+' can\'t use the '+spot+'. Try: '+NUDGE_FITS[age].join(', ')+'.',4,true);return;}
   st.stage=NUDGE_AGE[age];st.started=true;st.place=st.place||{};st.walk=null;st.nap=spot==='chair'?1e6:0; // asleep in the armchair until Done
   if(stageGroup()==='seed')st.place.seed=spot;else st.perch=spot==='crate'||spot==='books'?spot:null;pickChair();nudgeKey={kind:'plant',key:(st.species+1)+'|'+age+'|'+spot};}
  else{const pose=q('#nPose').value,spot=q('#nCSpot').value,s=spot==='byplant'?plantSideSpot():spot==='floor'?{x:800,y:SURFACE.floor,sc:.6}:CAT_SPOTS[spot];
   if(!s){say('The cat sits by a plant only when a teen or adult is on the rug.',4,true);return;}
   Object.assign(cat,{hold:true,spot:pose==='walk'?'floor':spot,x:s.x,y:s.y,sc:s.sc,pose,state:CAT_STATE[pose],belly:pose==='belly',dir:1,path:null,t:0,nap:1e6});
   nudgeKey={kind:'cat',key:pose+'|'+(pose==='walk'?'floor':spot)};}
  show();};
 c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{if(!nudgeKey)return;const t=nudgeKey.kind==='plant'?NUDGE.plant:NUDGE.cat,[dx,dy]=b.dataset.n.split(',').map(Number),v=t[nudgeKey.key]||[0,0];
  const n=dx||dy?[v[0]+dx,v[1]+dy]:[0,0];if(n[0]||n[1])t[nudgeKey.key]=n;else delete t[nudgeKey.key];
  try{localStorage.setItem('mp-nudges',JSON.stringify(NUDGE));}catch(e){}show();});
 q('#nDone').onclick=()=>{if(nudgeKey&&nudgeKey.kind==='plant'&&st.nap>1e5)st.nap=0;cat.hold=false;if(cat.nap>1e5)cat.nap=rnd(30,70);nudgeKey=null;show();};
 q('#nCopy').onclick=()=>{const t='const NUDGE='+JSON.stringify(NUDGE)+';',o=q('#nOut');o.style.display='block';o.value=t;o.select();if(navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>{});say('Nudge table copied. Paste it over the NUDGE line in js/nudges.js.',6,true);}; // if the browser won't copy, the selected text box is there to copy by hand
 show();}

;/* ======== js/main.js ======== */
'use strict';
/* Main: the game loop. Loads last, then starts everything. */
/* ---------- loop ---------- */
function update(dt){const sp=gameSpeed();T+=dt;catUpdate(PAUSED?0:dt);
 capTick();
 if(blink>0)blink-=dt;else if(Math.random()<dt*.35)blink=.14;
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;if(q.t<=0)parts.splice(i,1);}
 if(!st.started||plantCount()===0)return;
 clockTick(); // the time of day is the device's real local time (js/room.js)
 ACT=st.id;pickChair();
 eachPlant(()=>{if(st.stage<0)return;plantUpdate(dt);const k=spotKey();st._pos={id:st.id,g:stageGroup(),k,x:SPOT[k].x,y:SPOT[k].y,box:plantBoxRaw()};}); // box: so nobody is dropped or walks on top of it
 namesTick();growMomentTick(dt);pawTick(dt);seedTick(dt);goTick(dt);letterTick(dt);breedTick(dt);socialTick(dt);}
// a tab left in the background stops the loop: when it comes back after a while, that time counts like being away
let lastWall=Date.now();
function awayInTab(){const w=Date.now(),gap=(w-lastWall)/1000;lastWall=w;if(gap<60||!st.started||plantCount()===0)return;
 const said=catchUp(gap);said.forEach((x,i)=>tell((i===0?'While you were away: ':'')+x,{kind:'important',key:'tabaway'+i}));if(said.length)save();}
/* THIRTY FRAMES A SECOND, AND NO DRAWING UNDER A COVER (Jackie, Dec 2, after the phone review: "A, B and D"). The room was repainted
   at the screen's own rate, 60 to 120 times a second, though its pictures change a few times a second; and it was repainted while
   the movie room or the sampler covered every bit of it. The loop now takes at most 30 frames a second, and while one of those
   screens is open the room is still updated but not painted. */
const FRAME_MS=1000/30;
function roomCovered(){return (typeof movieRoomOpen==='function'&&movieRoomOpen())||(typeof samplerOpen==='function'&&samplerOpen());}
function loop(now){requestAnimationFrame(loop);if(now-last<FRAME_MS-2)return; // a frame that comes too soon is passed over (2 ms of slack, so a 60 Hz screen gives every other frame)
 try{awayInTab();}catch(e){showErr('away: '+e.message);}const dt=Math.min(.1,(now-last)/1000);last=now;try{update(dt);}catch(e){showErr('update: '+e.message);}if(!roomCovered())try{draw();}catch(e){showErr('draw: '+e.message);}}
// the game starts once every picture is in (the loading screen covers the room until then; core.js). The first frame is drawn before the screen next shows, so the room is complete the moment it appears.
// ask for every weight of the lettering right away, not on first use, so pages are laid out with the real letters (the journal re-lays itself if one arrives late)
if(document.fonts&&document.fonts.load)[500,600,700,800].forEach(w=>document.fonts.load(w+' 16px Nunito').catch(()=>{}));
whenLoaded(()=>{last=performance.now();lastWall=Date.now();requestAnimationFrame(loop);if(window.MP_BOOT_OK)MP_BOOT_OK(); /* the room is up: the page stops watching itself start (index.html) */
 /* SAVING WHEN IT IS NEEDED (Jackie, Dec 2, after the phone review: "A, B and D"). The whole save was written twice a second for as
    long as the game was open, about 7,200 writes an hour. Everything that changes the game already saves when it happens, so the
    timer now writes every 15 seconds, and the game also saves when it is hidden or closed, which is when a phone is about to
    put it away. */
 let saveN=0;setInterval(()=>{if(st.started&&++saveN>=30){saveN=0;save();}if(dbgOpen)dbgSync();},500);
 const saveOnLeave=()=>{let same=false;try{same=saveLast!==null&&localStorage.getItem(TESTING?TEST_KEY:KEY)===saveLast;}catch(e){}if(st.started&&same)save();}; // not when the save on the phone is no longer the one this page wrote (a backup was just put back, or the game was started over): that one must stand
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveOnLeave();});addEventListener('pagehide',saveOnLeave);
 startFlow();});

;/* ======== js/help.js ======== */
'use strict';
/* THE CHEAT SHEET (Jackie, Nov 27: "maybe we should have a little cheat sheet help tab thing that pops up for everything that does
   something and says what", "like a translucent little ? in a circle you can click"). A small see-through ? in a circle sits
   at the top left of every room, just before the Rooms button. A tap opens a sheet that lists everything in that room that does something, with
   what it does, in plain words. A tap on the ×, outside the sheet or on the ? again puts it away.
   The lists are written by hand from what the rooms really do (js/input.js, js/fidgets.js, js/movieroom.js): when a thing is
   added, changed or taken out, change its line here too. */
const HELP={main:{title:'The study',rows:[
  ['🌱','Your monster','Tap to pet it. Drag it to move it somewhere else.'],
  ['🏷️','A name tag','Tap to open that monster’s journal. Goodnight is in the journal.'],
  ['💧','Water cooler','Drag the cup from the cooler and hold it over a monster. It pours by itself.'],
  ['🧊','Mini fridge','Snacks. Drag one to a monster.'],
  ['📚','Books on the shelves','Tap a row to see four books, then tap one to read it.'], /* Jackie, Nov 27: "u can just tap a book to read it" (this had said to drag it to a monster) */
  ['⭐','Star cupboard','Cat toys, decorations and string lights.'],
  ['💡','Lamps and string lights','Tap to turn them on or off.'],
  ['🪟','Window','Tap to open or close the curtains.'],
  ['🗄️','Desk drawers','The files of your past monsters.'],
  ['📻','Radio','Tap to turn it on or off.'], /* the milk crate's line is out: Jackie, Nov 27, "milk crate does not put a record on the radio" (the code means it to, when no bassinet stands there, but it does not for her) */
  ['🎛️','Sampler on the top shelf','The Crates: make songs from old records.'],
  ['🔮','Crystal ball','Tap for a prophecy.'],
  ['🌗','Moon dial','Tells you about tonight’s moon.'],
  ['🃏','Moon box','Birth charts, tarot and I Ching readings.'], /* Jackie, Nov 27: "Moon box has birth charts, tarot, and i ching readings" */
  ['🖼️','Picture viewer','Old pictures to look through.'],
  ['🔒','Lockbox','Keep your game safe with a backup.'],
  ['🐈','The cat','Tap to pet. Drag the feather wand and it chases. If it walks off, a treat from the tin makes up.'],
  ['✨','Everything else','Bounces, rattles or rustles when you tap it.'],
  ['🚪','Rooms','Go to another room.']]},
 movie:{title:'The movie room',rows:[
  ['🎭','Curtains','Tap to open or close them. Closing pauses what is on.'],
  ['📱','Remote','Power, channels, the guide, TV or film, and play.'],
  ['🎞️','Reels, tapes and discs','The film library.'],
  ['🍿','Popcorn machine','Hold it down to pop. Tap the buckets to hand some out.'],
  ['🥤','Soda fountain','Tap for a soda to hand out.'],
  ['🕶️','Glasses','Tint the film.'],
  ['🔊','Receiver','Turn the sound off or on.'],
  ['💡','Light knob and wall lamps','Turn the room’s lights down or up.'],
  ['🎹','Scorimba','Play along with a film, or record a score for it.'],
  ['📖','Books','Old writing about the movies.'],
  ['🗄️','Six drawers','Left to right: decorations, string lights, blankets, curtains, ticket stubs, lost and found.'],
  ['💡','String lights','Tap them to turn them off or on.'],
  ['🐈','The cat','Comes in when the popcorn pops and leaves when it is gone. A cross cat hides here until popcorn cheers it up.'],
  ['🚪','Rooms','Go to another room.']]}};
let helpEl=null;const helpBtn=document.createElement('button');helpBtn.id='helpBtn';helpBtn.type='button';helpBtn.textContent='?';helpBtn.setAttribute('aria-label','What does what');ui.appendChild(helpBtn);
function helpClose(){if(helpEl){helpEl.remove();helpEl=null;}}
function helpOpen(){if(helpEl){helpClose();return;}if(typeof sfx==='function')sfx('tick');const H=HELP[typeof roomNow==='function'?roomNow():'main']||HELP.main;helpEl=document.createElement('div');helpEl.className='screen helpsheet';
 helpEl.innerHTML='<div class="helpbox"><h2></h2><div class="helprows"></div><button type="button" class="helpx" aria-label="Close">×</button></div>';helpEl.querySelector('h2').textContent=H.title+': what does what';
 const R=helpEl.querySelector('.helprows');R.style.gridTemplateRows='repeat('+Math.ceil(H.rows.length/2)+',auto)'; /* two columns read downwards, left then right */for(const [ic,name,what] of H.rows){const d=document.createElement('div');d.className='helprow';const i=document.createElement('i');i.textContent=ic;i.setAttribute('aria-hidden','true');const b=document.createElement('b');b.textContent=name;const s=document.createElement('span');s.textContent=what;d.append(i,b,s);R.appendChild(d);}
 helpEl.querySelector('.helpx').onclick=helpClose;helpEl.addEventListener('click',e=>{if(e.target===helpEl)helpClose();});helpEl.addEventListener('pointerdown',e=>e.stopPropagation());ui.appendChild(helpEl);}
helpBtn.addEventListener('click',e=>{e.stopPropagation();helpOpen();});helpBtn.addEventListener('pointerdown',e=>e.stopPropagation());
/* It stands first at the top left, 18 pixels in, with the Rooms button straight after it (Jackie, Nov 27: "put the ? before ...
   rooms"). The style sheet places both; this only hides the ? while the game has not begun or a full page such as the journal,
   the sampler or Scorimba is open. */
function helpPlace(){helpBtn.hidden=!st.started||[...document.querySelectorAll('.screen')].some(e=>!e.matches('.movieroom,.helpsheet'));}
/* No timer: it finds its place only when something that could move or hide it happens (the window changes size, or a page is
   opened or closed over the room), which costs a phone nothing while you simply play (Jackie, Nov 27: "do whatever is best also
   for the phone battery throughout all this and memory"). */
let helpDue=0;function helpSoon(){if(helpDue)return;helpDue=requestAnimationFrame(()=>{helpDue=0;helpPlace();});}
addEventListener('resize',helpSoon);new MutationObserver(helpSoon).observe(ui,{childList:true});new MutationObserver(helpSoon).observe(document.body,{childList:true});helpSoon();

