# Working on Monster Plant

These are Jackie's instructions for every work session in this repo.

1. **Read first:** [README.md](README.md), [RULES.md](RULES.md) and [DECISIONS.md](DECISIONS.md), before changing anything.
2. **One thing per request.** Change only what was asked. Note anything else you spot as a follow-up instead of fixing it.
3. **Run `python tests/smoke_test.py` before and after every change.** If it fails, fix what broke before you stop.
4. **Show Jackie screenshots of what changed.**
5. **Log decisions:** add an entry at the top of [DECISIONS.md](DECISIONS.md) for anything Jackie decides, with the reason.
6. **Commit and push to `main` only when the tests pass.** Before each push, run `python3 tools/stamp.py` and commit what it changes: it gives the page and its scripts a new version, so a phone that has saved an old copy fetches the new one. The same command joins the game's scripts into one file, `game.js`, which is what a published copy fetches (Nov 28). Never edit `game.js` by hand, and commit it with the stamp. To add a script, put its name in the list in `index.html` (between `/*FILES*/` and `/*END*/`) where it must run. If `game.js`, `index.html` or `version.txt` collide with someone else's push, keep either copy and stamp again. `MP_BUNDLE=1 python3 tests/<name>_test.py` runs a test against the joined file.
