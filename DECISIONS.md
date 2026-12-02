# DECISIONS (newest first, with why)

Everything that has been decided about Monster Plant, with the reason. Add new entries at the top. The rules that never change are in [RULES.md](RULES.md).

### Movie trailers join the commercial breaks, each aimed at its channels (Dec 2)

- Request: "remove it and add other movie trailer commercials throughout time to all channels but targeted".
- 39 real theatrical trailers from 1925 to 1977 are now commercials, from the Archive's public-domain trailer collections. Each is aimed at the channels whose viewers it suits: space pictures on Space and Nexterday, musicals on Performances, Variety Shows and Music Videos, Harryhausen's Sinbad films on Cartoons, Video Art and Blind Box, comedies on Rerun TV, and so on. Every channel has at least three.
- They go through the same checks as every other commercial (`tools/tv_more.py`): under three minutes, H.264 video, nothing the game leaves out.
- The 1920s has one (Sally of the Sawdust) and the 1910s none: the other old trailers found were too long, colorized or restored, or not marked public domain. Nothing after 1977 is in, because later trailers are still under copyright.
- King Kong's trailer was left out for its island scenes. Two Carmen Miranda musicals (Down Argentine Way, The Gang's All Here) are in.

### The Previews of Coming Attractions clip is out of the commercial breaks (Dec 2)

- Request: "the prevues commercial seems to cut off".
- The game was playing the whole clip. The clip itself is 19.5 seconds: a fanfare, a door opening and the title "Previews of Coming Attractions", and then it ends, because the previews it announces were never part of it. On a channel that reads as a commercial cut short.
- It is taken out of every channel's commercial break and out of the list the breaks are built from (`tools/tv_more.json`).

### On the Air moves to Performances (Dec 2)

- Request: "On the air is in science films? Is that correct?", then "I think it can go under performance".
- The 1937 short about a radio broadcast had gone to Science Films with the other radio and telephone films when Industry was narrowed. It is now on Performances. The other radio and television films stay on Science Films.

### A new game starts with the wall lamp off (Dec 2)

- Asked whether a new game should start with the wall lamp off like the other two lamps, the answer was "Yes, wall lamp off".
- A game begun by day opened with the floor and desk lamps off and the wall lamp lit, because the wall lamp was added later and the opening room never set it. All three now start off by day. A game begun in the evening or at night still starts with all three on.

### Fixes from the code review, second part (Dec 2)

- Request: the same review, with every fix approved ahead of time.
- The wall lamp, the movie room's string lights being off, and the time goodnight was said now belong to the room. They had been stored with whichever monster was being tended, so with two monsters the wall lamp and the string lights could change when the other one was tapped, watered or read to. An older save drops the stale copies when it loads.
- A film no longer jumps to the place the last film was sent to when the channel is changed before the picture has loaded.
- A looped sampler song in a kalimba soundtrack keeps its loop and its name when the soundtrack is opened again.
- The sampler's "needs the internet" note shows in the list being searched; with an empty SONGS list open first, it had gone to the hidden list.
- The kalimba's preview notes no longer fail in the sideways film view.
- A radio station that will not play counts once, so the radio tries four stations before it gives up, as meant. It had counted twice and gave up after two.
- Three small guards: the movie room's cat picture and a turning tarot card do nothing if their screen has closed first.
- Unused code is taken out of the scripts, the kalimba and eight Python files. The largest pieces were the movie room's TV close-up and its cat toys, both left in earlier in case they came back; they are in the history if they do. Four pictures nothing drew (dust and thought marks) are no longer fetched at the start.
- RULES.md said "both lamps" wiggle; it now says the floor and desk lamps, since there are three. A `.gitignore` keeps Python's cache folders out.
- Not changed, and waiting for a decision: a new game starts with the wall lamp on while the other two start off; the idle wiggle list in RULES.md names the cup, which does not wiggle, and leaves out the pumpkin and the tree, which do.

### Fixes from the code review, first part (Dec 2)

- Request: a review of all the code, with every fix approved ahead of time.
- Renaming in the journal now works on the monster whose page is open. With two monsters, a tap on the second one's name showed the first one's name, and Enter gave it to both. `tests/rename_test.py` covers it.
- Escape while naming a seedling no longer names it "undefined".
- A treat a monster loves lowers its wish for attention again. That line had been swallowed by a comment on the same line since the journal was rebuilt.
- The tin of treats given to a cat that is glaring now says the cat is too cross for treats, where it used to suggest a treat from the tin.
- Opening or closing the curtains by day is saved at once, like the lamps.
- A backup file can only rebuild number arrays; it could name any browser object before.
- The debug Nudge tool no longer leaves the cat walking with nowhere to go, which stopped the game's clock until the cat was reset.
- Taken out because nothing used them: the comic marks (`blocks`, `GL`, `flame`, `heart`), `decorOffered`, the garland blink (`lightsDim`), `chairTaken`, `BODY_GLYPH`, and the recorded tap, which was still fetched at every start though the tap sound is made in code.

### The files name no person and no tool (Dec 2)

- Request: a review of all the code and documentation, with nothing in the files about who asked for a thing or which tool helped make it.
- Comments, tests, build scripts and this log now say what was asked for, when and why, without a name. A request on record keeps its words in quote marks, as `Request: "..."` here and `(Nov 26: "...")` in the code. Only the copyright line in the README keeps a name.
- Lines that named a drawing or writing tool say what was made instead. A quote that named one is paraphrased.
- Only comments and documents changed in this step; every changed script was compared with its old copy with the comments taken out, and the code is the same.

### The CAST key is always on the remote (Dec 2)

- Request: "I still can't cast", then "It's not on the remote."
- The key was hidden in any browser that did not report it could send a film to a television, so there was nothing to press and no reason given. It is now always beside POWER.
- In a browser that cannot do it, pressing the key says "This browser cannot send a film to a TV. Safari can send to an Apple TV, and Chrome can send to a Chromecast."
- The check for Safari is also looser: it only asks whether the film can open the AirPlay list.
- Still not tried against a real television.

### Industry is only about industry (Dec 2)

- Request: "MAke the industry channel more cohesive - so not how things work but all the details on industry --  processes, materials, components, people, and innovations"
- Industry keeps making, mining, milling, printing and building: 75 programmes. Its line in the guide is now "The processes, materials, parts, people and new ideas of industry".
- Moved out: 21 films on how telephones, radio and television work to Science Films; 7 on railroads, airports, boats and buses to Travelogue; the post office, the mail, city water, news photos by wire and a car advertisement to Blind Box; the film projector lesson to How-to.
- Nineteen of today's Nexterday finds had been swept onto Industry by mistake when the sorting tool was rerun. They are back on Nexterday and the tool now leaves them there.
- The sorting is in tools/tv_moves.py (NOT_INDUSTRY), by title; nothing was watched.

### The phone always gets the newest channel list (Dec 2)

- Request: "it's still not called performances"
- The site had the new name, but the game asked for the channel list at an address the phone had saved, so it kept an old copy. The address now carries the version, like the scripts do, so every update brings a fresh list. The film library and the bookshelf lists are asked for the same way.

### On Set and Stage is now Performances (Dec 2)

- Request: "Maybe we should call on set and stage Performances?"
- Renamed on the dial and in the tools. Same channel, same number 5.

### The Caltrans photolog is on Travelogue, not Blind Box (Dec 2)

- Request: "there's a caltrans photolog sample that is in blindbox but should be in travelogue imo".
- Caltrans Photolog Sample is back on Travelogue. It is a drive along a California highway, which is a trip. tools/tv_moves.py no longer sends it to Blind Box when the channels are rebuilt.

### The remote has a CAST key that sends the film to a television (Dec 2)

- Request: "I would like to screencast the movie room to a tv", then "Yes, add it".
- The key sits beside POWER. It opens the browser's own list of televisions: AirPlay in Safari, Cast in Chrome. A browser that can do neither does not show the key.
- Only the film goes to the television, where it fills the screen. The room, the channel's name and the cards stay on the phone, which goes on working as the remote. The key is lit while a television has the film.
- With nothing on, it says "Put something on first, then send it to a TV." With no television in reach, Chrome says "No TV was found on this network."
- It was checked in the test browser only (the key, the request to the browser and the note). It has not been tried against a real television.
### New Stars in Stereo is off the air (Dec 2)

- Request: "new stars in stereo has no audio"
- The Archive's copy has an empty soundtrack, and its reviewers say the same, so there is nothing to fix. It is taken off On Set and Stage and tools/tv_moves.py keeps it off after a rebuild.

### More programmes for every channel, added in batches (Dec 2)

- Request: "Then, deep dive to find even more selections for every single channel from commercials to content and mix them in with all the same rules."
- Six searches of the Internet Archive, one per group of channels. Each find is checked by tools/tv_more.py before it goes in: not already on a channel, not in the film library, nothing the game leaves out, the file is really there as H.264 video under 400 MB. The finds are kept in tools/tv_more.json.
- First batch: 29 for Space (NASA films, more Flash Gordon and Rocky Jones) and 64 light newsreel stories for News. Twelve doubtful ones were left out, among them the Apollo 13 accident film, two with military rocket footage and two with unclear rights.
- Second batch: 37 for Cartoons, 44 for Rerun TV, 23 for Variety Shows, 29 for Travelogue, 38 for Nature, 36 for Food, 39 for How-to, 2 Tales of Tomorrow for Nexterday and 4 more serial chapters for Space. Left out: three quiz shows and My Little Margie (rights or sponsor unclear), four variety shows whose sponsors could not be checked, Popeye (the pipe), The Cuckoo Murder Case, five silent travel films whose title cards were not read, three wildlife refuge tours that may mention hunting, and two films that were only one reel of two.
- Third batch: 19 songs and 19 short pieces about music for Music Videos, 29 for On Set and Stage, 18 for Video Art and 24 for Blind Box. Fifty-eight of these are Dutch newsreel stories kept on Wikimedia Commons, which the tool now checks through the Commons catalogue. Left out: five music clips whose date or rights rest only on the uploader's word, Ballet mécanique (it flickers), The Rajah's Casket, a jazz festival film that is one part of several, a film with no description, and a song whose title uses a word for Roma people. Queer Farms is shown as The Ladybird Farm and the Lion Farm.
- Fourth batch: 121 commercials, each put on the channels it suits (toys and cereal on Cartoons, kitchen goods on Food, airlines and cameras on Travelogue, watches and pens on News, and so on). Left out: a spot about atomic energy, two built around performers' music, one from a western and one that may repeat a Polaroid ad already there.
- Fifth batch: 27 for Nexterday, 30 for Industry, 35 for Science Films and one NASA film for Space. Left out: Aluminum on the March (it mentions national defence) and two Dutch newsreels from the occupation years.
- A series often sits in one Archive item, so a find is now a repeat only when it is the same file or the same title.
- None of the new programmes has been watched; they were chosen from titles and the Archive's descriptions.

### Music Videos is a channel again, with short pieces about music between runs of songs (Dec 2)

- Request: "Actually let's also have a music video channel with short segments on music and stuff after 5-10 music videos - music videos themselves sould be no longer than 5 minutes".
- Music Videos is back at 22 on the dial with 110 single songs, each five minutes or less. Songs longer than that stay on On Set and Stage.
- After every five to ten songs it plays one short piece about music. There are twelve to start with, all old newsreel stories about orchestras and musicians.

### A new Variety Shows channel for hosted shows (Dec 2)

- Request: "Move the variety song shows hosted by someone to reruns or start a new variety show channel with those kinds of shows with many different acts and a host".
- A new channel, Variety Shows, at 6 on the dial. It has 106 whole shows with a host and guests: Dinah Shore, Rosemary Clooney, Patti Page, Perry Como, Liberace, Frankie Laine, the barn dances and Grand Ole Opry, Super Circus, and from Rerun TV the Colgate Comedy Hour, Milton Berle, Red Skelton, Ed Wynn and others.
- On Set and Stage keeps the single songs, concerts, dance, opera and acts. Rerun TV keeps its comedies, quiz shows, detectives and westerns.
- Chosen by title and by being ten minutes or longer. tools/tv_moves.py keeps it when the channels are rebuilt.

### Programmes that fit nowhere are on Blind Box (Dec 2)

- Request: "Move anything that doesn't really fit anywhere to blind box".
- Every channel's titles were read against what the channel says it is. Moved to Blind Box: seven painting and sculpture films that were on the performance channel, In the Street, Morevna Episode 3 and Just Imagine from Video Art, Caltrans Photolog Sample and Flying Businessman from Travelogue, and Analyzing Sports With Film from Science Films.
- Moved to a channel they fit instead: the eight Tholpavakoothu shadow-puppet plays, Harry Partch and the Jejune concert to On Set and Stage; Nature's Cameo to Nature; three transport films and Down the Gasoline Trail to Industry; one Lights Out episode from Space to Rerun TV.
- Judged by title, not by watching. tools/tv_moves.py keeps the moves when the channels are rebuilt.

### One performance channel: Music Videos and Variety Acts are folded into On Set and Stage (Dec 2)

- Request: "Let's have one perforamnce channel - combine on set and stage, music videos and variety acts".
- On Set and Stage, at 5 on the dial, now holds all three: the music shows, the single songs, ballet, opera and dance, and the jugglers, clowns, magic and circus. Music Videos (22) and Variety Acts (6) are off the dial.
- It keeps the name On Set and Stage, which was chosen earlier the same day. tools/tv_moves.py keeps the fold when the channels are rebuilt.

### The cat no longer walks backward in the movie room (Dec 2)

- Request: "sometimes the cat walks backward int he movie room".
- The cat has one walking picture, facing right. The study turns it round for walking left; the movie room did not, so the cat left the room facing the wrong way. It is turned round there now.

### The Works is renamed Industry (Dec 2)

- Request: "Call it Industry? or something like that".
- The new channel of factory and how-it-works films is called Industry. It stays at 30 on the dial.

### Nexterday is only the future, and the factory films have a new channel, The Works (Dec 2)

- Request: "Nextderday is like past predictions of the future or speculative fiction or visions of the future and future science. I feel like that is not really what's happening on that channel wwhich has a violin concert?" Asked where the factory and how-things-are-made films should go, a new channel or Science Films: "New channel".
- Nexterday keeps 75 programmes: predictions, inventions, modern living and Tales of Tomorrow.
- The other 75 (factories, railroads, telephones, printing, building jobs) are on a new channel at 30 on the dial, next to How-to and Science Films. No name was given, so it is called The Works until another name is given.
- One decorating film, Color Harmony for Your Home, went to How-to.
- Sorted by title, not by watching. tools/tv_moves.py keeps the split when the channels are rebuilt.

### Seven more Tales of Tomorrow episodes play on Nexterday (Dec 2)

- Answer, when asked whether the rest should move: "IDK which do they fit better? Nextderday is like past predictions of the future or speculative fiction or visions of the future and future science. I feel like that is not really what's happening on that channel wwhich has a violin concert?"
- Tales of Tomorrow is speculative fiction, so eight of its ten episodes are now on Nexterday. The Crystal Egg and Ice from Space, which are about space, stay on Space.
- Open: most of Nexterday is factory, industry and home films, which do not fit that description. The question of where those should go was asked.

### Tales of Tomorrow: Ahead of His Time plays on Nexterday (Dec 2)

- Request: "tales of tomorrow: ahead of its time should be in nexterday not space".
- That episode is moved from Space to Nexterday. The other nine Tales of Tomorrow episodes are still on Space. tools/tv_moves.py keeps the move when the channels are rebuilt.

### Odd Films is renamed Blind Box (Dec 2)

- Request: "Rename Odd Films  Blind Box".
- The channel of strange films that fit nowhere else is now Blind Box. Its place on the dial and its programmes are unchanged.

### Song & Dance is renamed On Set and Stage (Dec 2)

- Request: "Maybe call song and dance On set and stage".
- The channel that was Culture, then Song & Dance, is now On Set and Stage. Its place on the dial and its programmes are unchanged.

### The three trilogy books are one group, Fantasy trilogy trivia (Dec 2)

- Request: "combine the three tolkien books in the movie room bokoshelf into one category that doesn't say red noe blue one etc and bare just under "fantasy trilogy trivia"".
- On the movie room's bookshelf the three books sit together under the heading Fantasy trilogy trivia. They no longer say the green, red or blue case, in the list or on their title pages.

### Culture is renamed Song & Dance (Dec 2)

- Request: "Shoudl we rename culture?I'm not sure what the Dinah Shore show has to do w it?" Music & Arts was offered and turned down: "No bcs music and arts conflicts with other things". Of Song & Dance, The Stage, Bandstand or keeping Culture, the choice was "1", Song & Dance.
- The channel holds the music shows folded in from Music, with ballet, opera and dance. Its place on the dial is unchanged.

### A book does not shut after its last page (Dec 2)

- Request: "U don't like that the songbook books just abriptly close when you click forward bcs the song goes away - I don't like that for any of the ooks actually".
- Turning on from the last page of a read now opens the next read in the same book at its title page. It used to close the book.
- A record playing from the song book keeps playing when the pages move on. It stops when it ends, when you stop it, when you play another, or when the book is closed.
- The book closes when you tap the room outside it, as before.

### The sounds are back: the sound system no longer rests after four quiet seconds (Dec 2)

- Request: "I noticed there are no sounds at all in-game anymore. Is that on purpose?"
- Not on purpose. A battery change earlier the same day put the sound system to sleep four seconds after the last sound and woke it on the next one. A phone only allows that waking from inside a tap, and most sounds come from timers, so the game went silent.
- The sound system now sleeps only while the game is hidden, and wakes when the game is back and on every tap or key. The battery saving while the game is open and quiet is given up.

### The Crates introduction is rewritten (Dec 2)

- Request: "Rewrite the crates description: The crates is a functional sampler that uses records and sounds in the public domain, such as 78s from the early 1900s. Use the search function and keywords to browse files. Hold a pad while it plays to keep that snippet on a pad then edit and crop. Once you've built a couple samples, tap the pads to build a beat and song. A completed song can be sent to the radio on the desk where it may come on now and then. Something like that".
- The introduction now says, in three short paragraphs: it is a working sampler using public domain records such as 78s from the early 1900s; search with keywords, hold a pad to keep a snippet, edit and crop it, then tap the pads to build a beat and a song; a finished song can be sent to the radio on the desk, where it may come on now and then.

### Variety Acts is a channel of its own, at 6 on the dial (Dec 2)

- Answer, when asked whether the variety acts and circus films should get their own channel: "Yes, make it".
- Its line is "Jugglers, skaters, clowns, magic, vaudeville turns and the circus". It has 25 pieces, about five hours: the jukebox-film novelty acts (skating, juggling, trained dogs, acrobats), the vaudeville turns, the daredevil stunts, the six circus films, and Super Circus and The Magic Clown, which came over from Rerun TV because they are circus and magic acts.
- It sits at 6, among the broadcast stations between Culture and Odd Films. Its commercials are the old cinema ads, soft drinks and the cowboy hat.
- The name is a working one and easy to change: it is one line in `tools/tv_places.py`.

### The soda fountain pours when touched even with nobody in the room (Dec 2)

- Request: "sad, now the soda fountain doesn't pour", "No I mean when there's no one in there even", "I want to see it just no menu". With nobody in the room a touch on the fountain shows no menu and no note, as asked for earlier the same day, but it now pours: one tap at a time, red, then blue, then yellow.
- The stream was also drawn too thin to see on a phone. It is twice as wide with a splash and drops, and its pictures have new names (movieroom/soda_stream_*.png) so a phone cannot show an old stored picture in its place.

### Ten numbered tarot cards show the right number of things (Dec 2)

- Request: "Not all of the tarot cards have the correct representation of numbered things". All forty numbered cards were counted. Thirty were right. Ten were wrong: Nine of Cups showed 7, Six of Pentacles 5, Seven of Pentacles 6, Nine of Pentacles 5, Ten of Pentacles 9, Six of Swords 5, Eight of Swords 6, Nine of Swords 8, Ten of Swords 9, and Seven of Wands 8.
- The question was whether to patch them or redraw them, and the choice was "You patch them". Each card is put right with its own pixels: an object already drawn on the card is copied to make up the number, re-spaced where the row or ring needs it, or (Seven of Wands) one is painted out with the colours beside it. Nothing is drawn new. `tools/tarot_counts.py` does it each time the deck is cut, and `tests/tarot_count_test.py` counts the objects on all ten.
- **Why:** a numbered card should show its number. Patching keeps every other pixel of the drawings, where a redraw could change the style and come back with the wrong count again.

### Each film is on the one channel it fits best, and each commercial runs only where it suits (Dec 2)

- Request: "Review all of the channels content including commercials and carefully consider how and where they best fit (research content if necessary) - if they do not easily fit in any category, set aside for something new or reconsideration", "for instance, told by a tooth should be in how to", "and a car commercial shouldn't be in the cartoon channel", "I also noticed a juggling video that was misidentified as a music video".
- Until now a film could run on every channel it had something to do with, so about 210 films were on two to four channels. Every title was read against its description in the research notes and given one channel. No film is on two channels now.
- The placements are a table in `tools/tv_places.py`, run last of the channel tools. A film that is not in the table stays where the earlier tools put it.
- The larger moves: early trick films left Rerun TV, Nature, Food and Culture for Video Art; cartoons set to music left Music Videos for Cartoons; dance acts left Music Videos for Culture; hand crafts left Culture for How-to; cooking left How-to for Food; manners and good-habit films went to How-to; newsreel stories about inventions and new machines went to Nexterday; the other light newsreel stories went to News. One-Minute Films is unchanged, because the film library's one-minute shelf is made from it.
- Odd Films is the channel for what fits nowhere, so the set-aside films are there and still on the air: the variety acts (the juggling, skating and trained-dog films and the vaudeville turns), the six circus films, the four fashion films and three silent comedies. The variety acts and circus films together would make a channel of their own if one is wanted.
- One film is off the air for reconsideration: Chinese Food Safety (2008), a training film for restaurant kitchen staff.
- How-to's line is now "Sewing, gardening, crafts, manners and how to do things", since cooking moved to Food and how things are made is Nexterday's subject. News's line is "Old newsreels: the lighter stories of the 1920s to the 1970s", since it now has stories up to 1980.
- Commercials are sorted by what they sell, and each kind runs only on the channels it suits. Nothing runs "anywhere" any more. Cartoons has only cereal, toy and children's ads. Car ads run on Rerun TV, Nexterday and Travelogue.
- Not done: nobody has watched these films through. The placements are from titles and the notes' descriptions.
### The water cup turns less readily, so it is easier to pour (Dec 2)

- Request: "make the left right drink thing less sensitive so its easier to pour". Taken to mean the cup of water in the study, which faces left or right the way it is moved.
- It turned after 12 px of movement the other way, and each turn throws the spout about 140 px to the cup's other side, so a wobble over a plant swung the water off it. It now takes 48 px to turn, it does not turn while its spout is over a plant, and a plant lost for under a quarter of a second keeps the pour it had coming.

### In the movie room a garland hangs behind the shelf plants' leaves, and the popping machine is the room's own machine (Dec 2)

- Request: "the leaves of the plants in the movie room are being obscured by decoration. Also the popcorn machine is different and illogically obscures decoration when its popping".
- The leaves that trail down from the two plants on top of the shelf units are cut out of the room's picture (tools/shelf_leaves.py) and laid back over the garlands.
- The popping picture was a separate, larger drawing of another machine laid over the whole machine, garland included. It is now the room's own machine with its glass filled to the kettle (tools/popcorn_machine.py), and it covers the glass only, so the garland stays in front of the awning.
- The soda fountain had the same fault, and the answer to whether to fix it was "Yes, fix it". Its pouring pictures were larger drawings of another fountain. Each is now only a stream from the chosen tap to the drip tray (tools/soda_pour.py), on the room's own fountain.

### Likes and Friends in the journal are words (Dec 2)

- Request: "the things under 'Likes' etc and areas where emojis are too vague as singular signifiers should be text instead".
- A monster's Likes were a small sun, parasol or moon and a picture of a snack. They are now words: Sunshine, Shade or The dark, and the snack's name.
- Friends showed a portrait with a heart or an anger mark. The portrait stays and the mark is a word: Best friends or Bickers on a monster's page; Naps close by or Wary of each other on the cat's page.
- Left as they are, because words already sit beside them: the cat's trust paws, the favourite nap spot, the marks on the relationship pages, the pictures in the help lists and the lost property drawer. The remote's rewind, play and fast-forward signs and the star chart's planet signs are standard signs and also stay.

### The movie room's name on the walking-over screen is green, as on the opening screen (Dec 2)

- Request: "'Movie room' is not very readable on the transition screen". The name was dark brown on the dark night sky, because a rule meant for cream cards reached it. It now has the opening screen's green at the same size.

### Five more fixes from the phone review (Dec 2)

- On what the other fixes were and which to do, the answer was "Whatever is best". C, E, G, K and L were done. H (the radio keeping the screen awake) changes a choice made on purpose, F (smaller picture files) needs a look at each picture, and I and J are larger pieces of work, so those four wait to be asked for.
- C: only the drawings for the kinds of monster in the room are fetched when the game starts. Another kind's drawings are fetched the first time something shows them: a new seed, a journal in the desk drawer. Measured in a desktop browser, a start with one monster went from 28.3 MB to 21.2 MB. A drawer journal's portrait is empty for a moment the first time, then fills in.
- G: a journal in the desk drawer keeps the cat's feelings about its own monster and the ones who lived with it, not about every monster there has ever been. Journals already in a save are trimmed when the save is opened. Nothing a journal shows has changed.
- K: the sound system is put to sleep four seconds after the last sound and when the game is hidden, and the next sound wakes it. It never sleeps while the radio is on.
- L: the fonts (Nunito, and the Kalimbasizer's Fredoka and IBM Plex Mono) are in fonts/ with their licences, so the game no longer asks Google Fonts for them.
- E: the channel list leaves out any file over 400 MB (tools/tv_lineup.py asks each file's size once and keeps it in tools/tv_sizes.json). A film pauses when the game is hidden. A channel that has been on for two hours with no touch in the movie room closes its curtains when the thing on it ends, and a tap on the screen starts the next thing; a film from the library is never stopped. Not done from the report's fix E: swapping the 1,600 or so channel items that are not the Archive's small copies for smaller ones, which means choosing a new file for each; and taking the film's address away when the curtains close, which would lose the place the film stopped at.

### Three fixes from the phone review: fewer saves, fewer frames, and a warning when a save fails (Dec 2)

- A review was asked for of "the entire game for its resource consumption and potential affect on a users smartphone", "especially with longterm feature use". The report is reports/Phone resource review.md. Of its twelve fixes "A, B and D" were chosen first.
- A: the whole save was written twice a second. It is now written every 15 seconds, whenever something changes as before, and when the game is hidden or closed. The closing save is skipped if the save on the phone is not the one this page last wrote, so a backup just put back or a fresh start is not overwritten.
- B: the room is drawn at most 30 times a second, and not at all while the movie room or the sampler covers it.
- D: when the phone will not take a save, the game says so once each visit and points to Keep it safe.

### Each tarot spread is cut the way it would be at a table (Dec 2)

- Request: "I think the deck tapping for single card and celtic etc shoud all represent how you would cut the deck for each irl".
- Card of the day: the deck is cut once by tapping it, and the card cut to is the card.
- Three cards: the deck is cut into three piles, and the top card of each is the past, the present and the future, left to right.
- The Celtic Cross: the deck is cut into three piles, the one picked goes on top, and ten cards are dealt from the top. This is how all three spreads were cut before.

### The spread buttons show the card back, and the flowers fill the card (Dec 2)

- Request: "When u click on tarot and it presents byour three options, They are blank decks. The regular decks are kind of too tall -- like the image of the flowers doesn't even cover the whole card."
- The little cards on the three spread buttons were empty outlines. They now show the deck's back.
- The card back had plain bands above and below the flowers. The flowers were enlarged to reach the top and bottom and run slightly off the sides, on all five colours of the back. The cards keep their shape, since the faces are drawn to it.

### No menu and no note for popcorn or drinks when nobody is in the movie room (Dec 2)

- Request: "When you touch the popcorn don't say "there's no onne here to have it" - same with drinks - just don't show the menu".
- With no monster in the room, touching the popcorn buckets or the drinks shows nothing. The popcorn machine still pops.

### Journal names have no emoji, and the cat's rating says what it is (Dec 2)

- Request: "in the journal, they don't need emojis next to their names and the rating under the cat should be more clear idk that it is".
- Names in the journal are the name alone, with no sign in front.
- Under the cat's picture there is now a line saying how much the cat trusts you, four paws with the unearned ones faint, and the level in words (Still shy, Lets you pet, Fond of you, Adores you). The hand is gone.

### The journal's section labels are words alone (Dec 2)

- Request: "Likes and Quirks don't need emojis next to them bexause they have text".
- Likes and Quirks have no sign beside them now. Friends had one too and lost it for the same reason.

### The cat has one favourite nap, and the journal's last drawn icons are emojis (Dec 2)

- Request: "Also the cat should only have one favorite spot to nap and all the icons shold be rea lemojis".
- The cat's page shows one Favorite nap, the spot napped in most. It showed the top three.
- The rug sign and the journal's page arrows were still drawn in pixels. They are emojis now. There is no rug emoji, so the rug is a brown square, and the favourite nap now has the spot's name written beside its sign.

### The Likes label has a thumbs-up, not a sun (Dec 2)

- Request: "The Sun Next to likes is confusing."
- The small sign beside the word Likes in the journal was a sun. It is now a thumbs-up. The sun, parasol or moon under it still shows which light the plant likes.

### The stay-tuned card waits four seconds (Dec 2)

- Request: "Wait four seconds", after hearing that channel pictures usually take two to five seconds to arrive, so a two-second wait showed the card nearly every time.
- The card comes up only after four seconds without a steady picture. Once up it still stays at least one second.

### Joining a channel 20 seconds in is made surer (Dec 2)

- Request: "Now it seems to come up every time and not all content pops up 20 seconds into it".
- Some phones dropped the jump to 20 seconds when it was made before the picture had started. The jump is now made again when the picture first plays, if it is still at the start.
- Still starting from the beginning by design: commercials, anything under a minute and a half, and whatever follows when a programme ends.
- The stay-tuned card shows nearly every time because the archive takes one to two and a half seconds to answer each request, and joining 20 seconds in needs two requests. Not changed; a decision was asked for.

### The stay-tuned card waits two seconds again, and still stays at least one (Dec 2)

- Request: "But now I want it to only come on and for AT LEAST one whole second after two seconds of no or partial/limited signal".
- The card comes up only after two seconds without a steady picture (loading, buffering or stalled). Once it is up it stays for at least one whole second.

### Scorimba: kalimba options on top, recording below (Dec 2)

- Request: "It looks like you mistook what I wanted from corimba. I want the options for the kalimba up top and i want the recording options below."
- The kalimba's options (sound, key, scale, shape, octave, glide, hold, takes) are always showing above the picture. The recording buttons are back under it. The KALIMBA options button is gone because nothing needs opening, and the ? and ✕ are back on the picture's top corners.

### The Walking over cover is back and lasts two seconds (Dec 2)

- Request: "I think the walking over cover should last like 2 seconds".
- The cover shows each time the movie room is opened and stays for two seconds. If the room's pictures are still coming in after that, it waits for them, eight seconds at most.

### No Walking over cover; stay-tuned timing; Commercial Break on a channel change (Dec 2)

- Request: "The card between rooms is actually pretty rough, never mind. I think anytime the stay tuned card comes up it should last for a minimum of one second. And it should appear after one second not two. I also think the commercial break notice should also appear in the description that comes up when you change channels".
- The "Walking over" cover for the movie room is taken out.
- The stay-tuned card comes up after one second of waiting, and once it is up it stays for at least one second.
- The description that comes up when you change channels says "Commercial Break:" before a commercial's name, the same as the info.

### The info says when it is a commercial (Dec 2)

- Request: "Note in the info when something is a commercial., Maybe with Commercial Break:".
- A commercial's title in the info now starts with "Commercial Break:". The line under it gives the channel and the year. "A word from our sponsors" is gone.

### The stay-tuned card waits two seconds (Dec 2)

- Request: "Cue the stay tuned screen between channels only after two seconds".
- The card now shows only if a channel's picture has still not come after two seconds. A picture that comes sooner never shows it.

### Movie room: tappable string lights and a "Walking over" cover (Dec 2)

- Request: "Make it so you can turn off the string lights by clicking them in the movie room". A tap on the strand across the top turns the lights off or on. They stay hanging, unlit.
- Request: "We also need a loading screen for the movie room", "Maybe it should say like walking over". The first time the room opens, a cover in the look of the game's loading screen says "Walking over" until the room's pictures are in, eight seconds at most. With the pictures already on the phone there is no cover.

### Scorimba: films by kind, the menu up top, and "Kalimba options" (Dec 2)

- Request: "when choosing films to score in the scorimba, they should be listed by type ... so the composer has an idea of what kind of film it is". The list is under headings, one for each shelf of the film library, shortest first within each.
- Request: "I think the menu should always be up top". With a film on, the two rows of buttons are above the picture. The round ? and close buttons moved to the picture's lower corners.
- Request: "View: Set Up is kind of hard to understand as like setting up the kalimba". The button reads KALIMBA, options.

### Music is folded into Culture (Dec 2)

- Request: "Fold Music into Culture or make it like PBS or something".
- Channel 23, Music, is gone. Its whole music shows are on Culture (5), which is now the public-television kind of station: music shows, jazz and big bands beside the ballet, opera and dance. Music Videos (22) is unchanged.

### Goodnight is only in the journal (Dec 2)

- Request: "Change goodnight option to only if you click the journal not the bed or chair etc".
- A tap on the bassinet or on the armchair with someone in it no longer asks "Settle in for the night?". The Goodnight button in the journal is the only way to say it.

### The dial is laid out like cable, with a News channel, and Nexterday (Dec 2)

- Request: "Let's reorder the channels", "Let's mimic actual cable order style". Low numbers are the broadcast stations, with gaps as on a real dial; the cable tier follows in blocks; the test card is at 99.
- The dial: 2 Rerun TV, 4 Cartoons, 5 Culture, 7 Odd Films, 9 Weather, 11 News, 22 Music Videos, 23 Music, 24 Video Art, 27 Food, 28 How-to, 31 Science Films, 32 Space, 33 Nature, 34 Travelogue, 36 Nexterday, 99 Test Card.
- Request: "I've noticed we don't have a news channel". News is 120 public-domain Universal newsreels, 1929 to 1967, from the Internet Archive. Only the lighter stories: the war years and anything about war, killing, disasters or spying are left out by title (tools/news_build.py). The stories are American in outlook.
- Request: "Call 11 Futureland", then "Or actually Nexterday". 11 was Yesterday's Tomorrow in the order that had been shown; that channel is now Nexterday.
- Request: "Keep Video Art", for the channel that was Alt.

### The Alt channel is called Video Art (Dec 2)

- Request: "Alt is a weird title for the content that is there as it is".
- Channel 16 is mostly video art, glitch and synthesizer pieces, early trick films and a few experimental shorts, with only three band recordings. It is now "Video Art", described as "Video art, glitches, trick films and other experiments". The name was picked during the work, not asked for.

### Channels: going back, a stay-tuned card, no Kids channel, a wider weather view (Dec 2)

- Request: "I Think when switching channels you should be able to go back to what was playing before", "Like in a normal feeling way time wise - like a french thing was playing on space channel that i flipped past then when i went back it was something else". Going back to a channel now finds what was on, further along by the time away, until that programme would really have ended. This was meant to work for five minutes already but never did, because of a mistake in the order of two steps.
- Request: "Maybe there should be an old school stay tuned type image while the video loads on channels". While a channel's picture is fetched the screen shows colour bars with STAY TUNED and the channel's name. Channels only.
- Request: "Get rid of the kids channel and redistribute the items". Channel 8 is gone. Its items went to Rerun TV, Science Films, Travelogue, Yesterday's Tomorrow, Culture and Odd Films by subject; ones another channel already had were not added twice (tools/no_kids.py, to be run again after the channels are rebuilt).
- Request: "Swap the content in the weather channel for something more universal". The weather channel was the Pacific Northwest from space. It is now the widest view the satellite gives as a film: the Americas, the Atlantic and the west of Africa and Europe. There is no whole-Earth film from that source.
- Request: "Get rid of one minute movies and reserve them for the film catalogue". Channel 13, One-Minute Films, is off the channels. The films stay in the film library as their own shelf.

### Night never outlasts the night (Dec 2)

- Request: "I just refreshed and it says it's night but rn it's actually daytime".
- Cause: a goodnight said in the evening, after that day's morning had been counted, left the room asleep through the next sunrise and all the next day.
- A sunrise that has passed since goodnight now always brings the morning. A goodnight said in the daytime lasts an hour at most; after that, in daylight, everyone wakes with no new day counted.

### Journal icons are emojis (Dec 2)

- Request: "There are a lot of icons in the journal that could be emojis and look rough rn. Like Idk what one of the weird grey blobs is as a like".
- The grey blob was the icon for liking shade; it is now a beach umbrella. Sun, night, friends, bickering, paw, hand, leaf and the nap spots (bed, armchair, windowsill, crate, books, by a plant) are emojis too, at the size the icons had.
- Still drawn: the page arrows, the sloth, and the rug nap spot, which has no emoji.

### The film library is seven shelves, with Scorable films and Locally scored films (Dec 2)

- Request: "let's rethink how the film library is organized and condense". The library had 19 buttons for about 117 films, most shelves holding 5 to 9. Shelves by kind, by length or by mood were offered, and by kind was chosen: "I think A plus Scorable Films and Locally Scored Films", and added "maybe there's a description for each category as well as film".
- The menu now has ten shelves: Magic and fairy tales, Cartoons and puppets, Strange and beautiful, The real world, How things work, Comedies, Feature films, One-minute films, Scorable films and Locally scored films.
- Scorable films lists every silent film, which are the ones Scorimba can score. Locally scored films is the new name of Your films.
- Each shelf has a line about it and each film has a line about it under its title. One film, The Spider and the Butterfly, has none because nobody has seen what is in it.
- The old collections stay as they were underneath, so the things on the shelving, tonight's film and Scorimba work as before.

### Music has the whole shows and Music Videos the single songs (Dec 2)

- Request: "What's the difference between the music and the music videos channel". There was little: both were old jukebox-style music, and Music Videos stopped at 1939. A split or a merge was offered, and the choice was "Shows vs songs".
- 9 Music is whole programmes: variety shows, big bands, country barn dances, polka and concerts (122 pieces, about 48 hours, mostly 1950s television), with the music newsreels and shorts between them.
- 15 Music Videos is one song at a time (219 songs, about 16 hours). A music piece under ten minutes counts as a song. The 1940s jukebox films and 1950s television songs moved here from Music, and it gained more of both, plus what could be found from 1960 to 1999 that is truly free to use: 25 pieces, among them Romanian television from the 1970s and 80s and small bands' own tapes. Free music video from those decades is scarce.
- Fifteen 1940s jazz and blues jukebox films had been noted as unwatched. Twelve still frames of each were looked at and show the players simply performing, so they are in. Their sound has not been listened to.
- Left out: two military band films, prints with a timecode burnt in, three 1960 and 1961 network specials whose public-domain standing is weakest, and a few pieces with staging nobody has looked at.

### The loading screen holds until the pictures are in (Dec 2)

- Request: "I just loaded monster plant after deleting my temp files and cache and it was like blanking out while loading images so the load screen really didn't work".
- Two likely causes. The loading screen gave up after seven seconds, so on a first load the room came up with pictures still missing. And the page's start-up check took a slow first load for a failed one and loaded the page again, which blanks the screen.
- The loading screen now stays as long as pictures keep arriving and shows how far along it is as a percentage. It gives up only if nothing has arrived for twelve seconds, or after a minute and a half in all.
- The start-up check is told the game's code is running as soon as it is, and allows forty seconds for the first download instead of fifteen.
- Not confirmed on a real phone with an empty cache.

### Channels start about 20 seconds in (Dec 2)

- Request: "start channels like 20 seconds into the thing its playing".
- Tuning in to a channel joins the programme 20 seconds in. A commercial, or anything shorter than a minute and a half, still starts at its beginning, and so does the next programme when one ends.

### After a film, the channel stays off (Dec 2)

- Request: "When you have a channel on and then switch to film or something, it will default back to the channel after the film is done". Asked which was wanted: "Stay off".
- It was first read as a request and built so the channel came back; that was undone the same day.
- A film chosen while a channel is on leaves the channel off. When the film ends the curtains close. A channel number half typed on the remote is dropped when a film is chosen, so it cannot tune in over the film.
- No place was found where the channel came back by itself before this; the power and TV keys still turn the channels on when pressed.

### The radio turns off when you leave the study (Dec 2)

- Request: "The radio keeps playing after you move to another room. Have it automatically turn off."
- Going to another room switches the study's radio off and closes its panel. It stays off when you come back, until you turn it on.

### Movie room text boxes sit low on the couch (Dec 2)

- Request: "The text boxes in the movie room often overlap the drawers. they should move toward the bottom of the couch."
- The note now sits across the lower front of the couch, clear of the drawers, the monsters and their popcorn and cups. A long note wraps to two even lines.

### Text boxes keep up with what happens (Dec 2)

- Request: "Sometimes text boxes lag behind the event - how can we correct that".
- Cause: lines were shown strictly one after another, each for its full 3 to 8 seconds, so with a few waiting a line could come up long after the thing it was about.
- A new line now hurries the one on screen: it is cut to a short minimum (about a second and a half; about three seconds for a teaching tip or an important line) and the next follows almost at once.
- A reply to something just done goes to the front, ahead of older lines still waiting. The older lines follow after; nothing is thrown away.

### The popcorn a monster holds sits lower (Dec 2)

- Request: "In the movie room, make the popcorn lower that the plant is holding".
- The bucket now sits a little way down behind the couch's back, with its foot hidden, instead of standing on top of the couch.
- The soda cup was lowered to match and moved to the monster's other side straight after (request: "Lower the cup", "maybe put it on the other side of the monster").
- The three seats are a little further apart (300 apart, from 275), so one monster's popcorn and the next monster's cup never touch (request: "make sure monsters are spread out apart enough so that the cups don't overlap and it looks natural"). Checked with three grown monsters, each with both.

### The moon bouncer's note says the monster is feeling extra bouncy, every time (Dec 2)

- Request: "I think when the moon bouncer bounces something should note that the plant is feeling extra bouncy, so you'll need to pull them back to earth or something".
- When the bounce starts the caption now reads "<Name> is feeling extra bouncy. Drag <Name> back down to earth." Dragging is what brings the monster down, so the note says drag.
- It is said every time a bounce starts. Before, a line was sure to show only the first time ever; after that it was chatter, which is skipped whenever another caption is up or one was said in the last minute or so, so most bounces had no note.

### The room fills a phone held sideways (Dec 2)

- Request: "Sometimes when I open the game on my phone on landscape the game is not full screen but pushed smaller and up a little".
- Likely cause: the browser's bars slide away a moment after the page opens, the screen gets taller, and the room stayed sized for the shorter screen, at the top with a strip under it.
- The room is now sized to the taller of the page's height and the window's height, and is re-fitted as before whenever either changes.
- Not confirmed on a real phone.

### Old TV goes on one channel, and the curiosity channels come back (Nov 28)

- Request: "I feel like it's all old TV shows and movies now, and not as fun as it was before. I feel like it was just like getting enraptured by the channels before, and now it just feels like [MeTV] or [Nick at Nite]". All three suggestions were taken: fold the old TV together ("folding them all back into one channel is fine"), bring back the curiosity channels, and lean every channel toward short strange pieces. Its name: The Late Show is not wanted ("I hate the late show": it sounds like a talk show) and "rerun TV" was chosen.
- 3 Rerun TV holds every old episode that was on Comedy, Mystery, Spooky and Westerns, with their shorts, newsreels and ads.
- 4 Yesterday's Tomorrow (129 films) and 5 Travelogue (108) are back, with their old films and many more ephemeral films that are not in the library. New: 7 Science Films (53) and 19 Odd Films (68). A curiosity film may run on each of these channels it suits. Left out unwatched: 1940s goodwill films whose narration about Latin America may talk down, science films that may end with a sermon, and films noted for wartime or military talk.
- When a channel picks what comes next, a piece of fifteen minutes or less is twice as likely as a long episode.

### A channel starts what it finds from the beginning (Nov 28)

- Request: "Actually, starting in the middle of programs causes a lag, so let's not do that".
- Tuning in still picks at random (a commercial about one time in eight), but plays it from its start. Going back within five minutes to a channel you left, or after watching it five minutes, still finds your place, as decided on Nov 27.

### Fewer commercials, and a channel is joined in the middle of whatever is on (Nov 28)

- Request: "It seems like each channel automatically starts with a commercial, which doesn't seem correct. I feel like it should randomly start, like in the middle of something".
- Two of every three items on a channel are commercials, so a random pick nearly always found one.
- Then: "It's OK if [it] lands in the middle of an ad. It's just that I think you might have to reduce the frequency of ads if it's constantly landing on them". A break of one or two commercials now comes after about eight minutes of programmes rather than after each one. Tuning in lands part-way through whatever is on: a commercial about one time in eight, otherwise a programme (a longer one likelier, as on a real channel).

### Every channel gets its own newsreels, fun shorts and aimed ads (Nov 28)

- Request, of Culture: "only fun shorts on culture stuff", "To go with performances and docs", "And news reels and related ads". Then for every channel: "I want related news reels and only related ads and everything else too, like all the other channels", "just pepper around the ones that kind of could apply to anything cause they're just general ads", "target those ads to channels the way real advertising people", and "fun shorts for every single channel and ensuring that they're either related to them or, you know, fun or appropriate at least".
- Newsreel stories (Universal Newsreel and the Dutch Polygoon newsreels) and fun old shorts (trick films, early cartoons, novelty and how-it's-made films) now run among each channel's programmes, each on the channels whose subject it suits. A short or newsreel can run on more than one channel. Culture also gets shorts about artists, instrument makers and festivals, and newsreels of ballet, concerts and exhibitions.
- About 280 old commercials, each aimed at the channels it suits: toys and cereal on Kids and Cartoons, groceries and kitchens on Food and How-to, records and radios on the music channels and Culture. General ads (soap, cars, soda, appliances) are peppered in: three aimed ads to every general one on each channel.
- Nothing on a channel is a film in the film library: the build compares titles and addresses and drops any match (six fun shorts were already library films).
- Files served by the Dutch archive's own site (openbeelden.nl) are left out: each takes about 18 seconds to start. Its newsreels that are also on the Internet Archive play from there.
- Left out unwatched: newsreels filmed under the German occupation of the Netherlands, ads with Tonto or a Geronimo toy line, art films whose licence is not settled, items with exoticising narration or mixed war footage, and anything else noted as needing a look first.

### Culture shows only great or sweet old performances (Nov 28)

- Request: "I hate the culture section", then "I want nice quality stuff old stuff I guess but only internationally top tier ballet opera etc or otherwise quaint but sweet old stuff etc".
- Everything recent is off channel 17: the 2010s and 2020s concerts, operas, folk dances, readings and gallery clips. Two 1950s lectures are off too.
- Left on, all from before 1975: the 1926 Vitaphone opera and violin films (Martinelli, Talley, Elman, Zimbalist, the New York Philharmonic), Menuhin with Doráti (1948), La Argentinita's flamenco, noh (1912), kabuki with Danjūrō IX (1899), Cambodia's royal dancers (1921 and 1965), the Takarazuka Revue (1946), Denishawn, the Salzburg Festival, Diego Rivera painting, and the 1890s to 1900s dance films. 48 pieces, about six hours.

### Four more channels: Music Videos, Alt, Culture and Food (Nov 28)

- Request: "I want like an MTV kind of station and then I also want like a really really cool version of that with underground art shit and weirdness and tons of music and performances", "I almost want like 120 minutes but a channel and all kinds of stuff from punk fugazi shit to klaus nomi and Faust", "I like a ballet. opera, that sort of thing", "Lots of culture", "Also a food channel", "Go real deep and try and look for other places for public domain or things that you can use that will play in our actual TV". Smoking and drinking on screen are fine on the two music channels; music videos must be from before 2000 ("I mean no contemporary music videos"); everything else can be any age. Then: "Music can include any great shit like Richard Buckner and hank Williams are as good to me as mf doom and Nina Simone".
- 15 Music Videos (77): the first music films, 1926 to 1930: Vitaphone and Movietone band and singer shorts, Fleischer sing-alongs with the bouncing ball, and music cartoons. 16 Alt (64): video synthesizers, glitch and VHS pieces, stop-motion, Kerala shadow puppets, odd animation, Harry Partch, and three 1990s live sets under free licences. 17 Culture (142): ballet, opera, orchestras, noh, Cambodian and other dance, art and poetry. 18 Food (112): cooking shows, cooking and food films, and Dutch newsreels of markets and bakeries.
- These come from the Internet Archive, Wikimedia Commons, the Library of Congress and the Dutch Open Images archive, all public domain or under CC0, CC BY or CC BY-SA. The info key shows who made each one, which those licences ask for.
- Music by famous artists, from Fugazi and Klaus Nomi to Hank Williams and Nina Simone, is still owned, even where an Archive upload is marked public domain. None of it is used.
- Left out unwatched: anything noted as possible caricature, The Mikado (yellowface), Rameau's Les Sauvages, and items the research said must be watched first.

### The television gets thirteen channels of real old TV (Nov 28)

- Request: "make sure that the channels that we have on the TV, like a deep in content", "make sure that none of the content on the channels crosses over the film library, except very, very rarely", "I want like plenty of TV", "I only want one of those weather channels", "dig deep for like old TV episodes", "with really deep programming". The proposed lineup and names were taken with "Great".
- 2 Cartoons, 3 Comedy, 4 Mystery, 5 Spooky, 6 Space, 7 Westerns, 8 Kids, 9 Music, 10 Nature, 11 How-to, 12 Weather, 13 One-Minute Films, 14 Test Card. About 800 programmes, some 280 hours, nearly all 1950s and 1960s television marked public domain on the Internet Archive, plus NASA and other US government films. `tools/tv_lineup.py` builds `movieroom/channels.json` from the research in `research_notes/movieroom/tv/` and checks that every file is H.264 video.
- Taken off: Yesterday's Tomorrow and Travelogue (the same kinds of film as the library's sponsored, travel and city shelves), The Late Show (its shows went to Comedy, Mystery, Space, Westerns and Kids), North America from Space, and the 2009 NASA clips on Space. The One-Minute Films stay a library shelf too, the one crossing.
- Left out unwatched because their notes warn of something: episodes whose sponsors sold cigarettes, a show with its 1966 ads, Army recruiting shows, Soundies that may hold caricature or could not be identified, films that may show whaling or game birds, The Lone Ranger (Tonto's speech), and a 2009 cooking show. Two old files that are not H.264 were also dropped.
- Coming: a music video channel, an alternative one in the spirit of 120 Minutes ("from punk fugazi shit to klaus nomi and Faust"; "Really just cool whatever"), a culture channel ("ballet. opera, that sort of thing"), and a food channel. Smoking and drinking on screen are fine on the two music channels, and the alternative one can be strange. Music videos must be from before 2000 ("I mean no contemporary music videos").

### No commercials on the one-minute films channel (Nov 28)

- Request: "the one minute films channel doesn't have any commercials because they're too long for that format".
- Channel 11 plays its films back to back. The other channels still show two old commercials after each programme.

### A cross cat in the movie room has to be coaxed back (Nov 28)

- Request: "He might also be in there if he's mad at you and then you have to do something to coax him back".
- A cat that stormed off from the study is found in the movie room, as before. A pet no longer wins it round: it turns away and a note says popcorn might help.
- Start the popcorn machine and the cat comes down to play. When the popcorn is gone it has cheered up and comes back to the study with you.

### The cat only visits the movie room for popcorn (Nov 28)

- Request: "I think the cat should only be in the movie room for popcorn when it arrives and then it leaves once it's done".
- The cat no longer sleeps in the movie room. When the popcorn machine starts, it walks in from the left, plays in the popcorn, washes, and walks out.
- A tap still pets it while it is there; it goes back to the popcorn afterwards.
- The one exception is a cat that has stormed off from the study: it still waits in the movie room to be found.

### Decorations checked for size in both rooms (Nov 28)

- Request: "Go check all of the decorations ... how they fit size-wise into the movie room, etc, because for instance, the big pumpkin is too big and overlaps the couch slightly at the very least. It should be behind it".
- All 63 floor pieces were pictured in the movie room and in the study. In the movie room the big pumpkin is now about the size of the other pieces (it was half as big again and touched the couch), and the tree is a little smaller.
- In the movie room every piece stands lower and slightly further left, so none covers the decorations drawer or its handle, and none touches the couch.
- The couch's left arm is drawn over the floor piece, so anything that ever reaches the couch goes behind it.
- The study needed no change: nothing there covers anything it should not.

### The greenhouse has its own cool, cute look (Nov 28)

- Request: "I don't want it overly warm", "I would like its own unique fresh style", "Japanese, but not too yellow and orange, but not too super bright either", "Cute".
- The greenhouse is drawn fresh, not reworked from the first picture. Its palette is cool and light: celadon, mint, sage, dusty teal, misty blue-grey and cream, with small peach-pink and lilac accents. Woods are pale, metal is pewter or pastel-painted, and there is almost no yellow or orange and no golden glow. Shapes are soft, rounded and a little toy-like, with blue-grey outlines. The floor is grey-green stone tiles instead of red brick.

### Bags of soil in place of the greenhouse's metal tub (Nov 28)

- Request, on the first greenhouse picture: "I love this", "The water bucket is weird", "I would swap the water bucket for maybe bags of soil with one open and slumping with a little soil spilled out".
- The round metal tub (meant as the bog) is taken out of the room picture. The front left corner gets a heap of soil bags, one open and slumped with soil spilled in front. Where the sundew's wet place goes is still open; until then it lives in a shallow bowl on a bench.
- Request: "under the counter maybe we can leave the soul space empty so I can put something there and leave the right side empty (no hose or crate)". The soil bag under the left bench, and the crate and hose under the right bench, are taken out of the picture; those shelves are left empty for things to be added later. The stacked pots under the left bench stay.
- Request: "remove the dirt and tools from the top and add a book for bird watching and plant identification". The heap of soil, trowel, hand fork and twine are taken off the potting table; the binoculars and mister stay. A field guide for birds and plants goes on the table, and it opens the field guide pages.
- Request: "Move the mister somewhere else too and the victr[ola] which is unreachable - and we need searing [seating]", then "A" (a sitting corner and a tool corner). The Victrola comes off the top of the seed cabinet and the mister off the potting table. The front left of the floor gets a sitting corner: a wicker armchair with a cushion and a small side table with the Victrola on it, where the cat or a monster can curl up. The mister hangs on a small tool rack on the frame above the watering can, with the snips, trowel and hand fork. The soil bags go on the shelf under the left bench, beside the pots. The roof vent gets a pull chain.

### The kitchen scale has four measuring games, in both kinds of units (Nov 28)

- Request: "Kitchen: all 4 and both units".
- Tapping the scale offers four games. Each unit has its own colour, and there is no timer and no way to lose.
  - **Balance it:** something sits on one pan of an old two-pan scale, and you add or take off coloured weights or spoonfuls on the other until it levels. Then the card shows what you found, such as a stick of butter = 8 tablespoons = 113 grams.
  - **The striped jar:** you fill a measure by scoops, each kind of scoop pouring its own coloured sand (16 tablespoons or 48 teaspoons to a cup). The jar fills in layered stripes and goes on the pantry shelf as a keepsake.
  - **Weigh the monsters:** a monster or the cat hops on the scale, you guess in silly units ("about 40 eggs"), and the needle settles on the real number. The cat will not sit still.
  - **Matching cards:** flip cards to find equal pairs, such as 3 teaspoons and 1 tablespoon.
- Both kinds of units are shown side by side: cups, spoons, ounces and pounds next to grams and millilitres. Every measure is real.
- Request: "I wanted to be kind of pedagogically sound where you end up accidentally actually learning how to convert units". The games should really teach the conversions through play, without feeling like lessons.
- Request: "But it's also fun and cute and psychologically satisfy and does not feel like work because there's no such thing as losing".
- How they teach: hands first and numbers last; one step at a time (teaspoons and tablespoons, then tablespoons and cups, cups and pints, ounces and pounds, grams and kilograms, and last the crossings between the two kinds); the same fact met in every game; guess, then see; everyday things to measure against (a paperclip is about a gram, a stick of butter is half a cup); hints that fade but can always be tapped back; old pairs coming back in the cards days later; and recipe cards that give both kinds of units.
- How it feels: there is no losing and nothing is marked wrong. A miss tips the scale, overfills the jar or flips a card back, and you carry on. Every pour, scoop and level has its own sound and movement, finishing anything gets a chime and a little celebration, and what you make is kept.

### The greenhouse is one screen and starts with three plants (Nov 28)

- Request: "number one a but no close supper zooming", "number four A".
- The greenhouse is a single screen, like the movie room. Nothing zooms into a close-up; potting, sowing and labelling happen right there in the room.
- It is built bare first with three plants (resurrection fern, pink sundew, maypop) to get the feel right, and the other nine come after.
- Request: "Tap tool, tap pot". Greenhouse tools work by tapping a tool to pick it up, then tapping a pot; holding on the pot pours or mists for longer.
- Request: "letter A" (for the butterflies). Butterflies fly in through the open roof vents and are seen in the room; birds stay outside at the feeder and bath.

### Measuring games live at the kitchen scale only (Nov 28)

- Request: "I don't want like conversion quizzes to go along with like all the other things I do, so maybe there can be like a scale there. Now when you touch the scale, you do like, yeah, a conversion game or something that's like low steaks and chill and fun with colors and stuff and cute things and behaviors and activities".
- Cooking never stops to quiz you about measures. The kitchen scale, when tapped, opens a measuring game of its own: calm, colourful, cute, with no timer and no way to lose. Its exact shape is still to be chosen.

### Four choices for the greenhouse and the kitchen (Nov 28)

- Request: "Your picks across the board". Nothing is built yet; these settle the plan.
- Greenhouse ranks open the room a little at a time: more bench places, the bog tub, the hanging rail, the feeder, rarer seeds.
- Monsters help in the greenhouse now and then, lightly and as a surprise: one that likes water may water a pot while you are away. It is never a chore you have to arrange.
- The kitchen pantry starts with a few plain staples (such as bread, eggs and rice), so there is always something to cook.
- Food fills a monster and cheers it, gently, the way popcorn does now. Each monster has its favourites.

### The receiver is a sound on/off switch again (Nov 27)

- Request: "Sound knob doesn't work well", then "turn it back to on off".
- A tap on the receiver turns the sound off, the next turns it on. The legend still calls it the Receiver. The volume steps are gone (an iPhone could not do them anyway).
- Choosing your soundtrack still happens in Your films, not on the receiver.

### A curtain colour stays on the cloth when the curtains are closed (Nov 27)

- Request: "The bleeding colors in the curtain are srill a problem with they are closed".
- The closed curtains' picture has the orange frame at its edges, and the chosen colour was laid over all of it. The cloth is now cut out on its own (movieroom/curtain_cloth.png, tools/curtain_tint.py) and the colour is laid on that alone, so the frame keeps its own colours.

### The decorations list keeps its box all the way down (Nov 27)

- Request: "Decorations selections don't have a full background box".
- In the cupboard's decorations list the cream box scrolled away with the first screenful, so the choices further down had nothing behind them. The list now has a real background and border that stay put.

### The journal's signs are real emoji (Nov 27)

- Request: "i need good emojis in the monsters journals too like the clouds and stuff nd the stars are lame in there".
- In the journal each monster's sign beside its name and on its ribbon is a real emoji: cloud, daisy, herb, mushroom, moon, shell, bubbles; the cat has paw prints. The section signs are a sun (Likes), hearts (Friends) and a swirl (Quirks). No stars.
- Outside the journal (captions, name tags) the small pixel signs stay.

### The popcorn buckets offer nothing to an empty room (Nov 27)

- Request: "i don't want the popcorn to offer me selections if there's no monster in there. but i do want thepopping !!".
- With no monster in the movie room, a tap on the buckets says nobody is here to have popcorn and shows no choices. Holding the machine still pops.

### The receiver turns the sound down and up (Nov 27)

- Request: "the volume knob should just say sound on and sound off but actually i want it to lower or raise the volume and be called a receiver in the legend".
- A tap on the receiver's left half turns the sound down a step and on its right half up a step: off, then four steps to full. The legend calls it the Receiver.
- An iPhone does not let a page set how loud a film is, only whether it sounds, so there the receiver says only "Sound off." and "Sound on."
- The receiver no longer switches between a film's own sound and your soundtrack. A film picked from Your films plays your soundtrack; the same film picked from its shelf plays its own sound.

### The cat eating popcorn has no tin of food (Nov 27)

- Request: "when the cat is going after popcorn it shouldnt' do the eating image bcs it shows a tin of food which is weird".
- In the movie room the cat now puts its head down over the piece (the bow picture) when it eats one. The eating picture with the tin is kept for the tin of treats only.

### Watering without aiming, a treat that wins the cat back, and the feather chase (Nov 28)

- Request: "my friends are playing and they said that they find watering the plants really hard, like they don't always end up watering in it. I kind of do too ... I almost feel like you should just like drag it over and then it'll water itself without having to tap anything".
- **Watering.** The cup is in your hand the moment you touch the water cooler, so one drag from the cooler to a plant does it. Held over a plant for a quarter of a second it pours by itself. "Over" is generous: the spout over the plant, or your finger on it. A tap that misses used to throw the cup away, which was the usual way it failed; now the cup stays in your hand and a line says "Hold the cup over a plant and it pours." A tap back on the cooler puts it down. The cup has to be carried a little way from the cooler before it will pour by itself, so a plant beside the cooler is not watered just by picking the cup up.
- Request: "my friend is trying to play with a cat, but she thinks it's mad at her because it like won't play with anything and it won't let her pet it, so how does she get it back to normal".
- **The cat.** Two different cats look like that: a new cat that is still shy, and a cat petted or pestered past its patience. Neither said what to do. The tin of treats now works on both, in any mood: a shy cat creeps over, eats and trusts you a good deal more; a cat in a huff forgives you and its patience is full. Every line that turns a toy down now says how to put it right ("Give Toast a minute alone, or a treat from the tin").
- Request: "we should make the feather tool play time a little more fun too, like maybe you can like follow the feather as you like drag it around or something, and if it catches it then you know what you tell me".
- **The feather.** With the feather wand in your hand, a willing cat comes down to the floor and runs after it wherever you drag it, turning to face it. Within reach it pounces, or leaps if the feather is high, and catches it: a pop, a heart, a little trust, and it holds the catch a moment. Too high, it sits and watches. After five catches, or when its patience runs low, it is happily worn out and the wand goes back in the cupboard. A shy cat or a cat in a huff does not chase.
- The cheat sheet's lines for the water cooler and the cat say the new ways.

### The game's 45 scripts are joined into one file for publishing (Nov 28)

- Answer, when asked whether to join them so the game opens more reliably: "Yes, join them".
- A published copy of the game now fetches one script, `game.js`, where it used to fetch 45 that all had to arrive. `tools/stamp.py`, already run before every push, builds it from the files in `js/` in the order `index.html` lists them.
- On the computer where the game is worked on, and in the tests, the separate files load as before, so a change shows without stamping.
- If the joined file ever fails to start the game on a phone, the page's own retry loads the 45 separate files, which is how the game ran until now.
- `tests/bundle_test.py` checks all three: separate files here, the joined file when asked, and the fallback when the joined file cannot be fetched. Any test can be run against the joined file with `MP_BUNDLE=1`.
- The pictures are still fetched one by one; they never stopped the game from opening.

### The room always sits square on the screen (Nov 28)

- Request: "sometimes when I open the game, the actual image, the frame, doesn't fill the entire screen. It's sort of offset, if I restart it, then it will fix itself, but how do we make sure the perspective is always correct".
- Not reproduced here; three weak points in how the room is fitted were found and closed. A phone opened sideways can report its upright size: the game now notices the mismatch and uses the screen's own measurements turned the right way. The room was placed relative to the page, which can be left scrolled a little: it is now placed relative to the screen, and any scroll is put back. And the room is re-fitted on more occasions: when the page is shown again or comes to the front, when the phone reports a new visible area, and several times in the first three seconds after opening.

### The game retries by itself when it fails to open (Nov 28)

- Request: "Sometimes when I open the game, the close it and restart it, and then it does. How do we make sure that's more consistent".
- The game is 45 script files and its pictures. If one script did not arrive, which a patchy connection is enough to cause, nothing after it could run and the loading screen stayed up until the game was closed and opened again.
- The page now watches itself start. If a script or the style sheet fails to load, if an error stops it before the room is up, or if the room is still not up after 15 seconds, it loads itself again by itself, up to twice. If it still fails it says "The game could not finish loading. It may be the connection." with a Try again button.
- Not done, and the real cure: joining the 45 scripts into one file, so there is one thing to fetch and far fewer chances to fail. That changes how the game is built and published, so it needs a decision first.

### Every sound is made calm enough to hear a hundred times (Nov 28)

- Request: "All sounds should be like super ASMR, even if they're like repetitive, and you hear it a lot. It should be very chill. Use some academic research into technically chill sounds that we can hear a lot".
- The research and its sources are in `research_notes/sound/chill_sounds.md`. In short: sounds are rated unpleasant when their energy is at 2,500 to 5,500 Hz (Kumar 2008); annoyance grows with loudness, sharpness and any wobble or buzz (Zwicker and Fastl); high pitch and fast repetition read as urgent (Edworthy 1991); a sound startles only if it reaches full strength within about 15 thousandths of a second; and people with ASMR report low-pitched, complex, unhurried sounds working best (Barratt 2017).
- What changed, for the page turn, the letter, the pop, the tummy rumble and the tap: nothing above 1,900 Hz; every sound swells in over at least 20 thousandths of a second; recordings play a little slower, lower and quieter; each play varies a little in pitch and loudness; and the same sound cannot start twice within a twentieth of a second.
- The varying is ordinary sound-design practice. No study was found for it.
- The radio, the films, the sampler and Scorimba are music or film sound and are not touched. The made-up sounds turned off on Nov 16 stay off.
- Nobody has listened to the result: it was built from the rules, not by ear.

### The tap is a soft boop, not the recorded knock (Nov 28)

- Request, after the recorded tap was played softer: "It's softer, but the quality still sounds like banging or something, chopping, not a little soft fingertip boop".
- A recording of a knock is a knock however quietly it plays. The tap is now one round, low note that swells in, dips a little and fades within a sixth of a second, with no hard start. Taps closer together than a twenty-fifth of a second make one boop, not two.
- It is a made-up sound, and on Nov 16 those were turned off ("I dislike them period"). This one plays because it was asked for; all the others stay off. The recording `sounds/tap.m4a` is kept but unused.

### The tap sound is gentler (Nov 28)

- Request: "I think the click that goes off every time you click something is kind of a harsh sound. Maybe we need to chill that out a little bit".
- It is the same recording, played about a third as loud and a touch lower, with its sharp top filtered off and its first instant eased in so it has no hard edge. The other sounds are unchanged.

### Every book's pages are set cleanly (Nov 27)

- Request: "reformat all of the books so they are clean and readable and wonderful".
- In all fourteen books: the lines on a page come out near the same length, with no single word left alone on a last line; the words stay left-aligned (the choice of Nov 15) but the block of words now sits in the middle of the page, so the margins match; each page of a read has its page number at the foot; a closing line that says where something is from ("— Japan") is set smaller and to the right; a title page has a short rule under the title; a line in another language that is one line long sits in the middle of its page over its language name.
- Poems keep their own line breaks, with a run-over line indented, and the whole poem sits in the middle of the page.
- Every page of every read still fits at phone size (`tests/reading_shots.py`).

### Three of the five new books are taken out (Nov 27)

- Request: "forget most of the new books. they are formatted poorly and they don't read very well", "i like the old ones better". When asked which to keep, the answer was New poems, Small strange things and the four new Cats reads.
- The moderns, Detective stories and Odd novels are out of the game, with their covers. They were excerpts from longer works cut into pages, which is what read badly. Their texts are still in the repository's history if wanted.
- The study has fourteen books, still four to a place.

### Five more reads for the new books (Nov 27)

- Request: "book reads".
- **The moderns** gains The Great Frost (Woolf, Orlando, 1928), The Letter (Nella Larsen, Passing, 1929) and Before the Law (Kafka, 1915, German facing English made for the game).
- **Odd novels** gains Sultana's Dream (Rokeya Sakhawat Hossain, 1905) and Mhudi (Sol Plaatje, 1930).
- Each is quoted from the text on Wikisource named in its `src`.
- Still not in, with the reason: A Room of One's Own (no proofread text found); The Red Wheelbarrow, Paris: A Poem and Dead Stars (no text found); "in Just-" (the text found had lost the poem's spacing, which is the poem); archy and mehitabel (no text found); Fénéon (the news items are nearly all deaths and crimes, and gentle ones need choosing by hand); Ranpo, Hanshichi, Bing Xin, Tablada, Gómez de la Serna, Walser and Colette (originals not yet fetched).

### A sampler song can be laid into a film's score (Nov 27)

- Request: "and yes we should build a way to work a sampler piece into a film score", "maybe you can like layer into kalimba", "i think for the sampler you can crop it or loop it but that's it".
- In Scorimba's soundtrack sheet, "add a song from the sampler" lists the songs finished in the sampler. Choosing one gives two things to set and no more: where it starts and ends, and whether it loops to the end of the film. "listen" plays the result.
- It goes in as a part that begins where the film is paused, beside whatever is played and recorded in Scorimba, and is listed with the song's name. It can be taken out like any part.
- It plays with the film in Scorimba and in the movie room, and travels in the share file.
- To stay small it is kept as plain sound at half the sampler's rate, about two thirds of a megabyte a minute. A loop stores one pass only.
- The soundtrack sheet now opens even before anything is recorded, so a song can be the first part.

### The ? stands before the Rooms button (Nov 27)

- Request, after it had been put at the bottom right: "just kidding put the ? before journal name tag", then "no", "before rooms".
- The ? is first at the top left, 18 pixels in, and the Rooms button comes straight after it, in both rooms.

### The cat plays in the popcorn (Nov 27)

- Request: "i want the cat to play in the popcorn more too", "like so cute a lot".
- It used to pounce once, now and then. Now, a moment after the popcorn machine starts, the cat wakes, comes down to the floor beside the machine and plays for as long as popcorn is flying or lying there. It stalks pieces, pounces, leaps at ones in the air, bows, and eats the ones it catches, which are then gone. It follows the pieces left and right and faces the way it goes.
- When the floor is clear it washes, a note says how many pieces it ate, and it goes back to sleep. A tap on the cat stops the game for a pet.

### The small things that are always on screen sit the same distance from the edges (Nov 27)

- Request: "imagine all the little text bubbles in the game that are there all the time -- rooms, journal, help. are each like equidistant from each side they are on up or down left or right".
- They were not: Rooms and full screen were 18 pixels in from the side but 14 from the top, and the name tags were a percentage of the room in from the left and the bottom. Now Rooms, full screen, the name tags and the ? are each 18 pixels from every edge they are near, or clear of the phone's own cut-outs where those are wider.

### The ? moves to the bottom right, and its sheet is set evenly (Nov 27)

- Request: "i wish the help guide was spaced more nicely it's kind of sloppy", "i also want it in the bottom right but also spaced away from margins".
- The ? is in the bottom right corner of each room, 18 pixels in from the edges or clear of the phone's own cut-outs. It steps aside while a tray, the remote or a question bubble is using that corner.
- The sheet has a ruled title and two columns that read downwards. Every line has the same shape: its picture in a fixed column, its name, then what it does, with a hairline between lines.

### Tantrums: a no makes a monster mad, a pestered cat storms out, and the room pays (Nov 27)

- Request: "i think after you have two adults one should ask to move out", "and when you say no they should get mad and things should disappear and move and everything should be disrupted when monsters are mad", "like decorations bounce around or go crazy whatever", "remember we also have old image files like a fire and stuff", "same thing with the cat -- when it gets mad, things go nuts and its eyes go green then it leaves".
- This replaces the Nov 8 rule that "Not yet" cost nothing.
- **Asking.** With two adults in the room, one of them asks to move out that day. With one adult it is still one chance in five a day.
- **A no.** The monster is furious: grumpy face, the old fire picture over its head, and a tantrum. It asks again in three days, as before.
- **The tantrum** lasts twenty seconds and "Ends by itself" (the answer given). Everything springy is thrown about in waves, the leaves shake, small things lift and bob, and half the string lights flicker dark.
- **The mess stays.** Request: "i think we have to put things back". A few seconds in, the decorations go back in the cupboard and the string lights and every lamp go off. When it ends a line says who has calmed down and what needs putting back.
- **Who puts it back.** "or if you have a tidy monster nearby it can do it or if your monster cools off and feels bad lol". You can always do it yourself. A tidy (lawful) monster in the room does it about fifteen seconds later. Otherwise the mad one feels bad and does it after about a minute, one time in two. What you have already put right is left alone.
- **The cat.** Pestered to its limit, it sits with its green glowing eyes for six seconds while the room has the same tantrum, then walks out. "if your monster or the cat get mad they might go in another room", "and you have to find them if you want them immediately": it goes to the movie room, and a pet there brings it straight back to the study. Left alone it comes back by itself as before.
- **The fire** was left open ("fire is up to you"): it is on the mad monster's head, the same flames a glaring monster already had.
- Not built: a mad monster leaving for another room. Monsters do not move between rooms yet.
- With reduced motion nothing is thrown about, but the mess is still made.

### A ? beside the Rooms button opens a cheat sheet (Nov 27)

- Request: "maybe we should have a little cheat sheet help tab thing that pops up for everything that does something and says what", "like a translucent little ? in a circle you can click".
- A small see-through ? in a circle stands just right of the Rooms button in both rooms. A tap opens a sheet for the room you are in that lists each thing that does something and what it does: 21 lines for the study, 13 for the movie room.
- The lines are written by hand in `js/help.js` from what the rooms really do. When a thing is added or changed, its line there has to change too.
- The words along the top of the study keep clear of the ? as they do of the Rooms button.

### A little ticket shows when a film that can earn one begins (Nov 27)

- Request: "maybe show a little movie ticket and notify someone when they start a movie that's eligible for a ticket".
- When a library film that has not been watched to its end starts, a small yellow ticket shows at the top of the screen for seven seconds: "ADMIT ONE. Watch this film to the end to collect its ticket." It shows once for that film each time you come into the room.
- It does not show for a channel, a satellite loop, or a film whose ticket is already in the drawer.
- When the film ends, a note says "Your ticket for [the film] is in the ticket drawer."

### Kalimba-Score is renamed Scorimba (Nov 27)

- Request: "but i want to rename kalimbascore Scorimba".
- The name changes everywhere a player sees it: the shelf's label in the movie room, the page's title, its introduction, and the name given to a saved take. The line "adapted from the Kalimbasizer, a pocket thumb synthesizer" stays, as does the Kalimbasizer's own name on its start screen.

### The sampler has an introduction (Nov 27)

- Request: "Include an introduction to the sampler, like the kalimbascore noting it's a simple sampler that uses public domain music (78s etc) and sounds to build songs you can have featured on the in-game radio or maybe even fit into a film score!"
- The first time the sampler opens, a page says what it is: a simple sampler that plays old records free for everyone to use, such as 78s more than a hundred years old; how to keep a snippet on a pad and build a song; and that a finished song can be sent to the radio. A ? key beside the close button brings the page back.
- It does not mention film scores. A song made in the sampler cannot be put on a film yet, so saying so would be untrue. That would be a new feature.

### The ticket drawer says how tickets are earned (Nov 27)

- Request: "Change the ticket drawer description to something like watch an entire film from your library and collect a ticket stored here."
- The drawer reads "Watch an entire film from your library and collect a ticket, stored here.", followed by how many you have once you have any.

### Nothing you can press or read sits on anything else (Nov 27)

- Request: "make sure that no buttons or text things cover each other or visible play".
- A new check, `tests/overlap_shots.py`, measures every button and piece of overlaid text on two phones, a tablet and a laptop, in the study and the movie room, with speech up, the remote out, a note showing, the guide, the film library and a drawer open. The study was clean. The movie room had four overlaps, now fixed:
- Two Rooms buttons were stacked in the movie room (the study's and the room's own). Only the room's own shows there.
- The full screen button sat on the remote's display. It is put away while the remote is out.
- A note and the channel's words both use the bottom of the screen. Showing one now takes the other down.
- The channel's words lay over the guide. They are taken down when the guide opens, and the information key closes the guide first.
- The remote's close button and its display no longer touch on small phones.

### The words at the top keep clear of the Rooms button (Nov 27)

- Request: "the rooms button covers some text". The speech and notes along the top of the study already kept clear of the buttons at the top right. They now keep clear of the Rooms button at the top left as well, and are made narrower when there is not room for both.

### Lines that run over are indented, in every book (Nov 27)

- Request: "review how all the books are set when you open them some are bad".
- A page is narrow, so a line of a poem or song often runs over. The run-over used to start at the margin like a new line, so nobody could tell where a line really ended. Every written line is now set as its own line with its run-over indented, as a printed book of poems does it.
- A page that starts with a heading in capitals (Tender Buttons, Renard's animals) has the heading in bold and its text under it as an ordinary paragraph.
- Words in another language used to be centred, which broke badly when they had several lines. With more than one line they are now set at the left the same way.
- Checked on review sheets of all 17 books (`research_notes/books_review/`).

### Painted covers for the five new books, and a cat for the Cats book (Nov 27)

- The sheet of six covers came back from the art brief in `research_notes/decor/book_covers_prompt.md`.
- The moderns (a window on the sea), Detective stories (a magnifying glass over a footprint), New poems (a blackbird in snow), Odd novels (a broom by a round door), and Small strange things (one ant under a star) have their own covers in place of the plain stand-ins.
- The Cats book has a cat asleep on an open book. It had kept the keyhole cover from when it was the riddle book.
- Each is 42 by 60 pixels in 24 colours, like the first twelve (`tools/covers_cut.py`).

### The fifth new book, the first translated reads, and no debug button (Nov 27)

- **Small strange things** is the seventeenth book: Tagore's Stray Birds (his own English), Jules Renard's one-line animals (French and English), and Khlebnikov's Incantation by Laughter (Russian, with an explanation in place of a translation).
- Translated reads added elsewhere, each with the original facing an English made for the game from that original: Kafka's Odradek in The moderns; Rilke's The Panther and Cavafy's Ithaka in New poems; Rilke's Black Cat and the opening of Sōseki's I Am a Cat in Cats.
- Small strange things has a plain stand-in cover like the other four. The art brief for painted covers is `research_notes/decor/book_covers_prompt.md`.
- Request: "get rid of the debug button". It no longer shows in the game. The tests' browser still gets it, and so does anyone who adds `?debug` to the address. The full screen button takes its corner.

### Opening the curtains starts the film again (Nov 27)

- Request: "make the video automatically start playing again when you reopen the curtain in a single session without having to press play again".
- A tap that opens the curtains on a film or channel already chosen starts it playing from where it stopped. It used to open on a paused picture. With nothing chosen the screen is still black, and closing the curtains still pauses.

### Four new books of recently free writing, and two more cat reads (Nov 27)

- Request: "i feel like our library is missing sooo much good stuff esp stuff that's recently public domain the modernists and detective stories virginia woolf and stuff i don't even know about". A list of six books was shown, and the answer was "All six", then "do the easy ones first please".
- The easy ones are in: every read whose English text is on Project Gutenberg. Each quoted page is word for word from the edition named in the read's `src`.
- **The moderns** (7): Mrs Dalloway, Kew Gardens, Miss Brill, The Garden Party, Araby, Tender Buttons, Storm Ending (from Cane).
- **Detective stories** (8): Poirot's and Miss Marple's first appearances, Whose Body?, The Maltese Falcon, The Problem of Thor Bridge, The Blue Cross, The Problem of Cell 13, Max Carrados.
- **New poems** (5): The Negro Speaks of Rivers, Thirteen Ways of Looking at a Blackbird, Oread, Poetry, First Fig.
- **Odd novels** (5): Lolly Willowes, Lud-in-the-Mist, Living Alone, R.U.R., The Comet.
- **Cats** gets Tobermory and Mr Bloom's cat from Ulysses.
- These writers are well known, which the first twelve books avoid ("nothing a Western reader already knows"); the new books are exempt because they were asked for.
- All are free in the United States (first published 1930 or earlier). Christie, Hammett, Sayers, Hughes, Stevens, Moore, H.D., Millay, Warner, Mirrlees, Benson's contemporaries and others who died after 1955 are still in copyright in Britain and Europe.
- Sixteen books are still shown four to a place: the wide shelf rows are each two places now.
- The four new books have plain stand-in covers made from their colours; painted covers are still to be drawn.
- Still to come: the fifth book, Small strange things, and every read that needs translating (Kafka, Rilke, Ranpo, Hanshichi, Cavafy, Bing Xin, Tablada, Fénéon, Renard, Gómez de la Serna, Khlebnikov, Walser, Sōseki, Colette), plus those whose texts were not on Gutenberg (Orlando, A Room of One's Own, Passing, Williams, Cummings, Paris, Sultana's Dream, Dead Stars, Mhudi, archy and mehitabel).

### No "Tonight's film" (Nov 27)

- Request: "I don't want a 'tonight's film' either". The amber button is gone from the film library's title bar.

### This version's name, and buttons kept in from the edges (Nov 27)

- Request: "and call Prototype V2: Two Rooms and Some Basics". The opening screen says so under the game's name, for a new game and for a returning one. It had read "prototype v2 · your real plants".
- Request: "i think anything touchable, like a button, should be a little bit away from the margins because sometimes they get covered by things". The Rooms button, the full screen button and the debug button sit 18 pixels in from the screen's edge and 14 down, or clear of the phone's own cut-outs where those are wider. The remote stands further in from the right edge.

### Film collections say plainly what they are (Nov 27)

- Request: "Film categories in the film library should be more explicit like the late show should just say b whatever movies".
- Every collection has a plain name: Magic lantern is now Trick films and fairy tales; Paper, puppets and ink is now Early cartoons and puppets; Slapstick matinee is now Silent comedies; Things that swim is now Sea life; Small lives is now Flowers and insects; Colour before colour is now Early colour films; Pure light is now Abstract films; Dreams before breakfast is now Surreal shorts; City poems is now City films; Paper shadows is now Puppet and shadow films; Far away, long ago is now Early travel films; The machine hums is now Science and industry; Odd little films is now Sponsored and training films; Saturday cartoons is now Colour cartoons; Matinee classics is now Classic features; The late, late show is now B movies; Long silent evenings is now Silent features. One-minute films and Your films keep their names.

### A much bigger film library (Nov 27)

- Request: "I want a much bigger film library", "including film and tv that have fallen into public domain before their time and other ephemera as good as what you've already found", "a larger quantity of viewing options", "just make it happen asap".
- 70 more films in 11 new collections, added to the library's list after the first six. Each was researched earlier (`research_notes/movieroom/strange_collections.md` and `lapsed_films.md`) and checked today to answer with a video (`tools/library_build.py`, which writes `movieroom/library.json`).
- **Pure light** (9): Lichtspiel Opus II, Lichtspiel Opus III, Lichtspiel Opus IV, Rhythmus 23, Filmstudie, Study No. 6, Tusalava, A Play of Light: Black, White, Grey, Two-Penny Magic
- **Dreams before breakfast** (5): Ghosts Before Breakfast, Entr’acte, The Madness of Doctor Tube, Inflation, The Life and Death of 9413, a Hollywood Extra
- **City poems** (5): The Tower, Studies in Movement, Kino-Pravda No. 19, Tokyo March (what survives), Twenty-Four-Dollar Island
- **Paper shadows** (8): Wash ’Em Clean, Tale of Crab Temple, Our Baseball Game, The Monkey Masamune, Village Festival, The Frogs Who Wanted a King, Danse macabre, The Ghost of Slumber Mountain
- **Far away, long ago** (7): Laborer’s Love, Travels of Cornélio Pires, An Outing to Playa Ancha, Jaffa Gate, Jerusalem, Dancers of the Cambodian Court, Nubia, Wadi Halfa and the Second Cataract, Trip to Brazil
- **The machine hums** (6): Steel: A Symphony of Industry, Master Hands, part 1, Principles of Electro-Magnetism, Sound Waves and Their Sources, It Started with Muybridge, Skylab: Space Station I
- **Odd little films** (7): A Case of Spring Fever, Hired!, Out of This World, The Home Economics Story, Brazil Gets the News, Gracias Amigos, The Grain That Built a Hemisphere
- **Saturday cartoons** (9): Somewhere in Dreamland, The Cobweb Hotel, Dancing on the Moon, Christmas Comes But Once a Year, Balloon Land, Jack Frost, The Sunshine Makers, To Spring, The Dover Boys at Pimento University
- **Matinee classics** (5): His Girl Friday, The Little Princess, My Favorite Brunette, The Flying Deuces, Meet John Doe
- **The late, late show** (7): The Killer Shrews, The Giant Gila Monster, The Phantom Planet, Plan 9 from Outer Space, Killers from Space, Phantom from Space, The Little Shop of Horrors
- **Long silent evenings** (2): Days of Youth, People on Sunday
- Films published in 1930 or earlier, US government films and Prelinger films make up the first seven collections. Saturday cartoons, Matinee classics and The late, late show are American films whose copyrights were not renewed; the research notes rate each one's case and say plainly that music inside them is the weak point.
- Silent films whose copies carry a modern score play without that sound. Tonight's film is still drawn from the first six collections, and Kalimba-Score is offered only the silent collections.
- Left out for now: Angel and the Badman and Teenagers from Outer Space (their addresses did not answer in time today). No lapsed television: the one series with a good case, The Beverly Hillbillies' first season, has a theme song that was renewed in 1990. Left out on content or rights, as the notes list: horror, the wartime cartoons, characters that are still owned, musicals whose songs were renewed.
- Nobody has watched these 70 through.

### A curtain colour changes only the curtains (Nov 27)

- Request: "switching curtain colors also colors things around it". The colour was being laid over the whole rectangle the curtains hang in, so the rail, the screen's frame and the shelf edges changed too. It is now laid only over the two tied-back curtains themselves, cut out of the room's picture by `tools/curtain_tint.py`.

### Lost and found's line (Nov 27)

- Request: 'In the Lost and Found Say, underneath the item missing, "Check back tomorrow. Something else may turn up."' It read "Something else turns up tomorrow."

### The film library has its own title and a tidy layout (Nov 27)

- Request: "in the film library i want it to say film library at the top and clearly organize the library so the ui and menu are compelling and clean".
- A title bar reads Film library, with tonight's film as an amber button on its right. Below it the collections run down the left in one column, each with its number of films, and the chosen collection's name, description and films are on the right. The picture of a reel and the row of wrapping tabs are gone.

### Trouble messages never stay up, and the remote's display is taller (Nov 27)

- Request: "sometimes a 'the film could not start it needs a connection' gets stuck on screen i hate it". Two causes. Starting something else before the last thing had begun was being reported as a failure, which it is not; that no longer says anything. And a real failure's message stayed until something replaced it; it now goes after eight seconds, or at once when a picture starts playing.
- Request: "now make the info stuff at the very top taller bringing all the buttons down a little". The remote's display is nearly twice as tall.

### Rewind and fast forward, for films only (Nov 27)

- Request: "change the >> button and << button to fast forward and rewind not next", "but only for films not tv".
- The two keys used to jump ten seconds. A press now runs the film back or on at about eight times its speed, with the picture showing as it goes. The same key again, or play, watches from there. It stops by itself at either end of the film. The key in use is lit amber.
- On a channel the keys still do nothing but say that a channel can't be wound.

### TV and FILM keys on the remote (Nov 27)

- Request: "maybe have a wide tv and a wide film button below the numbers to switch between tv and the films we have in the film catalogue".
- Two wide keys sit under the number pad. TV tunes to the channel last watched, or the first one. FILM opens the film library. Whichever is on is lit amber.

### The remote: smaller numbers, a power key, an information key, no library key (Nov 27)

- Request: "i think on the remote, the numbers can be a little smaller, and maybe no link to the dvds and stuff", "and also a power button for the screen so someone knows what to do to start", "maybe an information button instead of the library", "circled i".
- The number keys were first made smaller, which was too far: "slightly bigger numbers than the examples for sure, everything should be big enough for fingers you know", "everything is very thin". Every key on the remote is now tall enough for a finger, with the numbers a little smaller than the play keys.
- A red POWER key is the first key. With the screen dark it tunes to the channel last watched, or the first one. With something on it stops it and the curtains close.
- The film library's key is gone from the remote; the films are still reached from the shelf. In its place is a circled i that says what is on at the bottom of the screen: the title, the channel or who made it, and the running time. With the screen dark it says to press POWER.
- Request: "bigger channel up and down", then "make the channel up and down numbers better balance with the rest". Then "widen the channel up and down numbers and also make them a little taller". CH ▲ and CH ▼ each fill half the remote's width and stand a little taller than the number keys.
- Request: "make the guide button like a button on the other side of the 0 with three lines stacked like a =". The guide is a key with three stacked lines to the left of 0; the circled i is to its right.

### Goodnight is at the bassinet, not the cat's bed (Nov 27)

- Request: "the pet bed shouldn't signal a goodnight it should bounce. only the bassinet and the chair when someone's in it."
- The earlier request "make clicking the bed a goodnight situation" had been built on the cat's bed by mistake. The cat's bed bounces again when tapped. A tap on the bassinet by day, anywhere the monster in it is not, asks "Settle in for the night?" The armchair still asks only while a monster or the cat is in it, and the journal keeps its Goodnight button.

### Ten new strands of string lights, kept apart from the sets; the two held pieces go in (Nov 27)

- The second sheet's ten strands replace the first six in both rooms: warm white, blossom, sunshine, falling leaves, snow day, rainbow, red and gold, orange and purple, blue and white, paper lanterns. A save that names an old strand gets the nearest new one.
- Request: "string lights aren't included in decoration packages". Putting a set out never changes the lights. "Seasonal" goes by the time of year alone: blossom in spring, sunshine in summer, falling leaves in autumn, snow day in winter.
- Asked about the morning glory (two small crosses on its frame), the moon garland (a star beside each crescent), and Hanukkah and Kwanzaa hanging snowflakes for want of a garland of their own, the answer was "all are fine". The morning glory is in as "Summer festival", and the moon garland hangs with the moon lamp and Mid-Autumn. 63 sets, 14 garlands.

### The crystal ball and the framed cat trade places (Nov 27)

- Request: "ok yes i do want the crystal ball and framed cat to trade places".
- The crystal ball stands in the cubby of the left-hand bookcase, and the framed cat on the top shelf of the right-hand one. Both still do what they did: a tap on the ball starts the mist and the prophecy, a tap on the frame tips it, and the cat in it still blinks.
- The ball had been painted into the room's picture. `tools/ball_swap.py` lifted it out as a picture of its own and left the shelf bare behind it, using the shelf's own pixels.

### Decorations are sets again: one choice puts out the thing and its garland (Nov 27)

- Request, after the first build of the new decorations gave garlands a list of their own: "No I don't want them separate, I want sets lol".
- Each of the 62 decorations is a set: its thing for the floor and a garland that goes with it. One choice puts both out, and taking the decorations down takes both. The separate garland lists are gone from the study's cupboard and the movie room's drawer.
- Thirteen garlands serve the sets, so related sets share one (rain for the rain boots and umbrellas, autumn leaves for the pumpkins and Harvest, paper lanterns for Lunar New Year and Tanabata, evergreen for Christmas, and so on). The pairing is `DECOR_GARLAND` in `js/decor.js`. Hanukkah and Kwanzaa have no garland of their own on the sheet and hang snowflakes for now.
- The message is "The decorations are out."

### Decorations start over as single things, with garlands and blankets of their own (Nov 27)

- Request: "Actually let's start completely over with decorations and string lights", after a suggestion to have a beach ball drawn "and then rethink everything in that way -- like things that indicate a season or holiday or fun event", and "WHEN WE ARE CONSIDERING DECORATIONS WE SHOULD CONSIDER MORE REASONS TO DECORATE THAN HOLIDAYS ETC". The sheets came back with the question "now that we have all that, how do we wrap them up?"
- The thirty sets (garland, shelf piece, floor piece) are gone, pictures and all. A decoration is now one thing standing on the floor, chosen from 62 in four groups: Seasons and weather, Home and hobbies, Holidays January to July, Holidays August to December. The big pumpkin and the big tree, which rock and sway when tapped, are kept among them.
- Request, on seeing the cut sheet: "no telescope, guitar, globe". Those three are out.
- A garland is chosen separately, from 13. In the study it hangs in the window; in the movie room it hangs on both shelf units.
- Nothing goes in the bookcase cubby any more, so the framed cat stays put.
- A holiday's thing is listed under the holiday's name (the hyacinth is "Nowruz", the kumquat tree "Lunar New Year"), following the research report. Things that belong to no one day are named for what they are.
- The movie room's third drawer is Blankets: the room's own cream throw and six more (red check, daisies, green cable knit, patchwork, clouds, moon and stars). A chosen throw is laid over the left end of the couch's back, on a patch of the couch's own pixels that hides the cream one.
- A save from the old sets turns into the nearest single thing, with a garland where one plainly matches.
- Two pieces are cut but held back until they have been looked over: the morning glory, whose bamboo frame ends in two small crosses, and the moon garland, which came back with a star beside each crescent. Both were ruled out in the art brief.
- Messages no longer name the occasion ("A decoration is out on the floor."), since one thing can stand for more than one reason.
- Not yet done: the ten new strands of string lights. The old six stay up until that sheet is cut, and "Seasonal" lights now follow the time of year only.

### The remote is a real remote: channels on a schedule, a number pad, a guide, the library, and commercials between films (Nov 27)

- Request: "I am also starting to love the remote but i'd like it to be more like a real one so maybe we can just research and pull a lot more random videos to turn into playlists for channels as well as actual channels that we can do an up down button to randomly tune into and maybe an onscreen tv guide ... and then we could have the film library button as well ... play pause forward rewind etc would be for the active title so it would have to be on the side i guess so most of the screen is visible"; "you have to type in a specific number on the remote like a channel to get there"; "they can also be tv shows and shorts and super shorts as well as old commercials programmed in"; "and clips"; "the tv guide can be for channels not shows"; then the guide was dropped and at once taken back ("no actually a tv guide is great"); "don't forget to include titles there and in the film library that are public domain"; "as well as super super short films"; "in both"; "arrange the film library to score by length".
- Ten channels: 2 Cartoons, 3 Yesterday's Tomorrow, 4 The Late Show, 5 Nature Hour, 6 Space, 7 Travelogue, 8 and 9 the two weather satellites, 10 Test Card, 11 One-Minute Films. 109 films from the Internet Archive, gathered by `tools/channels_build.py` into `movieroom/channels.json`. Each is marked public domain there, or is from the Prelinger Archives or NASA, or (the one-minute films) dates from before 1929. Every address was checked to answer as a video.
- Each channel runs round the clock: tuning in lands part-way through whatever is on, and when a film ends the next begins. Two old commercials from a pool of twenty play after every film on channels 2 to 7.
- The remote is a panel down the right of the room, so the screen stays in view: a number pad (type a channel's number), channel up and down, back ten seconds, play or pause, on ten seconds, GUIDE and the film library. Its little display shows the channel. The channel's number and name flash up on the screen when you tune.
- The guide is drawn on the screen: every channel with its number, name and what kind of thing it shows. A tap on a row tunes to it.
- The film library has two new shelves made from the channels: One-minute films, and From the channels, both shortest first. Kalimba-Score's list of films to score is shortest first too, and includes them.
- Cut by hand after reading the titles: films about hunting, a disaster, youth gangs, a wartime strike, pests, a diet drink, two early erotic films, things still owned (a Jetsons promo, a Kellogg's advertisement, Lost in Space), and three Betty Boop cartoons with caricature, harassment or cruelty in them. Old cartoons are taken only from named series, with known bad episodes left out. Titles and descriptions with words for war, weapons, drugs, drink, tobacco, slurs and the like are dropped by the tool.
- Nobody has watched these 109 through. The choosing was by title, description and what the Archive says of each film.

### A quieter Rooms button, channels that land somewhere new, bigger play keys, and no channel films in the library (Nov 27)

- Request: "i wish the rooms button was less intense and the channels started on random things when you switched back to them from the playlist of possibilities for the self constructed channels including commercials, and i wish the play button etc were bigger", then "the channels should not be in the film archive tho".
- The Rooms button is a small, see-through cream pill with a thin edge, in both rooms. (Earlier the same day it had been made a solid cream button with a heavy edge so it would look the same everywhere; that was too much.)
- Tuning to a channel picks any item of its playlist, commercials included, never the one just seen. A long film is joined part-way through; a short one or a commercial starts at its beginning. When it ends another is picked. The round-the-clock schedule is gone, since going back to a channel found the same film.
- Request: "the viewer shouldn't be able to control where they catch it", "but if they leave the channel after watching, they should be able to catch it again for like 5 minutes", "esp if they watched for longer than 10 seconds", "those rules may be too convoluted tho". One rule was kept: a channel you leave goes on showing the same thing for five minutes, moved along by the time you were away; after that it has moved on. The ten-second condition was left out as it was doubted. Back and on do nothing on a channel, and a line says so.
- Then: "let's say if you watched for more than 5 minutes you should be allowed to pick up where you left off". A channel watched for five minutes or more keeps your exact place in what was on, however long you are away.
- Request: "no click between segments in channels and make the descriptions at the bottom center because they get cut off by the curtains". The click now sounds only when you change channel yourself. The channel's number, name and what is on show at the bottom of the screen in the middle; they were at the top left, under the edge of the curtain.
- Back, play and forward are the largest keys on the remote.
- The "From the channels" shelf is out of the film library, and out of Kalimba-Score's list. The one-minute films stay as a shelf as well as a channel, as those were asked for "in both".

### The room comes up without waiting for every picture (Nov 27)

- Request: "sometimes monster plant doesn't load screen right away anymore".
- The loading screen waited for every picture the game asks for at the start: several hundred, 160 of them decorations that are not needed to draw the room. Decoration pictures are now fetched without being waited for, and the loading screen never waits longer than seven seconds; anything still arriving then shows up when it lands.
- Also true, and not changed: after each update the game loads once, sees it is out of date, and loads again. With many updates in one day that made every visit slow.
- Not measured on a phone.

### Kalimba-Score opens with an introduction the first time (Nov 27)

- Request: "I also want an intro page for kalimba-score saying that most of the films in this collection are early 20th century films often with no recoverable score so with the kalimba-score the viewer can become the live accompanist or write and record the score itself for future permanent viewing. and then note that the kalimba-score is adapted from the kalimbasizer, a pocket thumb synthesizer."
- The page says that in three short paragraphs, with a "begin" button. It shows the first time the instrument is opened on a device, and again from a small ? on the top left corner of the film. (The earlier request was for no opening screen; this is a page of words over the instrument, shown once, not a screen to get past each time.)

### The four drawers after the toys: blankets, curtains, ticket stubs, lost and found (Nov 27)

- Request: "we need 4 drawers because i got rid of toys". Of the ideas offered, the answer on posters was "idk where the posters would go" and on cushions "you can't see front cushions", then: "i like curtains, lost and found, blankets, and ticket stubs".
- The six drawers, left to right: decorations, string lights, blankets, curtains, ticket stubs, lost and found.
- Curtains: red velvet (as painted), midnight blue, forest green, old gold or plum. Nothing is redrawn; the painted red is turned to the other colour, closed, half open and open.
- Ticket stubs: a stub for every film watched to its end, with a count.
- Lost and found: one small thing somebody left behind, a different one each day from a list of 31, with a line about it. Only to look at.
- Blankets wait for their art (six throws for the couch; the art brief is written), so that drawer does not open yet.
- A "tonight's programme" drawer was built first and taken out again when these four were chosen.

### The movie room has no cat toys drawer (Nov 27)

- Request: "the toys are still kind of weird", "maybe forget the toys", "get rid of toys and lets think of other things to put in the other drawers". The drawer is gone from the movie room; the toys are still in the study's cupboard.

### The night sky is behind Kalimba-Score, and upright it stands in from both sides (Nov 27)

- Request: "i love everything so far except the perspective in the kalimbasizer so maybe we need to cut back both sides when its vertical and add the space background like in the rest of the game".
- The instrument's ground is the same sky of constellations as round the rooms, with its blinking stars. Upright, the instrument is a rounded card 88 hundredths of the screen wide, so the sky shows down both edges. Anything the phone leaves uncovered at the top or bottom is sky too, which also deals with the strip that showed black at the bottom. Sideways it still fills the screen.
- With less width, two buttons' words were shortened so they are not cut off: the play button shows only the pause mark while playing, and SAVE reads "none" before any part is recorded.

### Kalimba-Score has a ✕ always in sight, fits every screen, and the lights menu has no dark strip (Nov 27)

- Request, with a second iPhone screenshot: "I think you need to review how the view is handled in a variety of contexts as for instance it looks bad in my phone". The film and the buttons ran off the right edge and the bottom was cut off above a dark strip.
- The right edge: the rows of buttons could not shrink below the width of their words, and the film's frame was counted outside its width. Both are fixed. The layout was then measured at eleven sizes, from a 320 by 568 phone to a 1366 by 768 desktop, upright and sideways, with set up open and closed: nothing runs past an edge at any of them.
- The bottom: from the home screen with the phone upright, an iPhone lays the page out shorter than the screen by the height of the clock bar. The page is now made that much taller so it can be drawn to the bottom, and the instrument's height adds the same amount back. This cannot be seen from a desktop, so it waits on the next screenshot.
- Request: "i also wasn't sure how to leave kalimba-score and freaked out - not asmr". A round ✕ now sits on the top right corner of the film the whole time, and the last button reads LEAVE, close. Both go back to the movie room; with unsaved parts they ask about saving first.
- Request: "the menu for decorations and stuff has a background". The dark strip behind each strand in the string lights menu is gone. (This is a reading of which background was meant.)

### Kalimba-Score always shows the big screen, set up opens over it, and the sideways pads are keys (Nov 27)

- Request: "it was confusing because when the screen is small it looks like a kalimba which isn't good. it should always be big screen AND you have options to set up. For the horizontal, I love but actually lets turn those back into keys -- just like it is but like keys."
- A screenshot came in from an iPhone: the top row of buttons was under the clock and the island, and a dark strip was left at the bottom. The instrument now keeps inside the phone's safe area on every side, with its cream ground filling the screen behind, and its height is taken from the screen itself when the game runs from the home screen. Not yet seen on the phone.
- Inside the game the film is always big, even before one is chosen: the dark screen then says "tap to choose a film". The view with the film small is gone.
- SET UP opens the instrument's options (sound, key, scale, shape, octave, glide, hold, takes) in a strip above the film and closes them again. The film shrinks a little while the strip is open.
- Sideways, each side is now a kalimba turned on its side: a rail down the outer edge and a tine for each note reaching in toward the film, long for the low notes at the bottom and shorter going up. A thumb plucks a tine by touching it and runs through them by sliding; where along the tine it lands still sets the tone. A plucked tine lights and throws a few sparks. The ribbon that followed the thumb and the swish of air went with the pads.

### Movie room decorations: a garland on each shelf unit, the floor piece larger at the left (Nov 27)

- Answer, when asked where decorations should go and how big: "garland across top left and top right unit and decoration on left side a little below the shelving and kinda larger but not huge".
- The garland hangs twice, once along the top of each shelf unit, a little wider than in the study so it spans the unit. The floor piece stands on the floor at the left, just below the left unit, at 1.4 times its size in the study. The screen and the couch are left clear.
- Before this there was one garland along the couch's back and a small floor piece in the front left corner.

### Kalimba-Score's page is fetched afresh with every version (Nov 27)

- Request: "kalimba score is still the same". The live site had the new instrument, but its page was opened by an address with no version in it, so a phone went on showing the copy it had saved. The version is now in that address, and in the address of the soundtrack store the page loads, so each update fetches both again.

### In the movie room the cat comes down to the floor to play (Nov 27)

- Request: "the cat interacts weird with the toys in the movie room and also pops over the couch so it doesn't look natural when they are in front of the couch".
- A toy used to be set down wherever the cat was, so with the cat asleep along the couch's back the toy and the playing cat hung in front of the couch. Now a cat on the couch's back hops down to the floor beside the couch first, on the nearer side, and the toy is set on the floor next to it. It naps there afterwards.
- Popcorn landing only makes a cat on the floor pounce. On the couch's back it just sits up and looks.
- This is a reading of what looked wrong; a screenshot of it happening would confirm it.

### The television channels play, and Rooms is one cream button everywhere (Nov 27)

- Request: "the tv channels say film could not be reached it needs a connection". The room added a refresh mark to every channel's address, which the satellite loops need and the Internet Archive refuses. Only the satellite loops get it now. All six shows and a satellite loop were then played in the room's screen, one after another, in the desktop browser. (When they were added they were only checked as loose files, not through the remote; that is how this was missed.)
- Request: "rooms is invisible in some scenes and cream colored in others. choose one". The Rooms button is the cream button with a dark edge in both rooms. In the study it had been a faint dark pill.

### Goodnight is said at the cat's bed and from the journal; the armchair asks only when someone is in it (Nov 27)

- Request: "make clicking the bed a goodnight situation and then make clicking the journal a goodnight potential too but never the couch", then "well the couch can be good night as well but only if someone is on it".
- By day a tap on the cat's bed, anywhere the cat itself is not, asks "Settle in for the night?". (A tap on the cat still pets the cat.)
- The open journal has a "🌙 Goodnight" button at its bottom right; it closes the journal and the night begins. It is not there at night.
- The armchair asks the same question only while a monster is sitting or napping in it or the cat is on it. Empty, a tap on it does nothing. Before this the armchair always asked, and it was the only place to say goodnight.

### Translations are facing pages, and every page of every book in both rooms was gone over (Nov 27)

- Request: "for books we read; have translations be like, the original language on the left page and the translation on the right. go over every book in the study room. we also want to make sure that every page in every book in both rooms look great and make sense in terms of publishing and reformat as necessary".
- Study: a page with its original words is now two facing pages, the original alone on the left with its language named at the foot, the English alone on the right. Where that would begin on a right page, a printer's flower fills the right page first. Three sayings that had their original and English run together on one page (Swahili, Tagalog, Turkish) are facing pages too. Khichuri's Bengali lines now face their English.
- A read that ends on a left page has the flower on its last right page, so no page is bare.
- The two charms written out as figures (ABRACADABRA, the SATOR square) are set in the middle of the page in even letters.
- Every spread of all 69 reads in the twelve study books was photographed and looked at, and the check that every page fits its paper at phone size passes.
- Movie room: its books used to open as one long paragraph in a box. They now open as a book on two facing pages: a title page (title, author and year, and for the eleven old books "An extract, in the author's own words"), the words a few whole sentences to a page with a new paragraph indented, a page number at the foot, and the flower to close. A sentence too long for a page turns the page at a comma. All 176 pages of the fourteen books fit at phone size. Tap the right page or Next to turn on, the left or Back to go back.
- Not changed: the wording of any read. This pass was about how the pages are laid out.

### Popcorn flies out of the machine and bounces on the floor for 45 seconds; two flavours are trash and gravel (Nov 27)

- Request: "when popcorn is popping i want it to fly out of the machine and bounce of the floor lightly with real popcorn physics and i want it to be for a hot minute".
- Starting the machine sets it popping for 45 seconds: slowly at first, then a rush, then stragglers. Each piece leaves the top of the machine at its own speed and angle, falls under gravity with a little drag, and bounces a few times, each bounce under half the last and kicked a little sideways, tumbling as it goes. It lies on the floor a few seconds and blinks away. Now and then the cat pounces on one. The kinds are still offered after a moment, while it goes on popping. "A hot minute" was taken as 45 seconds; the number is MV_POP_FOR.
- Request: "i want popcorn flavors to be butter, caramel, cheese, trash, and gravel". Seaweed is now Trash popcorn and charcoal is Gravel popcorn. They keep their pictures (the green one and the dark one), and each monster's favourite is as before under the new name.

### Sideways, Kalimba-Score is two thumb pads either side of the film; the metronome sits beside the film (Nov 27)

- Request: "maybe if it's horizontal you can score with something else not a kalimbasizer that works with that hand position but still enables a good view of the movie - right or left handed - an intuitive touch based pad that sparks and reacts and swishes to your touch and movement and notes are kind of intuitively found". Offered one pad or two: "ooh yeah i want two thumbs".
- With the phone sideways and a film chosen, the film is in the middle and a tall pad stands at each side. Up and down a pad is the note, low at the bottom, always in the chosen key and scale; the left pad is the low octave and the right pad the one above. Side to side is the tone, dull to bright (on the plucked sounds). A tap plucks, a held thumb sustains with the sounds that hold, a slide runs through the notes, and a quick move adds a swish of air. Sparks fly from the thumb and a ribbon follows it; the note under the thumb lights.
- The pads use the instrument's own sounds, key and scale, and feed the same recorder, so parts, layering, loop and save work the same. Upright keeps the keys.
- Request: "we also need a metronome". The instrument already had one (CLICK: nine tempos, three loudnesses, heard while you play and never recorded) but it was only in the set up view. CLICK is now one of the buttons under the film, and FILM is back there too: ten buttons in two rows.
- Request: "the synth is pulsing with the metronome which isn't great. also we want to make sure the click track doesn't show up in the recording". The echo and the wobble used to take their time from the click, so notes pulsed on the beat; the click now changes nothing about the sound. The click goes straight to the speaker, past the point the recorder listens at, so it is not in a recording (checked in the code; not yet by ear on a phone).
- The line telling you to turn the phone upright was taken off, since sideways is now a way to play in its own right.

### Kalimba-Score is played with the phone upright (Nov 27)

- Request: "I think we need to switch kalimba-score to a vertical for thumb comfort".
- While it is open it covers the whole screen whichever way the phone is held, and the "turn your phone sideways" screen stays away. Upright, the film is across the top, its bar and eight buttons under it, and two rows of seven keys fill the bottom half where the thumbs are.
- It opens from the sideways game, so a line on its display says to turn the phone upright. Sideways still works as before, with the film on the left. Closing it upright brings back the game's "turn your phone sideways" screen.

### A soundtrack is recorded in parts, with stepping, a bar, a loop and layering (Nov 27)

- Request: "I think you should be able to record in parts and record the parts easily that will assemble into a single recording you can save into a finished movie. I think you should also be able to easily go back or forward when practicing during playback", then "and maybe easily loop something? or multi track lol idk".
- RECORD now records a part from wherever the film is, after the 3, 2, 1 count, until you stop. Parts show orange on a bar under the film. SAVE keeps all the parts as the film's one soundtrack: one entry in Your films, one file to share. Nothing is kept until SAVE. Choosing a film you scored before brings its parts back so you can add to it.
- SAVE lists the parts, each with "take out", and offers "undo changes" (back to what was last saved), "keep working" and "save to my films".
- Moving about: BACK and ON step ten seconds, and dragging along the bar goes anywhere. LOOP: the first tap marks the start of a stretch, the second its end, and the film goes round that stretch until a third tap.
- Layering: where parts cover the same moment they are all heard together, so a second pass over a stretch adds to the first. Parts already recorded are heard while you practise and while you record another.
- The parts are kept side by side, each with its start time, and played in step with the film. They are not melted into one sound file, because a phone has no quick way to do that; to the player it is one soundtrack. Files shared before this still open.
- With the film big there are eight buttons in two rows, so choosing another film moved to the set up view.

### The game's instrument is called Kalimba-Score (Nov 27)

- On what to call the Kalimbasizer inside the game: "Call it kalimba-score, a practical kalimbasizer".
- On the opening picture: "basically same aesthetic but slightly more indicative of what we're doing". The kalimba in it keeps its shape and colours; its sound hole is now a small film reel that turns slowly, and its bar is a clapperboard's striped arm. (A wider movie restyle of the whole instrument was offered first. The answer was none of that, only the opening picture.)
- Then: "Actually, I don't even want an opening screen. I just want to get straight to the kalimba". Opened from the movie room, the instrument now comes up ready to play with no opening screen. The opening screen, with its name and picture, is only seen if the page is opened by itself outside the game.
- Its start screen reads KALIMBA-SCORE with "a practical Kalimbasizer" under it. The kalimba on the movie room's shelf and the page's title carry the new name, and a take saved from it is named kalimba-score. Only the name changed; its look and its buttons are as they were.

### Stand-in pictures and plain word buttons in the movie room carry a fitting emoji (Nov 27)

- Request: "Use relevant emojis anytime crude but images are made" (dictated; read as: where a crude stand-in was drawn or a button is only a word, use an emoji that fits).
- The "Take them down" tile shows a box in place of a plain cross. The remote reads ▶️ Play, ⏸️ Pause and 🎞️ Film library. Your films reads 📤 Share, 🗑️ Remove and 📥 Add a soundtrack someone sent you. The Rooms button already had its door.

### Soundtracks are recorded very small and can be passed to other people as a file (Nov 27)

- Request: "I think the song files need to be really small, really small, and like poor quality is fine if they're dealing with these black and white movies and we need to be able to share them via whatever with other people and then for them to be able to like load it into their own things so that they can like watch the movie with other people's scores if they want easily".
- A film's soundtrack is now recorded in one channel at 12 kilobits a second: about 90 kilobytes a minute, measured at 13 KB for 8 seconds. (It was about 240 kilobytes a minute.) A phone that cannot record that low uses the lowest it can.
- Each soundtrack in Your films has a Share button. It hands one small file (ending .mpscore) to the phone's own share sheet, or saves it as a download where there is no share sheet. The file holds the film it is for, the title, who scored it, the card colour and the sound.
- "Add a soundtrack someone sent you" reads such a file. It is kept beside your own for that film and never replaces it. A file for a film that is not in the collection, or that is not a soundtrack, is turned away with a line saying so. The 40 MB limit covers added ones too.
- The game sends nothing anywhere itself; passing the file on is the player's own doing.

### Decorations and string lights are starting over as a box of separate things (Nov 27)

- Request: "Actually let's start completely over with decorations and string lights", "let's do deep research into everything to make sure there's nothing incidentally stereotypical or offensive but also genuinely adds something to the room", "WHEN WE ARE CONSIDERING DECORATIONS WE SHOULD CONSIDER MORE REASONS TO DECORATE THAN HOLIDAYS ETC". Three shapes were offered and the answer was "Go with your recs".
- The shape: no sets. Each decoration is one recognisable object you can put out with any other, grouped as seasons and weather, milestones and gatherings, and holidays. The research is in `reports/Respectful seasonal and holiday decor.md`.
- Rules taken from it: plants, food, toys and household things may stand on the floor; the central object of a day (the Hanukkah lamp, Kwanzaa's candle holder, the hina dolls) goes on the shelf only, drawn exactly; deities, holy books, altars and offerings are left out; no people, no writing, no cross shapes; nothing is put up by the calendar without the player choosing it.
- The first round is floor objects only: four sheets of sixteen and one sheet of ten light strands, to be drawn. The old thirty sets stay in the game until the new art is in.

### The viewfinder keeps its pictures lined up (Nov 27)

- Request: the frames of the two photographs to line up exactly if possible. On most cards the two prints were cut and mounted a few pixels differently, so lining up the frames doubles the picture more. Both were shown on two cards and the answer was "old one is better". Nothing was changed.

### The remote's channels are old television that plays in the room; the YouTube cameras are gone (Nov 27)

- Request: "remove the youtube ones from the TV and instead find live feeds that will just play in the room as is if possible otherwise find tv shows or something you can put in there", "something that seems tv like i guess as long as it's kind of good", "creative?", "whatever".
- The three YouTube cameras are taken off. The two weather satellite loops stay; they are the only live pictures found that play in a plain screen on every phone.
- Six shows from the Internet Archive are added, each marked public domain there and checked to answer as a video: a 1950s test card (loops; Creative Commons attribution), The Crystal Egg (Tales of Tomorrow, 1951), a Sherlock Holmes episode (1954), a Captain Z-Ro episode about Leonardo da Vinci (1956), a Burns and Allen episode (1950) and You Bet Your Life with Groucho Marx. Reels of old commercials were left out because they advertise cigarettes. Nobody has watched these six through yet.
- The remote's list is headed "Channels".

### The Kalimbasizer shows the film big, lets you play along, counts you in, and keeps soundtracks in Your films (Nov 27)

- Request: "i think the in game kalimbasizer needs fewer keys or something to have a larger screen to watch maybe? or maybe a UI shift, and we need to be able to like play along before we record, i guess, and then get a lead in before it starts recording when it does happen. And then when it records we can elect to add it to our own film library section with a custom title card? ... and still stay low memory? i don't want to kill ppls phones", then "how do we make sure this doesn't kill anyones phone cumulatively overtime". On which to choose, the answer was "Go with your recs" and "make decisions".
- With a film chosen, the film fills the left of the screen and the keys are two rows of seven on the right. VIEW goes back to the whole instrument with the film small.
- PLAY ALONG runs the film with nothing kept. RECORD sends the film to its start, counts 3, 2, 1 over it, then starts the film and the recorder together.
- After a recording you are asked whether to keep it: a title (up to 40 letters) and one of four card colours, then "add to my films" or "throw it away". Nothing is kept unless you say so.
- The movie room's film menu has a last tab, Your films, listing each one with its length and size and a Remove button. Choosing one plays the film with your sound after its title card.
- Phones: a soundtrack is recorded small (about a quarter of a megabyte a minute), there is one a film, and all together may take no more than 40 MB; past that one must be removed first. The films are never stored.
- Request: "the movie title card shouldn't say played by or played on the kalimbasizer, instead it should say scored by and then whatever the player's chosen name is". The keep question now asks for a name too (remembered for next time), and the card reads the title, the film, and "scored by" that name. With no name given the card leaves that part off.
- Request: "I think the title of the movie has to be bigger than anything". On the card the film's own title is the large line; the title you gave your soundtrack and "scored by" sit under it, smaller. The Your films description was also set: "Films that you or a friend scored."
- Then: "No song title, it's just the score", and it should read normally. A soundtrack no longer has a title of its own. The keep question asks only for your name and a card colour; the card reads the film's title with "scored by" your name under it, and Your films lists the film with who scored it.
- On seeing it: "I really dislike the black bar on the keys. Try again". The thick black bar across each row of keys is now a slim cream rail with a thin outline and a small rivet over each key.
- Decided against, for now: saving the notes played and replaying them on the instrument. It would be far smaller, but the instrument has held notes, glides and sound knobs, and a replay that sounded different from what was played could not be checked on a phone from here. The small recording with a hard limit meets the worry without that risk.

### The movie room's drawers run decorations, string lights, cat toys, and their menus are one neat grid (Nov 27)

- Request: "We also want the drawers to be logically organized left to right and within the drawers the menus should be neat with each image tightly managed."
- The first three drawers from the left are decorations, string lights and cat toys, in the order you would dress a room. The other three are empty for now. (The string lights were in the far right drawer and the toys in the second.)
- All three menus are the same grid of equal tiles: a picture held inside a box of one size with its name under it. A decoration shows its floor piece, a strand shows its first bulbs on a dark strip, a toy shows itself. The toys' pictures used to spill over their tiles, and the other two menus were words only.

### The remote says Film library, not Play, when nothing is chosen (Nov 27)

- Request: "on the remote it says 'play' which suggests like turning on the tv and randomly watching something but is actually opening the film library. call that the DVR maybe. or VOD."
- With no film chosen the button reads "Film library" and opens it. With a film chosen it reads Play or Pause, and a second "Film library" button sits beside it. "Film library" was used in place of DVR or VOD because it says what opens; the word can be changed.

### Summer has no maypole (Nov 27)

- Request: "in summer decorations, there's a cross -- get rid of it and repurpose something else". The floor piece was a midsummer maypole, which is a cross. Its picture is removed, and the pot of many-coloured flowers stands there for now.
- A newly drawn beach ball was then asked for, and a request made to start decorations and string lights over; this is the stopgap until then.

### A monster sits a little higher in the bassinet, and a bonk there says bassinet (Nov 27)

- Request: "lift the baby up just a tiny tiny bit in the bassinet". The top of its head is 5 pixels higher than before.
- Request: "when it bonks or does things in there it should refer to bassinet not crate". While the bassinet is out, the line reads "bonked the bassinet". With the bassinet away it is the milk crate again.

### The sky around the room is constellations in small pixels (Nov 27)

- Request: "i would like the blinking background for the empty space around the game to be constellations and smaller and all small pixels so that small amounts of the image aren't just empty and black".
- The stars had been placed across the whole page, so a narrow strip beside the room often had none. Now a sky repeats over the page: at first nine real constellations (Big Dipper, Orion, Cassiopeia, Cygnus, Lyra, Scorpius, Leo, Crux, Corona) as single-pixel stars joined by faint lines, with fainter stars between. Any strip has stars in it.
- Later the same day: "can we make the constellations dimmer -- otherwise amazing". The stars, the lines between them and the blink are all drawn dimmer.
- Then: "i want the actual wallpaper more varied because things repeat horizontally and vertically a lot". The sky is now one wide picture with thirty different constellations, each drawn once. It covers a 1920 by 1200 screen before it repeats.
- Half the constellation stars blink at one pace and half at another. With reduced motion they stay still. The sky is drawn by `tools/sky_build.py`.

### The light knob looks the same at every setting (Nov 27)

- Request: "the lights on and lights off switches are dif tho". With the lights up, the knob had been covered by a differently drawn knob from the accessories sheet; turned down, it was the room's own.
- It is now the room's own knob at every setting. A small dark mark on its dial shows the setting: at the top for up, then right, bottom and left as the lights go down. The mark dims with the room.

### A kalimba stands where the box set was (Nov 27)

- The movie room was redrawn with a small kalimba on the bottom right shelf ("4 looked crazy so I did three": it has three tines). Only the kalimba is taken from that picture and set into the room's base, which it lined up with exactly. Tapping it opens the Kalimbasizer, as tapping the box set's place did.

### In the bassinet only a monster's face shows (Nov 27)

- Request: "The monster in the bassinet is still too near - maybe it should be deep behind the white part but below the lowest arch of the bassinet like just a little face poking up", then "the black line above the cream in the bassinet should be where the monster pops up from".
- A monster in the bassinet is drawn small enough to fit inside the hood, with the top of its head just under the arch, and everything below the dark line along the top of the cream mattress is hidden behind the mattress.

### The couch: seats apart, sizes true, snacks beside (Nov 27)

- Request: "the monsters should be seated a bit further apart and should be relative to their actual sizes, although babies can't go". Seats are 275 apart. A teenager is drawn smaller than a grown monster. Kids, sprouts and seeds stay in the study room.
- On the snacks the first request was for them hidden behind the monster, then: "wait i changed my mind", "if the monsters are separate the popcorn and drinks may not overlap - just don't let them overlap". The bucket and the cup stand side by side to the monster's right, clear of the monster, of each other and of the next monster.
- A tap on a monster that has popcorn, or on its bucket, throws some.
- "the popcorn doesn't pop": on a phone a tap on the machine was over before anything showed. A tap now pops for a little over a second before the kinds are offered, and holding still overflows.
- "the swamp fizz isn't green when it's w the monster": fixed; the room's dimming had been overriding its tint.
- The drinks were named in the request: "honeysuckle tea, cherry soda, beetle brew, and swamp fizz". Swamp fizz is a plain fourth choice ("some people might play on their computers so two taps at once doesn't work").

### Decorations are listed as seasons and holidays, and the lights have a Seasonal choice (Nov 27)

- Request: "for the string lights choose seasonal for the general seasonal choice and then break up the decoration categories into seasonal (spring summer fall winter), and then specific holidays".
- In the cupboard and in the movie room's drawer, decorations come under two headings: Seasons (Spring, Summer, Fall, Winter, which are the First day of spring, Midsummer, Autumn and Winter solstice sets) and Holidays (the other twenty-six).
- The lights' first choice is Seasonal: the strand that goes with whatever is up, and with the time of year when nothing is (pastel in spring, many colours in summer, orange and purple in autumn, gold stars in winter). It is the default, so on an ordinary day the lights are now the season's and no longer warm white.

### The way out reads "Rooms" with a door, and three of the movie room's drawers are in use (Nov 27)

- On a better word than Leave: "Yeah or a door and Rooms -- use a door emoji". Both rooms' button now reads "🚪 Rooms".
- "Decorations go in a drawer. Cat toys in another. String lights in another. Then let's brainstorm the other 4." The room has six drawers, as was then noticed, so three are still empty.
  - Left-hand unit's drawer, decorations: choose an occasion and its garland hangs across the back of the couch and its floor piece stands at the left end of the rug. The screen is never covered.
  - First drawer under the screen, cat toys: choose one and the cat wakes and plays with it, in the same poses as in the study room.
  - Right-hand unit's drawer, string lights: one of the six strands along the top of the wall, behind the plants, twinkling.
- What is up in the movie room is kept with the save, separately from the study room's.

### String lights have their own list in the cupboard (Nov 27)

- Request: "string lights should be a separate menu in the cabinet".
- The cupboard now asks: Cat toys, Decorations, String lights. The String lights list has take down or hang, turn off or on, and the strand: Follow the decorations (the default), or one of the six to keep up whatever the occasion. The Decorations list no longer mentions the lights.

### A monster sits up in the bassinet's hood, and further back in the armchair (Nov 27)

- Request: "I would like monster plants in the bassinet to look like they are further back and in the bassinet to maybe up a little more but also smaller rn it looks tucked behind the wicker front", then "in the bassinet, the monster plant should be in or behind the cream part not the crate part".
- In the bassinet a monster's pot now stands at the top of the front rail (it had been 26 pixels down behind it), so the monster sits in the cream hood, and it is drawn 14 percent smaller to fit inside the hood.
- "I would like the monster plant to look a little further back into the chair rn now it looks on the edge." In the armchair a monster sits 13 pixels higher and a little smaller. The cat's place on the chair moves back with it.

### Live cameras play in the room's own screen (Nov 27)

- Request: "Can you not figure out a way to kind of incorporate the youtube ones into the screen w/o a popup?"
- YouTube's player may not be under 200 pixels either way and nothing may be drawn over it; on a phone the room's screen is smaller than that. So the room leans in: the curtains open, the room is enlarged about the middle of its screen in four steps until the screen nearly fills the view, and the player is set in the screen at its real size with nothing over it. Back steps the room out again. On a phone held sideways the player comes out about 596 by 335.

### Popcorn and soda are things to play with (Nov 27)

- Request: "I don't like this 'popcorn for the couch' and 'cherry soda for the couch' and then they're placed randomly -- let's think of a more fun use for these". Five ideas were offered and the answer was "I like all of the popcorn and soda options".
- Pop it yourself: hold the popcorn machine and kernels pop while you hold. After about three seconds it overflows, kernels spill to the floor and the cat wakes for them. Let go, or just tap, and you choose the kind.
- Hand it to someone: with one monster on the couch it goes straight to it; with more, you tap the one it is for. The bucket stands to its right and the cup to its left. Each monster has a favourite popcorn that follows its nature (sweet: caramel; spooky: charcoal; tidy: butter; wiggly: cheese; in between: seaweed). Given its favourite it hops and the game says it loves it. The favourite is not written in the journal yet.
- Throw it at the screen: tap a bucket on the couch and kernels arc up, bounce off the screen and drop behind the couch. One goes astray toward the cat, which pounces.
- Soda burps: a monster with a soda lets a bubble go every five to ten seconds, the colour of its soda. A fourth choice, swamp fizz, is two taps at once.
- Intermission: halfway through a film longer than fifteen minutes the curtains close and the lights come up for a minute. A tap on the screen or Play goes on sooner.
- The monsters now sit on the couch from the moment you come in, so there is someone to hand things to before a film starts.

### The Kalimbasizer is in the movie room, and you can score a film with it (Nov 27)

- Request: "I think I'd like to replace the books with the kalimbasizer, where it has the option to track old public domain silents and shorts", "i mean the lotr boxset not the books", "and maybe it has the option to upload somewhere accessible that could be saved for the movie room? idk", then "I do like a monster-plant custom version of kalimbasizer".
- The game has its own copy of the Kalimbasizer (kalimba.html, copied from okaypants.github.io/Phone-Game on Nov 27; changes there do not reach it). It opens from the box set's place on the bottom right shelf.
- Added to the copy: a film strip under the buttons. FILM chooses one of the movie room's films; SCORE IT starts the film and the recorder together and stops them together; what you played is kept on the device as that film's soundtrack (js/scores.js). DONE goes back to the room. Its own REC and TAKES work as before.
- In the movie room the receiver now steps through the film's own sound, your soundtrack (only when that film has one) and off. Your soundtrack starts, pauses and stops with the film and is kept in step with it.
- Nothing is uploaded anywhere: the game has no server. A take can still be saved as a file from TAKES.
- The box set's three books moved into the row of film books. The shelf's picture still shows the box set, not a kalimba; that needs a small redraw.

### The movie room's screen stays black until something is chosen (Nov 27)

- Request: "when the screen opens by tapping IT shouldn't automatically play anything it should be black until you select".
- Opening the curtains loads nothing. With nothing chosen, Play on the remote opens the film menu.

### The crystal ball's prophecy comes last (Nov 27)

- Request: "The crystal pacing is still off namely the prediction timing, it should come after everything".
- The prophecy is now spoken 5.7 seconds after the tap: after the eight clouds have cleared and the things have settled. The cat's eyes are still lit when it comes and stay lit until its words have gone.

### The radio starts on the real radio, and its button says RADIO (Nov 27)

- Request: "In the radio, i want the radio to be the default (as radio not world)".
- The band of real stations is what you get first, and its button reads RADIO where it read WORLD. The Crates are still there; once you choose them yourself the radio remembers and comes back to them. A choice of the Crates saved before today is not kept, since it was only the old default.

### The crystal ball's order, second version (Nov 27)

- Request: "i want the crystal ball to cloud then after a couple clouds the cat's eyes to glow then after a couple beats the stuff to bounce and THEN the prophecy and after its all done his eyes will go back to normal".
- The ball clouds eight times, one cloud every 550 ms (a little slower than before, so the order can be seen). After two clouds the cat's eyes light. About a second later the things lift and bob (still at most once a minute). About a second after that the prophecy is spoken. The things settle. The eyes stay lit until the prophecy's words have gone, and only then go back to normal.

### The remote opens play and live channels (Nov 27)

- Request: "the remote can maybe change to a streaming live tv that you find", then "Let's build the remote".
- The remote opens a small panel: Play or Pause, and five live channels found to be lawful to show (research_notes/movieroom/live_streams.md):
  - two NOAA weather-satellite pictures (the Pacific Northwest, and North America), public-domain video files renewed every few minutes. They play on the room's own screen like a film, round and round, and are fetched afresh every twenty minutes. They are near-live loops of the last few hours, not live video.
  - NASA's Earth view from the space station, NASA's space station cameras, and the Geological Survey's Kīlauea volcano camera. These are public domain but only given out through YouTube's player, and YouTube does not allow anything to be drawn over its player, so they open as a close-up: the player alone, large, with a Back button. Their addresses change when the owner restarts a stream and will need correcting now and then.
- Left out on purpose: news channels, and animal cams that can show predation.

### Taking the decorations down is at the top of the list (Nov 27)

- Request: "I need the option to remove decorations". The button was there but was the last of thirty-one in the cupboard's Decorations list, below the fold. "Take the decorations down" and "Take the string lights down" now come first.

### The game checks that it is the newest copy (Nov 27)

- From the phone, hours after the changes were published: "the light switch still isnt working in the movie room", "None of the new microactions work such as the drinks ... or the receiver as the volume", "the timing on the crystal ball is also bad". On the published site, tested the same day, all of these worked. The phone was running a saved older copy of the game's scripts.
- The page and every script it loads now carry a version stamp (tools/stamp.py, run before each push; WORKING.md says so). When the game starts it reads version.txt fresh, and if that differs from the page's own stamp the page reloads itself at a new address, which fetches the newest copy.
- The first time, one refresh by hand is still needed, because the copy on the phone does not have the check yet.
- Also listed was "the remote as a tv switcher". That was never built: live TV is still at the research stage.

### The movie room's light knob is easier to hit, and the wall lamps work too (Nov 27)

- The knob's picture is small; on a phone it was about a quarter of an inch across. Its tap area is now more than twice as wide and tall, and a tap on either wall lamp steps the lights the same way.

### The movie room's lit lamps and closed curtains come from the refined set too (Nov 27)

- The refined room came in with its wall lamps lit and with its curtains closed. The lit lamps, with their glow on the wallpaper, and the closed curtains are cut from those and replace the pieces borrowed from the earlier picture, so everything in the room is in the same crisp style. The closed picture lined up with the base exactly; the lit one sat a pixel higher and was cut to match.

### The movie room has its refined picture (Nov 27)

- Request: "the movie room image can be refined. For instance, the cup stack looks weird, the popcorn bucket stack is weird, and the popcorn maker thing is not very 32 bit (actually a lot of it is really smooth); and the sconces are pre-lit." After three rounds of redrawing the new picture was approved ("Nice"; of its buckets, "the popcorn buckets are perfect").
- The new base has crisper pixels throughout, a redrawn popcorn machine, a pull-down cup dispenser with one cup under it in place of the cup stack, plain red ties on the curtains in place of the gold tassels, and wall lamps that are off.
- It lined up exactly with the old picture, so the closed curtains from the old set are still used. The wall lamps lit are cut from the old picture and laid over the new one while the room's lights are right up; turned down, the lamps are off as drawn.
- The film's place on the screen and the tap spot for the cups were re-measured.

### The string lights are always lit, and a tap turns them off (Nov 27)

- Request: "I want the string lights to always be lit up and twinkles here and there or you can turn them off i guess if you click them".
- They are lit day and night now (they had been dark by day). Two bulbs at a time go dark for a moment, a little less often than before. A tap on the strand between the two hanging plants turns the lights off, and the strand hangs dark; another tap lights them again. Taking the strand down altogether is still in the cupboard.

### The first room is called the study room, and the movie room's curtains draw like its curtains (Nov 27)

- Request: "Should we have the curtains animated like in the plant room? Which we'll actually call the study room".
- The rooms screen now reads "The study room" where it read "The plant room" (that name had not come from a request).
- The movie room's curtains no longer jump through three pictures. The picture of the closed curtains is uncovered from each side toward the middle in twelve whole steps, and covered again the same way to open, as the study room's are. The halfway picture is no longer used.

### Movie room: the gold knob is the lights and the receiver is the sound (Nov 27)

- Request: "Maybe the far right gold knob can control lighting (I'd like to be able to turn the room way down during a movie) and the receiver can do audio".
- The gold knob steps the room's light down: up, low, lower, nearly out, then up again. While a film is playing the room is never brighter than low, as before, and the knob can take it much lower. Everything but the screen dims.
- The receiver turns the film's sound off and on.
- Tonight's film, which the receiver used to start, is now a button at the top of the film menu.
- The watchers' dark shapes are a little darker, so they stay darker than the room at its lowest light.

### The window garland and the floor decoration go dark with the room (Nov 27)

- With a screenshot of the room at night with the lamps off: "The lighting is a little off" (and on Nov 26: "the lighting for the garland in the window is pretty bad along with some added items"). The window's garland and the harvest basket on the floor stood at full daytime brightness in a dark room.
- The cause: each thing takes its light from the room's picture at its own feet, now against daytime. The garland's feet are in the window, which is sky and reads as full light at night; the basket's are in a corner that is nearly black by day, where the reading is meaningless. The garland now reads the wall under the sill and the floor piece reads the floor just to its right.
- The string lights stay bright in the dark on purpose: they are lit.

### The crystal ball goes in order: swirl, eyes, float, prophecy (Nov 27)

- Request: "I would like the pacing for the crystal ball to go: click > swirling > cats eyes a little after swirling starts -> items float > prophecy".
- The tap starts the swirl. The cat's eyes light 0.6 seconds later. The things begin to lift 1.3 seconds after the tap, when it is their turn (still at most once a minute). The prophecy is spoken 2.5 seconds after the tap. Eyes and floating last until a little after the prophecy has appeared.

### The movie room's books about film have their real pages (Nov 27)

- Eleven old books, each with three to five pages copied word for word from the book (movieroom/books.json, from research_notes/movieroom/film_book_pages.json, where every page is checked against its source). Nine are from Project Gutenberg's text; three (Croy, Lang and West, and Sudzuky's "Cinema in Japan") are from Internet Archive scans corrected against the page pictures.
- They are: Animated Cartoons (Lutz), How Motion Pictures Are Made (Croy), The Art of the Moving Picture (Lindsay), Breaking Into the Movies (Emerson and Loos), When the Movies Were Young (Arvidson), Musical Accompaniment of Moving Pictures (Lang and West), The Moving Picture Girls (Hope), Java: Facts and Fancies on a wayang night (de Wit), Moving Pictures on Méliès's tricks (Talbot), Screen Acting (Mae Marsh), and "Cinema in Japan" on the benshi (Sudzuky).
- Left out: Lafcadio Hearn's magic-lantern ghost play, which has a beheading and a god who eats girls. Merton of the Movies was passed over for The Moving Picture Girls because its opening has an offensive villain.

### Everything on the movie room's shelves does something, and films play with sound (Nov 27)

- Request: "I want sound on movies etc if available - I want to work on all the stuff in the shelves they should work".
- Sound is on when you come in. The gold plate still turns it off and on. The music on these copies was added by whoever uploaded them and is not known to be free to use; sound was chosen knowing that.
- Popcorn machine and the stack of buckets: five kinds of popcorn (butter, caramel, cheese, seaweed, charcoal). The machine pops, a bucket lands on the couch, and every monster old enough to eat is a little fuller.
- Soda fountain and the cups: three sodas, named cherry, blueberry and lemon (names that did not come from a request). The tap pours, a cup lands on the couch, and nobody in the room is thirsty.
- 3D glasses: they turn the film amber, blue or rose and then plain again, as silent films were often tinted. This idea did not come from a request; they are not real 3D.
- Box set: three small books read a page at a time (js/moviebooks.js): the old stories behind The Lord of the Rings, a first book of Elvish, and how the films were made. Written for the game in plain words, with single Elvish words only and nothing quoted from Tolkien or the films.
- Row of books: opens the books about film. Their real passages are being copied out from the old books; until they arrive it says so.
- Flavours do not change a monster's nature, only fill it up. That question is still to be decided.

### The screen opens and closes the curtains; the remote runs the film (Nov 27)

- Request: "you can open the curtains but I think you should be able to close them too by clicking the screen and only control playback with the remote".
- A tap on the curtains or the screen opens or closes the curtains and does nothing else; closing them pauses the film where it is. The remote starts and pauses the film, and opens the curtains first if they are closed. Choosing a film from the menu still opens the curtains and starts it.

### The string lights can be taken down (Nov 27)

- Request: "we also need to be able to turn off the decorations". The occasion's decorations already had "Take them down" in the cupboard's Decorations list; the string lights, new today, had no way off.
- The same list now ends with "Take the string lights down", which becomes "Hang the string lights" once they are down. The choice is kept with the save.

### Movie room: one film menu, smaller watchers, sound on the gold plate (Nov 27)

- Request: "the plant needs to be smaller so the screen is less obscured, we need audio control (prob the gold box) and we need to work out what all the objects do a bit better. since the books etc don't work and the movie clicking is a bit random maybe we need all those movie clicks to lead to the same menu".
- One menu. The film cans, the reels, the tapes and the discs all open the same list now, with all six collections as buttons along the top. It opens on the collection you last looked at.
- Smaller watchers. The monsters on the couch are about two thirds the size they were, so only the tops of their heads reach the bottom of the screen.
- Sound. The gold plate on the right-hand wall turns the film's sound on and off, and its dial shows turned up while sound is on. Sound starts off each time you come in, because the music on these copies was added by whoever uploaded them and is not known to be free to use. The control was asked for knowing the films had been muted.
- What each thing does now: curtains or remote start and pause; the film things open the menu; the amplifier puts on tonight's film; the gold plate is sound; the cat can be woken and petted; Leave leaves. Still doing nothing: the books, the box set, the popcorn machine, the soda fountain, the cups, the buckets and the 3D glasses.
- Also suggested: "the remote can maybe change to a streaming live tv that you find". Not built; what can be streamed lawfully needs looking into first.

### The cat's eyes glow green every time the crystal ball is used (Nov 27)

- Request: "the cat's eyes are supposed to turn green anytime i do the crystal ball".
- Before, the eyes glowed at most once a minute, with the floating, and only if the cat happened to be sitting up. Now, every time the ball is used and for as long as its vision lasts, the cat sits up with its eyes glowing, whatever it was doing (asleep, loafing, walking), and then goes back to it. Only the things floating still wait a minute between times.

### A scorched monster no longer gets brown rings round its eyes and mouth (Nov 27)

- Request: "The baby is blurry", then "I think it was turning grey", then "for some reason the baby only looks weird in the bassinet on my phone and it takes a little bit being in there". The screenshot, enlarged, showed brown rings round the baby's eyes and mouth and a brown fringe inside its outline.
- The cause: the bassinet stands right under the floor lamp. A monster that is not a sun-lover gets too warm right under a lamp after a while, and its edges toast brown. The toasting was worked out from every dark pixel, and a baby's eyes and mouth are dark pixels in its drawing, so each got a brown ring. Now only the dark outline that touches the outside counts, so the toasting stays at the edges.
- Not changed: the lamp still scorches a baby left in the bassinet with the lamp on. Whether it should is still to be decided.

### String lights run along the top of the wall (Nov 27)

- Request, Nov 26: "we could have string lights all the way across the top very small"; asked whether to rebalance the garland or go across, "Across". The art sheet has six strands, each drawn lit and dark.
- One strand runs the width of the room just under the ceiling, behind the hanging plants. The garland no longer hangs on the right-hand wall; the occasion's garland stays in the window.
- These choices did not come from a request and are not yet confirmed: warm white on ordinary days and another strand while the room is decorated (lanterns for the East Asian festivals and Diwali, multicolour for Christmas and birthdays, orange and purple for autumn and Halloween, pastel for spring, gold stars for New Year, Eid, Hanukkah and Advent); lit at dusk and night, dark by day; while lit, three bulbs at a time go dark for a moment as a twinkle, and with reduced motion they hold still. They do not add light to the room.

### The viewfinder's window sits on the photograph (Nov 26)

- Request: "Now the viewfinder just looks like half of a cropped picture poorly cropped and the images clearly aren't layered actually", with two screenshots: the De la Rue moon card showing the printed middle of the card with the moon cut off at the edge, and the Campbell moon card with strips of mount and its caption.
- The cause: the window was placed by rule about the middle of each half of the card, and on cards whose photographs are not centred it landed off the photograph. Three earlier tries at finding the photograph by rule each fixed some cards and spoiled others.
- Now a pixel counts as picture if it is not the mount's colour or has detail, and only where the other photograph agrees; the window is the unbroken run of columns and rows that are mostly picture (tools/viewer_build.py). Eleven cards where that still missed have their photograph's place set by eye (`BY_EYE`). All 65 were checked on contact sheets.
- The second photograph lies over the first at 50 percent again. At 30 percent, tried the same day, the layering could not be seen at all.

### In the movie room only the monsters sit on the couch; the cat has its own places (Nov 26)

- Request: "Maybe it's just your monster(s)", and "The cat can come in that room and sleep and interact on the floor or in the back of the couch", "On the back".
- Only the monsters are dark shapes on the couch now. The cat is itself, in its own colours, asleep in one of three places each time you come in: along the top of the couch back, or on the floor at either end of the rug. A tap wakes it and it sits up; a tap while it sits is a pet; left alone for twelve seconds it goes back to sleep.

### The viewfinder's picture is smaller and its second photograph fainter (Nov 26)

- Request: "The images in the viewer are still weirdly zoomed", "And I think they can be offset slightly less".
- The look-through picture no longer fills the screen (it is about four fifths of the height it was), and more plain mount is trimmed from its edges. The second photograph lies over the first at 30 percent, down from 50, so the doubling of near and far things is fainter. It is not certain this is what was meant by "zoomed"; more detail may be needed.

### Three stranger collections join the movie room (Nov 26)

- Request: "unusual things like really old film of things swimming ... vibey". From the research in research_notes/movieroom/strange_collections.md, three collections are added, sixteen films in all, each loaded in the game to confirm it plays:
  - Things that swim (the stack of film cans): Jean Painlevé's 1929 crab film, a hand-coloured undersea fairy film, pearl divers in Japan in 1922, and two short films of nothing but waves.
  - Small lives (also in the film cans): flowers in 1912 colour, Starevich's insect puppets, a butterfly film and tulips.
  - Colour before colour (with the reels): hand-coloured serpentine dances, A Trip to Jupiter, and Venice in 1912 colour.
- A shelf can now hold more than one collection; the others show as buttons at the top of its list. The collection names come from the research or were made up for the game.
- Left out for now: everything that flickers or strobes (the abstract films), heavy files, anything from 1931 on from outside the United States, and films the research flagged for content. Jean Painlevé's later films, the Yo La Tengo score named as a favourite, and Len Lye are still under copyright or uncertain.
- None of these has been watched all the way through yet.

### The monsters and the cat watch from the couch; the amplifier puts on tonight's film (Nov 26)

- On ways of watching: "U do u". So these were chosen, and they can be changed.
- The watchers. Request: "when they sit down to watch, you see them from the backside a little bit kind of like MST3K". While the curtains are open, each monster that is a kid or older, and the cat, sit on the couch as dark shapes against the screen, hidden from the middle down by the couch back. Each monster's own picture is used, filled in dark, since a dark shape looks the same from behind. Seeds and sprouts stay in the plant room.
- Tonight's film. A tap on the amplifier puts on one film from the collection, the same all day and a different one tomorrow.
- Seen. A film watched to its end is remembered on the device and marked "seen" in its list.

### The movie room has a collection of sixteen films on three shelves (Nov 26)

- Request: "a movie collection with reels, vhs, and bluray". Tapping the film cans or reels, the tapes, or the discs on the left-hand shelving opens that shelf's list; choosing a film closes the curtains on whatever is showing and opens them on the new one. The remote on the right starts and pauses, like a tap on the screen.
- Reels, "Magic lantern": six trick films and fairy stories (Méliès, Chomón, the 1903 Alice in Wonderland). Tapes, "Paper, puppets and ink": six early cartoons and puppet films from Japan, Russia, Germany, America and France. Discs, "Slapstick matinee": three Keaton shorts and a Chaplin. The shelf names were made up for the game.
- All sixteen were published before 1931, so they are public domain in the United States, and each one's Internet Archive copy was loaded in the game to confirm it plays. They are silent films and play muted. None has been watched all the way through yet.
- On what to add next: "super cool collections to watch - weird interesting fascinating to someone like me, a film nerd from the start of film to now internationally but esp the 20th century", "unusual things like really old film of things swimming ... vibey", "old opera or ballet whatever". Also named as favourites: the Criterion set of Jean Painlevé's science films with Yo La Tengo's music, Len Lye, and old home movies. Research for these is in research_notes/movieroom/strange_collections.md when it returns.

### The moon dial shows the moon lit on the same side as the window's moon (Nov 26)

- Request: "the moon in the window should match the moon in the spinning thing".
- The window's moon is the true one: lit on the right while it grows, on the left while it shrinks. The dial's five faces had been handed out without regard to side, so the two could disagree (a growing crescent showed lit on the left on the dial).
- Each face is now used for the side it is drawn lit on, and the quarter and gibbous faces have mirror images for the growing half of the month (obj_moon3w.png, obj_moon4w.png: the same drawings flipped). At new moon the window shows no moon and the dial shows its thinnest crescent, since it has no empty face.

### The crystal ball casts a spell, at most once a minute (Nov 26)

- Request: "maybe whenever we use the crystal ball, his eyes turn green and things float, but only once every like minute".
- When the ball is used, and no more than once a minute, for as long as its vision lasts: the cat's eyes glow green, the things in the room lift a few pixels and bob, and a few green motes drift up. Then everything settles.
- The eyes glow only if the cat is sitting up, because the glowing pose is a sitting one. Asleep or walking, the cat does not change. The glowing pose is cut to the sitting pose's height so the cat does not grow.
- The things lift only about five pixels: each is drawn again a little higher over the room's picture, so a higher lift would show the thing twice.

### The moon plates have room round the moon (Nov 26)

- Request: "i wish the moon in the photos in the moon thing had a little more room to breathe - the borders are touching parts". Each of the 28 engravings is cut with a wider margin of paper. A few plates still sit close to one edge, where the circle was found a little off centre.

### The viewfinder shows the whole photograph, for real this time (Nov 26)

- Request: "the image in the viewfinder in the other room is still zoomed in weird". The earlier fix made the frame take the picture's shape, but the picture itself was still only the middle of each half of the card, so heads, feet and the edges of the moon were cut off.
- Each card's window is now opened to the full photograph: as wide as the distance between the card's two photographs, the card's full height, with plain mount trimmed off the edges (tools/viewer_build.py, `whole`). The two photographs still line up as before.
- Some cards now show a strip of mount or their printed caption at the edge. That is the cost of never cutting the photograph.

### Each room has a Leave button that opens a screen of rooms (Nov 26)

- Request: "Maybe somewhere in each room there's a leave button basically and you can then choose a room from a screen". This is the way into the movie room, so no door has to be fitted into the plant room's wall.
- A Leave button sits at the top left of each room. It opens "Where would you like to go?" with a picture of each room; the room you are in is marked "(you are here)". The rooms are named The plant room and The movie room (working names; no names have been given yet). Leaving the movie room pauses the film, and going to the plant room stops it.
- The movie room no longer opens from the debug drawer.
- The art sheet of 24 accessories is cut into movieroom/acc_*.png (tools/movieroom_cut.py): the popping machine, five popcorn flavours, three taps pouring and three cups, a film can, a tape, a disc, the three box-set cases, 3D glasses, the remote, two dimmers, an open book, the amplifier and a door shut and open. None are used in the room yet.
- On films: "for films as we choose them consider that many movies have fallen into public domain before their time". A second research pass on those films is in research_notes/movieroom/lapsed_films.md when it returns.

### The movie room uses the second set of three pictures (Nov 26)

- A new matching set came in: curtains closed, halfway and open. The screen is a little taller, and the buckets on the bottom right shelf stand empty. The room is rebuilt from this set, with the closed and halfway curtains set into the new open picture as before.
- The new open picture has gold tasselled tie-backs. The earlier closed picture drew the comment "I hate the gold ropes", so these are flagged and may be swapped.

### The movie room's first version: the screen, the curtains and one film (Nov 26)

- Built to try the screen before anything else. The room's picture lies over a film that plays behind its see-through screen (js/movieroom.js, tools/movieroom_build.py). The curtains are closed when you come in; tap them and they open in two steps and the film starts; tap again to pause; when the film ends they close. While a film plays the room dims.
- One film so far, A Trip to the Moon (Georges Méliès, 1902), streamed from the Internet Archive, so it needs a connection. It plays muted, because the music on that copy is not known to be free to use.
- For now the room opens only from the debug drawer ("Movie room"). The door from the main room, the popcorn, the soda, the film collection, the books and the watchers on the couch are not built; their art is being made.
- Channels and films researched (research_notes/movieroom/channels.md) and books about film (film_books.md). The row of books will be those books. The box set, as agreed ("k"), is three small books: the old stories behind The Lord of the Rings (real public-domain passages), an Elvish language book ("can we have like an elvish language book"), and how the films were made. They are written in the game's own words with single Elvish words only; none of Tolkien's own text, and nothing from the films.

### A movie room is planned: what has been settled so far (Nov 26)

Nothing is built yet. The room's pictures are in art_src/movieroom/ (open, and the curtains closed and halfway, cut to set into the open picture). Research is in research_notes/movieroom/.

- Request: "it's time to start making other rooms beginning with a movie room where you can actually watch public domain films - like a home theater with a big screen you're facing". The watchers are seen from behind, "kind of like MST3K".
- The screen sits in built-in shelving. The first request was "cool things to touch", then: "maybe we skip any interactive things like that and make all the microinteractions related to viewing". So no telephone, guests or game controller.
- The table lamp is out ("the lamp also doesn't make a lot of sense"): wall sconces and a wall dimmer instead. The projector is out; in its place "a movie collection with reels, vhs, and bluray".
- The curtains are closed until a film starts (as requested: "closed by default until you start watching"). The gold rope tie-backs on the closed curtains were hated, so the closed frame has none.
- "Obviously drinks are for watering, popcorn is a snack and maybe there are different flavors kind of like the different foods in the other room."
- The row of books on the bottom left shelf are books about film to read ("row of books are books"). The three-film box set on the bottom right is "maybe just full of lord of the rings and tolkien knowledge". It is drawn with no title or logo.
- Not yet settled: whether flavours and films nudge a monster's nature, which channels to start with, and how you get into the room.

### The cat is a white long-haired cat, after the one in the film House (Nov 26)

- Request: "now lets make the cat from house". The cat's sheet was redrawn pose for pose as a fluffy white long-haired cat with green eyes, from a numbered sample sheet of the 25 poses the orange cat had.
- The 26 poses are cut from the art sheet (tools/house_cat_cut.py, into house_cat/) at the orange cat's size, so the white cat does everything the orange cat did. `CAT_DIR='old_cat'` in js/cat.js brings the orange cat back; its pictures are all kept.
- The white cat's petted poses have no back-scratcher drawn in. A 26th pose, sitting with glowing green eyes, is cut and kept but not yet used in the room.
- The cat's pictures. Request: "I guess we need to change his pictures too", then "i want the photos of him to be good though like maybe a portrait painting and one of him just in the room somewhere, maybe a screenshot for both". The bookcase frame is now a close portrait from the sitting pose (it still blinks, and its eyes still glow now and then). The small frame on the wall is a snapshot of the cat on the armchair, cut from a screenshot of the game (tools/house_pictures.py).
- Not changed yet: the orange cat face on the fridge magnet, and the cat's name.

### The top shelf's edge under the fossil is back (Nov 26)

- Request: "the shelf is kind of messed up", "under the fossil".
- When the wallpaper's dots were repainted on Nov 25, the top edge of the upper wall shelf, from its left end to the drum machine, was painted over with wallpaper blue. Those pixels are put back from the room picture as it was before the repaint. Nothing else in the picture changed.
- The wall garland's mask was rebuilt from the repaired picture.

### Lamps show by day when the curtains are shut (Nov 26)

- Request: "When I turn on lights during the day and with blinds closed it doesn't seem to impact anything. They turn on but don't change anything".
- By day a lamp added no light at all, and shut curtains only dimmed the room a touch, so switching a lamp on changed nothing but its shade. Now shut curtains dim the daytime room clearly, and a lamp that is on brings its part of the room back to warm full colour, the same way lamps work at night.
- With the curtains open by day a lamp still only lights its own shade, because the room is already in full daylight.

### The ceiling trim is gone and the room shows a little larger (Nov 26)

- Request: "Can we zoom the room slightly and get rid of the upper border".
- The top 36 rows of the room's picture, the cream trim with its dark line, are no longer shown. The room is sized to fill the screen without them, so on a phone it comes out about 4% larger and the dark ends are narrower. Nothing else is cut: the wall starts where the trim ended.
- The corner buttons, the captions and the full-screen pages (journal, tarot and the rest) start below the cut, so none of them lose their top edge. The room's picture file is unchanged.

### The dark ends of a wide screen are night sky (Nov 26)

- Request: "the black bars around the sides that I was talking about, maybe we can put the little glimmering dots kind of like on the opening screen, so it looks like space or something back there".
- The page behind the room has the opening screen's small cream and purple stars, spread evenly, some of them twinkling. Whatever shows past the room's edges, at the sides on a phone or above and below on a squarer screen, is that sky. They hold still with reduced motion.
- This follows two tries that were undone the same day (the room carried on past its edges, then a dotted wallpaper).

### A second garland hangs on the right-hand wall (Nov 26)

- Request: "I thought we were putting garland on the right side of the room? But it also has to look cute, like not cover everything, I guess and we can always make some more garland if something else seems like appropriate for the occasion".
- The set's garland hangs a second time on the bare wall above the right-hand shelves, just under the ceiling trim. It is drawn only where that wall is bare wallpaper (decor/wallmask.png), so a long one tucks behind the shell and the sampler and nothing is covered. Its bulbs blink together with the window's.
- It is the same picture as the window garland for now. A different garland for the wall on some occasions would need new drawings.

### Only real lights blink on a garland (Nov 26)

- Request: "Make it so that only actual lights light up up as far as the garland flags, like don't turn weird things into lights."
- The blink used to dim anything pale in the top half of a garland, which caught birthday flags, the cut-paper banners, flower petals, lantern bands and the harvest corn. Now only the small round bulbs on the cord blink, and on the Christmas garland its coloured bulbs. A garland with no bulbs (birthday, harvest, Day of the Dead, Kwanzaa, solstice, Advent) does not blink at all.

### Looking through the viewer layers the card's two photographs (Nov 26)

- Request: "Can we make it look kind of 3d". A look-around view that shifts when you tilt the phone was offered. The answer was "I want to layer".
- The right photograph is laid over the left at half strength. Whatever the two were lined up on is sharp, and nearer and farther things double a little.
- An earlier layering trial ghosted badly because the line-up was wrong on most cards: the search for where the right photograph sits stopped about 40 pixels short. The search is wider now and all 65 cards were lined up again (tools/viewer_build.py).

### Looking through the viewer shows the whole photograph (Nov 26)

- Request: "The stereo image doesn't look very good for the viewfinder images when they're combined" and "It's just arbitrarily zoomed in".
- The view took one photograph from the card, cut off its top and bottom and blew it up about four times to fill a double-lens shape. Now the whole photograph shows, in its own shape, in a plain dark frame as tall as the screen allows. The double-lens outline is gone, because a photograph that is taller than it is wide cannot fill it without being cut.

### The floor piece is on the floor; two tries at filling a wide screen's ends, both undone (Nov 26)

- Request: "Would it be easy to expand the width of the room to full width, cause it's gonna cut off on my phone or, if that's too much we could put a little background wallpaper on those black ends?"
- Making the room itself wider would mean new art at both ends and moving everything in it. The first try was strips that carried the room's wall, trim, panelling and floor on past its edges. Answer: "No I hate the extension I would rather have a wallpaper". Those are gone. A dark wallpaper of the room's own dots was then put round the room. Answer: "Just kidding it looks bad". That is gone too. The ends are plain dark again, as they were, and the question of a phone's wider screen is open.
- "i'm curious why the big decoration that's supposed to be on the floor is on the crate every time. which won't work if there's a baby there, obviously". It stood on the crate because that is where the pumpkin always stood, and only moved to the floor while the bassinet was out. The floor piece, the pumpkin and the tree now always stand on the floor in the front left corner.
- "I feel like the right side is a little barren of decoration, so I could use tips there": not built. Ideas were given and a question asked.

### The Crates say what you are about to hear (Nov 26)

- Request: "I don't like that it says sent from the sampler when you go listen to crates on the radio. I feel like it should have a slightly better description, just telling people like what they're about to listen to, which it basically does".
- The radio's panel for the Crates now reads "Old records from 1925 and earlier" with "And now and then a song you made" under it. The year moves on by itself each January, as the records that are free for everyone do.
- While something plays, the panel shows its name, and under it either "An old 78 record" or "A song you made".
- The static line now ends "or a song you made in the sampler".

### The moon page shows Hevelius's engraving for the night (Nov 25)

- Request: "find images to represent the moon from classic public domain", meaning a picture "of the moon phase", "to replace the shitty one of for instance a waning gibbous". Shown the candidates, with a complete set by Hevelius, Galileo's ink washes, Eimmart's pastel and al-Biruni's diagram: "Yes, Hevelius".
- Johannes Hevelius engraved the moon night by night through a month for Selenographia (Danzig, 1647). The 28 plates are kept with the game, each cut to the moon and otherwise untouched: never pixelated or recoloured, as with the viewfinder's cards. The scans are the Bibliothèque nationale de France's, by way of Wikimedia Commons, and are in the public domain.
- The moon page shows the plate nearest tonight's moon, with "Johannes Hevelius, 1647" under it, in place of the small pixel moon.
- Which night each plate shows is taken from its place in the book's order, spaced evenly along each half of the month. Measuring the lit part of each engraving was tried and was not dependable. So the picture is right to about a day, and a few plates Hevelius drew at a different tilt come slightly out of step.
- South of the equator the picture is turned upside down, which is how the moon looks from there. This goes by the place the charts use for where you play.

### Decorations started over for four spaces (Nov 25)

- Request: "I think we need to rethink all of the decorations now that we have 4 stable spaces", then a request to start over completely with decorations, with a fresh art brief and all new categories based on fit. The four spaces, as given: "Desk, window hanging, shelves, and floor where pumpkin is". Four pieces for every occasion? "Every". All thirty occasions were listed with a proposed piece for each space. The answer was "Cool" and a request for the art brief, and all ten sheets were then drawn (art_src/decor/).
- All the earlier decoration art is retired. Each of thirty occasions now has exactly four pieces, each drawn and sized for its space:
  - the window: a garland with little lights, across the top of the window, in front of the glass and behind the curtains. Every garland is the width of the window's opening.
  - the shelf: a small upright piece in the bookcase cubby, in the framed cat's place. The frame is put away while decorations are up.
  - the desk: a low, wide piece between the radio and the desk lamp.
  - the floor: a large piece on the crate, or in the front corner while the bassinet is out. Autumn's is the pumpkin and Christmas's is the tree, which the art sheets leave out on purpose.
- The wall is no longer used.
- On whether to publish: "Publish but no shelf decor or desk", then "Jk shelf is ok". The desk pieces are not put up. They are still drawn and cut, and one word in js/decor.js brings them back. So a set is three pieces for now: window, shelf and floor.
- "1 light animation for every occasion": every garland's little lights go dim and bright three times every 6 to 16 seconds. The dim picture is made by the tool from the garland itself.
- The thirty occasions and what stands for each were a proposal, which was accepted as it stood. The least certain ones are Holi's water squirter, Juneteenth's food, Chuseok's vase of cosmos, Kwanzaa's cup and New Year's bell.
- The Hanukkah pieces came back with six-pointed stars on them, which the art brief did not ask for. They are in as drawn.
- This replaces the decoration entry below wherever they differ.

### The wallpaper's pattern is repainted evenly (Nov 25)

- Request: "I think you also need to repaint some of the wallpaper again / there are a lot of light colored dots and inconsistent patterning".
- Two things were wrong. Where a dot touched a picture frame, a lamp or a shelf it had been missed when the dots were turned blue, so it was still cream. And the drawing's dots wandered: some rows had them 60 pixels apart and others 70.
- Every dot is now taken off the wall and the pattern is stamped again from one good dot of the drawing, on an exact grid: rows 33 pixels apart, dots 69 apart, every other row shifted half a step. Furniture still cuts across the dots behind it, and a dot that would show less than half is left out so no slivers peep round the frames.
- Only the room picture changed. The dots' colour is the same blue as before.

### No Today page in the moon box (Nov 25)

- Request: "remove the 'today' part of the tarot box and instead just make it easy to get a reading for all your options (everything work etc) and go back and look at them for the day."
- The Today page is gone from the box's menu. Getting a reading for each topic and looking at it again is done where the readings are made: on the deck screen each topic has its own reading every day, one you have had shows a tick, and tapping it opens that reading again. The I Ching's coins screen works the same way.
- The crystal ball's predictions are no longer listed anywhere after they are said.

### Every age opens its mouth to eat (Nov 25)

- Request: "make the kid's mouth open when it eats also baby and then everyone".
- Teens and adults already opened their mouths for food, from the face kit. Kids (the youngest ones with faces, the same drawings whether in the bassinet or not) had their mouth drawn into the picture, so it never moved. Each of the sixteen kids now has a second picture with an open mouth and a pink tongue, made by the tool from the original drawing: the little w mouth is painted over in the green beside it and a round open mouth is drawn in its place. Nothing else in the drawing changes.
- A kid's mouth opens while a treat or the mash is held over it, and on the bite. Seeds and sprouts have no faces and do not eat, so nothing changes for them.

### Holiday decorations from the cupboard (Nov 25)

- Request: "I also want decorations on all kinds of holidays". An art brief was written for 36 decorations on four sheets and they were drawn (art_src/decor/).
- With the sheets: "then we need to have the option to decorate for any of these things. maybe in the cabinet we can choose cat stuff or decorations".
- The star door of the cupboard now asks "Cat toys" or "Decorations". Cat toys is the tray of five toys as before. Decorations lists 28 things to decorate for, from New Year to a birthday. Pick one and its decorations go up; the one that is up is marked, and "Take them down" puts them away. Any of them can go up on any day. One set is up at a time, and it is remembered.
- Where they went at first: garlands under the curtain rod, small things on the windowsill and the desk, flat things on the wall above the wall lamp and above the big picture. See the changes below.
- On the first placements: "i think the decoration should go on the desk instead of the window sill since the curtain closes". Standing things are on the desk now, the first between the radio and the lamp and a second, short one under the lamp.
- "i would like lots of garland to hang from the ceiling all the way across same for string lights that ideally blink from time to time". Garlands no longer hang under the curtain rod. Each one is repeated from wall to wall under the ceiling, overlapping at its end knobs. The string lights go dim and bright three times every 6 to 16 seconds (a frame swap; not with reduced motion).
- "also move the shelf inside the cabinet down so you can put a couple decorations on top and then have a couple cat things below". The open cupboard's shelf is in the middle now, with the rabbit lantern and the jar of blossom on it and the ball of yarn and the felt mouse underneath.
- "i also want lights and garland on the inside of the window behind the curtains". The set's garland also hangs across the top of the window, inside the room. It is drawn only in the window's opening between the open curtains, and before the closed curtains, so cloth always covers it.
- Also said: "the picture on the shelf of the cat is also replaceable". This has not been acted on yet; it is not clear whether it means a decoration may stand in the framed cat's place, or that the picture itself can be swapped.
- "we need a floor, desk and garland/light decor w 1 light animation for every occasion", "the floor decoration goes where the pumpkin is, who gets relegated to general fall", "make the garland just the window actually", "break up chuseok and autumn and put the pumpkin there". So:
  - A set is now a garland or lights in the window (behind the curtains), a thing on the desk and a thing on the floor spot. The garlands across the ceiling are gone; they lasted one round.
  - The pumpkin no longer comes out by itself every autumn, nor the tree every winter. The pumpkin is the floor decoration of a new set, Autumn, and the tree was made Christmas's floor decoration by the same reasoning. Both still rock and sway when tapped.
  - "Mid-Autumn and Chuseok" is now three sets: Mid-Autumn (the mooncakes and the rabbit lantern), Chuseok (nothing drawn for it yet, so it is not offered) and Autumn.
  - Most sets do not have all three kinds yet. An art brief was written for the 59 missing drawings.
  - "then make sure everything is scaled and fits well in and matches a nice depth and visual weight": every garland is now exactly as wide as the window's opening, and a desk or wall thing is kept to about the height of the radio (96 by 80 at most on the desk), so none outweighs what stands beside it.
  - "1 light animation": only the Christmas lights blink so far. Each new garland is asked for with small lights on it so the same blink can be made for every set.
- On what "the picture on the shelf of the cat is also replaceable" meant: "Yes on shelf - I don't think things sit nicely on the desk atm". A set's small standing decoration now stands in the cubby of the left bookcase, in the framed cat's place; the frame is put away while it is there and comes back when the decorations come down. Standing things are sized to fit the cubby. Only Mid-Autumn has a second standing thing (the plate of cakes), which stays on the desk.
- The first sheet of floor decorations came in (art_src/decor/sheet5.png). Nine sets now have one on the floor spot: New Year (a vase of branches), Lunar New Year (a kumquat tree), Valentine's Day (roses), Hinamatsuri (peach blossom), Holi (a pot of powder), Nowruz (a hyacinth and an egg), First day of spring (tulips), Easter (a basket of eggs) and Songkran (a water jar). They stand on the crate, or on the floor in the front corner while the bassinet is out, as the pumpkin does.
- They cannot be tapped or played with. Several are sacred to people who keep the day (the Hanukkah and Kwanzaa candle holders, the Diwali lamps), so they are shown plainly as decoration.
- Which holidays the list has, and which decorations go together (Christmas has the lights, the wreath and the star lantern from the Philippines; Diwali has the lamps and the rangoli), is a grouping that did not come from a request.
- Not done: nothing goes up by itself on the holiday, and the list does not mark which holiday is today.

### Charts: your tab is only about you; the sign icons are drawn (Nov 25)

- Request: "in horoscopes, i don't want my horoscope page to say anything about the other guys on my individual tab only theirs".
- Your own tab no longer has a "Together" part. How you get on with the cat or a monster is on their tab, where it already was.
- "i want the horoscope sign icons through the page to be cuter and more even in size in relation to each other, and spacing in relation with the text". The signs were the font's own zodiac characters, which every phone draws at a different size and weight. Each of the twelve signs and eight bodies is now a small drawing with the same round line, in a round chip as tall as the text beside it, with the same gap before the text everywhere. A sign's chip is coloured by its element: fire pink, earth green, air lilac, water blue.
- Each line of "The whole chart" now starts with the body's chip and the sign's chip.

### The radio dial runs by type, then country (Nov 25)

- Request: "I feel like the stations should be in a better order", then "radio station order by type (talk, misc, and music) and country".
- The dial now starts with talk (3 stations), then stations that play a bit of everything (27), then music (41). Inside each type the stations run by country from A to Z, with the ones that live only online at the end. It used to run west to east round the world.
- Which type a station is in is a sorting that did not come from a request. "Misc" holds the freeform, underground, experimental and community stations; "music" holds the ones that keep to one kind of music. The Kurdish folk station broadcasts from France and is filed under Kurdistan.
- A saved preset remembers its station by name, so presets still work.

### The crystal ball has visions (Nov 25)

- Request: "make the crystal ball better and more fun and goofy". Four directions were offered and a better one came back: "it can offer famous predictions yet to come on specific dates with attributions almost like it's possessed with visions from the other side". Should they replace the yes and no answers? "Replace them". Shown the draft of 56: "Build them".
- The ball is also wanted to reference something, as the cat will reference the cat in the film House. The suggestion was the television psychic Criswell, who began every forecast "I predict!", and an old object that has woken up. There was no objection, so every vision begins "I predict!". This is easy to change.
- Tap the ball and its mist cuts from colour to colour, and then it delivers a vision: a real thing with a real date that is yet to come. There are three kinds: what astronomers have calculated (eclipses, comets, the 2038 clock), what a named person foretold or imagined for a stated year (Newton, Keynes, Tesla, the Maya count), and what people have set going that comes due on a known day (time capsules, a 639-year piece of organ music, a shrine rebuilt every twenty years).
- After the first version was in: "For the crystal ball I want REAL predictions though". The first 56 mixed three kinds: what astronomers have calculated, what people have scheduled (time capsules, long pieces of music), and what people actually foretold. Only the last kind is a prediction, so the other two are out. There are now 30, each something a named person or tradition foretold, wagered or dreamed for a stated year: Newton, Keynes, Tesla, Clarke, Kurzweil, Nostradamus, Edgar Cayce, the Talmud, the Kalachakra, the Hindu ages, King Pakal's scribes, and five public bets between named people.
- Some rest on weaker sourcing and are marked "likely" in the notes: Clarke's 2001 timeline (from secondary pages), Hawking's hundred years (widely reported, not read at the source), Cayce's dream, Franklin's letter (the page would not load), the Kalachakra and Sri Yukteswar years.
- Request: "In the predictions, I prefer a more classic approach to attribution". Each now reads as the prediction, then a dash, then who foretold it, where and when, the way a quotation is credited: "By 2035 coffee, tea and tobacco will be out of fashion. — Nikola Tesla, "A Machine to End War", 1935." The opening "I predict!" and the names worked into the sentences are gone. Where the work or the year is not certain (Clarke's timeline, Moravec) the line gives the name only.
- Request: "I want a lot more predictions too", then "Research and include a lot more predictions". A wider pass found 49 more; 35 are in, making 65. They add Japan (the robot football goal for 2050, a lift into space, the government's goals, a city under the sea, an 1886 novel that opens in 2040, a robot cat's birthday in 2112), India, Iran, Argentina and Russia, and more wagers and old stories of the future. Left out: the three rated shaky, and eight that speak for living religions (a saying of the Prophet, the coming of Maitreya, sayings of Ramakrishna, Vivekananda and Meher Baba, the Jain ages, and others), which do not belong in a toy. The research found that the famous prophetic books of Korea, China, Java and Vietnam name no future year, and that one Korean book is a 1977 forgery, so none of those are in.
- Each vision is said once before any comes round again. They are kept on the Today page like the old answers.
- "with glowing eyes sometime": one tap in four, a pair of green cat's eyes looks out of the mist at its fullest.
- These are deliberately a little funny, which is an exception to the plain-prose rule for game text. Each is still made of short ordinary sentences.
- Left out: anything credited to Baba Vanga, Mother Shipton or Saint Malachy, which are forged or were never said; predictions of particular disasters; Tesla's line on eugenics.
- The research and its sources are in research_notes/visions/. Many dates were confirmed from an encyclopedia page and not from the first source. A vision whose date passes must be taken out; the earliest is in 2028.

### The moon page's lines are little rounded boxes (Nov 25)

- Request: "I would like each little thing \"What it does tonight\" etc to be in its own cute little rounded box like on its own card in that card ... just a lot more kawaii AND cool".
- Every line on the moon page now sits in its own rounded box in a flat pastel colour with the game's dark outline, and a small coloured tag on its top edge says what it is: Tides, Sky, Astrologers say, Arabic, Hawaiian, Indian, Japanese, Western, Calendars, Festival. On a wide screen the boxes sit two across.

### Looking through the viewfinder (Nov 25)

- Request: "Is there any way to kind of simulate the experience of looking through the viewer". Swapping between a card's two pictures so it shows depth was described and asked about. The answer was "Yes, build it".
- Tap a card and the screen goes dark except for the shape you see through a pair of lenses. One picture fills it and swaps between the card's left and right photograph about four times a second, so near things shift and far things hold still. Tap again to step back to the card. With reduced motion it shows the left picture, still.
- Tapping the card used to bring the next card; the arrows do that now. A line under each card says "Tap the card to look through the viewer."
- On trying it: "I don't like the viewing experience, it would be more 3d not moving". The swapping is off. Looking through the viewer now shows the card's left photograph, still, in the lens shape. Four ways to show depth were offered (tilt to look around, side by side for your own eyes, red and blue glasses, or none). The answer was "Keep it still". So it stays one still photograph, with no depth.
- Where the two photographs line up is worked out for each card by the build tool. Some cards line up better than others, and the picture is enlarged from a small scan, so it is soft. Sharper scans from the Library of Congress would fix that.

### The radio has one station per city and per kind (Nov 25)

- Request: "For the radio, only one per city to kind of narrow things down and maybe only one classical and like one argentinian music etc".
- Ten stations came off the dial, leaving 71. Where two shared a city, or a country and a kind of music, one was kept: Coast to Coast AM (over Midnight in the Desert and Free People of the Cosmos), La 2x4's tango (over Radio Nacional Folklórica), NTS 1 (over Resonance Extra), Radio WORM (over Noise Radio), Cashmere Radio (over Refuge Worldwide), Bangkok Community Radio (over BKK.FM), Radio Campursari (over Mettaswara Koplo), Budots FM and 90s Pinoy Alternative (over Pinoy Rap Radio), Japan City Pop and Ashiya Radio (over Moon Mission Recordings).
- There was already only one classical station. Which of each pair stays did not come from a request and is easy to swap.

### The framed cat's eyes glow now and then (Nov 25)

- The plan is to redesign and rename the cat after the cat in the Japanese film House, and for the crystal ball to reference something in the same way. On the idea that a cat's eyes might glow in the ball: "with glowing eyes sometime".
- For now, the cat in the framed picture: one time in four, where it would blink, its eyes glow green for a moment. The room's own cat is not changed; that waits for the redesign. Glowing eyes in the crystal ball come with its visions.

### The moon page: no "elsewhere", only tonight, and why it matters (Nov 25)

- On the heading "Tonight elsewhere": "\"Elsewhere\" assumes that everyone is from Florida". No tradition is the default now. Western astrology is one line among the others, under "Tonight's moon in different traditions", in A to Z order of where each comes from. The calendar dates have their own heading, "Today's date".
- "We can also stay in the present and skip any reference to tomorrow's moon unless it explicitly affects today's reading": the countdown to the next full or new moon and the line about when the moon changes sign are gone.
- "Also I love significance -- I need to care why the new moon is in 13 nights -- what does that affect? tides? moods?": a new part, "What it does tonight", has three lines for tonight's phase. They cover the tides (strongest at new and full moon, gentlest at the half moons), when the moon is up and how dark the night is, and what astrologers hold the phase to be good for, said as their view. The full moon's line adds that studies mostly have not found it causes restless nights.
- These change the entry below where they differ.

### The moon dial opens a moon page (Nov 25)

- Request: "Let's redo the moon thing." Of four directions the first was picked, a page instead of captions, "plus the evening's astrological significance or features in different cultures", and after it was talked through: "do it".
- A tap on the moon dial opens one card about tonight's moon. It shows the moon's picture, its phase and how lit it is, when the next full or new moon comes, the sign it is in (in the birth charts' words) and when it moves to the next sign.
- Under "Tonight elsewhere" it says what the night is called in the Hawaiian moon calendar, the Japanese name for the night when it has one (the nights around the full moon), the Indian lunar mansion, the Arabic lunar mansion, and the date in the Chinese, Hebrew and Islamic calendars.
- A festival is listed only on its night: Lunar New Year, the Lantern Festival, Dragon Boat and Dano, Qixi and Chilseok, the Ghost Festival, Mid-Autumn with Chuseok and moon viewing, Double Ninth, Passover, Sukkot, Purim, Tu BiShvat, Ramadan and the two Eids.
- Choices made, since the answer was to go ahead: the Western sign stays as one part among several; every line describes or reports a tradition ("by some accounts it was a good night for planting") and none gives advice or predicts anything; the same kinds of line show every night.
- The popular list of full moon names (Wolf Moon and so on) is left out. It is mostly a 20th-century almanac list, loosely credited to Native Americans.
- The names and meanings were first checked lightly. On whether to do a full source read, the answer was: "Yes, check it". The sources were then opened and read, and what was found was applied:
  - Hawaiian nights: Pukui and Elbert's dictionary, the Polynesian Voyaging Society's page on the lunar month, and a Kapiʻolani Community College guide that cites Kepelino, Malo and Handy and Handy. All thirty names and positions were right. The lines are now in the present tense, since the calendar is in use. Where Kepelino and Handy disagree about a night (the later ʻOle nights, the Kāloa nights, Lono) the line now only says what the name means or says "by some accounts". The night is given as "about", because it is counted from the moon's average age.
  - Japanese names: Daijisen dictionary entries and a Japanese weather service's explainer. The thirteenth night is no longer said to be admired every month; only in the ninth month does the line add that it is the second moon viewing night of autumn.
  - Festivals: checked date by date. The Ghost Festival and Double Ninth lines were reworded to match what is done. Hebrew month names are matched loosely, because browsers spell them differently.
  - What the moon does: NOAA on tides, and pages on moonrise by phase. Tides are "about" at their strongest, since the biggest come a day or two after. The line on restless nights now says what the studies found on both sides.
  - Indian and Arabic mansions: Monier-Williams's Sanskrit dictionary entries and Wikipedia's lists, plus one page of medieval degree tables. Five meanings were tightened. The readers could not open Britannica, Kunitzsch or al-Biruni, so the Arabic names rest on secondary sources. That list is the least certain one.
- Islamic dates are worded "about", because the months really begin when the crescent is seen.
- This replaces the two moon dial entries below.

### The bedtime line is just "Good night, sleep tight." (Nov 25)

- Request: "just say good night sleep tight". The line was "Goodnight, sleep tight, the bed bugs are nice here. Tap anywhere to sleep." The joke and the instruction are gone. A tap at night still asks whether to wake up for a new day.

### Sitting back in the armchair; the kid smaller a third time (Nov 25)

- Request: "the kid should sit on the chair better and probably be even smaller".
- A pot in the armchair stood on the very front edge of the seat, drawn over the cushion, so a small kid looked as if it hovered. Pots now sit a little further back, and the seat from its front lip down is drawn again over them, so the lip hides the pot's bottom edge. This is the same for teens and adults.
- On seeing that: "the kid looks like hes being pulled into the chair". The lip hid too much of the pot. The pot now stands on the seat at the lip's line with only its bottom outline behind it, and sits a little to the right, on the clear part of the seat, so the throw over the arm no longer covers its corner.
- The kid is smaller again (the adult's height over 2.9, was 2.65). The teen stays one and a half kids, so it is smaller too.

### The drawn curtains hang behind the armchair (Nov 25)

- Request: "I don't think the curtains should cover the chair".
- With the curtains drawn, the cloth hung over the top of the armchair's back. It was meant to stay behind the chair already, but the tool looked for the chair starting from a point on its dark pillow and found nothing, without saying so. It now starts on the yellow, counts the pillow as part of the chair, and stops with an error if it ever finds nothing again.

### The moon dial tells the moon's sign (Nov 25)

- On the dial that turned ahead a night at a time: "the moon thing is okay but i think it should also be tied to astrology and not advance in days".
- The dial no longer turns ahead. Its face always shows tonight's moon.
- First tap: tonight's phase and how long until the next full or new moon. Second tap: the sign the moon is in tonight and what that sign is like, in the same words the birth charts use. Third tap: when the moon moves into the next sign, and what that one is like. Then it starts over.
- This replaces "can be turned" in the entry below.

### Coins land in front of everything (Nov 25)

- Request: "the coins bounce around the pumpkin weird", "they will do that with any object".
- Coins are drawn over the whole room, so a coin that landed further back than something standing on the floor looked as if it was bouncing on that thing. Every coin now lands on the front strip of floor, nearer than anything that stands there, and is thrown to the right so none ends up under the name tag. They lie a little longer before they go.

### The kid is smaller again (Nov 25)

- Request: "the kid is a little too big imo". A kid is a tenth smaller than after the last change (the adult's height over 2.65, was 2.4).
- The teen was first left the size it was and a question asked. Answer: "Shrink the teen too". The teen is one and a half kids again, so it is a tenth smaller as well.

### The cat is down inside its bed (Nov 25)

- Request: "noodle sits a little too high on his bed", and after the cat was lowered a little: "the cat is still sitting in his bed weird".
- The cat was standing on the bed's front rim, drawn over the whole bed. The cat now rests lower, on the cushion in the hollow, and the bed's front rim is drawn again over the cat, cut along the curve of the hollow. Sleeping or sitting up, the cat's feet are behind the rim.

### A framed picture of the cat replaces the wind-up cat (Nov 25)

- Request: "i kind of want to replace the wind up toy with a framed image of the cat". Asked whether to reuse the sleeping portrait or draw a new one: "New drawing". It was drawn (art_src/room2/sheet6.webp): the cat sitting upright in a gold frame on navy with two stars, and the same frame tipped.
- "I would like it to blink every once in awhile", then "like very infrequently": the cat in the picture shuts its eyes for a moment once every one to three minutes. The shut-eye picture is the upright one with each eye painted over in fur and a short dark line drawn in its place.
- The wind-up cat is gone, with its winding, its run along the floor and its "has run down" line. The frame stands in its cubby in the left bookcase. A tap tips it for a moment.

### No cup under the water cooler (Nov 25)

- After two rounds on the cup's size: "maybe no cup and it just appears when you click the water cooler".
- Nothing stands under the taps now. Tap the water cooler and the cup is in your hand, filled, as before.

### Read any time (Nov 25)

- Request: "you should be able to read whenever you want it'll just note if no one is listening".
- The bookshelf now opens at night too. If no monster is awake and old enough to listen, the book opens anyway and a line says "Nobody is awake to listen, so you read it to yourself." Nothing is counted for any monster and none of them moves.

### Readings for every topic, and a Today page (Nov 25)

- Request: "I also think you should be able to get readings on everything and go back and view them for that day in the tarot and iching etc".
- Tarot gives one reading a day for each spread and each topic, where it used to give one a day for each spread. A topic you have already asked about shows a tick, and tapping it opens that reading again.
- The I Ching has the same topics, one cast a day for each.
- The moon box has a new page, Today, that lists every tarot reading, I Ching cast and crystal ball answer from today. Tap one to open it again.

### The crystal ball gives a plain answer (Nov 25)

- Question: "how does the crystal ball work?" and then: "The reading isn't clear or fun enough". Four directions were offered and none was picked, so the plainest one was chosen and it can change.
- The first time, it says "Think of a question for the crystal ball, then tap it."
- Each answer now starts with a plain answer ("Yes.", "No.", "It looks good.", "Not now.", "Something happy is coming.", "Take care for a while.") and then the old sign that it comes from. The mist takes a colour that goes with the answer.
- The answer shows at once every time. Before, asking twice inside ten minutes showed nothing the second time, because a repeated caption was being held back. That was the main reason it seemed unclear.
- "The crystal ball is slightly offset when it activates": the mist frames now sit exactly where the still ball does.

### The moon dial is in place and can be turned (Nov 25)

- Request: "the moon phase thing is offset and it's not that fun i wish it had more info or interactivity".
- The dial sits where it is drawn in the room.
- Tap it and it names tonight's phase and how many nights until the next full or new moon. Tap again while that line is up and the dial turns one night ahead, showing the moon for that night, for as many nights as you like. Left alone for seven seconds it goes back to tonight.

### The cat can leave the room (Nov 25)

- Request: "the cat never leaves when you boop him a billion times i mean leave the scene entirely".
- Bothered into moving three times in a row without getting to sleep in between, the cat walks out through the left side of the room. A line says the cat has left. One to two minutes later the cat walks back in and settles, and a line says so.

### The pot sits down inside the bassinet (Nov 25)

- Request: "the plant looks bad on the bed". The pot was standing on top of the bassinet's bedding. It now sits lower, behind the front rail, so it reads as inside.

### Lamp light is smooth and lights the room (Nov 25)

- On playing the new room at night for the first time: "Lamp on the left is off. Lighting is not smooth and looks super weird. Entire room is not lit at night at all." Then: "part of the left lamp is cut off and repeating. the bottom corners of the sconce are dim", and "cup in the water cooler is too small".
- Lamp light no longer comes in three hard rings. It is strongest by the lamp and fades away smoothly (RULES 1 allows light itself to blend), with no edge.
- Each lamp that is on also lifts the whole room a little toward its daytime colours, up to half way with all three on. A room with its lamps on now looks lit; with none on it is still dark blue.
- A lamp's glowing shade is now found by its own outline, not by an oval. The floor lamp's glow had run onto the curtain beside it, and the wall lamp's lower corners were outside the oval.
- If you begin a new game in the evening or at night, the lamps are on. Begun in the daytime they are off, as before.
- The cup under the water cooler's taps: first "too small", so it was made bigger; then "much much too big -- it should be shorter than the bottom of the spouts". It now stands on the alcove's floor with its rim just below the spouts, which is the tallest it can be there (28 px). That is smaller than it was to begin with, when it overlapped the spouts.
- "The seedling and sprout pot is much too big": it is about two thirds the size it was (64 px wide on the windowsill, where it was 98), so it is clearly smaller than a kid's pot and sits among the room's small things.
- "at night with lights off some of the imagery is offset" (then: "I'm sorry, it's when the shades are drawn"): with the curtains drawn, the floor lamp and the armchair were kept in front of the cloth by an oval and a slanted line that did not match them, so the open curtains showed through beside them like a second, shifted picture. Each is now cut to its own outline. Found on the way: a thing that bounces or wiggles is cut out of the room by colour, and that was judged on the room as lit. In a dark room every colour is nearly the same, so bits of wall moved and bits of the thing stayed. The shape is now always judged on the daylight room; only the colours come from the room as lit.
- The floor lamp's idle wiggle moved a box that missed the top of its shade, so the shade looked cut and doubled. It now moves the whole shade, found by its outline. The mini fridge's wiggle stays inside its door.
- "Adjust the placement for depth and weight for the seedling plant wherever it can be set - also adjust the lighting for the seedling and all iterations": the small pot sits back on each surface (the middle of the window ledge, the back of the desk top clear of the chair, up on the bassinet's mattress), and the pot at all three stages is lit like the room. It had been the one thing drawn at full brightness in the dark.
- "Gold coins don't bounce on regular surfaces": the jar's coins bounced on one line at shelf height right across the room. After a version where some landed on the jar's shelf ("the coins land slightly too high on the shelf", then "all the coins should hit the floor"), every coin now falls past the shelves to the floor and bounces there.
- "noodle sits a little too high on his bed": the cat sits 12 px lower in the cat bed, down in it and not on its back rim.
- "there is a faint highlighted outline around things in the window at night": the tree that is laid over the night sky is the daytime view with its sky taken out, and a thin rim of in-between bluish pixels was left round every leaf. The rim and the small patches of sky shut in between leaves are taken out too.
- Still visible after that ("i still see it", "outline around tree leaves etc", "or faint dots"): a further grey-blue edge round the leaves, stray dots and scraps of pale cloud between them, and a faintly purple line along every edge of the glass, left from the pink the panes were drawn in. All four are taken out when the pictures are built.
- The radio: "I don't like the made up stuff like 'from the desert, in spirit' ... unless that's literally what the show claims." Art Bell opened his shows with "From the high desert", so the two stations of his reruns say that, in the show's own words. "Gensokyo, in spirit" was also made up; that station now says "An internet station".
- "The crystal ball is slightly offset when it activates": the mist pictures were about 3% smaller than the painted ball and sat a few pixels low. They are resized and placed so the glass is exactly over the painted glass.
- "kids should be smaller, and teens relative to them": a kid is about a fifth smaller (the adult's height over 2.4, where it was over 1.9) and a teen is one and a half kids. Adults are unchanged.
- "it looks strange when the cat food door opens. and empty": the drawn door was seen at an angle the room is not, so it is left out. Open, the star door is simply out of the way. Five toys inside was too many ("maybe put like just a couple of toys in the shelf"), so the ball of yarn and the felt mouse sit there; all five are still on the tray.

### The tarot deck's new style (Nov 25)

- The cards in the game are still the 1909 pictures. The whole deck is being redrawn, and the style was chosen over several rounds.
- Chosen: flat 2D shapes in bright colour (hot pink, yellow, cyan, purple, orange, navy, cream-white), each shape one solid colour with slightly uneven hand-drawn edges. A cream band at the bottom with the card's name. No border.
- The reasons along the way: the first postmodern row was "a little too swatch watch"; calmer versions were "too warm and completely lost their colorful edge"; heavy outlines "look like computer work" and the figures "look like cartoons"; the paper-collage version was loved but its texture had to go, because "I need it to be something I could actually reasonably create with digital art and my hands".
- No humans on any card. Every person is an upright animal ("bipedal animorphised people is fine"). A figure that read as a costume from a particular culture was not liked.
- "No falling figures at all" on The Tower. Carried through the deck: nobody is hurt, falling or dead on any card.
- The cast (a proposal, shown but not yet confirmed): Wands are foxes, Cups otters, Swords crows, Pentacles badgers; the Major Arcana each have their own animal.
- Birds keep real bird bodies: "I don't like when crows have fake legs or hands - I'd rather have their legs and wings be normal just maybe more nimble than normal with hand-like capabilities." The cast was agreed to, and so were the listed fixes (the Knight of Swords read as a person, the Four of Swords crow looked dead, two cards had the wrong count).
- All 78 cards are in the game (tarot/, cut from the sheets in art_src/tarot/ by tools/tarot_cut.py). The cards are now twice as tall as wide and are no longer drawn as pixels.
- A mockup of the room in this style was tried and turned down: "Nah it looks bad." The room stays in its pixel style; the new style is for the cards only.
- The "In the picture" line on each card's page described the 1909 art, so all 78 were rewritten to describe the new cards, and the few notes about details that are no longer drawn (the letters on the pillars and the wheel, the hand from the cloud) were changed or dropped. This wording is new and has not been read over yet.
- Request: "nine of wands has ten wands." The middle wand of the back row is painted out with the card's own pink when the card is cut (tools/tarot_cut.py), leaving nine. It is the only card changed by hand; the sheet itself is untouched.
- Request: "the note on the tarot is no longer accurate about the artist but we can note that the card art is adapted from her work." The line on the screen of spreads now says the pictures are adapted from the deck Pamela Colman Smith drew in 1909, with animals in place of the people. The notes that said "Smith drew" or "Smith based this" now speak of the 1909 card each one is adapted from.
- The back: four proposed backs (foxes, moons, otters, the four suits) were turned down: "I want the design based on the actual ryder waithe." The 1909 deck's back is a pattern of roses and lilies, so the back is roses and lilies. A first scattered version was replaced by a new hand drawing of them on vines ("I am making new ones"), in four colours. Navy was picked. The game never turns a face-down card upside down, so the back does not need to read the same both ways up.

### Tofu's cupboard holds cat toys (Nov 23)

- The star door at the bottom of the right bookcase is Tofu's cupboard (Nov 18). The open cupboard and five toys were drawn on Nov 23: a ball of yarn, a felt mouse, a feather wand, a jingle ball and a tin of treats.
- How it works was left open (an art brief was asked for, then the sheet came, with no other instruction), so it follows the treat tray: tap the door, it opens and a small tray shows the toys; drag one to the cat.
- A cat that trusts you plays for a couple of seconds and then sits, and it will wake up for a toy. A shy cat only watches, and trusts you a little more. Play uses a little of the cat's patience, so after a few goes it has had enough until it rests. A cat that has walked off is not in the mood.
- This puts Tofu's extra poses to use (play bow, pounce, stalk, leap, standing, eating). All are posture. The annoyed and back-turned drawings are still unused, since using them would undo the rule that the cat never shows an expression.
- The drawing is a whole cabinet, taller than the star door, so its inside and its door are placed as two parts at their own proportions.

### The viewfinder shows stereo cards (Nov 23)

- A first set of twelve famous museum paintings was turned down (Nov 18): "this is like a museum I want like a unique large collection of photos and illustrations and really interesting stuff."
- A second try, eight themed "reels" of mixed pictures in a pop-up, was also wrong: "This doesn't feel like a viewer. It just seems like random wikipedia pitcures." and "what the heck is a reel. i thought we were just looking at those double image pictures."
- So the viewfinder is a stereoscope and shows only stereo cards: the real double-picture cards made for viewers like it, 1858 to 1926. There are 65: girls sitting on crescent moons, the full moon, staged ghosts, the Coney Island elephant, airships, a toy shop in Tokyo, snowy owls, big trees, pyramids, volcanoes, icebergs. No reels, themes or sets.
- A tap on the viewer on the shelf opens it. The card sits in the viewer's wooden slide, whole, with both pictures and its printed mount. A tap on the card or an arrow pulls it out and drops in the next one. Under it are the card's title, who published it and when.
- All are in the public domain, from the Library of Congress stereograph collection, and are kept with the game (viewer/, about 6 MB), so it works with no internet and nothing is sent anywhere. The old "Surprise me" button that fetched from a museum is gone for that reason.
- Left out on purpose: war and hunting cards, and cards whose titles talk down to the people in them.

### A bassinet and mash for the young (Nov 23)

- Request: a newly drawn "bassonet and some kind of food just for young plants that the kids and babies and stuff will sleep in and eat." On where it should go, the answer was "You suggest", then the sheet came in (the bassinet empty and with its blanket up, the jar of mash, the spoon).
- The bassinet stands where the milk crate does while any monster is a seed, a sprout or a kid. When nobody is young the crate is back. Reason: the crate is already where a young monster sits, the room has no other free floor, and the room itself shows that the monster has grown.
- A kid sits in it as it did on the crate, and a seed or sprout can be put in it too. When the one in it is asleep (a nap or the night) the blanket is up. A kid in the bassinet sleeps there, not in the armchair.
- A teen or adult cannot sit in it. A kid that becomes a teen in it steps down to the floor if a younger one is still about; otherwise the crate comes back under it.
- While the bassinet is out: the crate's record tap is away with the crate and the cat does not nap there.
- On whether the pumpkin and the little tree should stay put away while the bassinet is out: "Find them a spot." They stand on the floor in the front left corner, in front of the bookcase, just above the name tag. It is the one clear bit of floor near where they usually sit, and no monster stands there. They are drawn larger there because it is the front of the room.
- Mash is the first thing on the fridge tray. Only a kid eats it: a seed or sprout has no mouth yet, and teens and adults are too big. It is plain food. It fills the kid and pleases it, and changes nothing about who the kid becomes; treats still start at teen, as before. Two spoonfuls and the kid dozes off.
- On the first bassinet, which was drawn side-on with its hood at one end: "the bassanet looks kind of dumb sideways." It was redrawn facing front, with the hood at the back, and that is the one in the game: the hood arches behind whoever sits in it.
- The crate is painted into the room, so tools/room_build.py makes a patch of the wall and floor behind it. The room picture itself is unchanged.

### The room's colours, tuned so the monster stands out (Nov 19)

- A chart came in of colours as they were and as they should be: "I want to change these things."
- Decor plants (both pothos, the shelf plant, the tree outside): yellow-green #BCD017 to a deeper, cooler green #4F7A3A.
- Wallpaper dots: cream #FCE6B7 to a low-contrast blue #2A6A80, so the wall sits back. The wallpaper's own colour is kept.
- Rug: red #AE1B1D to a muted brick #8A2E26; cream #F4CA79 to a softer #D8B47E.
- Wood floor: #C66E42 to a darker #94502F, so furniture separates from it.
- Desk chair: #F2A557 to a lighter honey wood #F7C48C.
- Mini fridge: black #2C2B29 to charcoal navy #24323F.
- Done in tools/room_build.py as steps applied to the picture when it is built: each named colour's whole family moves by the same step, so shading and dark outlines stay as drawn. Nothing is redrawn.
- **Why:** the decor plants were the same bright yellow-green as a green monster, and the cream dots, red rug and orange floor competed with it. RULES 6 asks for an OK before any recolouring; this is that OK, for these colours.

### A new room, on one picture (Nov 18)

- The room's look was reworked: deep teal wallpaper over olive panelling, a mini fridge "for food now", a water cooler, a wall lamp, a patterned rug, and every small object chosen one by one. The base is the crisp filled room from the new art; only the trunk was swapped for the earlier drawing ("i wish the moon was bigger and it looked more like it used to").
- The picks: a moon dial replaces the armillary and tells tonight's moon (the sun's sign stays in the charts); the ammonite stays as a toy; the books beside it go; the forks only rattle; the old SNACKS cabinet is Tofu's cupboard; watering is "fill a cup, carry it"; the pumpkin and tree sit on the crate; the music box tune is dropped; the butterflies go; a crystal ball replaces the snow globe; a viewfinder replaces the red box; "wind up cat" replaces the snail.
- "I actually prefer for some of these objects if not most to be integrated": almost everything is painted into the room. The cup and the coins are separate ("like the cup no of course that should be singular"). The wind-up cat is cut out so its cubby can be empty; the moon dial's phase, the crystal ball's mist and the trunk's lid are small changes drawn over the painted object.
- Golden hour, night, the three lamps and shut curtains are light worked out in code from the one picture (RULES 1 already allows light to blend). The window's panes are see-through with the sky drawn behind.
- Stand-ins until the art is drawn: the view from the window, the closed curtains, both framed pictures.
- **Why:** "the warm salmon dark palette" of the old room was not liked, and the request was for everything touchable to do something. One picture means a change to the room is made once, where the old room needed thirty matching pictures.

### The lidded jar holds coins (Nov 17)

- On going over the room's containers: "I think lidded jar should be coins".
- The jar on the left bookcase now spills gold coins (a gold square with a dark rim and one bright pixel) where it spilled colored buttons.
- **Why:** this was the pick for what is in the jar.

### Everything you can touch in the room does something of its own (Nov 17)

- Request: "everything in the room, other than like surfaces and things like shelves and stuff, that is touchable or clickable, is interactive in some way. So if it's like a container, it needs to be filled with stuff that we can fuck with. Otherwise, we need to replace it if that's just too much. So like the snail moving doesn't really work because of how it is inside of the bookshelf ... Not everything has to be super involved. It can just be like a little micro interaction, kind of like the leaves".
- **Already real** (unchanged): window and curtains, both lamps, the armchair, the carafe, SNACKS, every book, the sampler, the radio, the moon box, the desk drawers (files), the snow globe, the vines and the shelf plant, the ammonite's dust, the cat and the windowsill.
- **Containers, now with something in them:** the lidded jar on the left bookcase spills buttons that bounce along its shelf. The red box on the trinket shelf is a music box that plays one of five short tunes with notes floating up. The lockbox opens the journal at Keep it safe. The milk crate holds the records, so a tap puts the next one on the radio.
- **Things that only bounced or swung, now with one thing of their own:** the butterfly frame lets a butterfly out; the moon panel says what tonight's real moon is; the armillary says which sign the sun is in; the cat's picture gives hearts; the flower painting drops petals; the glass throws drops.
- **Things that did nothing:** the stool and the desk chair now wobble.
- **The snail** no longer hops up into the shelf above. It trundles a short way along its own shelf and back, further if you wind it more than once. It has not been replaced: a replacement needs new room art in every light.
- **Still bounce-only on purpose:** the pillow, the pet bed and the book stack (furniture the cat and monsters use, and the stack's books open the reading tray).
- All of it is code-drawn pixels on the room art's own grid and whole-pixel moves, with no new art.
- **Why:** a thing you can tap and get nothing from feels broken, and a box should have something in it.

### A birthday can't be in the future (Nov 17)

- Request: "When filling out my birth year it lets me pick the future".
- The form already told the phone that today is the latest date, but an iPhone's date wheel doesn't obey that. The date is now checked when it changes and again on "Show my chart". A future date is not saved, and a line under the form says "That day hasn't happened yet. Pick your birthday." Years before 1900 are refused the same way.
- **Why:** a chart for a day that hasn't happened is nonsense.

### A seedling's journal after Start over (Nov 17)

- With a picture of a blank journal and an error ("undefined is not an object (evaluating 'q.id')"): "This happens when I open a seedlings journal".
- Start over made the new seed without an id, and it only got one the next time the game was loaded. Until then its journal broke whenever it opened on a relationship spread (the book remembers which spread it was last on). Every plant now has an id from the moment it is made, and the journal falls back to the main page if a spread is about someone who isn't in the room.
- **Why:** it was a bug.

### "It's golden hour" only in golden hour (Nov 17)

- Request: "The game said 'get out your cameras it's golden hour!' when I started the game over but it's not".
- The line was said the first time each day that the clock was past the start of golden hour, which also covered dusk, the night and the hours before sunrise. A game started in the evening or at night said it at once. It is now said only during golden hour itself, the hour and a half before sunset.
- **Why:** it was a bug. The line should be true when it is said.

### The artist and the book are each named once (Nov 17)

- After both notes came off the pages: "Yeah find a single place for that and the iching".
- The tarot's artist (Pamela Colman Smith, London, 1909, her initials in a corner of each picture) is a small line under the three spreads on the choose-a-spread screen.
- The I Ching's age (about 3,000 years, coins for at least a thousand) is a small line under the coins before the first toss.
- **Why:** each is worth saying once, at the door, and not on every page.

### No book note on every hexagram (Nov 17)

- Request: "The book note at the end of every I Ching thing is also redundant".
- The line "The I Ching, or Book of Changes, was put together in China about 3,000 years ago..." is gone from the hexagram pages.
- **Why:** the same sentence on all 64 pages is noise.

### No artist note on every card (Nov 17)

- Request: "The artist note is redundant at the end of every single tarot card".
- The line "Pamela Colman Smith drew all 78 cards in London in 1909..." is gone from the card pages. She is still credited in the README and in the code.
- **Why:** the same sentence on all 78 pages is noise.

### Choose a spread on its own screen; the Celtic Cross's top row steps through its cards (Nov 17)

- Request: "Actually the top menu in Celtic cross should be next or previous card - there should be no other tarot spreads in that menu since ppl can go back".
- Tarot on the box's menu now opens a screen with three big buttons (Card of the day, Three cards, Celtic Cross), each with a small drawing of how it is laid and a tick if it has been read today. The row of spread tabs at the top of every tarot screen is gone.
- The back button goes one step at a time: a card's page, then the spread, then the three spreads, then the box's menu.
- In the Celtic Cross the top row is "Turn card 3" while the cards are being turned, then "‹ Previous card" and "Next card ›". The other spreads have an empty top row.
- This puts Previous and Next back after the entry below took them out of the words column. They are the only buttons in that row now.
- **Why:** the top row should be about the screen you are on. Switching spreads is a step back, and the back button does that.

### Charts with fewer boxes, and space between everything (Nov 17)

- Request: "Make sure there's space between all items. Some pages have too many buttons like the Celtic cross and the charts page (with the sun moon boxes plus the selection menu)".
- **Charts:** the people (You, the cat, each monster) are plain names along the top row with the picked one filled in, where they used to be a column of outlined bubbles down the left. Sun, moon and rising are one plain row with no boxes. "Change my birth details" is a link. The line about where the charts come from is the last line of the chart, so nothing runs along the bottom.
- **Space:** the top row is as tall as the close and back buttons, so nothing below starts beside them. The picture-and-words group can no longer squeeze up into the top row; on a phone the three cards are a little smaller to make room. The small note under a spread is shorter ("Tap a card for more about it."); the line about tomorrow's reading is on the whole-summary page.
- **Why:** the same as the entry below. Fewer outlines, and room around each thing.

### Fewer buttons in the moon box (Nov 17)

- Request: "Some pages have too many buttons like the Celtic cross".
- **Celtic Cross:** Previous and Next are gone. Tapping a card on the map shows it, and a short line says so. That leaves the close and back buttons, the three spreads, and one link.
- **"Read all of it"** is a plain underlined link on every screen, where it used to be an outlined bubble.
- **What the reading is about** (Everything, Work, People, Mind, Home) is five plain words under the deck with the picked one filled in green, where it used to be five outlined bubbles.
- **Why:** when everything is an outlined bubble, nothing stands out and the page looks busy.

### One square back button beside the close button (Nov 17)

- Request: "there should be a back button more similar to the x button not like a bubble menu".
- The "‹ Moon box" pill in the tab row and the "Back" pill on a card's or hexagram's page are gone. A square ‹ button, the same size and look as the × button, sits right beside it. It closes a page if one is open; otherwise it goes back to the box's menu. It is hidden on the menu itself.
- **Why:** going back is the same kind of control as closing, so it should look like one, and the tab row is now only the three spreads.

### The moon box's spacing: one group in the middle (Nov 17)

- With a picture of the card of the day (a small card near the top, its meaning under it, then a wide gap, then the reading pinned to the bottom): "I really dislike this spacing and similar please review".
- **Every screen in the box:** the picture and its words are now one group, 12 pixels apart, in the middle of the box, with the empty room split evenly above and below. Nothing sits alone at the bottom. This covers the menu, the deck, the cut, the three cards, the coins and the hexagrams. The Celtic Cross and the charts still fill the height.
- **Card of the day:** the card is large on the left (about two thirds of the box's height), and beside it are its name, its meaning, the line about its suit and the small note. The meaning is no longer said twice.
- **Celtic Cross** (the same day: "The Celtic cross is also bad. Should you rethink how every one is formatted? They should be beautifully balanced"): three columns of the same height, evenly spaced: the map of the ten cards, the card you are on, and its words. The map's cards are about a third bigger than before. Once all ten are turned, the summary sits at the foot of the words column under a thin line, with "Read all of it". Nothing runs along the bottom of the box.
- **A card's or hexagram's page:** the picture now sits clear of the close button, which used to cover its corner.
- The two rules for every screen in the box: one picture goes on the left with its words on the right (card of the day, Celtic Cross, a card's page); a row of pictures is centered with its words centered under it (the menu, the deck, three cards, the hexagrams).
- **Why:** words far from the thing they describe, with a hole in between, look unfinished.

### The moon box's words keep off the edges (Nov 17)

- Request: "Move the writing at the bottom up - it's not good when text hugs the bottom edge, or the top center edge where message bubbles from the game obscure anything behind it".
- The line of words at the bottom of the box now sits 30 pixels above the edge (22 on a phone), up from 14 (8).
- The box is drawn above the game's speech bubbles and name tags, so a bubble at the top center or a name tag at the bottom left can no longer cover what is in the box. The full screen and debug buttons in the top right corner are also behind it while it is open, since the full screen button sat on top of the Celtic Cross tab.
- **Why:** words against an edge look cramped, and words under a bubble can't be read.

### A tarot reading can be about one part of life (Nov 17)

- On what a reading should be pointed at, the choice was an area of life picked before shuffling, "but use more scrutiny in choosing categories just 1 per category and maybe no love".
- Under the deck are five one-word buttons: **Everything, Work, People, Mind, Home.** Everything is picked to begin with and means no focus. There is no Love.
- The four come from the deck itself, one per suit, so they don't overlap and nothing is made up: Wands for work (what you make and do), Cups for people, Swords for the mind (thoughts, worries, decisions), Pentacles for home (the place, money, everyday things).
- The pick opens the summary ("For your work, this reading moves from ...") and the cards of its suit are pointed out as the ones to look at first, or it says none came up. It is kept with the day's reading.
- **Why:** a reading with nothing to aim at feels vague, and a question is not wanted. Tying each area to a suit is how readers already use the suits.

### The tarot leans on the modern reading, with Waite underneath (Nov 17)

- After Waite's harsh quotes were hidden: "I mean it can includes Waite's wording but the overall reading should lean toward modern interpretation."
- The meaning under each card, at the top of its page and in the summary is now how readers read the card today, upright or reversed (js/tarotread.js). A reversed card is read the modern way, as the upright meaning blocked, turned inward, overdone or ending, so the Ten of Swords reversed is "Recovery, and the worst being over."
- Waite's 1910 words are back on every card's page, harsh ones included, followed by "Waite in plain words". This replaces the hiding of his quotes in the entry below. The I Ching still leaves out Legge's rough lines.
- **Why:** Waite's meanings are the source, but many are odd or bleak to a reader now. The modern reading is the one people know and it is kinder.

### Harsh quotations are left out (Nov 17)

- On whether Waite's and Legge's harsh quotes should be hidden too, the choice was to hide them.
- **Tarot:** a card's page leaves out Waite's 1910 words when they speak of death, lies, cruelty, illness, enemies, ruin and the like (about a third of the upright cards and nearly half of the reversed ones). The plain meaning, "Readers today" and the rest of the page stay. Nothing marks the gap.
- **I Ching:** Legge's English is left out for a few Judgments (43 and 44) and for the rough changing lines (noses cut off, concubines, blood, prisoners). The original Chinese still shows, with one line saying the English is left out. Legge's "there will be evil" stays, since it is his way of saying bad luck.
- The quotes are picked by a list of words (TAROT_HARSH in js/tarot.js, ICH_HARSH in js/iching.js), so the list can be made longer or shorter.
- **Why:** the same reason as softening the readings. An old author's bluntness shouldn't land on someone in a cozy game.

### Readings don't accuse or frighten (Nov 17)

- Request: "We don't want the readings to imply anything too negative iykwim lies and betrayal etc".
- 22 of the tarot's plain meanings were reworded so that none speaks of lies, tricks, betrayal, cruelty, greed or people who can't be trusted. "Lies and two-faced behavior" is now "Mixed messages and a hard choice"; "Cruelty and bad intentions" is "Harshness and being too strict"; "Tricks and broken promises" is "Plans that fall through". The short meanings used in the summary changed to match, and the Celtic Cross summary says "At its best this brings" and "It leads toward".
- Hard cards still read as hard (heartbreak, a loss, a low point). They describe a feeling or a situation and don't point at a person.
- Waite's own 1910 words on a card's page are unchanged, since they are a quotation under his name. Some of them are harsh.
- **Why:** a reading that tells someone they are being lied to or betrayed can land badly, and this is a cozy game.

### The I Ching is the third thing in the moon box (Nov 17)

- Request: "Maybe when you open the box you can select from tarot, charts, or I Ching - then let's work on I Ching".
- **How it works:** the traditional coin method. Toss three coins six times. The side with writing counts 2 and the plain side counts 3, so each toss adds up to 6, 7, 8 or 9 and draws one line from the bottom up (7 solid, 8 broken, 9 solid and changing, 6 broken and changing). Six lines make one of the 64 hexagrams. Changing lines flip to make a second hexagram, which is where things are heading. No question is asked. One reading a day, kept until tomorrow, like the tarot.
- **What it shows:** the hexagram with its Chinese name, how it is said and a short English name; its meaning in plain words; a few sentences under it that sum up the reading. A hexagram's page has its two halves (fire below, mountain above), the Judgment in the original Chinese, James Legge's 1882 English for it, and for each changing line the original line with Legge's English.
- **Where the words come from:** the Chinese is from Chinese Wikisource. Legge's hexagrams 1 to 32 are from English Wikisource, which is proofread. Wikisource stops there, so 33 to 64 come from two scans of the 1882 book on the Internet Archive, compared with each other and tidied by hand; a scanning slip may remain. The plain meanings and English names were written for the game from the Judgments.
- **Left for later:** the yarrow-stalk method, the commentaries (the Ten Wings), and plain-word versions of the 384 line texts. Legge's line texts can be grim in places (noses cut off, concubines), since that is what the book says.
- **Why:** It was asked for by name. It is a real method with real rules and its original text, and it needs no art beyond lines and coins.

### The moon box opens on a menu (Nov 17)

- Request: "Maybe when you open the box you can select from tarot, charts, or I Ching".
- Tapping the box now shows one big button for each thing inside, with a small picture, its name and one line. "‹ Moon box" at the left of the top row goes back to the menu from anywhere. Charts is no longer a fourth tab next to the tarot spreads.
- **Why:** charts sat in a row of tarot spreads as if it were one of them, and a third kind of reading needs somewhere to go.

### What a tarot card's page holds (Nov 17)

- Request: "each individual card should include the Waite deal; the interpretation or other potential meanings; and then any other cool details about the card itself or how it can be read that is special to it."
- A card's page now reads, in order: the plain meaning; **A. E. Waite, 1910** (his own words for the card as it came up, quoted from The Pictorial Key to the Tarot); **Readers today** (how most readers read it now, which is often different, such as Death as the end of a chapter); what it would mean the other way up; **How to read it** for court cards and Aces; **Special to this card** for 30 cards (the High Priestess's half-hidden scroll, the Chariot with no reins, the loose ropes on the Eight of Swords, the Tree of Life on the Ten of Pentacles); then the picture, the deck, the astrology and the artist as before.
- This brings Waite's wording back. On Nov 16 it was taken out when it sat behind its own button; now it is one part of the page.
- "Readers today" and "Special to this card" were written for the game from common knowledge of the deck and are in js/tarotread.js.
- **Why:** one plain line per card was thin. The page should give the source, the other ways to take it, and the things only that card has.

### The reading summed up under the spread (Nov 17)

- Request: "I want a summary of the reading in the spread page (that you can expand if it's too long)".
- Once every card is turned, a few sentences under the spread put each card's short meaning in its place ("This reading moves from big plans in the past, through a truce now, toward hope."), followed by the traditional count of Major Arcana, the leading suit and reversals. The Celtic Cross gets a sentence for each pair of places.
- It shows three lines at most (two on a phone). When it doesn't fit, a "Read all of it" button opens the whole summary with every card and its meaning listed underneath.
- Each card has a short meaning for this, upright and reversed (js/tarotread.js), cut down from the plain meanings that come from Waite.
- **Why:** the cards were explained one at a time, and nothing said what the spread adds up to.

### Tarot readings ask no question (Nov 17)

- Request: "For the tarots, I don't want them to be question related if at all possible."
- The deck no longer says "Think of a question" or "Think about your day". It says "Tap the deck to shuffle it." The line that reads the spread no longer mentions "the question", and the Celtic Cross places no longer speak of "the matter".
- **Why:** a reading is about you and the day, with nothing to ask first.

### The Home Screen line says "to keep your progress saved" (Nov 17)

- Request, on the line under the loading screen: "I think it should say 'to keep your progress saved' or something more direct like that".
- Every version of the line (iPhone, Android, desktop) now ends "to keep your progress saved" in place of "to keep your room safe".
- **Why:** it says plainly what is at stake.

### The opening sprout is smaller and holds still (Nov 17)

- Request, on the new loading screen: "looks nicer but maybe a smaller plant with no animation".
- The pot is one still picture (the small sprout) at 73 pixels wide, down from 121, on both opening screens. It no longer grows. The stars still blink.
- **Why:** the growing plant was too big and too busy for a screen you see for a second.

### The opening screens are a night sky with a growing seed (Nov 17)

- Request, on the loading screen and the turn-your-phone screen: "I don't like this brown opening page (very bland and American girl)".
- Both screens are now the night outside the room: dark plum, a seed growing in its checkered pot (the six seedling pictures, swapped every half second), "Monster Plant" in the monsters' green, cream words with no paper card, and a few square stars, some of which blink. The sprout emoji is gone.
- This is the one place words sit straight on the dark with no paper card. The cards inside the game keep the paper look.
- Nothing fades; the seed and the stars are frame swaps, and they hold still if the phone asks for less motion.
- **Why:** a brown page with a cream card says nothing about the game. The seed in its pot is the game's own picture, and it matches the app icon.

### No bar under the opening screens (Nov 17)

- Request, with two phone pictures of the loading screen and the turn-your-phone screen: "I don't like ... the weird bar at the bottom".
- The bar was the page itself showing. On an iPhone the screen is a little taller than the area a full-page cover can fill, and the two covers were brown while the page behind them is dark plum. Both covers are now the page's color (#19101b), so there is no edge to see.
- **Why:** a strip of another color along the bottom looks like a mistake.

### Illustrated book covers (Nov 17)

- Request: "we need to make illustrative book covers", and made a sheet of twelve (one picture per book on a cream card with a colored border: a cottage under a flower, Sloth's paw with a sprig, a fish in a hat in a teacup, an eye in thorns, a moon with a music note, a constellation, a keyhole with a question-mark key, a tree with a bird, an envelope with a paw seal, a steaming pot, a ghost with a candle, a leaf with a beetle and a mushroom).
- Each cover is cut from the sheet at 42 x 60 pixels (books/, the sheet is kept there too) and replaces the small drawn book with a three-pixel emblem. It shows in the tray of four books, on the book in your hand (twice the size), on the book hopping home and as the journal's favorite story.
- **Why:** twelve books with a tiny emblem each were hard to tell apart; a picture says what kind of book it is at a glance.

### Every book gone over again to a higher bar (Nov 17)

- Request: "let's go over all of the book content again -- High quality, not basic choices, due to length, this often means major concision without losing voice or heart of the content/story/knowledge/thesis. No western common knowledge, when using non-english text they should be because it's the original version not your translation of a translation." Then, asked whether to see a list first: "Just write them."
- **Fairy tales:** the three poems (Rossetti, Tagore, Allingham) are gone. Six short folktales: the Sun and the Moon (Korea, with the tiger's line in Korean), Why the Sky Is High (Philippines), the Toad Who Sued Heaven (Vietnam, with its saying in Vietnamese), the Smell of Soup (Nasreddin), the Tea-Kettle (Japan) and the Bird Who Raised a King (Iran).
- **Nonsense poems:** Lear and the Purple Cow are gone. Sukumar Ray's Khichuri in Bengali (1923), Morgenstern's Das große Lalulā and Hugo Ball's Karawane (both made-up words, as printed), and the Great Panjandrum (1755).
- **Forbidden grimoire:** Macbeth is gone. Abracadabra as a Roman fever cure, the five-word square from Pompeii, Ethiopia's scrolls cut to a person's height, Japan's weather doll, and the mandrake (without Shakespeare).
- **The star book:** the Big Dipper read is gone. The Weaver and the Cowherd stays; the Rabbit in the Moon moved here from the grimoire; new are the Emu in the Sky, stars with Arabic names (in Arabic), the Pacific star compass and Matariki.
- **Proverbs:** the well-worn ones (a journey of a thousand miles, fall seven times) are gone. Less common sayings in their own scripts from Japan, China, India, Korea, East Africa, the Philippines, Turkey, the Arab world, Iran and Ghana, and the Chinese story of the old man's horse.
- **Letters and diaries:** Beatrix Potter and Dorothy Wordsworth are gone. The Pillow Book stays; new are a Roman birthday invitation (in Latin), the oldest complaint letter (Ur, about 1750 BC), a Novgorod boy's homework on birch bark, and a Tang Chinese form letter for apologizing after getting drunk.
- **Ghost stories:** Jack of the Lantern is gone. The House Child and Foxfire stay; new are the kapre (Philippines), hundred-year-old tools (Japan), dokkaebi (Korea) and the hopping ghost (China).
- **Added to the books that were liked:** two Almanac entries (flowers that hear bees, a plant that learns), three recipes (halo-halo, Ethiopia's three cups of coffee, the oldest stew), three Field guide entries (banana slug, slime mold, pill bug).
- Each read names its source in the file. The texts in other languages were checked against a printed or scholarly source before going in; the Japanese, Chinese, Korean, Hindi, Arabic, Persian, Turkish, Tagalog and Swahili sayings are standard forms written from memory and not yet checked against a dictionary.
- **Why:** The bar for the books is a clever ten-year-old through an adult who would open the book twice.

### A magnifying glass over the books (Nov 17)

- Request: "I would like a magnifying glass cursor to open a book maybe". On a computer, the cursor turns into a magnifying glass over any book you can open (both bookcases, the book on the crate, the book stack). It follows the same rules as the tap, so not at night and not over a monster or the cat sitting there. A phone has no cursor, so nothing changes there.

### The book's name under its cover and on the open book (Nov 17)

- Request: "I would kind of like to know what kind of book I'm reading/choosing". In the tray of four books, each cover has its book's name under it. The open book has its name on a tab at its top left corner, on every page. **Why:** a picture alone doesn't say "Letters and diaries".

### Cats replaces Riddles (Nov 17)

- Request: "Replace riddles with something else entirely, maybe more nonfiction of some kind -- fun facts", then "fun facts related to something specific -- a book", and for the subject: "Cats but like all cat history and facts not just japan turkey etc". A first try at a grab bag of trivia (wombats, Venus, Cleopatra) was dropped before it was saved.
- The Riddles book is now **Cats**, nine short chapters: how cats moved in with people, the cry hidden in a purr, the meow and the slow blink, the Old Irish poem Pangur Bán (in Old Irish with the 1903 English), a Dutch scribe's Latin curse on the cat that peed on his book, the Hermitage's palace cats, why orange cats are boys, silver vine, and Thailand's cat-book poems. Each chapter's source is noted in the file.
- It keeps its place on the shelves. Its cover is still the keyhole with a question mark until a cat cover is drawn.
- **Why:** one subject, told with real and uncommon facts, reads like a book you'd actually pick up.

### Humpty Dumpty is out of the Riddles book (Nov 17)

- Request: "OMG humpty dumpty is one of the things - what terrible". The nursery rhyme is gone from Riddles, and the Swahili riddle no longer ends with a line about it. Riddles keeps the Sphinx, the Old English riddle and the Swahili one. **Why:** the books are for clever older kids through adults, not nursery material.

### The Song book: true stories of real songs, with the record to play (Nov 17)

- Feedback on the old Songs and lullabies book ("Twinkle, Twinkle", Tennyson, Tagore): "very unfun", written for small children of the early 1900s, "not like smart clever funny older kids through adult adults". All three reads are gone.
- First try, dropped the same day: chords above the words and a tune the game played itself. Feedback: "Nevermind on the songbook - that looks bad. But maybe if there's an example in the crates you could have the option to play a sample."
- So each read is now the true story of a real song in plain words, like the mint tea recipe, and every song is one that has a record in the crates (the library of old free 78s the radio and the sampler use). The open book has a **Play the record** button that streams it, and a caption says who is playing. It keeps playing while you turn the pages; tap again or close the book to stop. The radio pauses meanwhile.
- The first six: Yes! We Have No Bananas (Billy West, 1923), Ain't We Got Fun (Billy Jones, 1921), St. Louis Blues (the 369th Infantry "Hell Fighters" Band, 1919), Aloha ʻOe (the Royal Hawaiian Troubadours, 1904), Cielito Lindo (María Luisa Escobar, 1924) and ʻO Sole Mio (Enrico Caruso).
- Not everything free to use is old: facts, recipes, customs and folklore told in our own words can be about anything. That is the plan for the other books found dull, still to be gone through one by one. Fairy tales stay "if they are actually juicy or cool in some way".
- Dropped: tabs for the Kalimbasizer (the kalimba synth game): "let's forget" it.
- **Why:** a book in this room should be something a clever ten-year-old or an adult would want to open twice, and hearing the real hundred-year-old record beats reading about it.

### The journal's hand is only on the last page (Nov 17)

- Request: "the hand in the journal is covering some text". The carafe hand (left- or right-handed) sat in the bottom corner of every right-hand page, and a full page's words ran down under it. It is now only on the last page, Keep it safe, which is the inside of the back cover where it was first meant to be. That page keeps its bottom strip clear for the hand, and its tip sits a little closer to the words above. **Why:** every other page keeps its full room for words, and the hand never sits on any.
- Tried first and dropped: keeping the hand on every page and holding the bottom strip of every right-hand page clear. That pushed an ordinary adult's Quirks onto a second spread.

### Tarot: the reading under the cards, a new Celtic Cross page, details in the zoom (Nov 16)

- Request: "I would rather have the reading under the spread", with each card's name written beneath it "and then its role (the past, etc.) in parenthesis". Once a card is turned, its name, its place in parentheses and its meaning are under it: "The Star (the past)", then the meaning. The card of the day has just its name ("it doesn't need to say today because it's the card of the day").
- "The Celtic Cross page looks dumb": ten cards with their readings don't fit side by side on a phone, so the cards were tiny with empty space around them. Now the cross is a small numbered map on the left, and the card you're on is shown large beside it with its number, name, place and meaning. **Turn card 1, 2, 3…** turns them in order (card 2 lies across card 1, so the button is the sure way to turn card 1); once all are turned, tap any card on the map or use Previous card and Next card.
- "More details including about the card itself and the creation… dork details, in the zoom": tapping a turned card opens the zoom with the card large and, after its meaning, what is in the picture, its place in the deck, its sign, planet or element in the Golden Dawn's system (with a line when tonight's moon or sun is in that sign), a note on how the card was made where there is one (Waite swapping Strength and Justice, scenes borrowed from the Sola Busca deck, what older decks show), and Pamela Colman Smith as the artist. All 78 are in js/tarotlore.js, written as plain sentences.

### Plain prose in the game's text (Nov 16)

- The line "The planets' places are real astronomy. What they mean is old tradition." was flagged as reading as stilted, and the request was for such lines to be found and replaced with straightforward prose. The pattern to avoid: neat paired sentences, a clipped phrase followed by a colon and a punchy tag, semicolon fragments, and cute flourishes.
- Rewritten as plain sentences: the charts' footer ("These charts use the real positions of the planets and the traditional astrological meanings."), every horoscope line ("Venus is at a helpful angle to Tofu's moon today, so expect extra affection."), the lines for pairs, the chart rows ("The moon is about feelings, and Leo is a warm, confident sign."), the tarot's summary of a spread, all 156 card meanings (no colons or semicolons), the Keep it safe page, and the radio's station descriptions.
- For new text: say the thing directly in a full, ordinary sentence.

### Tofu is about 1.34 years old when the game starts (Nov 16)

- Request: "make tofu about 1.34 years old when the game starts." The cat's birth moment, used for its birth chart and horoscopes, is now 1.34 years before the moment the game began (it used to be the moment the cat came into the room). The chart says "Born" with that date. In games started before birth moments were kept, the start is estimated from the first monster, as before.

### Tarot: Waite's words taken out (Nov 16)

- Request: "Remove the 'waite's words' or whatever." Reading a card now shows only its name, its place in the spread and its meaning in plain words; the "Waite's own words" button and the 1910 quote are gone. The plain meanings are still written from Waite's, and his wording stays in `js/tarotdata.js` as the record of where each one comes from, not shown in the game.
- The Two of Cups reversed (Waite gives no reversed meaning) now reads "The same as upright: love, friendship and getting along."

### Birth charts and daily horoscopes for everyone (Nov 16)

- Request: "birth charts and connected horoscopes for everyone who participates (Tofu, plant(s), you)". Your birth place is where you were born ("isn't birth chart birth place?"), and any city in the world can be picked; the proposed picks were accepted for the rest: a built-in world city list you search by typing, a clean list layout (not a round chart), daily lines in the moon box.
- **Where:** a **Charts** button in the moon box beside the three spreads. Along the left: You, the cat, and each monster that has sprouted. Each chart: when they were born, the big three (sun, moon, rising) up top, **Today** (what the real sky is doing to their chart), **Together** (today with each of the others, and how their charts fit for good), and **The whole chart** (the sun, moon, rising, Mercury, Venus, Mars, Jupiter and Saturn, with retrogrades, each with one plain line).
- **Birth moments:** a monster's is the minute it sprouted (kept from now on; monsters from before get an estimate from their age, marked "about"); the cat's is when it first came into the room (an estimate for older games); yours is the birthday you enter, with a birth time and the city you were born in if you know them (time and city give your rising sign and an exact moon; without a time, if the moon changed signs that day, it says so). The cat and the monsters were born where you play, worked out from the phone's time zone. Birth times use the real time-zone rules of that place and date, daylight saving included.
- **The sky is real:** worked out on the phone with Paul Schlyter's method, checked against published positions (within a tenth of a degree for 1 Jan 2000), sign changes, the equinox, a full moon and a Mercury retrograde. **The meanings are tradition**, and the page says so: "The planets' places are real astronomy. What they mean is old tradition."
- **Cities:** the 34,216 cities with more than 15,000 people, from GeoNames (CC BY 4.0, data/CREDITS.md), loaded only when the charts open. Your birthday stays on the phone (and in the backup file).
- Everyone is said by name; no he or she.

### Tarot box: sleek cream (Nov 16)

- From the color options, the cream reading panel was picked as closest, and the request is "a sleeker look": not purple or blue, and not warm colors, which "read old guy castle and stuff". (The plan is to move the main room away from a lot of its warm colors too, redrawing it on the iPad.)
- The box is now a clean cream cloth with a white reading panel, near-black text and outlines, and only two accents: magenta (card names, the chosen spread, the numbers) and green (where the card sits in the spread).
- The card back matches: cream with a thin black frame, a magenta crescent and small magenta, green and black stars (no more blue field).

### Tarot cards: brighter and recentered (Nov 16)

- The cards are liked, but the request was to "brighten and recenter the card images a little so they're all consistent and maybe slightly more modern feeling." All 78 were made again from the 1909 scans: cropped right at each card's printed black frame (no strip of old paper, so every card sits the same way), white-balanced so the yellowed paper reads as clean white, with brighter, fuller colors. Smith's pictures themselves are unchanged.
- The box's colors (purple velvet, brass and cream) are going: they were found "so muddy and old fashioned", and purple or blue are not wanted ("they feel very western anglo"). Its colors now live in one set of settings so a new scheme is a single swap.

### Tarot: all three spreads, once a day each (Nov 16)

- All three kinds of reading were asked for, and: **"you should not be able to re-do it in the same calendar day"**, by the phone's clock.
- **Three spreads,** picked with buttons along the top of the cloth: **Card of the day** (one card), **Three cards** (past, present, future) and the **Celtic Cross** (ten cards), laid out as Waite gives it in *The Pictorial Key* (1910): six in a cross, with the second card laid across the first (what covers you, what crosses you, what crowns you, what is beneath you, what is behind you, what is before you), and four rising in a column beside it (yourself, your house, your hopes or fears, what will come). Waite wrote "him"; the game says "you". His Significator (a card picked to stand for the one asking) is left out, as most readers do today.
- **Once a day per spread:** once the cards are dealt, that spread is done for the calendar day (the phone's own date). Opening the box again shows today's cards face up to read again, the spread's button has a ✓, and the line ends "A new … comes tomorrow." The next day the deck is back. Kept on the phone (`mp-tarot`, just today's cards).
- New reading is gone (the other spreads are the buttons along the top).

### The moon box: a real tarot reading (Nov 16)

- Request: the moon box on the right bookcase should be an oracle that feels "super good and useful and involved and super simple and cool", "the best toy ever that you like from 10-50"; no wheel (it would echo the orrery above the desk); then **"an actual tarot deck… based on an actual real deck we can do an actual reading with"**, and **"stick with tarot. I think u can pick a spread."**
- **The deck:** the Rider–Waite–Smith tarot, all 78 cards: Pamela Colman Smith's pictures from the 1909 printing (public domain; scans from Wikimedia Commons, not the later recolored editions, which are still under copyright), made into the room's pixel style (72×124). The card back is our own: midnight blue, a brass border, a moon and stars. A few of Smith's cards have classical nudity (the Star, the Lovers, the World, the Devil), as drawn in 1909.
- **The meanings:** A. E. Waite's own, from *The Pictorial Key to the Tarot* (1910, public domain). Each card has a short plain-words meaning written for the game from Waite's (his 1910 wording is old-fashioned and often grim), upright and reversed, and Waite's own words one tap away. Waite gives no reversed meaning for the Two of Cups, and the game says so.
- **The spread (picked on request):** the classic three cards, **the past, the present, the future**. Think of a question, tap the deck to shuffle, cut it into three piles and pick one, then turn the three cards over one by one. About one card in three comes up **reversed** (upside down), as in Waite's book. Tap a card to read it; once all three are up, a line reads the spread the traditional way (how many Major Arcana, which suit leads, whether several are reversed). New reading starts again.
- The pictures load only when the box opens and when a card is dealt, so the game starts no slower. Nothing is saved.

### The falling leaves are slower (Nov 17)

- Request: slow down the autumn leaves. They now fall at about half the speed (13-20 pixels a second instead of 26-40, about half a minute to cross the window) and sway side to side more slowly. How often a new leaf comes is the same (every 5-12 seconds, two at most).

### The pumpkin's eyes are closed (Nov 16)

- The pumpkin's look with its eyes open was disliked, so it now has sleepy closed eyes. In the three day frames each eye arc is turned upside down in place, using its own pixels. Only the eyes changed, with approval. The mouth, rock frames and sizes are the same as before (`tools/pumpkin_eyes.py`).
- Only the closed eyes and the black mouth are liked, so the lit night frame (glowing carved face) is gone: the pumpkin looks the same day and night.

### The moon in the window shows tonight's real phase (Nov 16)

- The question was whether moon phases could be added without new pictures or slowing loading. Yes: at night the moon outside the window matches the real moon, worked out from the phone's date (no internet, no new pictures, nothing extra to load). Checked against real new, full and quarter moons from 2024 and 2025.
- Each season's night picture had its own painted moon (a crescent in spring, full in summer and autumn, none in winter). At night that one is painted over with the sky around it, and a chunky pixel moon is drawn in its place, lit like the real one, with the dark part a faint shade so the round shape still reads (at new moon there's nothing). Winter now has a moon too, in a clear patch of sky at the same height.
- Seen from the northern half of the world (a waxing moon is lit on the right). Behind the glass, so the curtains close over it; by day there's no moon drawn.
- `moonAge()`, `moonLit()` and `moonName()` (js/moon.js) are ready for the astrology box.

### Radio: superfluous stations off (Nov 16)

- Request: "Remove some superfluous channels on the radio." Off the dial (92 down to 81), picked as doubles or plain playlists next to the more distinctive ones: NTS 2 (NTS 1 stays), Montez Press Radio's general channel (The Sounded Word stays), Conyers Old Time Radio (the sci-fi radio plays stay), Radio Swiss Jazz, Venice Classic Radio, Jazz Sakura, OPM Radio, UbuntuFM Africa, Dundee Radio Club, Echobox Radio and Radio Brennpunkt. Any of them can come back.

### Keep it safe: guarding your progress (Nov 16)

- The question was how to prevent losing progress on a device, and four layers were picked (cloud saves are a bigger project for later):
  1. **The game asks the browser to keep its storage** (persistent storage), so it isn't cleared to free up space.
  2. **Copies on the phone:** every 10 minutes of play, and before Start over or loading a backup, a copy of the save goes into a second store. Only the **last 3** are kept, each new one replacing the oldest (request: "backups to replace each other so they don't go nuts"). If the save itself is ever gone, the start screen offers **Bring back day N**.
  3. **A backup file:** a new **Keep it safe** ribbon in the journal (a lock) has **Save a backup** and **Load a backup**. The file holds everything: the game, the radio's presets, and the sampler's work and songs. On a phone it opens the share sheet (Files, iCloud, email). It's **always named monster-plant-backup.json**, so saving it to the same place replaces the last one. **Load a backup** is also on the start screen, for a new phone; loading asks first and keeps a copy of the current room.
  4. **How to put the game on the Home Screen,** for the device you're on (request: "how to save on their home screen on android and iPhone and browser", "a little reminder during a load screen", smooth on every device): one small rust line on the loading screen and the start screen, and on the Keep it safe page. iPhone and iPad: Share, then Add to Home Screen. Android: ⋮, then Add to Home screen. Computers: the install button (Chrome, Edge) or File, then Add to Dock (Safari). Where the browser can do it in one tap, a button does it. Nothing pops up during play, and nothing shows when the game already plays from its icon. (Safari clears a site's storage after 7 days of Safari use without a visit, but not for a game played from its Home Screen icon.)
- The loading screen is often gone in under a second, so the same line also sits on the start screen, which waits for a tap.
- Each line starts with **"Playing in a browser?"** (for audience clarity), so it's plain who it's for: "Playing in a browser? Tap Share, then Add to Home Screen, and play from that icon to keep your room safe."

### WORLD band: 21 stations from Africa, the Middle East, Central and South Asia (Nov 16)

- Request: "creative art shit out of the Middle East and Central Asia and Africa and South Asia." The dial grew from 71 to 92.
- **Middle East:** Wa3 Radio (Beirut: ambient, dabke and drum and bass), Radio Antalya (downtempo and indie), Radyo Şiran (Turkish folk), Kurd1 Radyo (Kurdish folk), RadioSimorgh (classical Persian), Yurd FM (Azerbaijani folk). **North Africa:** Mosaique FM Tarab (Tunis), Radio Arts Tripoli, Antinea Radio (Kabyle, Tizi Ouzou), Medina FM Amazigh (Morocco).
- **Africa:** Caboradio (Cape Verde), Radio Malijet (Mali), Radio Mix Congolaise (rumba and soukous), Tizta FM (tizita, slow nostalgic Ethiopian songs), Bush Radio (Cape Town community radio), UbuntuFM Africa, Amapiano FM, Radio Rock Madagascar.
- **Central and South Asia:** Coldstar Radio (Kyrgyzstan, deep house and techno), Radio Sangwari (Chhattisgarhi folk), Mellow Bangla (Bangladesh).
- All 92 checked playing in a browser. South Asia's art and underground stations (boxout.fm and others) mostly don't share a stream a game can play, so that corner is thinner than the rest.

### Fewer US stations on the WORLD band (Nov 16)

- Request: "Let's get rid of some of the more boring US ones which are basically all in California and Jersey lol." Off the dial: BFF.fm, Radio Paradise World/Etc, dublab, KALX, and WFMU with its two side channels. The US stations left are the weird ones (KPISS.FM, the Art Bell reruns, UFO talk, field recordings, old-time radio, Montez Press). 71 stations now; a preset kept on one that left says so.

### Five presets on the radio (Nov 16)

- Request: five preset channels, like an old car radio, to program favorites. A row of buttons 1 to 5 under the dial: **tap** one to jump to the station kept on it, **hold** it (half a second) to keep the station you're on there. The button for the station playing now is lit; empty ones are pale, and tapping one says how to fill it. CRATES can be kept on a preset too.
- Presets remember the station by name, so they survive the dial gaining or losing stations; if a kept station has left the dial, the button says so.
- With the extra row the dial is taller, so on a phone held sideways it now opens beside the radio instead of above it, keeping the radio tappable.

### The screen stays awake while the radio plays (Nov 16)

- Report: Garry's phone went to sleep and the music stopped. While the radio is on, the game now asks the phone to keep the screen awake (the browser's Screen Wake Lock: iPhone Safari 16.4 and up, Chrome on Android). It lets go when the radio goes off or the sampler opens, so the phone sleeps normally otherwise. If the game goes to the background anyway, the phone drops the lock, and it is asked for again on coming back.
- On a phone too old for it, nothing changes. On an iPhone, the game saved to the home screen needs iOS 18.4 or later for this.

### WORLD band: 24 stations from Asia (Nov 16)

- Request: "more out of Japan Korea Philippines and Asia more generally they have a lot of cool stuff and du cultures and interest in lots of genres." The dial grew from 54 to 78.
- **Japan:** Japan City Pop, Jazz Sakura, Moon Mission Recordings (Tokyo deep house), LISTEN.moe (J-pop and anime, fan-run), Gensokyo Radio (fan music for the Touhou games), Miku Radio (Vocaloid). **Korea:** yojosuknam Radio (gugak, jazz and lo-fi), LISTEN.moe K-pop. **Philippines:** Budots FM (Davao's homemade dance remixes), 90s Pinoy Alternative, OPM Radio, Pinoy Rap Radio.
- **Elsewhere:** Hà Nội Community Radio, Bangkok Community Radio, BKK.FM, Looktung Eingdoi (luk thung), Pop Radio 21 (Khmer pop and folk), Mettaswara Koplo (dangdut koplo) and Radio Campursari (Indonesia), FM Belowground (Hong Kong), Taipei Classical Radio, Bollywood Gaane Purane (old Bollywood), Elgen Nutag (Mongolian folk), Qazaq radiosy (Kazakh folk).
- All checked playing in a browser; a Casiopea-only station, Tamil 80's Radio and Radio Lantau didn't, so they were left out. Seoul Community Radio, Hong Kong Community Radio and boxout.fm (Delhi) would be great but don't publish a stream a web page can play.
- The dial's ticks are thinner so 78 fit.

### WORLD band: 24 more stations, underground and weirdo (Nov 16)

- Request: "the more underground but amazing the better", and asked for "alien or weirdo radio things too think art bell but 2026." Then: **"Keep it all. Just skip if it disappears."** The dial grew from 30 to 54; nothing was taken off.
- **Weirdo:** Coast to Coast AM and Midnight in the Desert (Art Bell reruns, from an unofficial relay that may vanish), Free People of the Cosmos (UFO and paranormal shows), Radio is a Foreign Country (rare tapes, records and field recordings), ROKit Radio Science Fiction (old sci-fi radio plays), Conyers Old Time Radio, Dark Matter Sessions (Signal City).
- **Underground:** KPISS.FM, KALX, Montez Press Radio (two channels), Radio Relativa, Dundee Radio Club, Oroko Radio (Accra), Radio WORM, LYL Radio, Echobox, Noise Radio, Radio Helsinki (Graz), Palanga Street Radio, XRaydio, Mutant Radio (Tbilisi), Nightwave Plaza (vaporwave), Radio Brennpunkt.
- All checked playing in a browser. Still west to east, San Francisco to New Caledonia, with the online-only stations at the far end. A station that disappears says No signal and skips to the next (already how it worked). No live numbers station exists to stream; those are shortwave only.
- Each station's description can now wrap to two lines on the dial.

### The radio's WORLD band: 30 live stations and a dial (Nov 16)

- Request: more choice on the radio: the crates, or a global radio of real stations, with the feel of changing stations. Picked: **hand-pick 30**, a mix of everything (jazz, folk, classical, lo-fi, traditional music), and above all **"COOL stations - weird good arty or just fun."** Live radio is **only for the radio**: never sampled, never saved.
- **Tapping the radio** now switches it on and opens a little dial above it: CRATES or WORLD, a tuning strip with a tick for each station, ◀ ▶, and the station's name, what it plays and where. Tap again to close the dial (the music keeps going); OFF switches it off.
- **WORLD** runs west to east along the dial, San Francisco to New Caledonia: freeform and art radio (WFMU and two of its side channels, NTS 1 and 2, dublab, Cashmere Radio, Resonance Extra, Radio alHara, Kiosk Radio, Radio 80000, Radio Raheem, Refuge Worldwide, Radio Quântica, Noods, BFF.fm, Radio Meuh, FIP, Radio Paradise World/Etc), plus tango (La 2x4), Argentine folk, fado, Senegalese music, Norwegian folk, world music from Athens, jazz, classical (Venice), bossa nova from Ashiya, lo-fi from New Caledonia, and space synths. Each one was checked to stream over https in a browser; SomaFM was left out because it refuses to play in web pages.
- **Changing stations:** a burst of a real recording of a radio being tuned (CC0, Freesound, sounds/tune.m4a), held while you drag the dial. Not synthesized, since the made-up sounds are disliked.
- Freeform and DJ stations talk between records now and then, and anything can come on; that's part of their charm. A dead station says No signal and skips to the next; if several fail, the radio says so and switches off.

### Five real recorded sounds (Nov 16)

- Garry won't be making foley (page turns and the like), so free recordings were picked instead, from two to four CC0 takes for each sound in the game (all from Freesound; CC0 means free to use with no credit).
- **Picked:** turning a page (stories and the journal), opening a letter or Sloth's note (an envelope tearing open), the tap on buttons, the pop, and the hungry plant's tummy rumble. Each one is trimmed, faded at both ends and evened out; files and sources are in `sounds/` (`CREDITS.md`).
- **Everything else stays silent,** by choice: pulling out a book, the chime, purr, watering, sipping, eating, planting, boing, and the voices (giggle, sigh, burp, hmm, hum). Paper moments that aren't page turns or opening a letter (pulling out a book, a letter landing, the curtain, the journal opening) are now a silent `paper` sound, so the page turn only plays on a turn.

### All the made-up sounds off (Nov 16)

- Request: "I dislike them period so tone doesn't matter." Every synthesized sound (taps, pages, chimes, purrs, pours, snacks, boings...) is now silent until Garry's real sounds arrive. The radio and the sampler play real recordings and still sound.
- They're kept, not deleted: `SFX_OFF` in `js/audio.js` lists them, and the debug drawer's Sounds group still plays each one.

### Page and tap sounds off for now (Nov 16)

- Feedback: still awful when picking a book or turning a page, even after the softening. Those are the synthesized paper sound (books, page turns, the journal, the curtains) and the tick on every tap, both made from noise, which doesn't sound like paper. Both are **off** until Garry's real sounds arrive (`SFX_OFF` in `js/audio.js`).
- **Debug drawer, Sounds:** a button per sound plays it (switched-off ones struck through), so it is easy to say which others to switch off or keep.

### Words in their original script in the books (Nov 16)

- Request: show the original script of anything in the books that isn't English (Hangul for Korean, the Japanese text, and so on), **only where it really exists, never assumed**. Each original was checked against a real source; the notes are kept outside the repo.
- **Shown now** (the original on top in rust, the English under it):
  - Proverbs: 七転び八起き and 猿も木から落ちる (Kotobank), 하늘이 무너져도 솟아날 구멍이 있다 (Standard Korean Language Dictionary), बूँद-बूँद से घड़ा भरता है, the Sankofa saying in Twi spelling (Sɛ wo werɛ firi na wosan kɔfa a, yɛnkyiri), and Laozi's 千里之行，始於足下 (Wang Bi text).
  - The Swahili riddle: Nyumba yangu haina mlango.
  - The Pillow Book lines in the old kana of the standard text (春はあけぼの… うつくしきもの).
  - Tagore's "The Source": its opening stanza in the Bengali he first wrote, খোকা (1903), from proofread Bengali Wikisource.
  - The moth riddle in Old English, from the 1936 standard edition.
- **Left out on purpose:** "Paper Boats" (no source says which Bengali poem it comes from, and its text could only be read off a scan); the Sphinx riddle (the old Greek words differ from the English we tell); the retold tales, recipes and the house child (written plainly for the game, so there's no original to show). Swahili, Spanish and Irish were already in their own words.
- The Hindi and Twi spellings come from fewer sources than the rest (a dictionary for the words and a school textbook for the Hindi saying; adinkrasymbols.org and Twi Wikipedia for the Twi).
- How to add one: a page can be `{o, l, e}` in `js/stories.js` (original, language, English); `tests/reading_shots.py` checks every page still fits.

### Softer sounds, and the stool lit at night (Nov 16)

- **Sounds (feedback: a lot of them were abrasive):** every sound now goes through one quiet bus (60%) with a gentle low-pass (nothing brighter than about 2.6 kHz). Only sine and triangle tones, no buzzy sawtooth or square (slurp, burp, giggle were); no high hiss (page turns, crinkle, fsss were high-passed noise); no attack faster than 8 ms, so no clicks; chimes an octave lower and quieter. The tick on every tap was a hiss; it's now a tiny soft knock. Each sound is a little quieter too. The radio and the sampler aren't on this bus.
- **The stool under the watering can (reported):** picking up the can showed a light square at night and golden hour, because the empty stool was daytime art. Now it's lit like the room picture: every pixel the can never covered comes straight from the room as it is now, and the bits the can hid take the colour that colour has now elsewhere around the stool, a little brighter or darker with the light nearby. A few outline pixels may still show at golden hour.

### Monsters, the cat and the rest are lit like the room (Nov 16)

- The question was how the monsters get dimmed when appropriate, and then building it was approved. Until now the monsters, the cat, Sloth's paw and what it brings, and the pumpkin or tree were drawn at full daylight all the time; only the room picture changed.
- **How:** the same way the FILES sign was already shaded. Once the room is drawn (time of day, lamps, curtains), the game compares the room's colour just below each one's feet with the same spot in the daytime room, and lays that one flat tint over the sprite. They dim at golden hour and night, are warm near a lamp and blue in the dark, and always match the art.
- **Instant, no fade:** the tint changes only when the light does (in small steps). This is the code lighting RULES 1 already allows to blend.
- **Never too dark:** a floor (0.42) keeps faces, the good/evil tint and thirst grey readable at night, and the tint is a touch softer than the walls (0.85).
- **Not tinted:** name tags, captions, effects (hearts, Zzz) and anything on paper.
- Shut curtains only darken them where the room art itself gets darker; by the rug it hardly changes, so neither do they.
- Switch: `SPRITE_LIGHT.on` in `js/light.js`. `python3 tests/sprite_light_shots.py` pictures noon, golden hour, shut curtains and night with lamps on and off, and checks it.

### Pads stop by themselves when their sound is over (Nov 16)

- Report: pads didn't stop on their own after the sample was over. A pad relied on the browser saying its sound had ended, and iPhones don't always say so (for example after the audio is interrupted), so the pad stayed lit as if still playing.
- Now each pad also stops at the exact end of its clip (at its pitch) and goes dark on a timer as well, whether or not the browser says anything. `tests/beat_test.py` checks it with the browser's "ended" turned off.

### Clipping samples (Nov 16)

- Request: be able to clip samples. The first version had no trimming screen on purpose; this adds one.
- **CLIP** is a fourth page on the sampler's screen (DIG, BEAT, CLIP, SONGS). It shows the last pad you tapped as a waveform: the kept part in white, the cut parts grey, with an orange start line and end line. Drag either one (whichever is nearest your finger); letting go plays the clip. PLAY plays it again; RESET brings the whole sample back.
- **Nothing is thrown away:** the pad keeps its whole sound and just plays from the start line to the end line, so a clip can always be undone. The shortest clip is 0.05 s.
- The clip is used everywhere the pad plays: tapping it, the loop, finished songs. It's kept with your saved work, and the pad shows "clip" next to its number.

### Work in progress, finished songs, and the radio (Nov 16)

- **The click is never in the recording (requested).** The loop and songs hold only pad hits, never the click. The click now sounds only while recording (and the count-in) or on its own; when the loop just plays back, it's silent.
- **One work in progress (requested):** SAVE WORK keeps it (pads, pitch, tempo, bars, LOCK, the loop), and saving again replaces it; there's only ever one. It comes back by itself when the sampler opens. Leaving with unsaved changes warns once (tap ✕ again to leave anyway). The SAVED page is now **SONGS**.
- **Finished songs:** FINISH SONG (a second tap to confirm, since it clears the work in progress) plays the loop out a few times into a song of about half a minute, faded at the end, no click. Up to 12 songs, named Song 1, Song 2...; tap one to listen, ERASE then a song erases it.
- **Sending to the radio (requested):** each song has a RADIO key; sent songs can come on the radio in the room.
- **The radio on the desk (as picked):** tap it to switch on or off (it used to do nothing). While on, it plays a station of old free records (the same library and rules as the sampler, streamed), and now and then one of your sent songs (about a third of the time, and always after two records). Your song gets a caption, "On the radio: Song 2, by you! Fig bops along." (a caption was picked), and hearts over every monster. Quiet while the sampler is open. Without the internet it plays only your songs; with neither, it says it's static and switches off. Off whenever the game starts.
- **Storage:** all of it lives in the site's own storage on the phone (`js/cratesdb.js`), shared by the sampler and the radio, never in the game's save. Beats saved the earlier way (from an hour before) still show in SONGS; tapping one makes it the work in progress.
- **Follow-ups, not done:** money from airplay, and a game economy for buying things for the monsters and the house (request: "at some point"); naming songs; something visible on the radio while it plays.

### The sampler gets a BEAT page and saved beats (Nov 16)

- Request: the sampler should pitch shift, slow down or speed up the tempo, have a metronome that samples can lock to, and record a little composition and save it. Built into the in-game sampler (The Crates); the separate MPC app isn't in this project.
- **Where:** the screen on the left now has three pages, **DIG** (the records, as before), **BEAT** and **SAVED**. The four lights in its corner follow the beat. Nothing new on the pad side, so sampling works as it did.
- **Pitch:** per pad, a semitone at a time, 12 up or down, on the last pad tapped. Like an old sampler, it changes speed along with pitch (no stretching). It shows on the pad as "1 · +2".
- **Tempo:** 40 to 200 BPM, starting at 90. Changing it while the loop plays speeds it up or slows it down from where it is.
- **Metronome (CLICK):** ticks by itself, higher on the first beat of each bar. 4/4 only.
- **Locking to the click:** recorded hits snap to the nearest sixteenth when **LOCK** is on (on to start). Pads you play live still sound the moment you tap them, so nothing feels late; it's the loop that comes out in time, the way an MPC does it.
- **Recording:** a loop of 1, 2 or 4 bars. REC from a standstill counts in one bar of clicks, then records every pass on top of the last until REC is pressed again. PLAY plays the loop; CLEAR empties it.
- **Saving (on purpose only; replaced the same day by work in progress and songs, above):** SAVE THIS BEAT keeps the pads' sound, their pitch, the tempo, the bars and the loop as "Beat 1", "Beat 2"... Up to 12, newest first; tap one to load it, ERASE then a beat to erase it. They're kept in the sampler page's own storage on the phone, separate from the game's save, which stays untouched. This changes the earlier rule that nothing in the sampler is saved: pads still vanish when it closes unless the beat is saved.
- **Colors:** settings you pick (bars, LOCK) are orange like the record source chips; things that are sounding (CLICK, PLAY, REC, the beat lights) are blue.
- `tests/beat_test.py` checks all of it without the internet.

### The milk crate does not open The Crates (Nov 16)

- Making the milk crate open the sampler app as well was tried; the answer was no: the crate isn't clearly full of records. Only the sampler on the top shelf opens it.

### The shelf sampler opens its own app, The Crates (Nov 16)

- Request: two versions of The Crates (the public-domain record finder and sampler built in the Phone-Game project): one for this game and its in-game sampler, and one for people to really use with an MPC. The MPC one stays its own app outside the game.
- **Where:** the sampler is the machine on the top shelf on the wall, above the radio (as requested). Tapping it opens the app; it used to be a bouncy fidget only.
- **Its own app:** The sampler needs its own app, as requested. It is a separate page, `sampler.html`, shown in a frame over the room. Why a frame: nothing of it loads until it is opened, none of its code mixes with the game's, and closing it throws the whole thing away.
- **How sampling works:** like the machine in the picture. Tap a record to play it, hold an empty pad while the bit you like plays, let go, and it is on the pad. Eight pads, two rows of four. No trimming screen and no files.
- **Listening:** records play one after another, and tapping the bar under the screen jumps anywhere in a record. There was a SKIM button at first; it was found redundant with the bar, so it is gone.
- **Careful with storage and work (requested):** records are streamed, never downloaded whole; moving on forgets the last record; pads live in memory only and are gone when the sampler closes; nothing is saved and the game's save is untouched. The rule given: "you only save things on purpose."
- **Only free-to-use records:** library-digitized 78s published 101 or more years ago (US public domain), and Wikimedia Commons audio marked public domain or CC0. Records the Internet Archive has locked are left out.
- **Rule 1 holds in the app:** flat colors, whole-pixel presses, and a 2-frame blink while a pad records. No fades, gradients or glows.
- **Colors (chosen after several rounds):** white, greys and black, one orange, and one somewhat bright but tempered blue. Nothing else. Orange means "holds a sample" or "the thing to press"; blue means "sounding right now". Tried and dropped on the way: the room art's charcoal, coral and lime (hated); the game's cream-and-cocoa menu colors; a loud Teenage Engineering orange and blue (wanted subtler); warm greys with terracotta and sage (the green was disliked). This is the one screen that leaves the cream-and-cocoa text style, because it is a machine, not a page. The lettering stays Nunito.
- **Screen versus keys:** the pads and the search were found too alike (both were pale boxes). The digging side is now a screen like the one on top: charcoal, plain text rows with hairlines, the playing record marked in blue. Only things you press to make sound are pale raised keys.
- **Pads are one color (requested):** every pad has the same stone face. What changes is a hard-edged line down its right and bottom sides, as if the pad is seen at an angle: grey when empty, orange when it holds a sample, blue while it sounds. A pressed pad moves down into its edge.
- **The keys under the pads are shades of grey (requested):** no color there. Play is the darkest of the three greys, and a key that is on (playing, or ERASE armed) goes graphite.
- **Idle wiggle:** the sampler now works, so it joined the idle wiggle list, per the Nov 4 rule.
- The radio was not part of this at first (it now plays a station and your songs; see "Work in progress, finished songs, and the radio").
- **Follow-ups, not done:** what the pads could do in the room (monsters reacting, the cat's opinion), keeping pads between visits, and Garry's sounds.

### Every quote and fact in the books checked (Nov 15)

- Request: every quote and idea in the books to be researched and verified. All 37 reads were checked against original printings and reliable sources; most were right. Fixed:
  - **Misquotes:** Tagore "shy buds" (not "timid"); the Macbeth refrain's comma; Rossetti's "thro’" and commas; Lear's Owl and the Pussy-Cat punctuation and "Oh! let us be married;"; Jane Taylor's "trav’ller"; Humpty Dumpty's dates.
  - **One wrong fact:** the duck's egg isn't on Sei Shōnagon's list of lovely things; it's now "a child's face drawn on a melon", which is.
  - **Overstated science, reworded:** sloth digestion (weeks, up to a month), the flytrap (about half a minute, rarely wastes a meal), the Pleiades (counted by astronomers, not seen in a telescope), the North Star (hundreds of years, not thousands), the dandelion's air ring (slows its fall), "many" mosses, the monstera name ("probably").
  - **Folklore made accurate:** the Sphinx sat on a mountain; the mandrake gatherers' dog instead of moonlight; turnip lanterns in Ireland and Scotland; foxfire as the English name for glowing wood; source notes corrected throughout.
- **Free to use, two swaps:**
  - The Beatrix Potter letter's copyright is uncertain (when it was first published is unknown), so that read now tells how the letter began and quotes the 1902 book's opening instead.
  - Dorothy Wordsworth's daffodils are now quoted as printed in 1897, with the left-out sentences marked "…".
- The full report with a verdict for every read is kept outside the repo.

### Twelve books, four at a time by where you tap (Nov 15)

- Request: more book genres: all eight suggested, but only four available at a time, depending on WHERE you tap for books (which bookcase row or shelf, the book stack, the book lying on the milk crate).
- **The twelve:** Fairy tales, Sloth's Almanac, Nonsense poems, Forbidden grimoire, plus Songs and lullabies, The star book, Riddles, Proverbs, Letters and diaries, Recipes, Ghost stories (gentle) and Field guide.
- **Where they are** (`BOOK_ZONES` in js/care.js): each of the 11 book spots holds its own four, and every book can be found in three or four places. The left bookcase's top row has the first four; the book stack has stars, riddles, proverbs and ghost stories; the crate book has recipes, the field guide, songs and letters.
- **Rewards:** a book's pot now comes after **10 reads** (it was 5). The new books count their reads from zero and have no reward yet; that's for later. (Pots are still paused, Nov 3.)
- **Nudges:** each new book nudges a monster a little, like the first four: songs and letters sweet, proverbs, recipes and the field guide tidy, riddles and stars wiggly, ghost stories a touch spooky. Each has its own listening caption.
- **Reads:** three or four real ones per new book, from all over (Tanzania, Japan, Korea, China, India, Ghana, Morocco, Ireland, Greece, England, the US). Poems and letters are word for word; folktales, facts and recipes are written plainly for the game, with where they come from on the title page and a source in the file.
- **Covers:** drawn in code for now (each its own color and a tiny symbol). Real cover art will be made from an art brief; it will replace them once it's in.
- `tests/reading_shots.py` checks that each place shows its own four, every book is in three places or more, and every read fits.
### Seasonal items: autumn leaves, the pumpkin and the tree (Nov 15)

- The season sheets were uploaded (leaves, pumpkin, tree with ornaments). Decided:
  - **No leaf pile in the room.** The leaf piles on the sheet are saved for an outdoor space.
  - **The pumpkin and the tree sit on the stack of books next to the desk.**
- **Autumn:** now and then a single leaf (maple, red maple, ginkgo, oak, twig, round) drifts down outside the window: one at a time, two at most, every 5-12 s, falling in whole pixels with a side-to-side sway. It shows only through the glass, never over the bars, curtains or armchair (`window_glass.png`, made from the four day windows: the glass is what changes between seasons). Daytime and golden hour only; not at night, not with the curtains shut, not with the phone's reduce-motion setting.
- **Autumn:** the pumpkin sits on the book stack. Tap it and it rocks (its two rocking frames, 6 swaps), then settles. At night it shows its lit frame.
- **Winter:** the potted tree sits there instead, with its six ornaments hung on its branches (star, ball, heart, mushroom, bell, little pot). Tap it and the tree sways and the ornaments swing a beat apart.
- **Sharing the book stack:** a plant placed on the book stack gets it, and the pumpkin or tree steps aside (isn't drawn) until the plant moves. The cat doesn't pick the book stack for naps while the pumpkin or tree is out.
- Both get the idle wiggle (seasonal items were already on the list of usable things), only while they're out.
- Spring and summer: nothing seasonal yet.
- Art is untouched: magenta keyed out only (`tools/season_cut.py`); sizes are set in code. `python3 tests/seasonal_shots.py` pictures and checks all of it.

### Nunito lettering (Nov 15)

- Request: the lettering swapped for something cleaner, rounder and cuter (the old one, Fredoka, read as Comic Sans style). From a sample sheet of six, **Nunito** was picked.
- Every word in the game is now Nunito. Each weight went up one step so it reads as sturdy as before: reading text 600, names, titles, headings and buttons 800.
- Nunito runs a little wider, so the Files note and the journal's quirk stamps are set a touch tighter to still fit their pages. The game also asks for every weight of the lettering as it starts, so pages are laid out with the real letters. Sizes, colors and the rounded shapes are unchanged.
- The room's own pixel lettering (the FILES placard, SNACKS) is art and stays.

### Flipping back in the books (Nov 15)

- Request: you should be able to flip backwards in books and pages.
- **Pages:** tap the left page of the open book to go back two pages; tap the right page to go on, as before. Same 2-frame flip, the other way (it just appears with reduce motion).
- **Books:** on a title page, tapping the left page goes back to the read before this one in the same book, opened at its title. Each book remembers its last 30 reads (saved). At the very first read there's nothing before, so nothing happens.
- Finishing any read still closes the book, and the next time the book opens it brings a new read.
- The journal already had Back and Next arrows, so that didn't change.
- `tests/reading_shots.py` checks both with a real mouse.

### Cute, rounded, chunky text style (Nov 15)

- Request: a more cute, rounded, neo-brutalist type and UI style, for **everything with words**, with **round chunky corners** replacing the stepped pixel ones. This replaces the shape part of the Nov 10 text style ("stepped pixel corners, never round"); the colors, sizes, tints, symbols and contrast rules from Nov 10 all stay.
- **Shape:** big round corners (16 px), the same 3 px cocoa outline, and a hard cocoa shadow set 3 px right and 4 px down with no blur (it was a toffee shadow straight below). A pressed button sinks onto its shadow. Speech-bubble tails are plain triangles.
- **Where:** captions, speech bubbles, choice cards and buttons, name tags, notes, Sloth's letters, menus, the trays, and the journal, Files and story books (round page and cover corners; stamps and charm slots rounded too).
- **Lettering:** heavier for names, titles, headings, buttons and name tags (the font itself changed to Nunito the same day, see above).
- **Unchanged:** the room and everything drawn in it stay pixel art, including the FILES placard; words still appear in stepped pops with no fades.
- `tests/ui_shots.py` now checks for the round corners and the hard shadow.

### The books hold many real reads (Nov 15)

- Request: the four books should cycle between lots of reads in each genre, and the reads should be real, not made-up nonsense: an old poem that's free to use, or true facts told the way Blathers tells them in Animal Crossing.
- **What was decided:**
  - Real pronouns are fine inside quoted real works (the no-genders rule still covers everything written for the game).
  - The four made-up stories are retired.
  - The almanac is **Sloth's Almanac**: true facts in Sloth, PhD's voice.
  - The grimoire is real folklore, connected to the game and able to shape its lore later. Nothing in it changes how the game works yet.
  - Poems and old texts are word for word.
  - Not all Western: reads come from anywhere, whatever fits each book best.
- **How it works:** each book goes through all of its reads in a shuffled order before any repeats, and never the same one twice running (`nextRead` in js/stories.js; the order to come is saved). The first page is the title with the author and year, or where the tale is told.
- **Free to use:** every quoted text was published before 1931. A translation has to be that old too, so each one is checked before it goes in.
- **Facts and folklore** are written for the game, with the place named on the title page and a source beside each read in the file (`src`, never shown) so they can be checked.
- **Long pieces** appear as a complete part, titled "from …". Whole poems run to about 15 pages at most.
- **First reads** (three per book; more to come from the approved list): Who Has Seen the Wind? (Rossetti), Paper Boats (Tagore), from The Fairies (Allingham); The Owl and the Pussy-Cat and two limericks (Lear), The Purple Cow (Burgess); On Sloths, On Leaves with Holes, On the Flytrap That Counts; The Rabbit in the Moon, The Mandrake, from Macbeth.
- Request: wider left and right margins on the book's pages: they're now a little more than twice as wide (40 px at full size, never under 14 px on a phone). Every page still fits.
- Request: the title page centered: the title and the line under it sit in the middle of the page. The reading pages stay left-aligned.
- The reading caption for the almanac is now "nods along to Sloth's Almanac."
- `tests/reading_shots.py` checks the cycling, that every read has a title, a by line and (for facts and folklore) a source, and that every page fits its paper on a phone; it pictures every read.

### The window opens for Sloth's paw (Nov 14)

- Feedback: the paw looked like it was reaching through a closed window, since it was drawn over the bars and glass. Chosen: **the lower sash slides up** first.
- **Now:** when a delivery comes, the bottom row of panes slides up one row (100 px) in front of the row above over 1 s, in whole pixels on a straight line. The paw reaches in through the open gap, and once it has slid back out the sash slides down over 1 s. Each trip is 2 s longer.
- **No new art:** the sash is the window's own bars moved up, and its glass stays see-through. The open gap shows the bottom row's own view, with the bars and edges filled by mirroring the view beside them. It's taken from what's already on screen, so it matches day, golden hour, every season and the lamps. Nothing changes behind the armchair.
- Curtains closing or night falling mid-reach still finishes the delivery at once, and the window is simply closed again.
- `tests/paw_shots.py` checks that the paw only comes in once the window is open, that the sash moves in whole pixels, and that the window looks exactly as before afterwards. New picture: `0_window_opening.png`.

### Growing up is a moment (Nov 10)

- Request: every age change (sprout to kid, kid to teen, teen to adult) gets a grow-up moment, with no new art. Why: growing up was a silent swap that could happen while nobody was looking, or while the game was closed. A seed sprouting stays as it was (it just sprouts).
- **It waits for the player.** When a monster's time is up it is "ready" and stays as it is: while the game is closed or in a background tab, while dragging, carrying the carafe, feeding, reading a story, in the journal or a menu, while a choice card is open or Sloth's paw is reaching in, and while a caption is up. It grows when you tap it, or by itself 3 seconds after the room is calm. One monster at a time (lowest first; the next waits its own 3 seconds). Welcome back no longer says "grew into a teen": you see it happen. Time away still counts at half speed and at most one age.
- **Build-up:** it crouches 4, 8, 10 px (the body sinks, the pot stays; a sprout sinks into its pot), holds still for 0.7 s, rises back the same way.
- **The change:** the new age's sprite at 1/3, 2/3 and all of the way from the old size to the new, 0.16 s each, nearest-neighbor, feet on the same line. No fades, rotation or smooth scaling.
- **Spot hops:** if the new age can't stay where it is, it hops there first (8 whole-pixel steps: up a little, then over), then grows. A sprout hops to the nearest free milk crate or book stack (sill to crate, desk to book stack). A teen on the crate or book stack hops down to the floor. A monster on the floor whose bigger body would overlap its neighbor hops to the nearest clear floor.
- **Payoff:** one burst of the sparkle and heart effects, its signature move, and the caption: "<Name> opens its eyes!", "<Name> is a teen now!", "<Name> is an adult now!". Nothing loops afterward. These replace "is a teen now, with big ideas and a bigger pot." and "is all grown up and ready to eat everything!".
- **The cat** sits up and turns toward the monster for 3 s, then goes back to its nap. A cat that is fond of you or adores you walks over and sits near it, then dozes there. Existing frames only (the sit frame, mirrored so its tail is away from the monster).
- **Journal:** the silhouette for the new age is filled in fully, and a stamp under the growth line says it in words: "Grew up on a Tuesday evening in autumn." No numbers. Each age's stamp is saved; the page shows the latest one.
- **Reduce motion** (the phone's setting): no hop, crouch, steps, burst or move; it is simply the new size in its new spot, with the caption and the journal stamp. It still waits for you the same way.
- **Debug** (test mode only): **Grow up now**. `python3 tests/grow_up_shots.py` checks all of it and pictures every stage.
- Choices made where the request left room (any of them can be changed):
  - It also waits while the monster is asleep (night or a nap), floating in moon gravity, reading, or a sill sprout is behind closed curtains. Why: a sleeping or hidden monster can't be seen crouching.
  - The stamp uses the same day words as the journal's top corner (the device's weekday and time of day, the real season).
  - A monster that has outgrown its furniture lands at the front edge of the rug straight below, not at the back. Why: grown monsters stand at the front so the carafe, books, snacks and curtains stay reachable (Nov 4).
  - It never hops into the armchair by itself.
  - Picking the monster up, or night falling, mid-moment: it is simply grown at once, with its caption and stamp.
  - "an adult now" for the adult caption, so the grammar works.
  - While a monster is ready and waiting, the journal's growth line says "any time now".

### The journal shows growing and today, in words (Nov 10)

- Request: time and upcoming growth in the journal, with **no numbers anywhere**.
- **Growth row:** past ages and this one filled, later ones pale, and the next age's silhouette fills in from the bottom, one whole pixel row at a time, as the monster really grows (`silhouette` in js/journal.js). No bar, no percentage.
- **The line under it**, by first name: "<Name> will be a <next age> any time now" (within a quarter of an hour), "in a while" (later today), "tomorrow", or "in a few days", by when it will really grow at full speed. Adults: "<Name> is all grown up." While something is slowing its growing, a kind line says what instead: "could use a drink", "would love a little company", "is waiting for the right light", "would like a little shade", the same reasons the debug drawer shows (`growHolds`).
- **Top corner of every journal page:** today in words from the device's clock and the real season, e.g. "Tuesday morning · autumn" (morning from 5, afternoon from 12, evening from 17, night from 21). Not on the Files' keepsakes.
- All the words are in one place to reword: `GROW_WORDS` and `DAY_WORDS` at the bottom of js/names.js.
- To make room, the portrait on a monster's page is a little smaller and gives way when the page is full (a long name), so it never covers the name. The day line sits in the page's top margin, clear of the close button, so nothing else moves to the next page.
- `tests/journal_growth_test.py` checks the phrase getting closer, each reason, the day line, no numbers, nothing overlapping, and pictures a kid's page at a few growth points.

### The files say what was made and why (Nov 10)

- The files on GitHub say what was made and why, and the working instructions are in [WORKING.md](WORKING.md) (same six rules, new name). A few lines in this file, the README and two code comments were reworded. New commits carry no credit line; the old commits stay as they are, since rewriting them would change the whole history.
### The time of day is the real clock; evenings never slow growing (Nov 10)

- Report: on the phone it was always golden hour and nobody seemed to grow. Why: the game kept its own day clock, which crept forward while the game was open and **stopped at the end of golden hour** (`Math.min(.7, …)`) until you said Goodnight, and that frozen time was saved. Golden hour that never ends is dim, so a sun-lover anywhere but the sun patch or a lamp counted as "wrong light" all day and grew at half speed. Nothing else pinned it (no debug override, no time-zone mix-up; no service worker either).
- **Now the time of day is the device's own local time**, read every frame (`clockTick` in js/room.js), never a saved game clock. Sunrise and sunset follow the month (`SUN_TIMES`, a cozy northern town, daylight saving included): golden hour is the last hour and a half before sunset, dusk the hour after it, night until sunrise. November: golden hour about 3:10-4:40 pm, dusk until about 5:40, night until about 7 am. The season was already the real calendar.
- **Morning comes by itself** at a real sunrise: one new day (Good morning), whether everyone is asleep or not, and only one however long you were away (Grace). Goodnight still works any time (everyone sleeps and the room goes dark), and Good morning can still be tapped early.
- **Growing** keeps the Nov 8 rules: real time, full speed while cared for, half speed while thirsty, lonely or in the wrong light, and coming back catches up at half speed, one age at most.
- **Light only counts in the bright hours** (morning and midday). Golden hour, dusk and night are dim for everyone, so nobody withers or grows slower for the evening; too bright right under a lamp still shows, but doesn't slow growing then.
- **Debug (test mode only):** the status line shows the clock (phone clock or held), the time of day, the season, and every monster's age, how far along it is, the time left and what's slowing it. Setting the time with the slider or buttons holds the clock there on the test copy (Clock: phone clock / held); Keep these changes always goes back to the phone clock.
- **Old copy on a phone:** there's no service worker; a Home Screen app can stay open in the background for days on the copy it loaded. To get the newest version, swipe it away in the app switcher and open it again.
- Tests run on a fixed local time (a Tuesday at 10 am in autumn) so every run looks the same; `tests/clock_test.py` checks the changeovers at real clock times, the sunrise morning, golden hour and night never slowing growth, the catch-up and the debug readout.
### A loading screen until the room is complete (Nov 10)

- Report: when the game loads, sometimes the background isn't there for a moment, so the game looks broken. Now a loading screen covers everything until every picture has arrived, and only then does the game start (the title screen, the room, the clock, saving), so the room is always complete the moment it shows.
- **How it looks:** the same cocoa background as the turn-your-phone note, with one cream card in the shared text style: "Monster Plant" and "Getting the room ready" with three dots that step on one at a time (a frame swap, no fades; still dots with reduce-motion). No bar or percentage (no meters). The words are placeholders to be rewritten.
- **How it works:** `img()` in js/core.js counts every picture asked for while the code loads; `whenLoaded` in js/main.js starts the game when the count reaches zero and takes `#loading` (index.html) away. A picture that fails to load still counts as arrived, so the screen can never stay up forever (the game says which picture is missing, as before).
- **Why wait for everything, not only the background:** the pictures are all asked for at once, so any of them (a lamp, the curtains, the cat) could be the one that's late.
- `python3 tests/loading_shots.py` holds the room's background back on purpose and checks the loading screen is up and nothing has started, then that the room is drawn once it arrives, on a desktop and an iPhone; pictures in `tests/screenshots/loading/`.

### Trays sit higher, away from the bottom edge (Nov 10)

- The treat tray (and the book tray, which sat the same way) were 6 px from the bottom, so on a phone a drag that started there could swipe the whole app away. Both now sit 14% of the screen height above the bottom (at least 48 px).

### Sloth, PhD delivers by paw, not paper airplane (Nov 10)

- The art: the sheet "Pixel Sloths with Taped Envelopes" (kept as `sloth_paw_sheet.png`) is cut into `sloth_paw_envelope.png`, `sloth_paw_seed.png`, `sloth_paw_empty.png`, `envelope.png` and `seed_packet.png`. Only the magenta was removed (a flood fill from the edges, then a 2 px peel of the dark-magenta fringe on the outer outline); nothing recolored, redrawn or stretched.
- **Scale: 1/3, nearest-neighbor**, drawn on whole pixels: the envelope paw is 148x95, as tall as the window's lower row of panes; the envelope is 79x53 and the seed packet 59x63 on the sill.
- **Which paw:** the envelope paw brings the seedling note and Sloth's letters; the seed paw brings the seedling (a seed packet the next morning, which you tap to plant in the little pot the usual way); the empty paw reaches in for a seed you send to Sloth, PhD (the packet goes on the sill first). When the paw lets go, the envelope or packet stays on the sill as its own piece.
- **Movement** (js/paw.js): slides in from behind the right edge of the window and the armchair over 3 s, pauses, settles the item one step (4 px) onto the sill, pauses, slides out over 3 s. Whole pixels, no easing, no rotation, never loops. The item rests on the sill at x 425, clear of the armchair.
- **Waits:** only through an open window, never at night, never while dragging, reading a story or in a menu; it comes about 2 s after things are calm. If the curtains close or night falls mid-reach, it finishes at once. Sill items hide behind closed curtains like the sill seedling. A letter or note waits while a packet is on the sill, and the cat doesn't nap on the sill while something from Sloth is there.
- **Words** (to be rewritten): the first time ever, "A very slow paw reaches in through the window…"; then only what it brought: "A seed packet from Sloth, PhD is on the windowsill.", "The seed from Sloth, PhD is planted in the little pot.", "Off it goes to Sloth, PhD." The seed choice's line now reads "the paw comes for it", and the Files note says Sloth, PhD "sends a letter" instead of "a paper airplane". Letters have a paw-print stamp (the portrait slot `sloth_portrait.png` is gone) and are signed "— Sloth, PhD". Journal notes show the envelope.
- Old saves: a note that was on the sill shows as an envelope there. Debug (test mode): **Paw delivery now**.
- Note: a seed sitting in the little pot on the sill (x 400) can overlap an item at x 425; it's rare (a note comes only when one monster is in the room).
### Night windows for spring, summer and autumn (Nov 10)

- At night the window now shows the real-calendar season: spring (blossoms and a crescent moon), summer (a full green tree and a round moon) and autumn (orange leaves and a round moon) use the new pieces; winter keeps its snow. Golden hour and daytime are unchanged, and closed curtains cover the window as before.
- Made from three edited pictures of the night window. Each was lined up with the current night window (best scale and offset against the frame, curtains and armchair), and only the glass was taken: the four rows of panes minus the curtains and the armchair. Everything outside the glass (bars, frame, curtains, chair) is the existing night_window_winter.png pixel for pixel. Files: night_window_spring.png, night_window_summer.png, night_window_autumn.png (254x434, drawn at 318,88 like the others).
- **The pictures needed resizing:** they came as window-only crops at about 3.78x (959x1639), so they were brought down to the window's size with nearest-neighbor sampling only (about 0.264x; exact per image: autumn 0.2656 x 0.2637, spring 0.2646 x 0.2623, summer 0.2647 x 0.2647). No recoloring.
- **Which was which:** the files arrived labelled 1 = spring, 2 = summer, 3 = autumn, but picture 1 shows autumn leaves, 2 spring blossoms and 3 a green summer tree, so each was used for the season it shows.
- `python3 tests/night_window_shots.py` pictures the night room in all four seasons with the curtains open and closed and checks that only the glass differs.

### "Sloth, PhD" never splits across two lines (Nov 10)

- Report: on a phone, "Send it to Sloth, PhD" wrapped between "Sloth," and "PhD". The name now always stays on one line, in buttons, captions, cards, the letter's signature and the Files note (a no-wrap span, `tsKeepName` in js/textstyle.js); the words themselves are unchanged. `tests/textstyle_shots.py` checks the seed button.

### The paper-airplane character is Sloth, PhD (Nov 10)

- The character who sends seedlings and letters by paper airplane (first Doctor Bug, then Slowmallow) was renamed to **Sloth, PhD**, everywhere: captions, the note on the sill, the journal's note, the letter and its signature, the seed choice ("Send it to Sloth, PhD"), the Files note, a keepsake's destination ("Staying with Sloth, PhD"), labels, comments, tests and the README. The possessive is "Sloth's" (e.g. "Sloth's paper airplane"), never "Sloth, PhD's". No genders, as always.
- Code names that came from Doctor Bug now say sloth: `slothNote`, `slothJournal`, `slothSend` (saved), `slothAsk`, `slothYes`, `slothNotYet`, `slothCard`, `slothArrive`, `slothReady`, `SLOTH_ASK`, `SLOTH_CHOICES` (`CHOICES.sloth`), `slothLetter`, the `.jslothnote` / `.jslothask` styles, and the smoke case `sloth_seed_next_morning`. `tests/bug_note_shots.py` is now `tests/sloth_note_shots.py`. The real-art slot is **`sloth_portrait.png`** (still off until the art exists: `LETTER_ART.ready` in js/plants.js).
- **Old saves keep working** (`migrateSave` in js/saving.js): `bugNote`, `bugJournal` and `bugSend` move to the new keys, so a note waiting on the sill or in the journal, or a seedling on its way, is still there; a keepsake's or a leaving monster's "Staying with Slowmallow" reads "Staying with Sloth, PhD". Debug presets saved earlier load the same way.
- The old decision entries below keep the old names; they're the history.
- `python3 tests/old_names_test.py` fails if an old name appears in any game file (except that one migration line) or in anything a player can read in play, and checks an old save loads with everything still waiting.

### The cat's patience: a real cat, separate from trust (Nov 10)

- Request: the cat should behave like a real cat, with a hidden short-term **patience** apart from trust. It lives only on the in-memory cat (js/cat.js, `PAT`): never saved, never shown in play, never changes trust. Full each morning and after every nap; it comes back slowly when the cat is left alone (about 2.5 minutes from empty, faster while it naps).
- **It goes down** when you pet past what the cat likes right now, touch it while it's walking and it didn't want to stop, touch it while it's winding down, or a monster makes a spooky face at it or bounces nearby (the moon bouncer).
- **Pets it enjoys in a row**, by trust: shy none (it only sniffs your hand while awake; asleep, it gets up and goes), trusting 1, fond 3 (as before), adores 5 (new). A full nap or a minute left alone starts the count again.
- **Body language**, existing frames only (sit, pet, walk, loaf, curl), whole-pixel moves, no expression marks: content = leans in (pet frames), purr and **one** heart (fond cats used to get two). The next pet is the fed-up one: it sits back up and its back end (the tail side of the sit frame) twitches 1 px, twice; no heart. The next: it has had enough, gets up (half a second) and walks off.
- **Walking off:** to a spot away from where you touched it and not next to a monster, likelier one it naps in most (this replaces "often somewhere higher"). Then the wind-down: it sits awake facing a little away (the sit frame mirrored so its back end is toward you) with a slow 1 px head bob a few times ("grooming") and a slow blink, then loafs with its eyes open (now 40-70 s, was 60-90), then **curls up** and naps (it used to doze in the loaf). The annoyed, back-turned and grooming frames are no longer used, as the brief limits it to the existing everyday frames.
- **Touched while walking:** trusting or better and patient = it stops, turns to you (pet frames), leans in for one pet with a purr and a heart, and carries on. Shy = no stop, a tiny pause mid-stride, and on it goes. Low patience (or already walking off) = it doesn't stop; it walks a touch quicker (1.35x) somewhere farther from you. **Touched while winding down:** it gets up and moves farther, as before; never a scold.
- **Captions** (placeholders to be rewritten): "<Cat> has had enough pets for now." only the first walk-off in a play session (the shy cat keeps its "is still shy" tip instead); "<Cat> wanders back over." when it comes back on its own.
- **Coming back:** after a walk-off, once its nap has refilled its patience, a fond cat comes to nap by the monster you're tending, and a cat that adores you comes to sit near the front of the room, beside that monster, for a pet (a sit with a slow blink for 25-40 s, then a doze).
- Never: swatting, hissing, leaving the room, lowering trust, flashing, or a loop that runs by itself.
- **Debug (test mode only):** the status line shows patience as a word (full / some / low); **Annoy cat** and **Calm cat** in the Cat group.

### One text style for every word (Nov 10)

- Request: one shared look for all the words in the game, with no wording changed. It lives in one place: `css/textstyle.css` and `js/textstyle.js`, used by captions, speech bubbles, choice cards, Slowmallow's notes and letter, the Files drawer, the journal and keepsakes, name tags, ribbons, menus, stories, the treat trays and the FILES placard.
- **Palette:** cream paper `#FFF4E0`, cocoa ink `#5B3A2E` for all text and outlines (never pure black or white), rust `#A84B26` for section headings and small icons, sage `#CFE3C2` for Yes, mint paper `#E4F4EA` with ink `#2F6B57` for Slowmallow only, toffee shadow `#B98C66`, brass `#E2B04A` with ink `#3A2406` for the FILES placard (with a toffee rim and cocoa outline).
- **Each monster's look**, given at birth in order, never shared in the room: grey-blue (star), butter (drop), sage (leaf), clay (triangle), mist (moon), sand (diamond), pond (ring). The cat: `#ECE7E1` / `#4A3F37`, paw. Each has a soft tint (its speech bubbles, its name tag and its ask), a deep name color and a ribbon color. Old saves get theirs the first time they load.
- **Pieces:** the caption pill (cream, at the top) and the speech bubble (the speaker's tint, a stepped pixel tail toward the speaker); names bold in their color with their symbol, in captions, bubbles, letters and the journal. Paper cards for notes and choices; Slowmallow's are mint with a postage stamp (the code-drawn sloth; real art later in the same slot). Book pages with small rust pixel icons over Likes (sun), Friends (heart) and Quirks (star); unseen quirks are a dashed stamp saying "not seen yet". Name tags and ribbons show the symbol, not just the color.
- **Choices:** the same size, side by side; Yes is sage with a pixel check, Not yet is cream with a pixel hourglass, and one short line under each says what happens. Those lines are new words, all in `CHOICES` at the bottom of js/names.js to edit: Slowmallow's seedling (arrives in the morning / waits in the journal), a monster asking to go (leaves tomorrow morning / asks again in a few days), the letter (sets off in the morning / waits in the journal), the seed (flies off right away / both parents head off in the morning, with a plane and a heart instead of check and hourglass), Goodnight (sleep until morning / stay up a while), Good morning (start a new day / stay in the night, with a moon).
- **Shape:** 3px cocoa outline, stepped pixel corners (clip-path, never round), a solid toffee shadow with no blur. Text is left-aligned in captions, bubbles, cards, letters, the Files note and stories; short headings stay centered.
- **Sizes on screen:** headings 24, captions and bubbles 18, notes and the journal 16, small print 14, never smaller; bigger screens scale up from there (captions stay about 31px on a laptop, as decided Nov 4). The journal and the letter are drawn scaled to fit, so their print is enlarged by however much the book is shrunk; on a phone that means whatever doesn't fit on a page moves, whole, to a next spread behind the page arrow (an adult with titles, charms and every quirk), and the Files note fills the left page before the right. A story opened on a phone is at least 430x190px so its words fit.
- **Accessibility, built in, no settings:** every text color is at least 4.5:1 on its paper and every icon at least 3:1 (checked for every look); never color alone; one message at a time (a caption waits while a choice card or the letter is open, then comes back); words appear in three stepped pops (no fade, no typewriter), and with the phone's reduce-motion setting they simply appear (the page turns, the story zoom and the Files opening steps too).
- **Where this differs from the brief:** it was written with Doctor Bug; by a later decision that's Slowmallow now, so the mint paper and stamp are Slowmallow's and the art slot stays `slowmallow_portrait.png`. The caption pill still moves along the top to keep clear of a monster's face (Nov 3) rather than staying exactly centered. The debug drawer keeps its own look (it isn't part of the game).

### The empty Files note never calls a monster "it" (Nov 10)

- "A grown monster might ask to go somewhere it has its heart set on. You can say yes, or ask it to stay a while longer." is now "A grown monster might ask to go somewhere special. You can say yes, or ask the monster to stay a while longer." No genders and no bare "it" in game text.

### The drawer sign says FILES, with bigger letters (Nov 10)

- The sign on the desk drawers now reads **FILES** instead of ARCHIVE, same SNACKS style (cream label, gold rim, wine letters), still over the top drawer's knob and lit like the wood around it.
- The shorter word frees up room, so the letters are as big as the plate allows: 8 pixels tall with 2-pixel stems (they were 6 tall, 1-pixel strokes), and the plate fills more of the drawer face (76x28 room units, was 78x24).
- Player-facing text says "Files" or "the desk", never "archive": the title over the empty drawer's note is now "Files". Code names (`openArchive`, `st.archive`, `ARCHIVE_NOTE`) stay as they are.

### A letter from Slowmallow can ask for a monster (Nov 8)

- Now and then Slowmallow's paper airplane lands on the windowsill, like the seedling note, asking to have an adult come stay. One roll a day: 8%, or 20% for an adult with an evil lean. Never a kid or teen, never within 3 days of another ask, never while another note, ask or seed choice is waiting, and other asks and the seedling note wait for it.
- Tap it for the letter over the room (cream paper, Fredoka) with a stamp in the corner: a code-drawn silhouette of a sloth hanging from a branch, in a dashed frame, for now. When the real art exists, add `slowmallow_portrait.png` to the game folder and set `LETTER_ART.ready` to true in js/plants.js.
- **Yes:** "<Name> will set off in the morning." The next morning `moveOut()` runs with "Staying with Slowmallow". **Not yet:** the letter waits in the journal (accept it anytime) and lands again in 3 days, exactly like the seedling note. No penalty. Tapping away leaves it on the sill.
- The brief was written for Doctor Bug and "the lab"; per a later note those are Slowmallow now, so the placeholder reads "Dear friend, I would love to have <Name> come stay with me for a while. May <Name> come?" (`slowmallowLetter` in js/names.js) and the portrait slot is `slowmallow_portrait.png`.
- Debug (test mode): **Slowmallow letter now**. `python3 tests/letter_shots.py` checks it.

### Two adults can make a seed again, and you choose where it goes (Nov 8)

- Two content adults may make a seed even though they fill the room (this is the only case allowed past `MAX_PLANTS`, and nobody becomes a third monster on the spot). A bubble names both, with two choices.
- **Send it to Slowmallow:** a paper airplane carries the seed up and out of the room; both parents stay. Payment isn't decided, so `seedSentHook` in js/plants.js is the place for it.
- **Keep it here:** "<A> and <B> will head off in the morning to live their own lives." The next morning both move out ("Out living their own lives"), each keepsake still knowing the other, and the seed is on the windowsill with its own name and the usual hello. The curtains open so you can see it.
- **Decisions the brief left open:** the existing code would have bred every day, too often when the choice can send both parents away, so it's one roll a day (1 in 4, friends 2 in 5), adults settle in for 3 days first, and it shares the 3-day gap with the asks to move out. Tapping away decides nothing: the bubble comes back 15 seconds later, and a waiting seed is kept in the save. The caption before the bubble is still "Please excuse the mess."
- Debug (test mode): **Breed now** follows the same flow. `python3 tests/pollination_shots.py` checks it.

### A grown monster can ask to move out (Nov 8)

- Now and then a content adult asks to go somewhere that fits its nature: a cream bubble by the monster, naming it, with Yes / Not yet. The reasons are one easy list per nature, `GO_REASONS` at the top of js/names.js; each has what the ask says and what the keepsake's "Out in the world" page says.
- **How rare:** one roll a day at 1 in 5, after 20 calm seconds; never in the 3 days after any ask; a monster that just grew up settles in for 3 days first. Never a kid or teen, never an unhappy or napping monster, and never while another ask, Slowmallow's note or a seed is waiting.
- **Yes:** "<Name> will set off in the morning." The next morning `moveOut()` runs with that destination. **Not yet** (or tapping away): "<Name> snuggles back in." with a heart and a little bounce, no penalty of any kind; it asks again in 3 days.
- **When the last monster leaves** (the brief didn't cover this): the room stays empty for a moment so the caption can be read, then the start screen offers a new seed. The archive, the cat and the day stay. Why: an empty room with nothing to do would be a dead end.
- Debug (test mode): **Ask to go now**. `python3 tests/go_ask_shots.py` checks all of it.

### The Archive drawer holds the journals of monsters who moved out (Nov 8)

- Tapping the desk drawers opens the Archive over the room in 3 stepped frames, in the same keepsake-book style as the journal: one closed, code-drawn book per monster that has moved out, with its name and a tiny portrait. Two rows of three a page; more than a spread gets arrows, never a scrollbar. Close by tapping outside or the x. Journals keep opening from the name tags; there's no other journal button.
- Tap a book: that monster's journal as a read-only keepsake (no renaming, no charm toggling), frozen as of the day it left, relationship pages included, with a last page "Out in the world": where it went, the day it moved out in words, and an empty spot for postcards. The x goes back to the drawer. Its portrait is drawn healthy and awake, so nobody is thirsty forever.
- Empty drawer: the note, one paragraph per string in `ARCHIVE_NOTE` at the top of the archive section of js/journal.js (to be rewritten). The placeholder caption is `moveOutCaption` beside it.
- `moveOut(plant, destination)` is the one way out of the room: it saves a frozen copy in `st.archive`, removes the monster from the room, its name tag and its ribbon, and captions it. The cat's page stays live. Old saves load with an empty archive. Nothing in play calls it yet; for now only debug's **Move out** button does, on the test copy.
- **Two changes from the brief, because it had already been decided otherwise:** the brief said to reword the brass JOURNAL placard, but that plate was removed on Nov 8 ("I hate that placement") for the SNACKS-style ARCHIVE sign on the top drawer, so the sign stays. And the brief's note and example said Doctor Bug and "the lab"; Doctor Bug is Slowmallow now and is meant to be less sciencey, so the note says Slowmallow and "anyone staying over".
- `python3 tests/archive_shots.py` checks save/load, the empty note, moving out, the keepsake, debug on the test copy and iPhone fit; pictures in `tests/screenshots/archive/`.

### A seedling on the windowsill hides behind closed curtains (Nov 8)

- Request: hide the seedling behind the curtains when they close. The closed curtains hang down past the ledge, so the fabric sweeps over the pot as they close (the same whole-pixel sweep as the curtains themselves), and once they're shut the seedling isn't drawn at all. Opening them shows it again.
- While hidden it can't be petted, dragged or watered; tapping there works the curtains. A seedling on the desk is never hidden, and one you're dragging stays in your hand.
- `python3 tests/curtain_seedling_shots.py` checks it: visible open, mid-sweep, gone when shut (the sill looks exactly like the room with no plant), tapping opens the curtains, back when open, never on the desk.

### The desk drawers are the Archive, not the journal (Nov 8)

- Request: the drawers shouldn't hold the current journal; they're the archive of past inhabitants, and with none yet they hold nothing, just a note about what will go in there once something happens.
- Tapping the drawers (or the ARCHIVE sign) opens a book titled Archive with no ribbons. With nobody moved out yet, its only content is the note: "Nothing here yet. When a monster grows up and moves out into the world, that monster's journal pages and keepsakes will be kept here, along with any postcards sent home." (on the left page, clear of the close button).
- The current journal opens from a monster's name tag (bottom left), as before; the cat's pages are a ribbon inside it.
- `st.archive` will list past monsters once moving out exists (nothing adds to it yet).

### Tamagotchi time: monsters grow on the real clock (Nov 8)

- Feedback: growth and progress felt too slow; go Tamagotchi time, but nobody should be sad about losing a monster, being away a while shouldn't be a big deal, and players who keep the game open shouldn't be burdened.
- **Pace** (normal speed, cared for): a seed sprouts in about 5 minutes, a sprout opens its eyes after about an hour, a kid becomes a teen after about a day, a teen grows up after about 2 more days. Growing goes on at night too. `GROW_FOR` in js/core.js.
- **Missing care slows, never stops or hurts.** Thirsty, lonely or in the wrong light, a monster grows at half speed until you help. (Planned as "pauses", but thirst comes back every few minutes, so pausing would make a game left open grow slower than one that's closed. Half speed matches being away, so keeping the game open never does worse.)
- **Away: half speed, at most one age per absence**, so nobody misses a whole age. A background tab counts as away too. Needs only drift to "a little thirsty". Nothing ever dies, gets sick or runs off. Welcome back says what grew ("While you were away: Pip grew into a teen!"), and you see it in the room.
- **Good morning no longer ages anyone.** Bedtime stays as a cozy thing to do; the morning line still names who slept well. Old saves: a night's growing credit counts as at least half the current age already grown.
- `python3 tests/growth_test.py` checks it: on-time growth with a caption, half speed when thirsty, no aging at Good morning, 3 hours away = half speed and one age at most, 5 days away = still one age, a 2-hour background tab counts as away.

### An ARCHIVE sign on the desk drawers replaces the JOURNAL plate (Nov 8)

- Feedback: the JOURNAL plate was so small it went unnoticed, and that spot was disliked. It's gone; instead a sign reading ARCHIVE in the same style as the SNACKS sign (cream label, gold rim, dark outline, clipped corners, wine letters) sits on the top drawer, in front of its knob. Drawn in code on whole 2-unit pixels with 4x6 pixel letters, lit like the drawer wood (darker at night, warm under the desk lamp), moves only with the drawers' idle wiggle, and tapping it opens the journal like the rest of the drawers.

### Doctor Bug is now Slowmallow, a sloth; every chatter line is backed by what you see (Nov 7)

- **Slowmallow** (as decided): no more Doctor Bug, no doctor or professor. The one who sends seedlings is a cute sloth named Slowmallow (first written Slow Marmamallow, then settled as Slowmallow) who only communicates by paper airplane and is helping monsters become good members of society. Every caption, the journal note and the code comments use the new name; the paper-airplane note on the windowsill is the same.
- **Chatter lines** (follow-up to the welcome-back rule: anything said must be clearly there). Every pet, water and idle line now comes with an action the moment it's said: leaning toward your hand, a sly grin, a proper nod (a one-pixel dip), a wiggle, a bounce, hearts, eyes closed while humming, two little sips, two splashes of drops on the floor, leaning over toward a sleeping cat (only when the cat is asleep). Lines with nothing visible behind them were cut ("counting the books on the shelf", "trying to lick the window", "glows a little", "blows bubbles", "just vibing", "facing a different direction"). The smoke test checks that every line comes with something visible.

### Welcome back tells what happened, and it's really there (Nov 7)

- Request: the opening message should tell what happened and how everyone is, in fun ways that fit each monster's temperament, mood and relationships, with clear evidence; anytime a status or action is announced it must be clearly reflected in the room, not just a concept. (Before, one greeting per personality repeated every start, and lines like "is somehow facing a different direction" had nothing behind them.)
- The game now makes it happen, then says it. Away 30+ minutes: everyone got a little thirsty (paler); then, from what's true of them: **friends** scoot close together; **bickering** pairs sulk on opposite sides of the room with grumpy faces, then make up with hearts; a **very chaotic** one is bouncing in moon gravity; a **chaotic** one wandered to a new spot ("wandered over by the window"); after 6+ hours one **dozed off** (Zzz). **The cat** curls up next to the monster it naps with most (or a sweet one once fond of you), naps as far as possible from a **spooky** one, or else naps somewhere named.
- The welcome is a few short captions one after another (the hello, then each thing that happened), not one long one. Friends are placed side by side, never overlapping.
- The **greeting** is a small thing the monster does right then: a heart (sweet), a sly grin (mischievous), a happy wiggle (wiggly), a proper nod (tidy), a bounce (easygoing), about half the time.
- Follow-up: the same rule applies to the idle voice lines (e.g. "is counting the books on the shelf"); each will get a visible action or be cut.

### No "Plant another seed" on the start screen (Nov 7)

- Request: a second monster should only come through Doctor Bug. The start screen now offers just Continue and Start over; the second-seed code behind that button is gone. Doctor Bug's paper-airplane note (late teen, one plant, your yes) is the only way a second plant arrives.

### Every relationship gets its own spread in the journal (Nov 7)

- Request: in each animal's journal, each relationship should get its own page with fun details and milestones, simple and very nice.
- After an animal's main spread, little pixel arrows at the bottom corners flip to one spread per relationship (same 2-frame page turn): a monster has "Pip & you", "Pip & Mortie" (the other monster) and "Pip & Tofu"; the cat has "Tofu & you" and "Tofu & Pip" for each monster.
- **Left page:** the two side by side (your tiny hand for you, the cat's picture for the cat) with a heart or a squiggle between, and a fun detail: favorite treat and favorite story (the book read most) for you; "Best friends" / "Bicker, then make up" / "Getting to know each other" between monsters; "Naps close by" / "Keeps an eye on each other" / "Still sniffing around" with the cat; the cat's trust words, paws and favorite nap for the cat & you.
- **Right page:** milestones as stamps that fill in (faint until then). You: first hello, first pet, first treat, first story, a favorite treat, right on time, a title, all grown up. Two monsters: met, first bicker, made up, cheered up, friends. A monster & the cat: first sniff hello, napped nearby, cat buddy, spooky face. The cat & you: first sniff, first purr, lets you pet, naps by your monster, adores you.
- Most milestones come from what the save already knows, so old games fill in right away; the new ones (bicker, made up, friends, cheered up, right on time) are remembered from now on with the day they happened (`ms` on each monster). The carafe hand moved to the right page's bottom left to make room for the arrows.

### Tap a book and the story zooms open (Nov 7)

- Request: touching a book should open it right away instead of dragging. Tap a book in the tray and the story zooms open from it in three quick steps (small, bigger, full; no smooth scaling). You're the reader: the monster you're tending listens (or the other one if yours is asleep), cozy in the armchair with its eyes closed. Dragging a book onto a particular monster still works.

### Seeing their nature: quirks happen on screen (Nov 7)

- Feedback: the game notes monster behavior but it is never seen. Now the quirks are things you watch, not just captions:
  - **Moon bouncer** (new): a really chaotic monster (lawful-chaotic -0.6 or wilder) on the floor sometimes floats up and bounces slowly around the room in moon gravity (a "boing" each landing, drifting side to side, turning at the room's edges), and keeps going until you drag it back down to earth. At bedtime it lands and stays. Caption: "Penny floats off in moon gravity! Drag Penny back down to earth." It's a quirk stamp in the journal.
  - **Bonks things:** it hops over toward the thing it bonks, then back, and the thing bounces as it lands.
  - **Spooky face:** a shark grin at the cat, with a hop toward the cat.
  - **Tidy:** a quick, neat little shuffle in place.
- All moves are whole steps of 5 room units (one art pixel). `python tests/nature_shots.py` pictures them.

### No genders; the cat's page shows how the cat feels about you and each monster (Nov 7)

- **No genders** (a standing rule): no he/him/his or she/her in anything the game says. The cat's lines use the cat's name ("Tofu lets you give pets now.", "Tofu is still shy. Let Tofu nap."), the fairy tale's moss sprite is "the sprite", and the debug drawer says "the cat".

- Request: a place to see Tofu's relationship with the player and with the monsters. It's the cat's journal page (the paw ribbon), not a separate menu, and stays wordless with no numbers (the journal's rules).
- **You:** a tiny hand next to the cat's trust paw prints (1-4).
- **Friends:** a tiny portrait of each monster with a heart (the cat naps curled up by it) or a little squiggle (it makes spooky faces at him more than he naps by it); nothing until something has happened between them. Counted from what actually happens in the room (new save field `catBond`).
- The numbers (naps by each monster / spooky faces, nap spots) are in the debug drawer's Cat section, under Trust.

### Story time in the armchair; kids in the armchair; the cat always answers (Nov 7)

- **Reading, take two** (feedback: the book should open toward us, small enough to see the monster cozy in the chair, and the story should be visible). A monster given a book hops into the armchair (if nobody's there; otherwise it reads where it is) and a small open book faces us on the right half of the room with the story on its pages, two at a time. Tap the book to turn the page (a 2-frame flip); after the last page it closes, hops back to the shelf, and the monster goes back to where it was. Tap the room to close it early. The in-room open book and rising symbols are gone.
- **The stories** live in **js/stories.js** for editing: six short pages each for the fairy tales, the Almanac of Rules, the nonsense poems and the forbidden grimoire, about 12 words a page so they fit on a phone.
- **Any monster can sit in the armchair**, kids too (that was chosen), and dropping it anywhere over the chair, back or seat, counts. The cat gets up and leaves when a monster takes the armchair, napping or awake, and doesn't pick it while one is there.
- **The cat always answers a touch:** while walking he stops for a moment (a purr and a heart once he trusts you, a little "hmm" while shy); when he's had enough, a flick and a "hmm" and he keeps going.
- **Kids and big monster food:** a treat dropped on a kid goes back to the tray with "Pip is too little for big monster food."

### Reading: a book tray and a monster that reads in the room (Nov 7)

- Before, a text bubble listed the books, a plain rectangle followed your finger, and the monster just got a caption. Feedback: neither the delivery nor the reading was good.
- **Touch any book** (both bookcases, the book on the milk crate, the book stack by the desk) and a small cream tray of the four special books slides out along the bottom, each a pixel cover drawn in code in its own color with a little emblem. The tap areas are the rows of books only, kept clear of the snail, the boxes, the floor lamp, the snow globe, the moon box and SNACKS; a monster or the cat sitting on the crate or book stack is tapped first.
- **Drag a book to a monster** (kid, teen or adult, awake), same feel as the treat tray. Let go anywhere else and it goes back to the tray; the tray hides after a few seconds or when you tap away.
- **It reads in the room** for about 8 s: an open book in front of its body, a page standing up and landing every 1.4 s (a 2-frame swap), a few tiny symbols from that book rising on whole pixels (hearts, little squares, squiggles, sparkles), eyes softly closed while it listens. Then the book closes and hops back to the shelf. The reading caption and everything reading does (company, nature, pots) are as before.

### The opening, name tags, the cat's name, bigger captions, a wiggle every 10 s (Nov 4)

- **Every new game opens in the daytime with the curtains open and both lamps off** (from the quiz on), whatever the room was doing before.
- **The name comes with the seed.** When you plant (a new game or "Plant another seed"), the seed is named from js/names.js and the hello caption shares it: "Hello, Tuffet Mossmuffin! Your little seed is on the window sill growing, ...". No naming screen (that was chosen over a name step in the opening); rename anytime by tapping the name in the journal. When its eyes open: "Tuffet opens its eyes!" (a plant that somehow has no name yet still gets "Hello, ...! Its eyes are open.").
- **Name tags:** each monster's full name sits in a small cream pill at the bottom left of the room, side by side when there are two. Tap one to open that monster's journal page. Hidden on menus and in the journal. (It was asked for, an exception to "no HUD".)
- **The cat has a name** too, from CAT_NAMES in js/names.js (Biscuit, Mochi, Pumpkin...), picked once per game and kept in the save. His journal page shows it (tap to rename) and his captions use it: "Biscuit sniffs your hand. A start.", "Biscuit curled up next to Tuffet.", "Pip made a spooky face at Biscuit. Biscuit is unimpressed and leaves."
- **Captions are about 25% bigger** (31 px at full size, at least 16 px on a phone).
- **Idle wiggle: one item every 10 s.** If something else is moving or you're touching the screen, it tries again a second later instead of waiting the full 10 s.

### Feeding: drag a treat from a tray to a monster (Nov 4)

- Request: feeding simple and satisfying with a finger or a mouse, with no new art.
- Tapping the SNACKS cabinet shows a small cream tray (the caption pill's style) along the bottom of the room, ending under the cabinet, with the seven treat pictures in a row, each a thumb-sized (46 px) target, no words. It sits low so it never covers a monster's face.
- Press a treat and drag: it follows the finger, drawn a little above and to the side (away from the thumb; the other side when left-handed). Pointer events, so a mouse drag is the same.
- Over a monster that can eat (teen or adult, awake, not full) that monster opens its mouth (mouthB_02). The drop area is its whole body plus a generous margin. Let go there: chomp (closed, open, closed; 110 ms each) with a 2 px squash on the open frame, then its usual treat reaction. Let go anywhere else, or over one that can't eat (a kid, asleep, full): the treat just goes back to the tray.
- The tray hides when you tap away, or 4 seconds after the last treat.
- Removed: the Treat jar bubble, the "Tap a monster to offer the treat." caption, and the unused floor-bouncing treats code. Kids no longer eat treats (teens and adults only, as asked).
- Tests: the smoke test drags a treat to an adult (it eats) and to the floor (it goes back); `python tests/feed_shots.py` does it with a real mouse on a phone-sized screen and saves the tray, the open mouth and the chomp to tests/screenshots/feed/.

### Seedling pot sits on top of the desk (Nov 4)

- The desk spot was at the bottom of the desk's front apron (y 558), so the pot hung in front of the desk and over the chair. It now stands on the desktop just behind the front edge (y 536), between the radio and the desk lamp (x 1268), in the lamp's pool of light. Same depth as the desk (its legs), so it stays about the radio's size.

### Captions always name the monster; seeds can be named early (Nov 4)

- With the cat and often two monsters in the room, a bare "it" doesn't say who. Every caption about a monster now names it first, and "it" only follows a name in the same caption: "Pip is full. Maybe later.", "Shh... Pip is sleeping off a snack.", "Burp! Pip is so full it's dozing off.", "Pip grew a pizza bow!", "Pip listens to the fairy tale, very still.", "A little frown: Pip is lonely. Pet it or read to it.", "Pip is already a teen with big ideas and a bigger pot.", "Pip, no longer a moss-monster? ...", "Hello, Pip Wobblebean! Its eyes are open." Unnamed seeds and sprouts are "The seed" / "The sprout".
- Mornings name who slept well ("Pip slept well...", or "Both slept well and their dreams were..."); before, only the plant you were last tending counted. Welcome back names everyone ("Pip and Mortie missed you."), and being away makes both a little thirsty ("Both got a little thirsty."), not just the one you were tending.
- The cat's lines say "The cat" ("The cat sniffs your hand. A start.", "The cat is still shy. Let it nap."). "Tap a monster to offer the treat." "Doctor Bug will send the seedling over in the morning."
- A new game starts as a seed, which had no name to tap, so the monster couldn't be named. Now the journal title is tappable from the start: a seed or sprout shows its species there, and a tap names it. When its eyes open it keeps that name and the hello uses it.

### Every monster gets a silly, cute name (Nov 4)

- When a seed opens its eyes (becomes a kid) it gets a two-part name, and the caption says hello once: "Its eyes open! Hello, Pip Wobblebean!" The name is saved with the plant and goes everywhere with it (later: freed plants' postcards).
- The names live in **js/names.js** for editing: 30 first names and 30 last names in four flavors. The plant's nature picks the flavor (its strongest lean): good = soft and sweet, evil = spooky-cute, lawful = tidy and proper, chaotic = wiggly and zany; an easygoing plant mixes them all. Two plants never share a first name.
- The journal page shows the name on top with the species small underneath. Tap the name to type a new one (16 letters at most); clearing it keeps the old name, with a gentle "Back to Pip Wobblebean." No other naming screens or buttons.
- Captions use the first name where a plant is the subject: voice lines ("Pip waves every leaf at you."), "Right on time! Pip loves a routine.", treat reactions ("Pip loves the cotton candy!", "Pip's usual!", "Pip eats it… politely."), friends and bickering ("Pip and Mortie are friends!"), "The cat curled up next to Pip." Seeds and sprouts are still "it".
- Old saves: plants that already have their eyes open get named quietly on load, with the same generator.

### A JOURNAL placard on the desk drawers (Nov 4; replaced by the ARCHIVE sign Nov 8)

- A little brass nameplate reading JOURNAL sits on the plain bottom panel of the desk drawers (under the third drawer, the only part of the drawer front with room for it; the drawers above each have a knob in the middle). Drawn in code from the room palette on whole 2-unit pixels, dark outline, a tiny 3x5 pixel-font label, four little screws. Why: like the SNACKS sign, it says what the drawers are for without any hint that blinks.
- It never glows, blinks or bounces; it moves only with the journal drawers' idle wiggle.
- Lit like the wood around it: the panel's color in the current room picture (time of day, lamps, curtains) against the daytime picture shades it, so it's darker at night and warm under the desk lamp. When lighting moves into code, it should use the same light as everything else.
- Tapping it opens the journal (it's inside the drawers' tap area). `python tests/placard_shots.py` pictures it at day, golden hour and night with the desk lamp on and off.

### The journal is a keepsake book (Nov 4)

- Request: the journal should be a cozy keepsake, not a status screen: calm, almost no words, no numbers, no meters, no settings screens, no new art.
- It's an open book over the room (cream pages, dark stepped pixel outline) that fits an iPhone held sideways with no scrolling. Ribbons along the top pick the page: one per plant (two at most) and one for the cat. A page turn is a 2-frame swap (the right page lifts, then lands on the left). Tap outside the book or the little x corner to close.
- **A plant's pages:** its portrait as it looks now (age, face, worn charm, drawn by the game itself), a growth row of five silhouettes from its own sprites filled in up to its age, "Born ..." from its nature; Likes (a sun, cloud or moon for its light, and the last treat it loved, blank until then); Friends (a tiny portrait of the other plant with a heart or a squiggle, or nothing); Titles as stamps once earned; Charms as stickers once earned (tap to wear, tap again to take it off); Quirks as ten stamp spots that fill in the first time each is seen (unseen = faint dashed outline).
- **The cat's pages:** his picture, trust as 1-4 paw prints, his three favorite nap spots as tiny icons (counted from where he settles), and four quirks as stamps (Sniffs hands, Purrs, Plant buddy, Had enough) that fill in the first time you see them.
- A hidden "Out in the world" page waits for later (freed plants, postcards, Doctor Bug's notes); it shows only once it has something in it.
- Gone from the journal: day, time of day, today's checklist, teaching paragraphs, the good/evil and lawful/chaotic bars, "Lately", the x/5 treat counters, Say goodnight (the armchair does that) and pots. All that save data is kept; the debug drawer's plant section shows treat counts, Lately, pots and today's checklist next to the alignment sliders.
- The left-handed carafe setting is a tiny hand inside the back cover (tap to flip); Doctor Bug's "Not yet" note is a little paper airplane tucked beside it.
- New save fields: `fav` (per plant), `catNaps` and `catSeen`.

### Idle wiggle: these seven, more often (Nov 4)

- For now only the floor lamp, desk lamp, snow globe, journal drawers, SNACKS cupboard, carafe and the readable books (the shelf the book menu opens from) wiggle. One at a time, every 30-60 s (was every 2.5-5 minutes), each under half a second (4 frames x 110 ms, one art pixel). Why: the things you can use should gently show themselves more often. The armchair, the shelf plant and the doodad fidgets (snail etc.) are off the list for now; the snow globe is perfect as an interaction as it is.

### Seedling pot sits on the windowsill (Nov 4)

- The windowsill spot was below the ledge (y 564, the bottom of its orange front) and right at the armchair's edge (x 478), so the seedling pot looked like it floated in front of the chair. Now it's on top of the ledge (y 539) in the open middle of the sill (x 400). The cat's sill nap spot uses the same surface, so he sits on the ledge too (he and a seedling never share the sill). Doctor Bug's note moved over to x 452 to stay on the sill.
- Removed the mischievous welcome-back greeting "... acts like it didn't notice you. It noticed." (By request.)

### The second plant is opt-in: Doctor Bug's note (Nov 4)

- When your only plant is a late teen (it has spent at least one night as a teen, or is already grown), a little pixel paper airplane from Doctor Bug glides onto the windowsill once and sits there. Nothing blinks or loops.
- Tapping it asks "I have a seedling in need of a home. May I send it over?" with **Yes, please** and **Not yet**.
  - Yes: the seed arrives the next morning in the little pot, with "Something taps the window and a seed drifts in on a paper airplane note from Doctor Bug." (A short "Doctor Bug will send it over in the morning." confirms the yes.)
  - Not yet: the note goes into the journal, where "Yes, please" works anytime, and Doctor Bug lands another note in 3 days.
  - Tapping away leaves the note on the sill.
- No note when there are already two plants. Why: nothing should appear without the player agreeing. The old window gift seed is gone. The only other ways to get a second plant are ones you start yourself: "Plant another seed" on the start screen, and the breeding offer (which asks first, and can't happen while two plants fill the room).
- `python tests/bug_note_shots.py` plays the whole flow and saves pictures to tests/screenshots/bug_note/.

### A softer UI look: Fredoka, cream pills (Nov 4)

- Request: the text bigger, cuter and less 16-bit. All HTML text (captions, bubbles, menus, the journal, buttons) now uses the rounded Google font Fredoka instead of Pixelify Sans, about 20-25% bigger, on phones too. The room and sprites stay pixel art.
- Captions are a cream pill (#fff4e2, text #4a2a4f, 2px #e8c9a8 border, 3px #d9b08c shadow) 3% from the top, still moving aside so they never cover a plant's face. The little tail is now a soft rounded point toward whoever is talking.
- Bubbles are the same cream with 18px corners. Buttons are soft peach/cream pills with no black outline and lift 1px on hover. The debug and full-screen buttons and the debug drawer are rounded to match.
- `python tests/ui_shots.py` checks the look and saves pictures to tests/screenshots/ui/.

### WORKING.md: how every session works (Nov 4)

- WORKING.md in the repo root, read at the start of every session, says: read README.md, RULES.md and DECISIONS.md first; change one thing per request; run tests/smoke_test.py before and after every change and fix what it breaks; show screenshots; log decisions here with the reason; commit and push to main only when tests pass. Why: so every session follows the same habits without them being repeated.
- The decisions moved out of README.md into this file so they're easy to find and add to.

### Captions in their final words (Nov 4)

- Every caption now uses the final wording from the "Monster Plant captions" doc: short, a cozy storybook voice, no game terms or numbers (no good/evil/lawful/chaotic, no "2/5 toward ...", no "counts as company"). The journal holds the mechanics.
- No parenthetical hints like "(New quirk in the journal.)", and nothing flashes in their place.
- After a treat you only see its reaction ("Nom.", "Its favorite!", "It eats it… politely."). Each book has its own line. Mornings say "Morning! Day N." plus a line only after a perfect day; there's no "it would have grown faster with..." line, because that felt like being graded.
- The professor is **Doctor Bug**: the gift seed arrives "on a paper airplane note from Doctor Bug" (still asked in the consent bubble).
- A sprout gets one "A sprout!", not one line per sprout step. A faded charm says "No longer a moss-monster? ..." (the word comes from the treat).
- How long a caption shows: 2 s + 0.3 s a word, so short lines get 3-5 s and the longest 6-8 s (never more).
- Doc lines with no place in the game yet: the too-bright, too-dark, light-spot and "it scooted somewhere shadier" captions were taken out earlier (needs show on the monster, no light text boxes), so they weren't added back. The hunger hint is gone.

### Never more than two plants (Nov 4)

- At most two plants live in the room at once (`MAX_PLANTS` in js/saving.js). The window's gift seed doesn't ask when the room is full, "Plant another" on the start screen hides, and debug won't add a third.
- So two adults no longer make a seed: breeding needs two adults, and that already fills the room. The breeding code stays in place for if the cap ever changes.
- An old save that already has three plants keeps all three (nothing is taken away); no new one comes until there's room.

### Smaller sparkle, close to the plant (Nov 4)

- The sparkle that twinkles when a plant is listening (petted, read to, the cat nearby) is half its old size and tucked against the plant's upper right side, half on the plant. It used to be as big as a kid's face and sat far enough out that an adult's sparkle landed on the plant next to it.

### Fixes: no error box when plants move; slower drying (Nov 4)

- The error box that popped up when plants moved was a real bug: in the code that sends a plant on the floor toward better light, a comment swallowed the line that set up its variables ("bd is not defined"). That stopped the game's update each time, so plants froze for a moment. Fixed; the plant now walks to its light as it should.
- Drying is 3x slower: thirst rises at .11/3 per game minute (was .11). At normal speed the gray starts after ~6 min, it's thirsty after ~8 min and fully gray after ~12 min. Under the little flame it still dries twice as fast.
- The idle wiggle is now one art pixel (5 room units) instead of 1 room unit, which was too small to see, especially on a phone. Still a quick two-frame nudge, one item at a time, at most once every 2.5–5 minutes.
- Radio and pet bed are out of the idle wiggle until they really work (the radio plays and tunes; the pet bed calls the cat). The snow globe, snail and journal keep it.

### Idle wiggle: only things that work (Nov 4)

- **Rule for every future build:** only things that actually work get the idle wiggle. When a coming-soon item is built (radio, snow globe, snail, pet bed, scratcher, journal, seasonal items...), adding it to `IDLE_ITEMS` in js/fidgets.js is part of that build. Don't add anything ahead of time.
- Books: only the four special readable books, never the shelves, the book stack or the crate book.

### The shelf plant rustles (Nov 4)

- The plant on the trinket shelf rustles like the vines instead of bouncing as one piece. A tap nudges the leaves near your finger, and they sway back within about a second. Its pot (whose green diamonds look like leaves) stays still. Its rare idle wiggle moves only its leaves.

### New plants only with your OK (Nov 4)

- Nothing appears out of nowhere. The window's gift seed and a seed your two adults make are both offered in a little bubble by the window ("A little seed is tapping at the window. Plant it in the little pot?" / "Your … and your … made a seed together. Plant it?"), with Yes, plant it and Not now. A seed is planted only on yes.
- Not now, or tapping away, means no seed. The gift seed asks again 3 days later; two adults can make another seed on a later day. It never asks at night, or while you're carrying something or have a menu, a book or the journal open.
- Why: a second plant once appeared while the debug drawer was open, and it was confusing, not calm.
- Also: when you drag one plant, only that plant follows your finger (before, every plant was drawn following it). The debug drawer's plant tabs show each plant's age, so you can see which one you're changing.

### The old cat is back, for now (Nov 4)

- You missed the old cat (the new one looked warped), so `OLD_CAT=true` in js/cat.js draws the old frames from `old_cat/` again, at their own size on the same perspective curve. The new cat's PNGs are untouched; set `OLD_CAT=false` to bring him back.
- The old cat has 13 frames. Moments that only the new cat had a drawing for borrow the nearest old one: sitting for annoyed, back turned and grooming; his blink-sit for the slow blink; his normal pet frames instead of belly-up. Walking left mirrors his walk, as he used to. His old pet frames have the back-scratcher drawn in, so the separate one is off.
- Everything he does stays the same: naps, trust, the had-enough walk-off, never hidden behind a plant.

### Growing up again: the right light counts, and any tap at night says good morning (Nov 4; growing replaced by Tamagotchi time Nov 8)

- Plants were growing about half as fast as they should. "The right light" only counted for the day when you moved a plant out of bad light, so a plant that sat happily in its right light all day never got it, and topped out at 2 of the 3 needs (about an age every two nights). Now it counts once the plant has spent a little while in its right light that day (LIGHT_OK_FOR = 30 game s, about 15 s at normal speed).
- The goodnight caption says "Click anywhere to sleep until morning", but only the plant or the armchair worked. Now any tap at night (except the lamps and the curtains, which still switch) offers Good morning. Plants only age at Good morning, so a day has to be put to bed (Say goodnight in the journal) for them to grow.
- Bubbles stay inside the room when you tap near an edge.
- `python tests/growth_test.py` checks it: a fully cared-for kid grows overnight, and two nights of light and water grow it again.

### The carafe faces the way it's moving (Nov 4)

- While you carry the carafe, it faces the way it's moving: right = as drawn (spout on the right), left = mirrored. The tilt and pour frames flip with it, so it always pours from the spout on the side it faces, and the drops and the "over the plant" check follow that spout.
- An instant flip, no rotation or turning animation (DS rule). It only turns after moving 12 px the new way (FACE_TURN in js/care.js), so a jiggling or resting finger never flickers it, and it keeps its last facing while held still.
- When picked up it faces away from your thumb (right-handed: left). The left-handed setting still moves it to the up-and-right side of your finger.

### Where each age can go (Nov 4)

- Kids and teens can stand on the floor too: drag them onto the rug. They can also sit on the milk crate or the book stack.
- Adults are too big for the crate and the book stack. Dropped there, they land on the floor; a teen sitting on one that grows up moves down to the floor.
- Teens and adults can sit in the armchair awake: drag them into it. While one sits there, it's theirs: nobody else naps in it, and the cat doesn't take it. Any age can still nap in it when the chair is free.
- Never sharing a space or on top of each other (your rule): one plant per piece of furniture, and a plant only goes where its picture wouldn't overlap another plant's. Drag a plant near a free spot it fits on (the spots glow while you drag) and it sits there; drop it anywhere else and it stands on the nearest clear bit of floor. If there's no clear floor anywhere, it goes back where you picked it up. Seeds never land on a taken pot spot either. Plants walking around on the floor (scooting to their light, wandering) keep to clear floor the same way.
- Plants on the floor scoot toward their light and wander; plants on furniture stay put. The cat curls up next to a plant only when it's on the floor.
- Debug → Plants → Spot picks the floor, crate, book stack or armchair.

### One perspective for every size (Nov 4)

- All the separate size rules are now ONE: each spot has a depth, the row where its furniture touches the floor (the armchair's feet, the book stack's bottom, the crate's bottom, the desk's legs, the wall under the windowsill; on the rug, the plant's own row). One straight-line curve gives the scale: 100% at the front of the rug (918), 63% at the back wall (748). `DEPTH`, `depthK` and `spotDepth` in js/room.js.
- The curve's horizon (464) is set so the armchair comes out at the 66% you OK'd for plants asleep there. A kid in the armchair and a kid on the book stack are now the same size (~198 px). Before, the chair kid was 152 and the book-stack kid was drawn full size.
- At 100%: kid 297, teen 431 (1.45x), adult 565 (1.9x, the same 60% of the room as before). Every kid is the same height; a teen or adult drawn shorter than usual still isn't blown up, so species 4, 6, 15 and 16's teens come out at 1.13–1.36x.
- Seedlings, the cat, the carafe, treats and books all use the same curve. The cat keeps his old front-of-room size; carried things take the depth of the plant you hold them over.
- Kids and seedlings are smaller than before (they sit about 2/3 of the way back); adults at the back of the rug are 72% instead of 90%.
- Debug → World → Depth lines shows each spot's depth and scale.

### Carafe: pours from the left for right-handed play (Nov 3)

- With the phone held sideways in the right hand, the tilt and pour frames used to lean toward your thumb. They're now drawn mirrored (flipped when drawn; `carafe_tilt.png` and `carafe_pour.png` are unchanged), so the spout is on the left.
- The carried carafe sits a little up and to the left of your finger, so your thumb doesn't cover it or the spout.
- The pour frame, the "is it over the plant" check and the drops all follow the spout, not your finger: it waters when the end of the stream is over the plant.
- Journal → Settings → left-handed flips it back: the spout is on the right and the carafe sits up and to the right of your finger. It's one setting for the whole room, and it's saved.

### Captions: a cozy speech bubble that doesn't nag (Nov 3)

- Captions are a cream speech bubble at the top of the room, with a stepped pixel outline (no blur, no shadow). It's small on a phone, never covers a plant's face, and keeps clear of the buttons at the top right. When a plant or the cat is "speaking", a little tail points down at them; tips have no tail. It fades in and out and stays about 1 s per 4 words (at least 3 s).
- One caption manager (`tell` in core.js) decides what shows. Important lines always get through: welcome back, morning, goodnight, a new seed, a new age, pollen, a title, a new trait, the cat's trust milestones. Teaching tips show once ever, remembered in the save. Replies to what you just did can't repeat within 10 minutes. Ambient chatter (voice lines, quirks, friends and bickering) is limited to one every 45-90 s, and none while you're carrying something, dragging, holding a tap, or reading (treat jar, books, journal).
- No line repeats within 10 minutes. Neither does one event however it's worded: bickering, making friends, each plant's quirk. Voice lines come from a shuffle bag that never repeats any of the last 15 picked for that event, and stays quiet when every option was used recently. Why: the old bottom caption repeated itself and talked over everything.

### Debug never changes the real game (Nov 3)

- Opening the debug drawer switches to TEST MODE: the game keeps playing on a copy of the real save, saves go to a separate test slot (`mp-test`), and a red TEST MODE label shows. **Back to my game** brings back the real save and the cat exactly as they were. Anything the game had scheduled for later while testing (a seed arriving after Breed now, a title cheer) is dropped, and test captions are cleared. **Keep these changes in my real game** saves only after a second tap. Why: the old panel changed the real save directly (its Reset even deleted it).
- The drawer is phone-first: it slides in on the right and the room shrinks to fit beside it, so none of the room is covered. Collapsible groups, big touch targets, sliders for numbers. **Hide** shows the room full size with the settings applied. Presets are kept on the device (`mp-presets`), never in the save.

### When the cat has had enough, he leaves like a real cat (Nov 3)

- When he isn't into being touched (shy and napping, or petted more times than he likes), he gives a second of the annoyed look (ears back), then gets up and walks off at his normal pace. He goes to a spot a comfortable way from where you touched him and from the plants, often a higher one (milk crate, book stack, armchair, the windowsill when the curtains are open).
- There he sits awake for 30-90 s: back turned and looking over his shoulder, a little grooming (two frames swapped slowly), back turned again, then sitting with a slow blink now and then. Then he loafs with his eyes open for 60-90 s, and only then dozes off into a real nap.
- Touch him while he's settling and he calmly moves once more: no annoyed look, no penalty. Each move makes the settling at least 10 s longer, so it takes a little longer before he's open to pets again. Trust never goes down. Shy cats still warm up by sniffing your hand when they're awake.

### The cat is never hidden behind a plant (Nov 3)

- Before he takes a nap spot, the game checks his picture there against every plant drawn in front of him, with real pixels, not boxes. If more than 20% of him would be covered, the spot doesn't count. On the rug and next to a plant he slides sideways to where he's in view.
- If a plant moves, scoots, wanders or grows in front of him while he naps, he gets up after a moment and walks somewhere he can be seen. No trust is lost and there's no caption. Walking, he may pass behind a plant, but he never stops there: if his spot got covered on the way, he picks another.

### Calm down: still sleepers, rare Zzz, slower drying (Nov 3)

- The sleeping cat shows ONE picture per pose (curl1, loaf2, side1). Breathing is done in code: once every ~4.6 s his body rises 1 px for about 1.8 s and settles back. Whole pixels, never more than 1 px, and his paws stay on the surface (a row low in his body repeats). Why: swapping between two different drawings about once a second made him look like he was panting.
- Zzz, for the cat and the plants: one single Zzz drifts slowly up (40 px over 4.5 s), fades in, then fades out gently. Each sleeper gets a new one every 12-20 s (random), and never two in the room at once. Why: the constant Zzz loop was busy. The gentle fade is an exception to the no-fades rule, made on request.
- Drying out is half as fast. There was never a separate sun rate: thirst rises at the same speed everywhere, doubled only for the extreme little-flame case, so the base rate was halved. At normal speed, from just watered: it starts graying after about 2 min (was 1), is thirsty after about 2.7 min (was 1.4) and fully gray after about 4 min (was 2). With the little flame, it's half those times.
- The gray comes on gradually in 16 tiny steps instead of 4 visible ones. Watering brings the color back smoothly over 2 s. Still pre-made, cached looks; nothing blends live.

### New cat (Nov 3)

- The new cat design replaces every old cat frame (old ones in `old_cat/`). Each pose was cut from the sheets by removing the magenta only (outlines kept, no resizing, recoloring or redrawing). Frames that swap (walking, petted, lying on its side, the back-scratcher) share one canvas, lined up on the sheet, so they don't jitter.
- Size is set in code, never by resizing the PNGs: one cat scale (`CAT_K` in js/cat.js) brings him back to the old cat's size in the room. `cat_poses.png` was drawn about 1.2x bigger than `cat_design.png`, so its frames (and the back-scratcher, drawn to match it) get a fixed `POSES_K` on top. That way every frame is the same cat size: sitting and blinking don't jump. He's drawn crisp (no smoothing).
- The back-scratcher is now its own sprite. While he's petted it rests on his head from above right, and its 2 frames swap with the 2 petted frames (a gentle rock). When he adores you (BFF trust) he sometimes rolls belly-up instead, with the scratcher over his tummy.
- Asleep on its side (Nov 3, later): a new 2-frame breathing pair (`cat_side_sheet.png`) replaces the poses-sheet one (kept in `old_cat/` as `*_poses_sheet.png`). It's drawn about 2x bigger, so `SIDE_K` makes it exactly as tall as the sleeper it replaces.
- Loaf: eyes open for a moment after he settles, then dozing (Zzz only once his eyes close). Sitting awake: a slow blink now and then. Walking left uses the drawn left frames. The curled breathing is a real frame now (no 1 px shift).
- Napping next to a plant, he sits far enough away to clear it even belly-up, and when he's on the same line as a plant he's drawn in front of it, never behind. His windowsill spot moved 20 px right so his longest poses stay on the sill. `python tests/cat_shots.py` pictures him in every spot and frame and fails if a cat pixel ever lands on a plant.

### Seedling pot art (Nov 3)

- The code-drawn seed pot is replaced by the seedling sheet: soil while it's a seed, the first sprout, then the bigger sprout halfway through the sprout stage, each swapping its 2 frames slowly (about every 1.7 s). Cut with the magenta removed only, outlines kept, every frame lined up on the pot's rim and bottom so only the plant moves.
- Drawn at exactly half size in code (`SEED_K`, js/plants.js), never resized: the sheet's pot is 238 px across and baby_01's is 140, so the seedling pot comes out a bit smaller (119), and halving keeps whole pixels crisp. It rests on the windowsill and desk surface lines by its real bottom like every other plant. Thirst gray and sun toast use the same steps as other plants; a leaning sprout moves only above the rim.

### Everything sits on its surface (Nov 3)

- Plants and the cat are placed by their real bottom (the lowest solid pixel row of each picture, measured automatically) on one table of surface lines read from the art (`SURFACE` in room.js): windowsill front edge 564, front of the desk top 558, front of the book on the milk crate 639, front of the top book 652, armchair seat 656, cat bed rim 888, the floor 925; on the rug any y is floor (790 back to 918 front). Why: the audit found kids sinking 9 px into the book stack, every teen and adult floating 3-5 px (4 empty rows under each pot), and the cat floating 5 px on the crate.
- Small leftovers go in one table (`NUDGE`, js/nudges.js), set with the debug Nudge tool. It's empty: nothing needed one.

### Needs show only on the monster (Nov 3)

- Light and water needs show only on the plant, in clear steps that heal in steps: withered (too dark: droops, hunches, curls in, a little dull), burned (too bright: squints, leans away, toasty scorched edges and tips; the flame only for a night-lover left in midday sun a long while), gray (thirsty), and a puddle with a soggy droop (overwatered; dries in 3 steps over 30 s). Why: the plant is the one thing you're watching, and hints on objects pulled the eye away and moved room art.
- Removed every hint on objects (carafe wobble and sparkle, curtain sway, window wobble, bouncing book, rattling jar) and the debug "Hints" setting that drove them.
- No light text in play (Nov 3): dropping or moving a plant no longer captions its spot, and there are no too bright, flame, too dark or scooted captions. Why: the placement captions described the spot by day with the curtains open, so a plant in the sun patch with the sheers closed was told it would get too bright. The journal still describes the spot, and the debug Light map shows the light right now.
- Usable things get a rare 1 px idle wiggle instead (once every 2.5 to 5 minutes at most, one at a time, never while touching). Books are left out until the four special books are placed in the room.
- RULES.md now holds the rules (was a README section).

### No curtain wiggle (Nov 3)

- Removed the curtain wiggle that hinted at wrong light: it shifted the whole closed-curtain layer, dragging armchair pixels and showing the pulled-back curtain behind. Light problems show only in the plant (squinting, leaning, hunching). The closed-curtain pieces were trimmed to fabric only (armchair, pillow, throw and wall pixels made transparent; outlines kept).

### Thirst fades to gray (Nov 3)

- A thirsty plant's colors drain in 4 clear steps (pre-made, cached levels, no live blending) until a parched plant is fully gray, pot and all; black outlines stay black. Watering brings the color back one step every half second. Seedlings and kids too. Why: gray reads as "needs something" at a glance and works for every plant color, where browning only touched green leaves.

### Light zones and grow lights (Nov 3)

- Light comes from what you can see: the window's sun patch, a grow-light circle around each lamp that's on, soft room light elsewhere. Why: a shade plant on the left of the rug used to read "too hot" at midday with no sun on it, and the desk lamp did nothing.
- Too much light is gentle: only the midday sun patch (curtains open) or right under a lamp, only for shade and night plants, and only after a while (about 20 seconds at normal speed). It squints and leans away first; the little flame is only for a night-lover left in midday sun much longer. Moving it out fixes it right away. Grown plants scoot off on their own before it gets that far.
- Lamps are grow lights, so sun-lovers grow with the curtains closed or after dark.
- Built so the coming code lighting (one base room + time-of-day grade + window patch + soft lamp glows) draws the same sources plants feel.

**Personality (Nov 3)**
- Every seed is **born with a nature** (leans good/evil and/or lawful/chaotic), shown when its eyes open. Treats, books and play push it; each night it drifts back toward its nature. Why: so personality shows from day one instead of a bland neutral.
- **Signature moves** (pixel offsets only): chaotic hop, lawful bow, good sway, evil grin + shiver, neutral bob.
- **Quirks** every ~1–1.5 min: chaotic bonks doodads / wanders; lawful tidies and loves its usual watering time; good keeps the cat company / cheers up lonely plants; evil makes spooky faces at the cat. Logged in the journal.
- **Treat likes** (the Cult of the Lamb flip): good loves wholesome, evil loves dark, lawful loves its usual, chaotic loves something new. Never refused for personality.
- **Friends and bickering:** same side = friends (moves together, hearts, pollinate sooner); opposite sides = bicker, grumpy faces, then always make up.
- **Titles** for reaching an extreme: Little saint, Little menace, Stickler, Wild child.
- Researched: Animal Crossing personalities, Black & White alignment looks, Cult of the Lamb traits, Petz "constrained randomness" and "never punish the player".

**Several plants and breeding (Nov 3)**
- Up to **3 plants** (to be raised). A seed drifts in through the open window once the first plant is a teen; "Plant another seed" on the start screen. Tap a plant to tend it.
- Two content adults **cross-pollinate** once a day; the baby takes body, eyes and light preference each from one parent (8% chance of something new) and a nature from both. Color/pattern genes not built yet; charms not inherited.
- Only one plant sleeps in the armchair; others sleep in place.

**Moving around the room (Nov 3)**
- Teens/adults can sit anywhere on the rug, front to back. Back of the room = 90% size and a little shadier, but **always clearly bigger than a kid** (teen ≥ 1.45×, adult ≥ 1.9× kid height).
- Plants stand side by side, never hidden behind each other.
- A plant in the wrong light for a while **scoots itself** to a spot it likes.

**The cat (Nov 3)**
- Naps all over (bed, rug, armchair, windowsill, milk crate, book stack), wakes, yawns, walks.
- **Earned affection:** shy → trusting → fond → adores you. Shy cats leave if petted asleep; say hi when it's awake. Fond cats nap beside teens/adults (petting it there makes the plant happy too). Adoring cats wait by the plant when you come back. Small daily cap; never goes down.
- Never on the windowsill when the curtains are closed; never in the armchair when a plant sleeps there.
- **Welcome back** when you return: the plant bounces, and a caption says what happened while you were away.

**Ages and sizes (Nov 3)**
- Five ages: seed → sprout → kid → teen → adult. Teens 45% of room height, adults 60%. Squat drawings aren't blown up. Face kit 0.54× original (eyes made smaller twice).
- Grows one age per night when well cared for. (Replaced Nov 8 by Tamagotchi time: growing on the real clock.)

**Treats and charms (Nov 2–3)**
- Food is optional; needs are water, light and company. Treats pop out of the SNACKS cabinet into your hand; tap the plant: it eats, then **pops** (boing + hearts). Too full = it refuses; a burp and a one-minute nap.
- 5 servings of one treat earns its **charm**, pinned at the side of the head. Give it at least every 3 days or it drifts away overnight; it comes back after 3 servings.
- Rejected art: cotton-candy hat ("brains"), gardener straw hat ("mobile gaming"), a plants-with-accessories sheet.

**Pots (Nov 3): PAUSED**
- Every plant keeps its cream-and-blue-check starter pot (`POTS_ON=false`). Compositing plants into other pots failed (floating, sinking, lost outlines). Future plan: each plant gets drawn in each pot.

**Room (Nov 2–3)**
- Pink book room: day / golden hour / night swaps, floor and desk lamps toggle, curtains slide in steps, real-calendar seasons in the window.
- Tools live in the room: carafe on the stool = watering, SNACKS cabinet = treats, four special books = reading (good/evil, lawful/chaotic), desk drawers = journal, armchair = goodnight.
- Grown plants used to sit at the front edges so tools stay reachable; now free placement on the rug.
