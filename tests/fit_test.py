"""The room fills a phone held sideways after the browser's bars slide away.

Run from the repository root:  python tests/fit_test.py
- When the window is taller than the page reports (the bars have gone), the room is sized to the window, so no strip is left.
- A window height far above the page's (a stale reading from before the phone was turned) is ignored.
Exit code 1 if a check fails."""
import asyncio, sys
from playwright.async_api import async_playwright
from smoke_test import PORT, VIRTUAL_TIME, serve
fails = []
def check(ok, msg):
    print(("ok   " if ok else "FAIL ") + msg)
    if not ok: fails.append(msg)
async def main():
    srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={"width": 844, "height": 390}); await ctx.add_init_script(VIRTUAL_TIME); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{PORT}/index.html")
        r = await pg.evaluate("""()=>{const de=document.documentElement,set=v=>Object.defineProperty(de,'clientHeight',{get:()=>v,configurable:true});
          set(330);fit();const a=viewSize(),top=parseFloat(wrap.style.top),shown=(H-TOP_CUT)*S;set(200);const b=viewSize();delete de.clientHeight;fit();return {a,shown,top,b,back:viewSize()};}""")
        check(r["a"] == [844, 390] and abs(r["shown"] - 390) < 1.5, f"with the bars gone the room is sized to the taller window: {r}")
        check(r["b"][1] == 200 and r["back"] == [844, 390], f"a window height far above the page's is ignored: {r}")
        check(not errs, f"no page errors: {errs[:2]}")
        await b.close()
    srv.shutdown()
    print("PASS fit_test" if not fails else f"{len(fails)} failed"); sys.exit(1 if fails else 0)
asyncio.run(main())
