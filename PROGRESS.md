# Where the build has got to

**Now:** Arthur approved the look and agreed this order on 24 December 2026:
1. **Movement test:** built, at [`feel/`](https://afox.im/experiments/foxglove/feel/) (not linked from anywhere). Arthur chose **Nimbler**, now `PLAN` in `sim/feel.js` and used everywhere.
2. **The whole valley above ground,** to explore, with its people and story scenes but no fighting. First version is at [`valley/`](https://afox.im/experiments/foxglove/valley/) (not linked from anywhere): 69 squares, 22 people with lines for each part of the story, the arrival and the theft of the Golden Hours, day and night, map, post boxes, signs, campfires, animals, saving. It uses whatever settings are saved in the movement test. See "What's left in the valley" below.
3. **Combat test:** first version is at [`fight/`](https://afox.im/experiments/foxglove/fight/) (not linked from anywhere): three-swing combo, spin, roll, four tail coats, Jackdaws, Rook Guards, Rattlers, five waves. Arthur likes it at **Nimbler** as it stands, with damage numbers shown by default (24 December 2026).
4. **The Great Hive:** built on 27 December 2026 and enjoyed by Arthur (15 minutes from a new game), at [`hive/`](https://afox.im/experiments/foxglove/hive/), reached through its door in the valley. All 12 rooms, the acorn sling, the Roll Brothers, the Wasp Baroness and the first Golden Hour.
5. **The first hour** (27 December 2026): the opening, the errands, the Hive, the Honey Fair, the drawbridge and the coast with the springy boots.
6. **The Sunken Temple and the Hourglass** are built (27 December 2026), at `temple/` and `hourglass/`, through their doors in the valley. Arthur asked for these before playing again, so that he can come to it fresh and play the first three dungeons in one go. He played them, and on into the volcano and mountain, on 31 December 2026: see "What Arthur said" below.
7. **The list is done** (1 January 2027). Waiting for what he thinks of it.
8. **The Kettle** is built (1 January 2027), at `kettle/`, through a hatch in the crater wall. SPEC.md has its rooms. Emberthorn moved there from Clinker, whose ember iron now makes Hot Heels. Games saved before this swap the one for the other.
9. **The Windworks** is built (1 January 2027), at `windworks/`, through its front door. All five hours turn the sword into Sunthorn at the Great Sundial.
10. **The castle, the Crow King, the ending and the credits** are built (1 January 2027), at `cloudnest/`, by jumping off the top of the mountain with the kite and Sunthorn. He can carry on playing after the credits.
11. **The Souldier** is built (1 January 2027), at `shore/`. Where he is, is in SPOILERS.md. **Arthur hasn't been told where, so don't tell him unless he asks.**
12. **Next:** Arthur plays it from start to finish. Then phones, balance and whatever he says.

This replaces the order in SPEC.md section 19.

## What Arthur said on 31 December 2026

He played from the start to the top of the mountain: "overall great work", and with the rest finished it'd be "a genuinely fun 3h-4h little game". Tick things off here as they're done.

**Broken**
- [x] Fell off the path near the top of the mountain and was stuck behind the ice for good, even after a refresh. Also got stuck during a roll, and in the volcano. He wants an automatic rewind when he can't get anywhere, **not** a "return to the village" button: making your own way back is part of it **Done:** `sim/unstuck.js`. Corvin lifts him out after five seconds in a hole with no way out, or when he pushes every way and goes nowhere. In dungeons he goes back a few steps.
- [x] Sunken Temple, royal key room: a jelly can end up in the water where it can't be hit, so the chest never comes **Done:** flying things never fall in, and anything else that does is put back.
- [x] The count says 69 of 70 chests, and he thinks he has them all **Done:** the map says how many are in each place. The missing one was most likely in a dungeon.
- [x] Satchel: a long to-do list is cut off at the bottom. Water glitch at the bottom of the Reed Beds. Bridge glitch at the Hot Springs. Semolina half hidden by scenery. Two post boxes very close together in the village **Done:** all four. The pool that ran into the sea has gone, and the banks are cut back under the rope bridges.

**Too strong, too soon**
- [x] Three sizes of reward: buttons (low), heart petals (middle), things that change him (high). High ones come later and are earned in little dungeons: a puzzle, or waves of monsters. Some little dungeons can end in less. Not in open fields, and not near the village **Done:** nine burrows hold the big things now. See "Little places" below.
- [x] Extras stack up too much (bubble, sleeve, three ciders). Weaken some. Likes: three parts for a good item, a sword for each country, going back to break things seen earlier **Done:** charms only work from a pocket, and he starts with two. Cider heals two hearts, not three. The Hourglass bosses hit harder.
- [x] The bubble shouldn't be round him all the time. Show it when it's hit **Done:** only when it pops and comes back. 45 seconds now, not 20.
- [x] Springy boots jump over half the puzzles in the dungeons **Done:** a roll is an ordinary roll under a roof.
- [x] Lady Voltaire is too easy: the same post works over and over. The Hall of Minutes can be passed by hugging the wall **Done:** each column sticks her once, then it is flat. After each bite she goes to the middle and sends out a ring. The blades reach the walls.

**The land**
- [x] Ridges, walls, up and down. You should see a place and wonder how to get there. At the moment it's explored tile by tile **Done:** `RISES`, `DENS` and `RIDGES` in `world/plan.js`.
- [x] Use the tail's powers out in the world, and day and night in a few puzzles **Done:** dry bushes and hot coals want water, copper gates want static, and some mushrooms only open at night.
- [x] Some houses to go into, clearly marked, with something worth having inside **Done:** Nan’s, Stitch the tailor, the Three Cups and the Scrapyard.
- [x] More interesting things to spend buttons on **Done:** pockets, dyes for the cape, the cup game and the fighting ring.
- [x] Post boxes should bring up the map to choose from, not a list **Done:** and Old Town's box moved to Glowcap Hollow.
- [x] Chests shouldn't all appear on the map. It turns exploring into a chore **Done:** the bell still rings near one.
- [x] Pip and Fig: three games in all, each harder, with a good prize at the end **Done:** the third ends with second breakfast.

**Words and polish**
- [x] Bosses talk in riddles: he couldn't follow Old Barnacle or the Late King. Clear first, funny second **Done:** 
- [x] Rooms having a name and a second line is odd **Done:** names are only on the map in there now.
- [x] Tail swish going all the way round looks like a sword spin but does no harm **Done:** he turns his back and swats.
- [x] Breaking rocks should feel better. Music perhaps changes too often. Golden Hours should show in the satchel **Done:** they go one after another, and the bits bounce. The music waits nine seconds before changing.

**Keep:** Old Barnacle, the Late King, Little Hand and Big Hand, the sheep, the shooting gallery, post boxes, Corvin, ice that wants a fiery tail.

## Little places (1 January 2027)

- `world/dens.js` is every burrow and house in numbers, `sim/den.js` the rules, `view/den.js` the drawing and `den/page.js` the talking. One page for all of them: `den/?at=press`. They run on the same engine as the dungeons (`small: true`), and the chest at the end is an ordinary chest in `world/hoard.js` with `den: true`.
- A burrow is one idea: `slabs` to step on once each, `lamps` to light before the first goes out, copper `posts`, `blades`, and `who` comes at him in `waves`. To add one, put it in `BURROWS`, give it a hill in `DENS` (`world/plan.js`), a chest in `world/hoard.js`, then `node world/bake.mjs` and `node files.mjs`. `test/dens.test.mjs` has a computer player that finishes each of them.
- **Charms and pockets:** `CHARMS`, `POCKETS`, `take()`, `pocket()` and `sew()` in `sim/journey.js`. Always give him things with `take()`, never `gear.add()`, so that a charm finds a pocket.
- What's in the way: `WANTS` and `KINDS` in `sim/journey.js` say what shifts each kind. `world/hoard.js` is kept by hand now (the script that wrote it has gone).
- The journey tests leap from everywhere with the springy boots, so a hill that's too low near another one gets caught there. Make it higher in `world/plan.js`.
- Keep the fighting test's yard flat (x 123 to 146, z 145 to 160). The demo uses it.

## How to pick this up

1. Read `SPEC.md` sections 1, 18 and 19, then the section for the step you're on. The build order says when each step counts as finished.
2. `git log` shows what was done last. This file says what was about to happen next.
3. Run `node design/check.mjs`, and `node --test` once there are tests.
4. To see it: `python3 -m http.server` in this folder.
5. Pushing here doesn't publish it. The site copies this repo when it's deployed: see `scripts/deploy.sh` in [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting).
6. Update this file in the same commit as the work.

## The different countries (added 24 December 2026, at Arthur's request)

He loved the look but found it all "green countryside-ish", so the map grew east and most edges changed character. This goes beyond SPEC.md section 8, which still describes the first 48 squares.

- **Desert** (I4 to K7): dunes, red mesas, the Slot, an oasis, the town of Sandwich, the Hourglass, a giant sandstone fox. **Volcano** (I1 to K3): the Kettle, with a road up to its crater, lava rivers, and the village of Little Scorching.
- **Lagoon** (A4 to B6): white sand, coral, palms, boardwalks. **Swamp** (F7, G6, G7): glowing mushrooms. **Autumn** (F3, G3, G4). **Blossom** (F4, F5, G5). **Snow**: the whole top shelf.
- `AREAS` in `world/plan.js` says where each one is, as ovals. The land bake, planting (`native` in `world/things.js`), ground and water colours (`view/ground.js`) and light and weather (`view/mood.js`) all follow it. `models/lands.mjs` has the sculptures.
- Any water inside `ash` that isn't the sea is lava. It blocks him for now. It should hurt once fighting comes to the valley.

## How the valley works

- `world/plan.js` is the land in numbers: heights, coast, rivers, roads, bridges, grass colours. `node world/bake.mjs map.png` turns it into `world/land.gz` and draws a map to check. `sim/land.js` reads it, in the browser and in tests.
- `world/things.js` places everything that stands on it. `PLACED` is by hand, `WILD` is scattered but always the same. A new model needs a line in `KINDS`, which also says how solid it is.
- `world/people.js` holds everybody's lines, the signs, the scenes and the post boxes.
- `models/town.mjs`, `wild.mjs` and `folk.mjs` are the sculptures. `models/sheet.html?town` and `models/people.html` show them side by side. `play.mjs` is the lighter set used in play.
- `view/ground.js` draws ground, water and grass as three patches that follow the camera, so there's nothing to load while walking.
- `sim/walk.js` moves the fox anywhere. `sim/valley.js` says what's in the way.
- `valley/?still&fresh` gives you `__valley.go(x, z, { hour, part })` for pictures.

## Fighting in the valley (24 December 2026)

- `sim/wild.js`: `LIVES` says which monsters live in which square, by day and by night. `camps()` finds each a clear spot, and `stir()` wakes them as he comes near. Beaten camps stay beaten for nine minutes. `HAVENS` in `world/plan.js` are the places monsters won't enter.
- The whole valley is one big fighting yard. Burnable grass is `TINDER` in `world/plan.js`. Only squares of ground with something happening to them are stepped (`g.live`).
- Knocked out, he wakes at the nearest safe campfire with three hearts. Sitting by a fire fills them. Lava hurts and throws him clear.
- Ten kinds of monster, in `FOES` in `sim/fight.js`, drawn in `view/fight.js`, sculpted in `models/fight.mjs`.
- **Next:** the Great Hive, the first dungeon.

## Loading, and baking things (24 December 2026)

- `npm install` first: baking needs `meshoptimizer` and `sharp`. The game itself needs nothing.
- `node models/bake.mjs town` writes `models/baked/town.mesh`. `models/pack.mjs` thins out flat places and squeezes the result, and `view/unpack.js` reads it. `SLACK` in there is the furthest anything may move, in metres.
- `files.js` has a fingerprint for every big file, and `view/keep.js` keeps each one on the player's computer until its fingerprint changes. **Run `node files.mjs` after changing any of them** (baking models does it for you). A test checks it.
- The valley went from 21 MB to 7 MB to download, and nearly nothing the second time.
- The pictures in the satchel are sculptures too: `models/bits.mjs` and `models/satchel.mjs`, photographed on a clear background through `models/bits.html` and `models/satchel.html` into `ui/bits.webp` and `ui/satchel.webp`.

## The journey (24 December 2026)

- `sim/journey.js` holds all the rules: countries, dangers, gear, levels, deals and barriers. `world/hoard.js` is where the chests and barriers are.
- `view/journey.js` draws them, `ui/journey.js` is the satchel, messages and champion bar, and `models/loot.mjs` has the sculptures.
- `valley/page.js` ties it together: `settle()` puts what he's earned into effect, `deal()` is the people who make and sell things, `perils()` is bad air and hot ground.
- The menu has "Open everything and just look round", which brings back the old free roaming, with story and sword choices.
- A game is kept in `foxglove-journey`. The earlier preview's save isn't used, apart from sound and picture settings.

## The Great Hive (27 December 2026)

- `world/hive.js` is the floor plan in numbers: rooms, passages, holes, springs, who's home. `sim/hive.js` is every rule, with no drawing: doors, keys, candles, draughts, belts, crusts that sag, smokers, wheels, bells, cradles, saving. `sim/baroness.js` is the boss. It all runs on `sim/fight.js`.
- `test/hive.test.mjs` has a computer player that finishes the whole dungeon using only the buttons a person has, from three different rolls of the dice, and again from seven saved places. It takes it about three and a half minutes. It needs no luck and never gets knocked out with a wooden sword and four hearts, so a person should be all right.
- `view/comb.js` builds the walls and floors from the plan. `view/hive.js` draws everything else. `models/hive.mjs` is the sculptures. `ui/plan.js` is the map in there.
- `makeValley` takes `indoors` now, which swaps the ground and the light for somebody else's. Use the same for the other dungeons. `view.view.lean` tips the camera towards a boss.
- It shares the valley's saved game (`foxglove-journey`), under `hive`. It's a separate page, so going through the door loads it.
- `hive/?still` gives you `__hive.go(seconds, { at: [x, z], hits: ['tail'] })`.
- **The sling** works everywhere: `fling()` in `sim/fight.js`. Hold to aim, let go to fire. `g.targets` is what it leans towards and `g.onShot` is what gets hit.
- Fixed along the way: after being knocked out once, he couldn't pick up hearts any more.

## The errands (27 December 2026)

- `sim/errands.js` is the rules and `valley/errands.js` shows them: Pip and Fig's hide and seek (four places along the road to the Hive, 100 buttons and a kite), Dray's sheep (a petal), Morwenna's lamp (a petal, and a lighthouse beam at night), and the Honey Fair when he's first back in the village with an hour (the bell charm, stalls that stay, and Wick's shooting gallery: 20 acorns, 14 ducks for the prize).
- How far each has got is `mine.errands`. The satchel's note has the clues.
- Old Pike hands over the wooden sword at the start.
- `prize()` in `valley/page.js` is the way to give him anything: he holds it up, with its music.
- Acorns fly over anything low.

## Saving (27 December 2026)

Arthur liked how Tailwind does it, so Foxglove works the same way. `sim/save.js` keeps the game in the browser, as a file, or as a link with the whole game squeezed into it. The buttons are in the valley's menu under Your save, and the Hive's menu can save a file too.

- One difference: Tailwind adds two saves together. Here a save has buttons to spend, so opening one **replaces** the game in play, and the game you had is put to one side and can be swapped back. Starting a new game does the same.
- `tidy()` only lets through what it knows. **Anything new that's saved has to be added there**, or it's lost when the save moves. A test sends a whole game through a file and a link.

## How fighting works

- `sim/fight.js` is all the rules, with no drawing. It runs on top of `sim/walk.js`. `sim/yard.js` is the test's corner of the valley, by the Stone Bridge.
- `view/fight.js` draws enemies, trails, coats, fire, honey and lightning from that state. The fox's own moves are at the top of `view/move.js`. `models/fight.mjs` is the lighter set of enemies.
- `fight/?still` gives you `__fight.go(seconds, { hits: ['sword'] })` for pictures.

## What's left in the valley

- Speed: 10 to 13 ms a frame on Arthur's M2 MacBook.
- Music. There are footsteps, birds, sea, wind and voices so far.
- Inside the buildings. Doors don't open yet.
- Side quests, teaspoons and petals, shop, rain, the night market.
- Scenes for the end of each act (after the dungeons exist).

## What the title screen left ready to use

- `models/clay.mjs` is the sculpting kit: shapes that melt together, materials, and the mesh maker. `fox`, `foes`, `souldier` and `props` use it. After a change, run `node models/bake.mjs fox` (or whichever).
- `view/stuff.js`: the one material that draws everything, and the loader. `view/world.js`: ground, paths, grass, flowers, water, sky, and `grow()` to fill a place with plants. `view/light.js`, `view/film.js` (shade, focus, glow, colour) and `view/stage.js` (puts a scene on the page, and draws fewer pixels on slow computers).
- `view/fox.js` has `stand` and `swing` poses. `view/foes.js` has the Jackdaw, Rook Guard, Rattler and Souldier. `view/effects.js` has flames and the sword's crescent.
- `art/look.js`: four scenes made from those. `game()` uses the real camera from SPEC section 4, so it's the best starting point for step 1.
- `view/title.js`: the title picture, with a wide and a tall version. `view/king.js`: the Crow King, flying.
- `vendor/three.js` holds only the parts of three.js in use. To add more, bundle it again with esbuild from an entry file that lists the exports.
- Speed: at 1920 × 1080 on an M2 MacBook the scenes take about 18 ms a frame. Most of that is plants and shadows. Before adding more, split the grass into squares so only what's on screen gets drawn.
- For the game: the hero is about 380,000 triangles, which is for close-ups. Bake a lighter one with `ROUGH=1.6` for ordinary play and for phones.
- `?still` stops the animation and gives you `__draw(seconds)`, for taking pictures in tests.

## Steps

- [x] **0** Repo, plan, map, title screen, listed on the experiments page
- [ ] **1** The fox in one meadow
- [ ] **2** The tail and its reactions
- [ ] **3** First enemies
- [ ] **4** Village, people, shop, saving, map
- [ ] **5** The rest of Act 1's land, day and night
- [x] **6** The Great Hive and the Wasp Baroness
- [ ] **7** Act 1's quests, music and polish. Arthur plays it
- [ ] **8** Act 2: the beach and the Sunken Temple
- [ ] **9** Act 3: the mountain and the Windworks
- [x] **10** Cloudnest, the Crow King and the ending
- [x] **11** The Souldier
- [ ] **12** Everything left, balance, phones, trailer

## Changes to the plan

- **24 December 2026.** From Arthur: movement test first, then the whole valley, then combat, then dungeons (see the top of this file). The game steps 120 times a second, not 60, so buttons answer sooner.

When something in SPEC.md changes, add a line here: the date, what changed and why.

- **23 December 2026.** From Arthur: three and a half hours is the right length, the humour stays, no jump button. The fox now stands on two legs and looks heroic. Added the Souldier, a hidden last boss, with his own build step (11, so "everything left" is now 12). Added `art/`, so the look can be agreed before building.

- **24 December 2026.** From Arthur: the fox is now an arctic fox with a braver face, the Souldier has no face, and the graphics take a big step up. Models are now sculpted as smooth surfaces and baked to files (see `models/`), with proper materials, soft light and a shallow-focus camera. The opening of the story now gives an arctic fox a reason to care about daylight (a proposal).
- **24 December 2026.** The Souldier's bone cross and white ribs are gone, after Arthur questioned them. Worn iron plates instead. His hands are dark iron gauntlets now, not glowing white.
- **24 December 2026.** New title picture and thumbnail, after Arthur found the old ones uninspired: the Crow King steals the sun, and the fox isn't having it.

- **27 December 2026.** From Arthur: dungeons open the next country, and give the item that does it. What stops you goes on the map with a hint the first time, and nothing points it out afterwards. SPEC.md section 7a has the new order. The winch handle is gone, and the drawbridge has a bell. Old games keep everything except a lowered drawbridge.
- **27 December 2026.** Acorns never run out. The Wasp Baroness went from 72 health to 120.
- **27 December 2026.** 12 hearts at most, not 10, because there are five dungeons now and each gives one. One of the 12 petals moved from River Bend into the Hive's nursery, where the plan had it.
- **27 December 2026.** From Arthur's playthrough: a tree hid a post box, so plants that would stand in front of a post box, sign, chest or person are taken away (`hiding` in `world/things.js`). The springy boots couldn't be noticed, so they do more and show. The menu has a Controls page (`ui/controls.js`, shared with the Hive). There's music (`sound/score.py` makes it, and needs the tailwind repo beside this one). The nursery's cradles show notes, and the music stops in there. Nobody who can hear has checked the tunes yet except Arthur.
- **27 December 2026.** Arthur finished the Hive in about 15 minutes from a new game and enjoyed it. Changed since: the camera holds nearly still in the Baroness's room (`view.view.frame`) and she circles closer in, so she's always on screen. She stays after she's beaten, speaks where she is, and flies off. The new heart and the hour are things he picks up and holds over his head (`farewell`, `lovely`, `golden` in `hive/page.js`, `ui/reward.js`), with their own music (`JINGLES` in `sound/score.py`). The box at the end is gone: daylight comes down where the hour was, and the sun comes back up outside (`homecoming` in `valley/page.js`). Later dungeons should end the same way. `hive/?baroness` replays the fight without touching the save. `?still&scenes` plays scenes at full length for tests.
- **27 December 2026.** Items gone through with Arthur (the rules are in AGENTS.md). The springy boots moved to the Sunken Temple's square, past the drawbridge, and a roll in them is a leap (`s.leap` in `sim/walk.js`, `LOW` in `world/things.js`). `test/journey.test.mjs` leaps from everywhere to check that it never gets past a gate. Four walled gardens with no gate (`PENS`) hold chests for it. The falls have a whetstone instead. The padded tunic moved from Saffron's shop to behind the ice in C1, the two tail brushes are one, second breakfast heals half as much again instead of double, and the long scarf makes the safe time 1.5 seconds instead of 0.9 (Arthur thought double was too much). Tunic, brush, scarf and boots all show on him. The map counts treasure chests, the Hive's included: add each new dungeon's to `tally`. `world/hide.mjs` has the hand-made changes at the end, so running it again moves nothing.

## Known problems

None yet.

## Speed

- Lamps are worked out in `LAMPLIGHT` (view/stuff.js), not as three.js lights, so they cost next to nothing when they're out.
- The ground looks up each pattern only where it shows. Grass is in 54 squares and `ground.look()` draws only the ones on screen.
- `view/stage.js` starts at 1.3 million pixels and drops to 0.8 million if frames run late. Before raising it, time paced frames on a real laptop: the aim is well under 16 ms.

## The demo and the cover

- `demo/` is One Night on the Bridge: seven hours of visitors, a choice of three presents after each, then morning. It's what people can play while the title page says Under construction. Rules in `sim/night.js`, tested in `test/night.test.mjs` by a computer player at three levels of skill. It shares its fighting, land and models with the valley, so those tests have to pass before anything ships.
- The Experiments page's picture is a 3D cover made in Blender: see `design/cover3d/NOTES.md`. The drawn one before it is `design/cover.html`. The name is always spelt with a real letter l.

## Building another dungeon (27 December 2026)

The Hive has its own files. Everything since shares these:
- `world/rooms.js` lays out rooms, passages, holes and dips from a short plan: see `world/temple.js`. `sim/dungeon.js` is doors, keys, chests, pots, holes, who's at home, starting again and saving. Each dungeon passes it a plan and a `rules` function with only its own tricks (`sim/temple.js`, `sim/hourglass.js`).
- `dungeon/play.js` is the page: hud, scenes, the ending in the Hive's pattern. Each dungeon's `page.js` is mostly what it says. `?new` starts from the beginning and `?boss` just outside the last door, and neither touches the save. `?still` gives `__d` for pictures.
- `view/stone.js` is floors and walls, `view/comb.js` builds them from the plan, `view/dungeon.js` draws what they share, and `view/depths.js` is how the creatures are put together.
- To add one: a line in `OWN` in `sim/save.js`, `INSIDE` in `sim/journey.js`, `DOORS` in `valley/page.js` and `ALL` in `models/bake.mjs`, plus a tune in `sound/score.py`.
- Computer players: `test/walker.mjs` walks and fights, `test/temple.test.mjs` and `test/hourglass.test.mjs` know the way, `test/gates.test.mjs` checks nothing opens early and he can't get stuck, and `test/three.test.mjs` plays all three dungeons on one save. `TELL=1` prints how it went.
