"""Text keeps up with what happens.

Run from the repository root:  python tests/cap_keepup_test.py
- With lines already waiting, a reply to something just done is the next line shown, within about two seconds.
- Lines told in the same moment keep their order, and the older lines still follow afterwards.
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
        r = await pg.evaluate("""()=>{const now=()=>capText.textContent;tell('An old line about the weather, one.');tell('An old line about the weather, two.');tell('An old line about the weather, three.');__step(.6);const first=now();
          tell('You tapped the lamp.');tell('The lamp is on.');__step(2);const a=now();__step(1.8);const b2=now();__step(8);const later=CAP.log.slice(-6).map(l=>l.t);return {first,a,b2,later};}""")
        check(r["first"].endswith("one.") and r["a"] == "You tapped the lamp." and r["b2"] == "The lamp is on.", f"a reply is shown next, within two seconds, and lines from one moment keep their order: {r}")
        check(any(t.endswith("two.") for t in r["later"]), f"the older lines still follow afterwards: {r}")
        check(not errs, f"no page errors: {errs[:2]}")
        await b.close()
    srv.shutdown()
    print("PASS cap_keepup_test" if not fails else f"{len(fails)} failed"); sys.exit(1 if fails else 0)
asyncio.run(main())
