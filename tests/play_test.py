"""Watering without aiming, winning the cat back with a treat, and the feather chase.

Run from the repository root:  python tests/play_test.py
- The cup comes into your hand when you touch the cooler; carried away and held over a plant it pours by itself, with no tap. A
  tap that misses keeps the cup and says what to do; a tap back on the cooler puts it down. Picking it up beside a plant does
  not water that plant.
- A shy cat takes a treat from the tin and trusts you more; a cat in a huff takes one, forgives you, and its patience is full.
  A toy it turns down says how to put that right.
- With the feather wand in hand the cat comes to the floor and runs after it, catches it when it is in reach, sits and
  watches when it is too high, and after five catches is worn out and the wand is put away.
Exit code 1 if a check fails."""
import asyncio, sys
from playwright.async_api import async_playwright
from smoke_test import PORT, VIRTUAL_TIME, serve
from caption_test import SAVE
fails = []
def check(ok, msg):
    print(("ok   " if ok else "FAIL ") + msg)
    if not ok: fails.append(msg)
async def main():
    srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={"width": 1280, "height": 720}); await ctx.add_init_script(VIRTUAL_TIME); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{PORT}/index.html"); await pg.evaluate(SAVE % (".3", "false")); await pg.reload(); await pg.click(".screen button"); await pg.evaluate("()=>{__step(12);capClear();}")
        r = await pg.evaluate("""()=>{const r=cv.getBoundingClientRect(),ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+x*S,clientY:r.top+y*S,bubbles:true,pointerId:1,isPrimary:true}));
          st.needs.thirst=.8;const b=plantBox(),px=b.x+b.w/2,py=b.y+b.h/2;ev('pointerdown',982,600);const got=held.tool;mx=982;my=600;__step(.6);const still=held.tool,dry=st.needs.thirst>.5;
          mx=700;my=500;__step(.3);const carried=held.tool;mx=px;my=py;__step(.1);const notYet=held.tool;__step(.5);return {got,still,dry,carried,notYet,after:held.tool,th:st.needs.thirst};}""")
        check(r["got"] == "can" and r["still"] == "can" and r["dry"], f"touching the cooler puts the cup in your hand, and picking it up waters nothing: {r}")
        check(r["carried"] == "can" and r["notYet"] == "can" and r["after"] is None and r["th"] < .01, f"carried to a plant and held over it, the cup pours by itself with no tap: {r}")
        r = await pg.evaluate("""()=>{const r=cv.getBoundingClientRect(),cl=(x,y)=>cv.dispatchEvent(new MouseEvent('click',{clientX:r.left+x*S,clientY:r.top+y*S,bubbles:true}));capClear();CAP.seen.clear();st.taught.canHow=0;
          canTake(982,600);canFresh=0;cl(600,200);const kept=held.tool,hint=CAP.log.concat(CAP.cur||[],CAP.q).some(l=>/Hold the cup over a plant/.test(l.t));cl(982,600);return {kept,hint,down:held.tool};}""")
        check(r["kept"] == "can" and r["hint"] and r["down"] is None, f"a tap that misses keeps the cup and says what to do; a tap on the cooler puts it down: {r}")
        r = await pg.evaluate("""()=>{const tin=CUB_TOYS.find(t=>t.id==='tin'),mouse=CUB_TOYS.find(t=>t.id==='mouse');capClear();st.catTrust=.1;cat.state='wake';cat.t=2;cat.huff=0;cat.pester=0;patFull();cubGive(mouse);const shyToy=CAP.log.concat(CAP.cur||[],CAP.q).map(l=>l.t).join('|');
          const t0=catTrust();cubGive(tin);const shy={state:cat.state,up:catTrust()-t0,said:CAP.log.concat(CAP.cur||[],CAP.q).some(l=>/trusts you a little more/.test(l.t))};__step(5);
          st.catTrust=.7;cat.state='settle';cat.huff=1;cat.pester=2;cat.pat=.1;capClear();cubGive(mouse);const no=CAP.log.concat(CAP.cur||[],CAP.q).map(l=>l.t).join('|');cubGive(tin);
          const huff={state:cat.state,pat:cat.pat,pester:cat.pester,huff:cat.huff,said:CAP.log.concat(CAP.cur||[],CAP.q).some(l=>/forgives you/.test(l.t))};__step(5);return {shyToy,shy,no,huff};}""")
        check("Treats from the tin help" in r["shyToy"] and r["shy"]["state"] == "play" and r["shy"]["up"] > .1 and r["shy"]["said"], f"a shy cat is told about treats, takes one and trusts you more: {r['shyToy'][:80]} {r['shy']}")
        check("a treat from the tin" in r["no"] and r["huff"]["state"] == "play" and r["huff"]["pat"] == 1 and r["huff"]["pester"] == 0 and not r["huff"]["huff"] and r["huff"]["said"], f"a cat in a huff says how to make up, and a treat does it: {r['no'][:90]} {r['huff']}")
        r = await pg.evaluate("""()=>{capClear();st.catTrust=.7;st.night=false;patFull();cat.huff=0;cat.pester=0;cat.state='wake';cat.t=2;cat.x=800;cat.y=SURFACE.floor;cub.item=CUB_TOYS.find(t=>t.id==='wand');cub.x=1200;cub.y=SURFACE.floor-60;chaseStart();
          const started=cat.state,x0=cat.x;__step(.6);const ran=cat.x>x0+60,walk=catFrame().catName,right=cat.dir;cub.y=SURFACE.floor-500;cub.x=cat.x+20;__step(.4);const high={f:catFrame().catName,c:cat.caught};
          cub.y=SURFACE.floor-60;__step(.2);const first=cat.caught,pose=catFrame().catName,said=CAP.log.concat(CAP.cur||[],CAP.q).some(l=>/caught the feather!/.test(l.t));cub.x=300;__step(.7);const left={moved:cat.x<x0+500,flip:cat.chaseFlip,dir:cat.dir};
          for(let i=0;i<40&&cat.state==='chase';i++){cub.x=cat.x+(i%2?-200:200);__step(.5);}return {started,ran,walk,right,high,first,pose,said,left,end:cat.state,caught:cat.caught,wand:!!cub.item,tired:CAP.log.concat(CAP.cur||[],CAP.q).some(l=>/happily worn out/.test(l.t))};}""")
        check(r["started"] == "chase" and r["ran"] and r["walk"].startswith("walk") and r["right"] == 1, f"with the feather in hand the cat comes down and runs after it: {r}")
        check(r["high"]["c"] == 0 and r["high"]["f"] == "sit1" and r["first"] == 1 and r["pose"] in ("pounce", "leap_l", "leap_r") and r["said"], f"too high it sits and watches; in reach it catches it: {r['high']} {r['first']} {r['pose']}")
        check(r["left"]["dir"] == -1 and r["left"]["moved"] and r["left"]["flip"], f"it turns and follows the feather the other way: {r['left']}")
        check(r["end"] != "chase" and r["caught"] >= 5 and not r["wand"] and r["tired"], f"after five catches it is worn out and the wand is put away: {r['end']} {r['caught']} {r['wand']}")
        r = await pg.evaluate("()=>{st.catTrust=.1;cat.state='wake';cat.t=2;cub.item=CUB_TOYS.find(t=>t.id==='wand');cub.x=cat.x+100;cub.y=cat.y-50;chaseStart();const shy=cat.state;st.catTrust=.7;cat.huff=1;chaseStart();const huff=cat.state;cub.item=null;cat.huff=0;return {shy,huff};}")
        check(r["shy"] != "chase" and r["huff"] != "chase", f"a shy cat or a cat in a huff does not chase: {r}")
        check(not errs, f"no page errors: {errs[:2]}")
        await b.close()
    srv.shutdown()
    print("PASS play_test" if not fails else f"{len(fails)} failed"); sys.exit(1 if fails else 0)
if __name__ == "__main__": asyncio.run(main())
