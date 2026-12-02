"""Renaming in the journal works on the monster whose page is open.

Run from the repository root:  python3 tests/rename_test.py
Checks, with two monsters in the room and the second one's page open:
  - a tap on the name shows that monster's own name in the box, not the name of the monster being tended;
  - Enter with the box unchanged leaves both names as they were;
  - Escape on a seedling that has no name yet leaves it without one.
Exit code 1 if a check fails.
"""
import asyncio, sys
from playwright.async_api import async_playwright
from smoke_test import PORT, VIRTUAL_TIME, serve
from old_names_test import SAVE


async def main():
    fails = []
    def check(ok, msg):
        if not ok:
            fails.append(msg)

    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1440, "height": 812})
        await ctx.add_init_script(VIRTUAL_TIME)
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{PORT}/index.html", wait_until="load")
        await pg.evaluate(SAVE)
        await pg.reload(wait_until="load")
        await pg.click(".screen button")
        await pg.evaluate("()=>{__step(1);withPlant(2,()=>{st.name='Mortie Gloom';});openJournal('p2');}")
        await pg.click(".jname")
        shown = await pg.evaluate("()=>document.querySelector('.jnameinput').value")
        check(shown == "Mortie Gloom", f"the box should hold the open page's name, not the tended monster's: {shown!r}")
        await pg.keyboard.press("Enter")
        names = await pg.evaluate("()=>allRaw().map(q=>q.name).sort()")
        check(names == ["Mortie Gloom", "Zib Wigglebottom"], f"Enter with nothing typed should change no name: {names}")

        # a seedling has no name yet: Escape must not give it one
        await pg.evaluate("()=>{closeJournal();withPlant(2,()=>{st.stage=1;delete st.name;});openJournal('p2');}")
        if await pg.query_selector(".jname"):
            await pg.click(".jname")
            if await pg.query_selector(".jnameinput"):
                await pg.keyboard.press("Escape")
        name = await pg.evaluate("()=>(allRaw().find(q=>q.id===2)||{}).name")
        check(name in (None, ""), f"Escape should leave a seedling unnamed: {name!r}")
        check(not errs, f"page errors: {errs}")
        await b.close()

    if fails:
        print("FAIL rename_test");[print("  -", f) for f in fails];sys.exit(1)
    print("PASS rename_test")

asyncio.run(main())
