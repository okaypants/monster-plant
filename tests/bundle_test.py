"""The joined file, game.js, and falling back to the separate files.

Run from the repository root:  python tests/bundle_test.py
A published copy of the game fetches one script, game.js, made by tools/stamp.py from the files index.html lists. This joins
them afresh (without changing the version), then checks: on this computer the separate files load as always; asked for the
joined file, the page fetches game.js and none of the separate files, and the game starts; and if game.js cannot be fetched,
the page's own retry loads the separate files and the game starts anyway. Exit code 1 if a check fails."""
import asyncio, os, sys
from playwright.async_api import async_playwright
from smoke_test import PORT, serve
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
import stamp
fails = []
def check(ok, msg):
    print(("ok   " if ok else "FAIL ") + msg)
    if not ok: fails.append(msg)
async def run(b, query, block=False, human=False):
    ctx = await b.new_context(viewport={"width": 900, "height": 500})
    if human: await ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
    pg = await ctx.new_page(); got = []; errs = []
    pg.on("request", lambda r: got.append(r.url.split("/")[-1].split("?")[0]) if "/js/" in r.url or "game.js" in r.url else None); pg.on("pageerror", lambda e: errs.append(str(e)))
    if block: await pg.route("**/game.js*", lambda r: r.abort())
    await pg.goto(f"http://localhost:{PORT}/index.html{query}", wait_until="load"); await pg.wait_for_timeout(4000 if block else 1500)
    st = await pg.evaluate("()=>({as:window.MP_LOADED_AS,alive:!!window.MP_ALIVE,loaded:typeof LOADED!=='undefined'&&LOADED,fn:typeof openMovieRoom==='function'&&typeof helpOpen==='function',fail:!!document.getElementById('bootfail')})")
    await ctx.close(); return st, got, errs
async def main():
    n = stamp.bundle(open(stamp.P).read()); srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        st, got, errs = await run(b, "")
        check(st["as"] == "files" and st["loaded"] and st["fn"] and "game.js" not in got and len(set(got)) == n and not errs, f"on this computer the {n} separate files load and the game starts: {st} {len(set(got))} files {errs[:1]}")
        st, got, errs = await run(b, "?bundle")
        check(st["as"] == "bundle" and st["loaded"] and st["fn"] and got == ["game.js"] and not errs, f"asked for the joined file, only game.js is fetched and the game starts: {st} {got[:3]} {errs[:1]}")
        st, got, errs = await run(b, "?bundle", block=True, human=True)
        check(st["as"] == "files" and st["alive"] and st["fn"] and not st["fail"] and got.count("game.js") == 1, f"if game.js cannot be fetched, the retry loads the separate files and the game starts: {st} game.js tried {got.count('game.js')} time(s)")
        await b.close()
    srv.shutdown()
    print("PASS bundle_test" if not fails else f"{len(fails)} failed"); sys.exit(1 if fails else 0)
if __name__ == "__main__": asyncio.run(main())
