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
