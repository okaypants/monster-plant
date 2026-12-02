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
