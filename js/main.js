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
