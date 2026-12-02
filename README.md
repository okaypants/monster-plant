# Monster Plant

A cozy monster-plant raising game: Tamagotchi meets Little Shop of Horrors, with a touch of Animal Crossing and Cult of the Lamb. Maximum ASMR, earned dopamine hits, lots of grace, crazy cute.

© 2026 Jackie Carlson. All rights reserved. Code and art may not be reused without permission.

---

## Play it

- **On the web:** open `index.html` from the hosted site (GitHub Pages).
- **On iPhone, full screen:** open the site in Safari → Share → **Add to Home Screen**. It gets its own icon and opens without browser bars. Hold the phone sideways.
- **On Android:** open in Chrome → menu → **Install app** (or Add to Home screen).
- **Time of day** is your device's own local time: morning, midday, golden hour before sunset, dusk, then night, with sunrise and sunset following the month. A real sunrise brings the next morning by itself.
- **Newest version:** a Home Screen app can keep running the copy it opened days ago. Swipe it away in the app switcher and open it again.
- Saves live in each browser on each device (localStorage key `mp-proto-v2`). The Home Screen app and Safari keep separate saves.
- **Debug drawer** (top right, "debug"): opening it switches to **TEST MODE**, a copy of your real save at that moment. Everything you change happens on the copy, and a red TEST MODE label shows. **Back to my game** brings your real game back exactly as it was. **Keep these changes in my real game** saves them for real, only after a second tap. It slides in on the right, and the room shrinks to fit beside it; **Hide** tucks it away so you can look at the room with your settings (the ◂ debug tab brings it back). The status line on top shows the day, the clock, the time of day, the season, and every monster's age with how far along it is and what's slowing its growing. Live controls, in collapsible groups: **World** (time of day slider and buttons, which hold the clock there; season auto/override, day, speed, pause time, clock: phone clock or held; curtains, every lamp, light map); **Plants** (a tab per plant; species, age, eyes, light preference, good/evil and lawful/chaotic now and born-with, thirst, lonely, fullness, nap, spot or rug x/y, charms, titles, reset quirks, grow one age, grow up now (plays the grow-up moment), add/remove, make two adults, breed now, end day; changing species or age keeps it the same plant); **Cat** (trust with its level name, state, send to any spot, hold any pose); **Effects and reactions** (on/off and replay for each effect, plus the plant moves, boing, idle wiggle, cat purr); **Presets** (built-in setups, save/load your own on this device, reset to your real save, brand-new game in test mode); **Nudge** (the 1 px positions tool; that table is saved on this device for every game, not in your save).

## The sampler (The Crates)

Tap the sampler on the top shelf, above the radio, and its own app opens over the room: `sampler.html`, a separate page that also works by itself.

- **Dig:** type a word or tap one (blues, banjo, organ...) to find old records. They come from two libraries, and only what is free for everyone: 78rpm discs and cylinders that libraries digitized for the Internet Archive, published 101 or more years ago (public domain in the US; the year moves on by itself each January), and Wikimedia Commons audio marked public domain or CC0.
- **Play:** tap a record and it plays; when it ends the next one starts. ⏮ ⏭ change record, and tapping the bar under the screen jumps anywhere in it.
- **Sample:** hold an empty pad while the bit you like goes by, and let go. That snippet (up to 8 seconds) is now on the pad. Tap a full pad to play it; pads play over the record and over each other. ERASE, then a pad, empties it.
- **BEAT** (the tab above the records): **TEMPO** − and + (40 to 200 BPM; hold to keep going). **CLICK** is the metronome; it ticks on its own, higher on the first beat of each bar, and the four lights in the corner follow the beat. **PITCH** − and + tunes the last pad you tapped a semitone at a time (12 up or down), shown on the pad; like an old sampler, higher also plays faster. **BARS** sets the loop to 1, 2 or 4 bars. **REC** counts in one bar, then every pad you tap goes into the loop, pass after pass (the click is only a guide: it sounds while recording and is never in the loop or the song); **LOCK** snaps those hits to the nearest sixteenth (it's on to start). **PLAY** plays the loop; **CLEAR** empties it. Changing the tempo while it plays speeds the loop up or slows it down.
- **CLIP:** shows the last pad you tapped as a waveform. Drag the orange start and end lines to keep only part of the sound; letting go plays the clip. PLAY plays it again, and RESET brings the whole sample back. The pad shows "clip", and the clip is used in the loop, kept with your saved work, and used in finished songs.
- **SONGS:** **SAVE WORK** keeps your one work in progress (pads, pitch, tempo, bars, the loop); saving again replaces it, and it comes back by itself when the sampler opens. Leaving with unsaved changes asks once. **FINISH SONG** (tap twice) plays the loop out into a song of about half a minute, without the click, and clears the work in progress. Songs are listed newest first (up to 12): tap one to listen, **RADIO** sends it to the radio (tap again to take it off), and ERASE, then a song, erases it. Everything is kept in this site's own storage on the phone (`js/cratesdb.js`), never in the game's save.
- **The radio** on the desk: tap it and it switches on and its dial opens (tap again, ✕ or anywhere else to close the dial; the music keeps going; **OFF** switches it off). Two bands:
  - **CRATES:** old free records (the same library as the sampler, streamed), and now and then one of your songs that you sent to the radio: "On the radio: Song 2, by you!", and the monsters bop along (hearts). Without the internet it plays only your songs; with neither, it says there is only static and switches off.
  - **WORLD:** 71 hand-picked live stations, laid along the dial west to east (Seattle to New Caledonia, then the online-only ones): freeform, art and underground radio (NTS, KPISS.FM, Radio WORM, LYL, Oroko, Mutant Radio, Radio alHara…), weirdo radio (Art Bell reruns, UFO and paranormal shows, old sci-fi radio plays, rare field recordings), creative radio from Africa, the Middle East and Central Asia (Wa3 in Beirut, tarab, Amazigh and Kabyle music, tizita, amapiano, Congolese rumba, Kyrgyz techno), a lot from Asia (city pop, Touhou and Vocaloid fan radio, gugak, budots, OPM, luk thung, dangdut koplo, community radio in Hanoi and Bangkok), plus tango, fado, folk, jazz, classical, lo-fi, vaporwave and space synths. Drag the dial or tap ◀ ▶; between stations there's a real recording of a radio being tuned. A station with no signal skips to the next. Live radio is only for listening: never sampled or saved. The band and station are remembered.
  - **Presets 1 to 5:** tap to jump to a kept station, hold to keep the one you're on (CRATES too).
  - The screen stays awake while it plays. It goes quiet while the sampler is open.
- **The moon box** (the little box with the moon on the right bookcase): it opens on a menu of three things. **Tarot:** a real reading with the game's own deck of 78 cards, which follows the Rider–Waite–Smith deck with animals in place of every person, read with A. E. Waite's 1910 meanings. Pick a spread (card of the day, three cards for past, present and future, or the ten-card Celtic Cross), pick what the reading is about if you like (work, people, mind or home), shuffle, cut and turn the cards; no question is asked. The reading is summed up under the spread, and a card's page has Waite's own words, how readers read it today and details special to that card. Each spread can be read once a day; opening it again that day shows today's cards. **Charts:** a real birth chart and a daily horoscope for you, the cat and each monster, and how each pair gets along. **I Ching:** toss three coins six times for one of the 64 hexagrams, with the original Chinese and James Legge's 1882 English; changing lines turn it into a second hexagram. One reading a day.
- **Keep it safe** (the lock ribbon in the journal): **Save a backup** makes one file with everything (the game, the radio's presets, the sampler's songs), always named `monster-plant-backup.json` so a new one replaces the old; **Load a backup** (also on the start screen) brings it back, asking first. The game also keeps its last 3 saves on the phone and offers the newest back if the save is ever gone, asks the browser to keep its storage, and the loading and start screens say how to add it to the Home Screen on this device.
- **Light on the phone, on purpose:** records are streamed, never downloaded whole. Moving to another record forgets the last one. The eight pads live in memory, and closing the sampler throws them away unless you saved your work. The game's save is not touched. Digging needs the internet; the rest of the game does not.
- The app for real samplers (saving WAV files for an MPC) is a separate project and is not part of the game.

## Put it online (GitHub Pages)

1. On GitHub, make a **public** repository called `monster-plant`. License: **None**.
2. Upload every file and every folder in this folder, laid out as they are here: the loose files at the top level, and each folder (`js`, `css`, `fonts`, `books`, `data`, `decor`, `house_cat`, `old_cat`, `moon`, `movieroom`, `sounds`, `tarot`, `viewer`, `tools`, `tests` and the rest) with everything in it. GitHub's web uploader takes about 100 files at a time, so drag them in batches, or use GitHub Desktop to add the whole folder at once.
3. Repository **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
4. After a minute or two the site is at `https://<your-account>.github.io/monster-plant/`.
5. To update: upload changed files (same names) and commit. Pages republishes on its own.

`.nojekyll` tells GitHub Pages to serve files as they are. Keep it.

## Run it on a computer

From this folder: `python3 -m http.server 8765`, then open `http://localhost:8765/`.
(Opening `index.html` directly as a file mostly works, but some browsers block image reads that the fidgets use.)

## Tests

```
pip install playwright && python -m playwright install chromium
python tests/smoke_test.py
```

Checks a brand-new game, an old save, the gift seed, breeding, night/morning, and the iPhone landscape view. **Run it after every change, before playing.**

Run `python tests/smoke_test.py` from this folder: it plays each case (among them a teen, a kid on the spot by the fridge, the cat in every nap spot, curtains closed with lamps off) for a minute of game time at speed 20, fails on any error or missing image, and saves a screenshot of each case to `tests/screenshots/` (kept on your computer, not uploaded).

`python tests/names_shots.py` lets a sprout open its eyes on a phone held sideways, checks the hello caption has its new name, and shows the journal page with the name on top; saved to `tests/screenshots/names/`. The smoke test also checks old saves get named, two plants never share a first name, and renaming in the journal (16 letters, cleared = back to the old name).

`python tests/welcome_shots.py` comes back after 3 hours on a phone held sideways and checks each welcome-back line is really there: friends side by side, bickering pair on opposite sides, a moon bouncer in the air, the cat napping far from a spooky monster; saved to `tests/screenshots/welcome/`.

`python tests/nature_shots.py` shows the quirks you can see on a phone held sideways: a very chaotic monster bouncing in moon gravity (and still up 20 s later), a spooky face at the cat, a bonk hop; saved to `tests/screenshots/nature/`.

`python tests/reading_shots.py` taps a book, drags the fairy tales from the tray to an adult with a real mouse on a phone-sized screen; it hops into the armchair and the story opens facing us; it turns the pages to the end, the book hops home and the monster goes back; then a kid reads the grimoire in the armchair. It checks flipping back (the left page goes back two pages, and from a title page to the read before). It also checks the many reads per book: each comes round once before any repeats, each has a title, a by line and (facts and folklore) a source, and every page fits on a phone; pictures of every read (`read_*.png`) are saved to `tests/screenshots/reading/`.

`python tests/opening_shots.py` plays a brand-new game on a phone held sideways and checks the room opens in the daytime with curtains open and lamps off, the seed's name is shared in the hello caption, and its name tag shows; saved to `tests/screenshots/opening/`.

`python tests/feed_shots.py` taps the mini fridge, drags a treat from the tray to an adult with a real mouse (its mouth opens, it chomps and eats) on an iPhone-sized screen, and saves pictures to `tests/screenshots/feed/`.

`python tests/sprite_light_shots.py` checks the monster and the cat are lit like the room (untinted at noon, darker at golden hour and night, warm by the lamps and blue in the dark) and saves pictures to `tests/screenshots/sprite_light/`. `python tests/sampler_shots.py` taps the sampler on the top shelf on a phone held sideways and checks its app opens (screen, eight empty pads, the digging panel), that an empty pad asks for a record first, and that the X brings the room back with nothing left behind; it never touches the internet; saved to `tests/screenshots/sampler/`. `python tests/beat_test.py` opens the sampler by itself with two made-up pads and checks pitch, clipping, tempo, the click, LOCK, the loop playing and stopping, REC's count-in, the click sounding only while recording, the one work in progress coming back after a reload, the warning when leaving unsaved, finishing a song, sending it to the radio and erasing it. `python tests/radio_test.py` blocks the internet, puts a song on the radio, and checks the radio plays it with its caption, goes quiet while the sampler is open, switches off, and says static when there's nothing to play; saved to `tests/screenshots/radio/`.

`python tests/placard_shots.py` pictures the FILES sign on the desk drawers (SNACKS shape, brass, over the top knob) at day, golden hour and night (desk lamp on and off), checks it's lit like the wood around it, and that tapping it opens the empty Files with their note (not the journal); saved to `tests/screenshots/placard/`.

`python tests/relationship_shots.py` flips through every relationship spread (Pip & you, Pip & Mortie, Pip & Tofu, Tofu & you, Tofu & Pip) on a phone held sideways and checks each fits; saved to `tests/screenshots/relationships/`.

`python tests/journal_shots.py` opens the keepsake journal on an iPhone 13 held sideways (a kid's page; an adult with titles, charms and quirks; two friends; the cat at low and high trust), checks the book fits with nothing scrolling, and saves pictures to `tests/screenshots/journal/`. The smoke test also opens it with one plant, two plants and an old save, turns pages with the ribbons, and wears and takes off a charm.

`python tests/sloth_note_shots.py` plays Sloth's note (lands on the sill for a late teen, the question, "Not yet" into the journal, the seed the next morning) and saves pictures to `tests/screenshots/sloth_note/`.

`python3 tests/doodad_test.py` taps every doodad in the room and checks its own small thing happens (coins from the jar, tonight's moon from the moon dial, mist and a sign from the crystal ball, the wind-up cat's trip out of its cubby and back, the journal from the lockbox, a record from the crate, a butterfly, the moon, the sun's sign, hearts, petals, drops, the snail trundling sideways); saved to `tests/screenshots/doodads/`.

`python3 tests/start_over_test.py` starts over and checks the new seedling's journal opens on every one of its spreads with no error.

`python3 tests/iching_test.py` checks the I Ching book is complete (64 different hexagrams with all their text), that the coins come up as often as they should, and plays a reading on a phone held sideways; saved to `tests/screenshots/iching/`.

`python3 tests/loading_shots.py` checks the loading screen: it stays up while a picture is still on its way (the game hasn't started behind it), and goes away with the room fully drawn once everything has arrived, or if a picture fails to load; saved to `tests/screenshots/loading/`.

`python3 tests/paw_shots.py` checks Sloth's paw: the lower sash sliding up before the paw comes and back down after (whole pixels, the window unchanged afterwards), the envelope paw bringing a letter (whole-pixel, slow, settles one step, leaves the envelope on the sill), waiting while the curtains are closed, at night and while dragging, the seed paw bringing a seed packet you tap to plant, the empty paw taking a seed you send, the first-time caption, old saves and the debug button; pictures of the window opening, each paw mid-reach and the items on the sill at day and golden hour in `tests/screenshots/paw/`.

`python3 tests/old_names_test.py` checks that the character who delivers by paw is Sloth, PhD everywhere: no old name (Doctor Bug, Slowmallow, a professor) in the game's files or in anything said or shown in play, the possessive "Sloth's", and an old save loading with its note and keepsake intact.

`python3 tests/seasonal_shots.py` pictures the pumpkin and tree on the milk crate (day, tapped, night) and the leaves through the window (`tests/screenshots/seasonal/sheet.png`), and checks leaves show only through the glass, only in autumn daytime, and that the items rock, sway and settle.

`python3 tests/night_window_shots.py` pictures the night room in every season with the curtains open and closed (`tests/screenshots/night_window/sheet.png`) and checks every season looks different through the window at night.

`python tests/ui_shots.py` checks the UI look (Nunito text; captions, bubbles and buttons in the one text style: round corners, a hard shadow) and saves the start screen, a caption, Sloth's bubble and the journal, laptop and phone, to `tests/screenshots/ui/`.

`python3 tests/textstyle_shots.py` pictures every kind of text at iPhone landscape size, day and night (start menu, caption pill, a monster's and the cat's speech bubbles, a choice card, Sloth's note and letter, the Files drawer, a journal page, name tags, the FILES placard, a story page, the seed choice, the Good morning card, a quiz question), with contact sheets `sheet_day.png` and `sheet_night.png`, and checks the built-in accessibility: contrast (text 4.5:1, icons 3:1), no word under 14px on screen, nothing cut off, each monster's own look, names with their symbol, Yes/Not yet by icon and word, two lines at most, one message at a time, stepped pops and reduce-motion; saved to `tests/screenshots/textstyle/`.

`python tests/light_map_shots.py` saves the Light map at morning, noon, golden hour and night, curtains open/closed, lamps on/off, to `tests/screenshots/lightmap/` (with a contact sheet).

`python tests/thirst_shots.py` checks and pictures thirst from full color to fully gray for an adult, a kid and a sprout (the gray comes on gradually), and that watering brings the color back smoothly over about 2 seconds; saved to `tests/screenshots/thirst/`.

`python tests/cat_cover.py` puts plants in every spot (and right in front of the crate, the spot by the fridge, armchair and cat bed), lets the cat pick and settle again and again, and fails if the cat is ever more than 20% covered. It also checks that the cat moves when a plant comes in front of it while it naps.

`python tests/cat_huff.py` plays the cat having had enough (3 pets enjoyed, a fed-up 4th, gone on the 5th; touched again while winding down; shy) and saves a picture of every step to `tests/screenshots/huff/`.

`python3 tests/cat_patience_test.py` checks the cat's hidden patience: pet limits per trust level (shy none, trusting 1, fond 3, adores 5, then one fed-up pet, then it walks off), a touch while walking at every trust level with full and low patience, the walk-off and wind-down, the had-enough caption once, patience full after a nap and each morning, spooks and bounces lowering it, trust never going down, coming back (adores: to the front; fond: by the monster), and the debug readout; pictures and `sheet.png` in `tests/screenshots/cat_patience/`.

`python tests/debug_test.py` opens the debug drawer on an iPhone 13 held sideways, works a control in every group, and fails if the real save changes by a single byte during TEST MODE. It also checks that Back to my game brings the real game back exactly, and that Keep saves only after a second tap. Screenshots go to `tests/screenshots/debug/`.

`python tests/placement_test.py` drags plants with the mouse. It checks that a kid goes from the spot by the fridge to the rug and a teen from the rug onto the crate. An adult dropped there lands on the floor; an adult in the armchair sits there awake. A teen can't take the armchair from a napping kid, two plants can't share the crate, and a teen on the crate that grows up moves to the floor. Drops onto an occupied book stack, armchair or bit of floor never leave two plants overlapping; with no clear floor, the plant goes back. Screenshots go to `tests/screenshots/placement/`. If another copy of the game is running its tests at the same time, use another port: `MP_PORT=8791 python tests/placement_test.py`.

`python tests/perspective_shots.py` puts a seedling, a kid, a teen, an adult and the cat at every spot and lines them up at the same scale in `tests/screenshots/perspective/every_spot.png`, plus two kids asleep (armchair and book stack) and the debug Depth lines view. It checks that everything follows one depth curve, that a teen is 1.45x a kid and an adult 1.9x at every depth, and that the two sleeping kids are the same size.

`python3 tests/songbook_test.py` opens every song in the Song book on a phone-size screen. It checks that each song has plain pages that fit and a record from the crates, that Play the record streams that record and says who is playing, that it keeps playing while the pages turn, that tapping again or closing the book stops it, that the radio pauses and comes back, that a record that can't play says so, and that other books have no button. Add `--online` to ask the library that every record's file is really there.

`python tests/carafe_test.py` carries the cup from the water cooler on a phone held sideways over a kid and an adult, right- and left-handed (switched with the tiny hand inside the journal's back cover). It checks that the tilt and pour frames are mirrored for right-handed play, the carafe sits up and to the side of the finger, a tap waters the plant only when the spout is over it, the drops fall under the spout, and the journal's left-handed setting flips everything back. Screenshots go to `tests/screenshots/carafe/`.

`python tests/caption_test.py` checks the caption bubble on a phone and a laptop, day and night (top of the room, never over a plant's face or the buttons, a tail only for speakers, reading time). It also checks the rules (10-minute repeats, once-ever tips, ambient pacing, important lines) and prints every line from an hour of busy play with how often it showed. Screenshots go to `tests/screenshots/captions/`.

`python tests/calm_shots.py` plays the sleeping cat (each nap pose) next to a sleeping plant for 3 minutes each at normal speed and checks the calm-down rules: one still frame per sleeping pose, a 1 px breath every ~4.6 s, one Zzz at a time, every 12-20 s per sleeper. It also times how fast a plant dries in full sun. Pictures go to `tests/screenshots/calm/`.

`python tests/curtain_shots.py` checks closed curtains at day, golden hour and night with a plant in the wrong light: the plant shows it, and the curtains stay perfectly still; saved to `tests/screenshots/curtains/`.

`python tests/needs_shots.py` checks and pictures every need state on one plant, step by step (withered, burned, gray, puddle) and that each heals in steps, plus the idle wiggle rules (rare, 1 px, never while touching, never books); saved to `tests/screenshots/needs/` with a sheet of everything that can wiggle.

`python tests/cat_shots.py` saves the cat in every spot (bed, rug, armchair, windowsill, milk crate, by the fridge, next to a plant, walking by day and at night) in every frame (petted with the back-scratcher and belly-up too) to `tests/screenshots/cat/`, and fails if the cat ever overlaps a plant.

`python3 tests/growth_test.py` checks growing on the real clock (Tamagotchi time): a cared-for kid is ready to grow right on time (and grows once the room is calm), a thirsty one at half speed, Good morning ages nobody, and time away (or in a background tab) counts at half speed, one age at most, and never grows a monster while you're gone.

`python3 tests/grow_up_shots.py` checks the grow-up moment (sprout to kid, kid to teen, teen to adult): it waits while you're away or busy (dragging, a story, the journal, night, a nap) and comes a few seconds after the room is calm, or right away on a tap; two ready monsters grow one at a time; a monster that can't stay where it is hops to the nearest spot that fits first; the crouch, the 3 size steps, the one burst, the caption; the cat looking (a fond cat walks over and sits); the journal stamp; reduce motion; the debug button. Pictures of every stage in `tests/screenshots/grow_up/`.

`python3 tests/journal_growth_test.py` checks the journal's growth row and words on a phone held sideways: the next age's silhouette filling row by row, the line getting closer (in a few days, tomorrow, in a while, any time now; all grown up), the kind reason lines (a drink, company, the right light, a little shade), today in words in the top corner, no numbers and nothing overlapping; pictures and `sheet.png` in `tests/screenshots/journal_growth/`.

`python3 tests/clock_test.py` checks the real clock: morning, midday, golden hour, dusk and night at real clock times (November and June) and the room pictures for each, the clock moving while the game is open, a real sunrise bringing one new day (even after three days away), golden hour and night never slowing growing, six hours away catching up gently, and the debug status line; saved to `tests/screenshots/clock/`. All the tests run on a fixed local time (a Tuesday at 10 am in autumn).

`python3 tests/letter_shots.py` checks Sloth's letter asking for an adult: it lands by itself (more often for an evil lean), the letter view, Yes (moved out next morning), Not yet (waits in the journal, lands again in 3 days), who never gets one and what it waits for; saved to `tests/screenshots/letter/`.

`python3 tests/pollination_shots.py` checks that two content adults can make a seed, the bubble with both names, Send it to Sloth, PhD (the paw takes the packet, both stay), Keep it here (both move out next morning, the seed on the sill), that tapping away decides nothing, and that Breed now follows the same flow; saved to `tests/screenshots/pollination/`.

`python3 tests/go_ask_shots.py` checks that a content adult asks to go by itself (Yes / Not yet), that Not yet costs nothing and asks again in 3 days, that Yes means moved out next morning, who never asks, and that the last monster leaving is not a dead end; saved to `tests/screenshots/go_ask/`.

`python3 tests/archive_shots.py` checks the Files drawer (`st.archive` in code): the empty note, `moveOut()`, save and reload, one closed book per monster, the read-only keepsake with its "Out in the world" page, debug's Move out staying on the test copy, and iPhone fit; saved to `tests/screenshots/archive/`.

`python3 tests/curtain_seedling_shots.py` checks that a seedling on the windowsill hides behind the curtains when they close (fabric sweeps over it, then it is not drawn or tappable; tapping there works the curtains) and comes back when they open; saved to `tests/screenshots/curtain_seedling/`.

`python tests/seedling_shots.py` pictures the seedling pot at every stage and frame on the windowsill and the desk, checks it rests on the surface line and the frames line up, and compares its size to baby_01; saved to `tests/screenshots/seedlings/` (committed).

`python tests/position_audit.py` renders every species at every age in every spot, and the cat in every nap spot and pose, measures whether each pot (or the cat) rests on its surface, floats or sinks, and saves contact sheets plus `off_by_more_than_2px.txt` to `tests/screenshots/positions/` (these are committed).

`python tests/bundle_test.py` joins the scripts into `game.js` afresh (without changing the version) and checks that the separate files load on this computer, that a page asked for the joined file fetches `game.js` and none of the separate files, and that the game still starts from the separate files when `game.js` can't be fetched.

`python tests/cap_keepup_test.py` checks that text keeps up with what happens: with lines already waiting, a reply to something just done is the next line shown, lines told in the same moment keep their order, and the older lines still follow.

`python3 tests/charts_test.py` checks the real sky (planet places against published ones, retrogrades, an equinox, a full moon, a rising sign), that birth times turn into the right moment with daylight saving, and the moon box's Charts for you, the cat and each monster.

`python tests/fit_test.py` checks that the room fills a phone held sideways after the browser's bars slide away, and that a stale window height from before the phone was turned is ignored.

`python tests/keepsafe_test.py` plays a saved game with a song from the sampler on a phone held sideways and checks Keep it safe: the journal's ribbon and page, the backup file holding the game, the radio's presets and the song, the copies kept on the phone, and loading the file on a fresh phone, which asks first.

`python3 tests/moon_shots.py` checks the moon's phase against real new and full moons, then pictures the night window in every season at eight phases (`tests/screenshots/moon/sheet.png`). It also checks that the moon is gone at new moon, fully lit at full moon, lit on the right side while waxing, covered by closed curtains and absent by day.

`python tests/movieroom_test.py` opens the movie room and checks the curtains (closed, halfway, open on taps, closed again when the film ends), the remote starting and pausing the film, and the Leave button's screen of rooms. It never touches the internet; a picture goes to `tests/screenshots/movieroom/`.

`python tests/overlap_shots.py` measures every button and every piece of overlaid text on two phones held sideways, a tablet and a laptop, in the study and the movie room, and fails if any two overlap; saved to `tests/screenshots/overlap/`.

`python tests/play_test.py` checks watering without aiming (the cup comes into your hand at the cooler and pours by itself over a plant), winning the cat back with a treat from the tin, and the cat chasing the feather wand.

`python tests/scorimba_song_test.py` puts a made-up sampler song into a film score in Scorimba (`kalimba.html`) and checks the crop and loop choices, that the part begins where the film is paused, and that a looped part keeps its loop and name through saving and the share file.

`python tests/tantrum_test.py` checks tantrums: a monster told "Not yet" is furious for twenty seconds, the decorations go back in the cupboard and the lights go off, a tidy monster puts things back later, and a cat pestered to its limit sits with glowing eyes and walks out to the movie room, where a pet brings it back.

`python tests/tarot_count_test.py` counts the cups, pentacles, swords or wands on the ten numbered cards that `tools/tarot_counts.py` puts right, straight from the pictures in `tarot/`.

`python3 tests/tarot_test.py` plays the moon box's tarot on a phone held sideways: shuffle, cut, three cards dealt face down and turned over with their meanings, the line that reads the spread, the zoom with a card's details, the Celtic Cross, and one reading of each spread a day.

Any test that imports `smoke_test` (every one but `tarot_count_test.py`) can be run against the joined file, as a phone gets it: `MP_BUNDLE=1 python tests/smoke_test.py`.

---

## How it's built

- One page: `index.html` holds the HTML and CSS, then loads the game code from the `js` folder. Two more pages open inside it in a frame and also work by themselves: `sampler.html` (the sampler) and `kalimba.html` (Scorimba, the kalimba for scoring films in the movie room). The text style is in `css/textstyle.css`, and the fonts are in `fonts/`. Everything else is art and data.
- The code is split into sections, one file each. They are plain scripts that share everything. `index.html` lists them in load order between `/*FILES*/` and `/*END*/`; the list ends with `main` (which starts the game) and then `help`. `tools/stamp.py` joins the listed scripts, in that order, into one file, `game.js`. A published copy fetches `game.js`; on a computer (localhost) the separate files load. Never edit `game.js` by hand (see WORKING.md).

  | File | What |
  | --- | --- |
  | `core.js` | Canvas and screen fitting, image loading, errors, palette, captions and bubbles, effects, full screen |
  | `textstyle.js` | The one text style: the palette (`TS`), each monster's look (`LOOKS`), names in color with their symbol, choice buttons. Shapes and sizes are in `css/textstyle.css` |
  | `audio.js` | Sounds (`sfx`): five real recordings from `sounds/`, and the old synth sounds (muted) |
  | `saving.js` | The save (`st`), shared room keys (`GLOBAL`), swapping plants in and out, loading old saves |
  | `nudges.js` | Small per-species and per-frame position fixes (`NUDGE`), set with the debug Nudge tool |
  | `room.js` | The room: one picture with its window see-through, the few things drawn on top, the light worked out in code (golden hour, night, three lamps, shut curtains), the window's view, spots, drawing each frame |
  | `light.js` | Light zones: the window's sun patch, lamp grow lights, room light; what plants feel (`lightInfo`) and the shapes to draw (`lightSources`) |
  | `plants.js` | Ages, sprites, faces, charms, pots (paused), needs, scooting, personality, friends, titles, seeds and breeding |
  | `paw.js` | Sloth's paw: the window sash slides up, a slow paw sets an envelope or a seed packet on the windowsill, or takes a seed you send |
  | `growup.js` | The grow-up moment: waiting for you, the hop, crouch, size steps and payoff, the journal stamp, the cat's look |
  | `care.js` | Watering, treats, books, petting |
  | `cat.js` | The cat: naps, walks, trust, petting |
  | `tantrum.js` | Tantrums: a monster told "Not yet", or a cat pestered too often, is mad for twenty seconds; decorations and lights go off, and the cat walks out to the movie room |
  | `moon.js` | The moon in the night window: tonight's real phase, drawn over the painted moon (`moonAge`, `moonLit`, `moonName`) |
  | `tarotread.js` | Each tarot card's short meaning (used to sum up a whole spread), how readers read it today, and details special to single cards |
  | `tarotlore.js` | The details in the tarot zoom: each card's picture, astrology and how it was made |
  | `cupboard.js` | Tofu's cupboard (the star door): a tray of cat toys to drag to the cat, and how the cat plays with each. Pictures `obj_cup_open.png`, `cub_*.png` |
  | `decor.js` | Holiday decorations kept in the cupboard: which go together, where each hangs or stands (pictures in `decor/`, cut by `tools/decor_build.py`) |
  | `visions.js` | The crystal ball's visions: real things with real dates that are yet to come, each beginning "I predict!" |
  | `moon/` | Hevelius's 28 engravings of the moon through a month (1647), cut by `tools/moon_plates.py` from `art_src/moon/` |
  | `moonpage.js`, `moonlore.js` | The moon page the moon dial opens: tonight's phase and sign, and what tonight's moon is in Arabic, Hawaiian, Indian, Japanese and Western traditions, with lunar dates and festivals |
  | `viewer.js`, `viewerdata.js` | The viewfinder on the shelf: 65 public-domain stereo cards from the Library of Congress, each shown whole with its title and publisher. Pictures in `viewer/`; captions in `tools/viewer_captions.py`, and `tools/viewer_build.py` writes `viewerdata.js` from them |
  | `tarot.js`, `tarotdata.js` | The moon box's tarot: shuffle, cut, three cards, reading; the 78 cards' meanings (plain words and Waite's). Pictures in `tarot/` (the game's own deck of animals, cut from `art_src/tarot/` by `tools/tarot_cut.py`; `tools/tarot_counts.py` gives ten numbered cards the right number of cups, pentacles, swords or wands, and `python tests/tarot_count_test.py` counts them) |
  | `iching.js` | The moon box's I Ching: three coins, six lines, the hexagram and what it turns into. The 64 hexagrams (Chinese original, Legge's 1882 English, plain meanings) are in `data/iching.json`, built by `tools/iching_build.py` |
  | `sky.js`, `charts.js` | The real sky (sun, moon, planets, rising sign) and the birth charts, daily horoscopes and pairings in the moon box. World cities in `data/cities.json` |
  | `keepsafe.js` | Keep it safe: backup file save and load, copies on the phone, persistent storage, the Home Screen how-to |
  | `radio.js` | The radio on the desk and its dial: CRATES (old free records and your songs from the sampler) and WORLD (71 live stations, `WORLD`), with the tuning sound between stations |
  | `cratesdb.js` | Where the sampler keeps what you save on purpose (the work in progress and finished songs), shared with the radio; never the game's save |
  | `sampler.js` | The sampler on the top shelf: tapping it opens its own app, `sampler.html`, in a frame over the room, and closing it throws the app away |
  | `scores.js` | Your soundtracks: recordings made in Scorimba while a film plays, kept on this device under that film; used by `kalimba.html` and `movieroom.js` |
  | `moviebooks.js` | The three books in the movie room's box set, written for the game: the old stories, the languages and the films of a fantasy trilogy |
  | `movieroom.js` | The movie room: a big screen with curtains, public-domain films streamed from the Internet Archive, the film collection, the television channels, the cat's visits, and Scorimba (`kalimba.html`) opening in a frame. Pictures and lists in `movieroom/` |
  | `fidgets.js` | Springy props, the crystal ball's signs, the cat's framed picture, vines, book spines, bouncing treats (sound slots `fplay`) |
  | `seasonal.js` | Autumn leaves past the window; the pumpkin (autumn) and the tree with ornaments (winter) on the milk crate |
  | `books/` | The fourteen book covers, 42 x 60 each, cut from two art sheets (`covers_sheet.png` for the first twelve, and `covers_sheet2.png`, cut by `tools/covers_cut.py`); `care.js` draws them (BOOK_COVER, bookPix) |
  | `stories.js` | What's inside the fourteen books (`BOOKS` in `care.js`): many real reads each (old poems word for word, Sloth's Almanac facts, folklore), cycled in a shuffled order; how to add one is at the top of the file. The Song book's reads each name a real record in the crates (`rec`); `care.js` adds the Play the record button |
  | `names.js` | The monsters' names: first and last name lists by nature (edit freely) and the name generator |
  | `journal.js` | The desk-drawer journal: a keepsake book with ribbons (a page per plant, one for the cat), page turns, charms, the carafe-hand icon, the growth row and line, today in words (wording in `GROW_WORDS` / `DAY_WORDS`, js/names.js) |
  | `input.js` | Taps, drags, and what each spot in the room does |
  | `start.js` | Title screen, seed quiz, welcome back, goodnight and morning |
  | `debug.js` | The debug drawer and TEST MODE (a copy of the save; the real one is never touched), the Light map, the Nudge tool |
  | `main.js` | The game loop; starts everything |
  | `help.js` | The cheat sheet: a small ? at the top left of every room opens a list of everything in that room that does something, written by hand (`HELP`) |
- The room is drawn at 1670 × 942 and scaled to fit the screen (whole room always visible).

### Build tools

Each script in `tools/` makes some of the game's files. Most are run from this folder as `python3 tools/<name>.py`.

| Tool | What it makes, from what |
| --- | --- |
| `stamp.py` | A new version (in `version.txt` and `index.html`) and `game.js`, the scripts `index.html` lists joined into one file. Run before every push |
| `room_build.py` | The room's pictures (`room2.png`, `curtains2.png`, `sash2.png`, the views, `obj_*.png`) from `art_src/room2/`; it runs `ball_swap.py` afterwards |
| `ball_swap.py` | `obj_ball1.png`: the crystal ball lifted out of `room2.png`, leaving the shelf bare behind it |
| `house_pictures.py` | The white cat's framed portrait (`obj_frame*.png`, frame kept from `art_src/frame_tabby/`) and the snapshot in the small frame in `room2.png` |
| `house_cat_cut.py` | `house_cat/cat_<pose>.png` from `art_src/house_cat.png`, at the old cat's size |
| `tofu_cut.py` | The old cat's extra poses in `old_cat/` from `art_src/tofu_poses.png` |
| `kid_eat.py` | `baby_NN_eat.png` (mouth open) from each `baby_NN.png` |
| `season_cut.py` | The pumpkin, tree, ornament and leaf pieces from `season_pumpkin.png`, `season_tree.png` and `season_leaves.png` |
| `pumpkin_eyes.py` | Closed eyes on `pumpkin1-3.png`, from the frames as `season_cut.py` first cut them (read from git history) |
| `window_glass.py` | `window_glass.png`, the old room's glass mask, from the four `day_window_<season>.png` pictures |
| `sky_build.py` | `sky_a.png`, `sky_b.png` and `sky_c.png`: the night sky of constellations behind the game, drawn in code |
| `covers_cut.py` | Book covers in `books/` from `books/covers_sheet2.png` (it cuts six; three of those books were taken out of the game) |
| `decor_build.py` | The holiday decorations in `decor/` from the ten sheets `art_src/decor/sheetNN.png` |
| `decor2_build.py` | The second round of decorations (`decor/t_*.png`, `decor/g_*.png`) and the couch throws (`movieroom/blanket_*.png`) from `art_src/decor/` and `art_src/movieroom/blankets.png` |
| `lights_build.py` | The string lights (`decor/lights_*_on.png` and `_off.png`, `decor/lights.json`) from a sheet in `art_src/decor/` |
| `moon_plates.py` | The 28 moon pictures in `moon/` from the engravings in `art_src/moon/` |
| `tarot_cut.py` | The cards in `tarot/` from the sheets in `art_src/tarot/` |
| `tarot_counts.py` | The right number of cups, pentacles, swords or wands on ten numbered cards, using each card's own pixels |
| `iching_build.py` | `data/iching.json` from three text files that were not kept, so it can't be run again; it stays as the record of how the file was made |
| `viewer_captions.py`, `viewer_build.py` | `js/viewerdata.js` from the captions list and the cards in `viewer/` |
| `movieroom_build.py` | The movie room's pictures (`movieroom/room.png`, the lit wall lamps, the curtains closed and halfway) from `art_src/movieroom/` |
| `movieroom_cut.py` | `movieroom/acc_<name>.png` from `art_src/movieroom/accessories.png` |
| `couch_arm.py`, `shelf_leaves.py` | `movieroom/couch_arm.png`, `leaves_l.png` and `leaves_r.png`: layers cut out of `movieroom/room.png` so decorations go behind them |
| `curtain_tint.py` | `movieroom/room_curtains.png`: only the tied-back curtains from `movieroom/room.png`, so a curtain colour covers nothing else |
| `popcorn_machine.py` | `movieroom/acc_machine_pop.png`: the room's own popcorn machine with its glass full, from `movieroom/room.png` |
| `soda_pour.py` | `movieroom/soda_stream_<red/blue/yellow>.png`: the stream from the soda fountain's tap |
| `library_build.py` | `movieroom/library.json`, more films for the library, from titles checked in `research_notes/movieroom/` |
| `channels_build.py` | The first `movieroom/channels.json`, by searching the Internet Archive. `tv_lineup.py` replaced it; running it again would undo the lineup |
| `tv_lineup.py` | `movieroom/channels.json`, the television lineup, from the episode lists in `research_notes/movieroom/tv/`; file sizes are kept in `tools/tv_sizes.json` |
| `no_kids.py`, `news_build.py`, `fold_music.py`, `tv_moves.py` | Changes to `channels.json`, run after `tv_lineup.py`: the Kids channel shared out, the News channel of old newsreels added, Music folded into Culture, single programmes moved by hand |
| `tv_more.py` | More programmes and commercials added to `channels.json` from the finds in `tools/tv_more.json` (answers kept in `tools/tv_more_checks.json`) |
| `tv_places.py` | Each film on the one channel it fits best and each commercial aimed at the channels it suits; run last of the channel tools |

`art_src/` (the source art) is in the repository. `research_notes/` is a local folder that is not kept in the repository, so `library_build.py` and `tv_lineup.py` run only on a computer that has it.

### Key code ideas

- `st` = the save. It holds the **active plant's** fields plus shared room state (time, lamps, curtains, cat trust...). Other plants wait in `st.others`; `eachPlant()` swaps each one in so every plant function works on whichever plant is swapped in. Shared keys are listed in `GLOBAL`. `withPlant(id, f)` runs code on one specific plant.
- Five ages: internal stage numbers `0` seed, `1` sprout, `4` kid, `6` teen, `8` adult (`NEXT`, `AGES`). File names still say `baby_` (kid) and `elder_` (old stand-ins).
- Spots: seed = windowsill or desk; kid = milk crate or the floor by the fridge; teen/adult = anywhere on the rug (`st.free`, depth-scaled).
- The room is one picture: `ROOM2` (`room2.png`, with see-through window panes at `PANES`), the few things in `THINGS` drawn on top (`obj_*.png`), and `CURT2` for the shut curtains (js/room.js). Golden hour, night, the lamps and shut curtains are light worked out in code from that one picture. The lamps are listed in `LAMPS` and the window's light in `WINDOW_LIGHT` (js/light.js); `lightSources()` gives the shapes to draw and `lightInfo()` what a plant feels.
- **Text style** (Nov 10): every word uses one look, set in `css/textstyle.css` (shapes, sizes) and `js/textstyle.js` (the palette `TS`, each monster's `LOOKS` entry: tint, name color, ribbon color and pixel symbol, given at birth by `looksTick`; names in color with their symbol via `tsNamify`; choice buttons via `tsChoices`, with their words in `CHOICES` in js/names.js).
- Sound: `sfx(...)` plays the real recordings in `sounds/` (page turn, letter, tap, pop, hungry tummy; sources in `sounds/CREDITS.md`); every other sound is silent for now. `fplay(...)` slots are ready for Garry's sounds.

### File map

| Files | What |
| --- | --- |
| `room2.png` | The room, drawn once in daylight with every lamp off; its window panes are see-through. Built from `art_src/room2/` by `tools/room_build.py`, which also applies the colour changes that were asked for |
| `view_<season>.png`, `viewfg_<season>.png` | The view from the window by day, and the same with its sky taken out (for a sunset or night sky behind the tree) |
| `curtains2.png`, `sash2.png` | The closed curtains (a whole-room layer) and the bars of the window's bottom row, which slide up for Sloth's paw |
| `obj_*.png`, `carry_cup_*.png` | The few things drawn on top of the room (the cat's framed picture, the cup, the moon dial's faces, the crystal ball's mist, the trunk's lifted lid, a coin, the bassinet with and without its blanket, and the patch of wall behind the milk crate) and the cup as it is carried |
| `room.png`, `room_v1.png`, `room_v2.png`, `room_day*.png`, `room_golden*.png`, `room_night.png`, `day_/golden_/night_*.png`, `lampoff_*.png`, `curtains_closed_layer.png`, `stool_empty.png`, `window_glass.png` | The old room's 35 pictures (whole rooms, lamp-off and closed-curtain pieces, season windows, the glass mask). The game no longer loads any of them; falling leaves are now kept to the panes by `PANES` in js/room.js |
| `leaf_<maple/redmaple/ginkgo/oak/twig/round>.png` | Autumn leaves that drift past the window (cut from `season_leaves.png`; its leaf piles wait for an outdoor space) |
| `pumpkin1-3.png` | Pumpkin on the milk crate in autumn, day and night: idle, rock one way, rock the other (cut from `season_pumpkin.png`; eyes closed by `tools/pumpkin_eyes.py`; the sheet's lit frame isn't used) |
| `tree1/2.png`, `ornament_<star/ball/heart/mushroom/bell/pot>1/2.png` | Winter tree on the milk crate (2-frame sway) and its six ornaments (2-frame swing), cut from `season_tree.png` |
| `seedling_soil1/2.png`, `seedling_sprout1/2.png`, `seedling_bigsprout1/2.png` | Seedling pot: seed (soil), first sprout, bigger sprout, 2 frames each (cut from `seedling_sheet.png`) |
| `baby_01..16.png`, `baby_NN_sleep.png` | Kids (+ sleeping) |
| `teen_01..16.png`, `adult_01..16.png` | Teens and adults |
| `elder_01..16.png` | Old stand-ins (fallback only) |
| `eyes_NN_open/blink.png`, `mouthB_01..12.png` | Face kit for teens and adults (`mouth_NN` = older set, unused) |
| `cat_*.png` | Cat (Nov 3 redesign, cut from `cat_design.png`, `cat_poses.png`, `cat_backscratcher.png`): sit1/sit2 (blink), curl1/curl2 (breathing), loaf1 (eyes open)/loaf2 (dozing), side1/side2 (asleep on its side, from `cat_side_sheet.png`), pet1/pet2, belly (belly-up roll), walk1/walk2 (right), walkL1/walkL2 (left), yawn, scratcher1/scratcher2 (the back-scratcher), and extras for jumping, play and "had enough": leap_r/leap_l, playbow, pounce, stalk, groom1/groom2, stand_side, stand_front, annoyed, back |
| `house_cat/` | The cat the game draws now (`CAT_DIR` in js/cat.js): a white long-haired cat in the old cat's poses and size, with a glowing-eyes pose, cut from `art_src/house_cat.png` by `tools/house_cat_cut.py` |
| `old_cat/` | The old cat's frames with its extra poses (cut from `art_src/tofu_poses.png` by `tools/tofu_cut.py`). Setting `CAT_DIR` to `'old_cat'` brings them back |
| `charm_*.png` | Charms earned with treats |
| `treat_*.png`, `carry_cup_up/tilt/pour.png` | Things you carry (`treat_mash.png` is the kids' mash) |
| `fx_*.png` | Effects (2 frames each): hearts, Zzz, sparkles, drops, puddle, flames, sweat... |
| `pot_*.png`, `topper_*.png` | Paused (kept for later) |
| `sloth_paw_envelope.png`, `sloth_paw_seed.png`, `sloth_paw_empty.png`, `envelope.png`, `seed_packet.png` | Sloth's paw and what it brings (cut from `sloth_paw_sheet.png`, drawn at 1/3 nearest-neighbor; js/paw.js) |
| `books_special.png` | Room pieces |
| `sky_a.png`, `sky_b.png`, `sky_c.png` | The night sky behind the game and its blinking stars (`tools/sky_build.py`) |
| `movieroom/` | The movie room's pictures (room, curtains, wall lamps, accessories, couch throws) and its lists: `channels.json`, `library.json`, `books.json` |
| `fonts/` | The fonts, kept in the project with their licences: Nunito (`nunito.css`, for the game and the sampler), and Fredoka and IBM Plex Mono (`kalimba.css`, for `kalimba.html`) |
| `sampler.html`, `kalimba.html` | The sampler and Scorimba: pages of their own that the game opens in a frame |
| `icon-*.png`, `apple-touch-icon.png`, `manifest.webmanifest` | Home-screen app files |

---

## RULES

The non-negotiable rules live in [RULES.md](RULES.md). Read them before changing anything.

## DECISIONS

Every decision, newest first and with the reason, lives in [DECISIONS.md](DECISIONS.md).

## Open / next

See the build checklist doc: lighting and season windows, plants beyond 3, smoother grabbing, kid on the book stack, seedling pot + windowsill placement, cat interactions, pots per plant, charm spots per adult, more fun feeding, then the hand-drawn pixel-accurate art pass.

**Not now:** App Store version (Capacitor), Garry's sounds and music, color/pattern genes, snow globe memories, the four books' special effects, a second room.
