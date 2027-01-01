# Foxglove: the full plan

A sunny adventure seen from above at an angle, like a beautiful toy world. You're a valiant fox with a sword, and a tail that picks up whatever you dip it in. The Crow King is stealing the daylight, and you want it back.

**How to use this file.** It says what the game is. [PROGRESS.md](PROGRESS.md) says what's been built and what comes next. When something changes while building, change it here too, so the two never disagree. The ending and the secret answers are in [SPOILERS.md](SPOILERS.md), so Arthur can play them fresh.

**Contents:** [1 Decisions](#1-whats-been-decided) · [2 Story](#2-story) · [3 A typical ten minutes](#3-a-typical-ten-minutes) · [4 Controls and camera](#4-controls-and-camera) · [5 The fox](#5-the-fox) · [6 The tail](#6-the-tail) · [7 Items and money](#7-items-and-money) · [8 The valley](#8-the-valley) · [9 Day and night](#9-day-and-night) · [10 Enemies](#10-enemies) · [11 Dungeons](#11-dungeons) · [12 Bosses](#12-bosses) · [13 People and quests](#13-people-and-quests) · [14 Things to find](#14-things-to-find) · [15 Look](#15-look) · [16 Sound](#16-sound) · [17 Screens and saving](#17-screens-and-saving) · [18 How it's built](#18-how-its-built) · [19 Build order](#19-build-order) · [20 If something has to go](#20-if-something-has-to-go)

---

## 1. What's been decided

**By Arthur (December 2026)**

- A 2.5D adventure in the spirit of classic top-down Zelda games, with its own world, characters and ideas.
- **Bright and upbeat.** Mostly daylight. There can be a night with skeletons, but the game is never spent walking around in the dark.
- The hero is a **fox**. Some of the villagers are foxes too, though not all of them.
- The villain is the **Crow King**, as in Tailwind and The Crow's Deck.
- About **five hours** long, with **five dungeons** and **five Golden Hours**. (Changed from three and a half hours and three of each on 24 December 2026, once the map had grown.)
- **Dry, silly British humour** throughout.
- **No jump button.**
- The hero is a **valiant fox who stands on two legs**, with clothes, boots and a sword. Not an animal on all fours. An **arctic fox**, white, with a brave face.
- There's a **final hidden boss, the hardest of all: the Souldier.** A dead soldier caught between life and death, ghoulish, with a purple aura and **no face**: under the helmet there's only dark. He's the hero of another of Arthur's ideas, so he's **not evil**. He has a good heart, he's been waiting for a worthy challenger so that he can move on to the next plane, and when he's beaten he does.
- The graphics should be as rich as the newest 2.5D adventures: smooth sculpted characters, real materials, soft light and a miniature feel. Nothing that looks polygonal.
- The look gets agreed before the game gets built. It's at [`art/`](https://afox.im/experiments/foxglove/art/).
- This specification comes first. The game is then built from it a piece at a time, and things can be added or dropped along the way.

**Proposed, and open to change:** everything else below, including names, numbers, maps and quests.

**The three rules for every choice**

1. **Is it a nice place to be?** Colour, warmth and movement come before gloom.
2. **Does the tail do something here?** Every room, enemy and secret should react to at least one coat.
3. **Can it be finished?** One superb area beats three thin ones. Nothing half-made gets published.

---

## 2. Story

An arctic fox sails into Foxglove Valley for the Honey Fair, from so far north that the winter sun never rises. He's waited all year to stand in some daylight. It ought to be four in the afternoon, but the sun is already going down.

The valley tells the time by the **Great Sundial** on the hill above the village, and its five **Golden Hours** have been stolen. Without them the days are too short, and the old badger army under the graveyard keeps waking up. The badgers aren't evil. They're skeletons who'd like to go back to sleep, and they're grumpy about it.

That's why this fox, of everyone there, picks up a sword: he already knows what it's like without the sun. *(A proposal, to give the arctic fox a reason to be here.)*

The thief is the **Crow King**. In Tailwind he took the wind, and this time he wants the daylight. He's given one Golden Hour to each of his five champions, and he's taken every teaspoon in the village as well, because he can't help himself around shiny things.

**Shape of the story**

| Part | What happens | What changes in the world |
| --- | --- | --- |
| Opening | You arrive by boat, find the fair called off, and see him fly off with the last Golden Hour. | You get the wooden sword. |
| Act 1 | The Great Hive has been taken over by wasps. | First Golden Hour back. The fair's bunting goes up. |
| Act 2 | Something is wearing the Sunken Temple's bell. | Second Golden Hour back. The beach café opens. |
| Act 3 | The Hourglass in the desert has stopped at ten to three. | Third Golden Hour back. Sandwich gets its evenings. |
| Act 4 | Somebody has put a lid on the Kettle. | Fourth Golden Hour back. Clinker's forge is lit. |
| Act 5 | The Windworks on the mountain is running backwards. | Fifth Golden Hour back. The Sundial shines. |
| Finale | Up to Cloudnest, the castle in the clouds. | See [SPOILERS.md](SPOILERS.md). |

**Tone:** warm, dry and a bit silly. Nobody makes speeches. A villager says two or three short lines, and says something new after each act.

**How long it should take:** about fifty minutes for each of the five acts, and about fifty for the finale and looking round. That's five hours, and the Souldier is extra. These are targets until someone has played it.

---

## 3. A typical ten minutes

You leave the inn in the morning with a jar of honey. A Rook Guard is blocking the bridge behind his bin lid. You honey the lid, it sticks to the floor, and you walk round him. Over the bridge there's a wall of brambles, but the nearest fire is back at the smithy, so you light your tail and run for it, going *around* the stream so it doesn't go out. The brambles burn. So does the long grass, and two Jackdaws with it. Behind the brambles there's a teaspoon and a locked gate with a bell high above it. You can't reach the bell yet. You put a pin on the map and carry on.

What that shows:

- **Carrying a coat from its source to where it's needed** is the basic puzzle, and the journey is part of it.
- **The same tool fights and solves puzzles.**
- **You always see something you can't do yet**, and remember it.

---

## 4. Controls and camera

| Action | Keyboard and mouse | Controller | Phone |
| --- | --- | --- | --- |
| Move | WASD or arrows | Left stick | Left thumb, anywhere on the left half |
| Sword | J or left click. Hold to charge a spin | X / Square | Large button |
| Tail | K or right click | Y / Triangle | Tail button, tinted by the coat you're wearing |
| Roll | Space | A / Cross | Swipe on the right half, or the roll button |
| Sling (hold, aim, let go) | L or middle click | Right trigger | Hold and drag the sling button |
| Use the jar | Q | B / Circle | Jar button |
| Talk, open, pick up, throw | E | A / Cross when something's near | The roll button changes when something's near |
| Map | M or Tab | View button | Tap the small sundial |
| Pause | Esc | Menu button | Pause button |

- With a mouse, the fox faces the pointer when attacking. Otherwise he attacks the way he's facing, with a gentle pull (up to 25°) towards the nearest enemy.
- Buttons can be changed. Presses made up to 0.15 seconds early still count.

**Camera:** fixed direction, looking down at 52°. Narrow lens (28°) so it reads like a miniature. About 20 × 12 units are in view on a laptop. It leads the fox by up to 2 units, eases in by 15% indoors and out by 20% for bosses. It never spins. Anything tall between the camera and the fox fades to 25%.

---

## 5. The fox

An arctic fox, and a hero. White fur shading to blue-grey at the ears and underneath, ice-blue eyes, straight brows, and a small, sure smile. A blue tunic with a teal and gold tabard and a golden sun on the chest, one steel shoulder guard, leather boots and gauntlets, and a teal scarf long enough to stream out behind like a cape. The tail is as big as the rest of him, because it does half the work.

White is useful as well as handsome: **the tail takes on the colour of whatever it's dipped in**, so you can always tell which coat you're wearing.

One unit is about a metre. He's 1.75 units tall, plus ears. In a fight he stands tall between swings and holds the sword up and ready. He salutes anyone who fights fairly.

He's sculpted in `models/fox.mjs` and put together in `view/fox.js`.

| Thing | Value |
| --- | --- |
| Run | 5.2 units a second. Reaches full speed in 0.08 s, stops in 0.06 s |
| Roll | 3.6 units in 0.42 s. Can't be hurt from 0.04 s to 0.30 s. Next roll after 0.12 s |
| Swim (needs the Diving Cap) | 3.4 units a second. Dive for up to 8 s |
| Glide (needs the Kite Tail) | Falls at 1.2 units a second, moves at 6 |
| Steps and ledges | Walks up 0.5. Hops off ledges by himself. No jump button |
| Health | Starts at 4 hearts. Damage is counted in **half hearts**, so that's 8 |
| Most health | 12 hearts: 4 to start, 5 from the dungeons (one each), 3 from petals (4 petals each) |
| After being hit | Can't be hurt for 0.9 s |
| At zero | Wakes at the last bed or campfire with everything kept and 3 hearts. Nothing is lost |

**Swords.** Damage for the first, second and third swing of a combo, then the charged spin.

| Sword | Combo | Full combo | Spin | Where |
| --- | --- | --- | --- | --- |
| Wooden sword | 2 / 2 / 3 | 7 | 4 | The harbour, at the start |
| Thorn | 3 / 3 / 5 | 11 | 7 | Tansy the smith, after Act 1 |
| Emberthorn | 4 / 4 / 6 | 14 | 9 | In the Kettle's forge |
| Sunthorn | 5 / 5 / 8 | 18 | 12 | The Sundial, after Act 5 |

- Swings land at 0.10 s and take 0.28, 0.28 and 0.42 s. A roll can cut any of them short.
- Reach is 1.7 units over 110°. The spin reaches 2.3 all the way round after 0.7 s of holding.
- Every hit freezes both sides for a moment (0.05 s, or 0.09 s on a finisher), knocks the enemy back and throws up a few bits. This is what makes it feel good, so it's tuned before anything else.

---

## 6. The tail

The heart of the game. Dip the tail in something and it keeps that **coat** until it's used up. Swishing it hits everything within 2.2 units over 140°.

- **One coat at a time.** Dipping in something new replaces the old one.
- **A clean tail still helps.** It pushes light things away, and hits a thrown thing back if you time it within 0.2 s.
- **You can see it.** The tail burns, drips, oozes or crackles, and so does its button.
- **A swish does 1 damage.** What it leaves behind does the real work.

| Coat | Dip it in | Swishes | Wears off | What it does |
| --- | --- | --- | --- | --- |
| **Fire** | Campfires, candles, braziers, anything burning | 6 | After 25 s, or at once in water or rain | Sets things alight: 1 damage every 0.5 s for 3 s |
| **Water** | Streams, sea, troughs, puddles | 6 | After 60 s | Puts out fire, makes mud and puddles, grows sun-buds |
| **Honey** | Hives, honey pools, honey pots | 5 | Never | Sticks things down for 4 s. A honeyed floor halves speed for 12 s |
| **Static** | Woolly sheep, storm rods, dynamos | 4 | After 40 s, or at once in water | Stuns for 1.5 s and jumps to 2 more targets within 4 units, for 3 damage each |

### What reacts to what

| | Fire | Water | Honey | Static |
| --- | --- | --- | --- | --- |
| **Dry grass** | Burns and spreads | Turns green, won't burn for 60 s | Sticky | Nothing |
| **Brambles** | Burn away in 2 s | Grow back | Nothing | Nothing |
| **Wax** | Melts | Sets hard again | Nothing | Nothing |
| **Bare earth** | Nothing | Mud: things slide and heavy things topple | Sticky | Nothing |
| **Sun-bud** | Shrivels for 10 s | Grows into a flower you can stand on, for 20 s | Bees come and carry it | Snaps shut |
| **Water and wet things** | Fire goes out | Nothing | Washes off | Everything touching it is shocked, **including you** |
| **Metal** | Glows, burns anyone touching it for 3 s | Cools with a hiss of steam that hides you | Sticks to metal, wood and stone | Carries the shock along |
| **Pop-berry** | Bangs after 1.2 s: 8 damage, 2.5 units | Goes dud | Sticks to what you throw it at | Bangs at once |
| **Machines** | Nothing | Stop for 6 s | Jam for 4 s | Switch on or off |
| **Bees** | Smoke calms them for 15 s | They go home | They follow the honey and sting whoever's wearing it | They scatter |
| **Beacons and torches** | Light | Go out | Nothing | Nothing |

### How it works underneath

- The ground is a grid of half-unit squares. Each remembers what it's made of, plus how wet, hot, sticky and charged it is.
- Fire tries to spread every 0.25 s to its neighbours: 35% on dry grass, 12% on wood, 0% on anything wet. The wind doubles it in one direction and halves it in the other.
- At most 400 squares burn at once, and a burnt field grows back after a day.
- A puzzle must never depend on luck. Fire that matters to a puzzle always runs along a drawn fuse, such as a trail of oil, a rope or a hedge.

---

## 7. Items and money

### Things that let you go somewhere new

| Item | Where | What it does | What it opens |
| --- | --- | --- | --- |
| **Honey jar** | Bramwell the beekeeper, before the Great Hive | Holds one coat for later. Pour it on your tail when you need it | Bringing a coat to places with no source |
| **Acorn sling** | The Great Hive, room 8 | Range 11 units, 2 damage. **A shot carries the coat you're wearing**, and uses up one swish | Bells, far torches, the beach road |
| **Diving Cap** | The Sunken Temple, room 7 | Swim and dive | Rock pools, the river, the way to the mountain |
| **Kite Tail** | The Windworks, room 7 | Glide off any ledge. Rise on warm air | Cliffs, islands in the sky, Cloudnest |

### Things you use up or upgrade

| Item | Price | Notes |
| --- | --- | --- |
| Acorns, 10 | 5 | Start with a bag for 20. Also under every oak |
| Cider | 15 | Heals 3 hearts. Carry up to 3 |
| Honey cake | 30 | Heals fully, and the next 2 hits do half damage. Carry 1 |
| Pop-berries, 3 | 20 | Also grow wild. Carry up to 8 |
| Bigger acorn bag | 80 | 20 to 40 |
| Second jar | 150 | From Corvin's night market |
| Third jar | Quest | Bramwell's bees, quest 7 |
| Springy boots | Found, on the coast | A roll becomes a leap, half as far again: over walls, fences, streams and small ledges. Runs 20% faster. You can see the springs |
| Bell charm | 120 | Rings near a hidden teaspoon or petal |

**Money is buttons:** brown is 1, blue is 5, gold is 20. You can carry 500. A careful player should find about 900 over the game, against 550 to buy everything that lasts, so nobody has to collect for the sake of it.

---

## 7a. Getting stronger by exploring

**No levels.** There were some for an evening, and Arthur preferred it the Zelda way: he gets stronger only by what he finds, makes or buys, and by heart petals (24 December 2026). The numbers are in `sim/journey.js`, and `test/journey.test.mjs` walks the whole valley to prove that nothing can be reached before the thing that opens it.

**Changed again on 27 December 2026.** Dungeons are what open new countries now, and each one hands over the item that does it (Arthur: "very zelda and feels right"). The order:

| Beat this | Get this | Which opens |
| --- | --- | --- |
| The Great Hive | Acorn sling | The drawbridge: ring the bell across the gap. The coast |
| The Sunken Temple | Diver’s goggles | The desert |
| The Hourglass | Kiln boots | The Kettle |
| The Kettle | Emberthorn | The Mountain Gate |
| The Windworks | Kite Tail | Cloudnest |

- The green valley, the orchards and the thorny east are open from the start. Everything the smiths make is still worth having, for a better sword and better odds, but none of it is the only way through. **Until a dungeon is built, the older way past its country (in the table below) stays, so nobody gets stuck.** Only the coast has changed over so far.
- Sir Reginald Peck used to have the winch handle. He has his garter now, which makes acorns hit twice as hard.
- **What stops him explains itself.** The first time he meets something he can't pass, it goes on the map with a few words about what might be wanted. When he gets the thing, nothing lights up and nothing points at it: Arthur wants the player to work that out. `STOPS`, `find()` and `stops()` in `sim/journey.js`.

| Country | What you'd want first | What's in the way | What gets you past |
| --- | --- | --- | --- |
| The green valley, the orchards, the thorny east | The wooden sword | Tougher monsters as you go east | |
| The coast | Thorn, 5 hearts | The drawbridge is up, and its bell is on the far side | The acorn sling, from the Great Hive |
| Glowcap Hollow | Thorn, 5 hearts | The smell hurts | A clothes peg, 35 buttons from Saffron |
| Russet Wood | Thorn, 5 hearts | Tougher monsters | |
| The desert | Thorn, 6 hearts | Blown sand hurts | Diver’s goggles, from the Sunken Temple |
| The Kettle | Thorn, 6 hearts | Hot ground hurts | Kiln boots, from the Hourglass |
| The mountain | Emberthorn, 6 hearts | A rockfall at the Mountain Gate | Emberthorn, from the Kettle |
| The snowfields | Emberthorn, 6 hearts | Walls of ice | Fire, carried up on the tail |

- **Three sorts of barrier.** Thorns burn, or fall to the sword Thorn (3 star iron and 40 buttons, from Tansy). Cracked rock needs Emberthorn. Ice only melts. They also ring some of the chests.
- **Swaps you can do without** (27 December 2026, now that the goggles and boots are in dungeons): 3 pearls to Professor Nettle for the **pearl bubble**, which takes one knock for you and comes back after 20 seconds. 3 sun glass and 60 buttons to Semolina for the **sun glass hilt**: with full hearts, the third swing throws a slice of light for 4 damage.
- **Upgrades:** two whetstones (1 more damage a swing each), two tail brushes (2 more swishes and more reach each), springy boots, and a padded tunic (every hit hurts half a heart less, 160 buttons from Saffron).
- **Charms:** Bell, Long scarf, Spinning top, Thorny sleeve, Lucky button and Second breakfast.
- **52 chests**, placed by `world/hide.mjs`, hold the 12 petals, the 12 pieces the smiths want, the upgrades, the charms and buttons. Seeing a new place is worth 3 buttons.
- **9 champions**, each sitting on a locked chest: Sir Reginald Peck, Big Sheila, the Bin Lid Baron, Nipper Harris, the Dowager Morel, Colonel Conker, Slightly Long Derek, Auntie Cinders and Abominable Norman.
- Monsters get tougher by country, in health and in how hard they hit. In the desert and beyond, one more can attack at once and they give less warning.
- Hearts: 4 to start, one for beating each of the five dungeons, 3 from petals. 12 at most.
- **The satchel** is a real bag with a place for everything, and gaps in the shape of what's missing.
- When the dungeons are built, their tools join this ladder. They don't replace it.

---

## 8. The valley

The valley is **8 squares by 7, each 32 × 32 units**. That's 256 × 224 units, about 50 seconds from one side to the other at a run. It's small on purpose, and full.

![Map of the valley](design/map.svg)

```
      A          B          C          D          E          F          G          H
  +----------+----------+----------+----------+----------+----------+----------+----------+
1 |    ~     | Gannet   | White    | WINDWORKS| The      | Snowfield| Goat     |    ~     |
  |          | Stacks   | Cliffs   | (dgn 3)  | Summit ^ |          | Heights  |          |
  +----------+----------+----------+----------+----------+----------+----------+----------+
2 |    ~     | Cliff    | Echo     | Highwind | Rope     | Hot      | Old      |    ~     |
  |          | Path     | Caves    | Pass     | Bridges  | Springs  | Quarry   |          |
  +----------+----------+----------+----------+----------+----------+----------+----------+
3 |    ~     | Heather  | Standing | Mountain | Silver   | Pine     | Wood-    | Thunder  |
  |          | Moor     | Stones   | Gate  #  | Falls    | Rise     | cutters  | Field    |
  +----------+----------+----------+----------+----------+----------+----------+----------+
4 | Far      | Dune     | Windmill | Buttercup| River    | Orchard  | GREAT    | Bramble  |
  | Sandbar  | Grass    | Hill     | Meadow   | Bend     | Gate     | HIVE (1) | Edge     |
  +----------+----------+----------+----------+----------+----------+----------+----------+
5 | Lagoon   | Glass    | Sheep    | Great    | Stone    | Cider    | Bee-     | Crow     |
  |          | Beach    | Pasture #| Sundial  | Bridge   | Orchards | keeper's | Camp     |
  +----------+----------+----------+----------+----------+----------+----------+----------+
6 | SUNKEN   | Rock     | Dray's   | Foxglove | Old      | Allot-   | Boggy    | Old      |
  | TEMPLE(2)| Pools    | Farm     | Village  | Town     | ments    | Hollow   | Graveyard|
  +----------+----------+----------+----------+----------+----------+----------+----------+
7 |    ~     |    ~     | Fisher's | Harbour  | Lighthse | Reed     | Marsh    |    ~     |
  |          |          | Cove     | START    | Point    | Beds     | Mouth    |          |
  +----------+----------+----------+----------+----------+----------+----------+----------+
   ~ sea      # gate that opens later      ^ way up to Cloudnest
```

The river runs from Silver Falls (E3) south through River Bend (E4), under Stone Bridge (E5), past Old Town and out by the harbour.

### What opens when

**Changed on 24 December 2026.** Arthur wanted progress to come from exploring as well as from dungeons: places that slow you down, tougher monsters, things you need before you can get past, and rewards for poking about. Section 7a has the details, and it replaces the older gates below wherever they disagree.

| Gate | Where | Opened by |
| --- | --- | --- |
| Hive door | G4 | Bramwell's smoker, or anything else hot |
| Beach road | C5, west side. A drawbridge with a bell across the gap | The acorn sling |
| Mountain Gate | D3. Barred from the inside | The Diving Cap: swim under Silver Falls (E3) and open it from behind |
| Cloudnest | E1. Warm air rising off the Summit | The Kite Tail and all five Golden Hours |

Rows 3 to 7 from C to H are open from the start, apart from the water itself. That's the Act 1 area. Column A and B squares are only reached over the C5 drawbridge or by swimming, and rows 1 and 2 only through the Mountain Gate. Cliffs close off everything else.

### Every square

*Sources:* **F** fire, **W** water, **H** honey, **S** static. *Finds:* **P** petal, **T** teaspoon, numbered as in [section 14](#14-things-to-find).

| Square | What's there | By day | By night | Sources | Finds |
| --- | --- | --- | --- | --- | --- |
| **D7 Harbour** | Your boat, the ferry, fish crates, a lazy pelican | Safe | Safe | W | T1 |
| **D6 Foxglove Village** | Green with bunting, inn, shop, smithy | Safe | Safe, lamps lit | F W | T2 |
| **E6 Old Town** | Crooked houses, post office, school, the well | Safe | 2 Rattlers in the lane | W | T3 |
| **C7 Fisher's Cove** | Drying nets, a hut on stilts, stepping stones | 2 Potcrabs | 2 Potcrabs, 1 Rattler | W | T4 |
| **E7 Lighthouse Point** | Lighthouse that's gone out, gulls, big waves | 2 Jackdaws | 1 Bone Hound | W | P5 |
| **F7 Reed Beds** | Tall reeds to hide in, planks, herons | 3 Cider Slugs | 2 Wisps | W | |
| **F6 Allotments** | Giant vegetables, water butts, a scarecrow or two | 2 Scarecrows, 2 Slugs | 2 Scarecrows awake | W | T5 |
| **G6 Boggy Hollow** | Mud, lily pads, a sunken cart | 3 Slugs, 2 Spitfish | 1 Badger Knight | W | P4, T6 |
| **H6 Old Graveyard** | Mossy stones, neat flowers, a big locked tomb | Quiet, apart from snoring | 6 Rattlers, 2 Hounds, 1 Knight | F | T7 |
| **G7 Marsh Mouth** | Driftwood, a wreck with a chest | 3 Potcrabs | 2 Rattlers | W | |
| **C6 Dray's Farm** | Barn, haystacks, chickens you shouldn't bother | 2 Magpies | 2 Rattlers | W F | |
| **D5 Great Sundial** | The hilltop dial, wide steps, the best view | Safe | 2 Rattlers | | T8 |
| **C5 Sheep Pasture** | Very woolly sheep, stone walls, the beach drawbridge | 3 Jackdaws | 1 Bone Hound | S W | P1, T9 |
| **E5 Stone Bridge** | River crossing, a Rook Guard who wants a toll | 1 Rook Guard | 2 Rattlers | W | |
| **D4 Buttercup Meadow** | Waist-high flowers, butterflies, first real fights | 4 Jackdaws, 1 Snapper | 3 Rattlers | W | T10 |
| **C4 Windmill Hill** | Three windmills you can climb, kites | 2 Magpies, 1 Guard | 2 Rattlers | F | P8, T11 |
| **E4 River Bend** | Stepping stones, sun-buds, otter slides | 3 Spitfish | 2 Wisps | W | T12 |
| **F4 Orchard Gate** | Brambles across the road: the first fire puzzle | 3 Snappers, 2 Jackdaws | 1 Hound | F | T13 |
| **F5 Cider Orchards** | Apple rows, a cider press, ladders | 4 Slugs, 2 Rollerbeetles | 3 Rattlers | W H | P2, T14 |
| **G5 Beekeeper's** | Painted hives, Bramwell's cottage, lavender | Safe | Safe | H F | T15 |
| **G4 The Great Hive** | A tree-sized hive, glowing amber. **Dungeon 1** | 4 Hornets | 2 Hornets asleep | H | |
| **H4 Bramble Edge** | A maze of thorns, burnable in any order | 4 Snappers | 2 Hounds | | |
| **H5 Crow Camp** | Tents, a cooking pot, stolen cutlery, star iron | 6 Jackdaws, 2 Guards | The same, dozing | F | T16 |
| **D3 Mountain Gate** | A great door in a cliff, a stall by the road | 2 Guards | 1 Knight | F | |
| **E3 Silver Falls** | The waterfall, rainbow, a cave behind it | 3 Spitfish | 2 Wisps | W | T17 |
| **F3 Pine Rise** | Sunlit pines, logs to roll | 2 Rollerbeetles | 3 Hounds | W | |
| **G3 Woodcutters** | Sawmill, log flume, friendly beavers | Safe | 1 Knight | F W | |
| **H3 Thunder Field** | Storm rods, one small angry cloud | 2 Raven Conductors | 2 Raven Conductors | S | |
| **C3 Standing Stones** | A ring of stones that hum | 2 Magpies | 4 Rattlers in a circle, dancing | F | P10 |
| **B3 Heather Moor** | Purple hills, a tarn, wild ponies | 2 Rollerbeetles, 2 Jackdaws | 2 Knights | W | |
| **B4 Dune Grass** | Dunes that slide, beach huts | 3 Potcrabs | 2 Rattlers | | T18 |
| **B5 Glass Beach** | Green and blue sea glass, a café, deckchairs | 2 Potcrabs, 1 Guard | 2 Rattlers | W F | T19 |
| **B6 Rock Pools** | Pools joined underneath, starfish | 3 Puffjellies, 2 Potcrabs | 3 Puffjellies, glowing | W | P6 |
| **A6 Sunken Temple** | Marble in turquoise water. **Dungeon 2** | 3 Spitfish | 3 Puffjellies | W | |
| **A5 Lagoon** | Warm shallows, a sleeping turtle you can stand on | 2 Puffjellies | 2 Puffjellies | W | |
| **A4 Far Sandbar** | A treasure hunter's empty holes | 3 Potcrabs | 3 Rattlers dressed as pirates | W | |
| **D2 Highwind Pass** | Zigzag path, prayer flags, strong gusts | 2 Gust Owls, 1 Guard | 2 Hounds | F | |
| **C2 Echo Caves** | Bright crystal caves that repeat your sounds | 3 Clockwork Sentries | The same | W | T20 |
| **B2 Cliff Path** | Narrow ledges, nesting puffins | 3 Jackdaws, 1 Owl | 1 Knight | | |
| **E2 Rope Bridges** | Bridges that burn, warm air rising | 2 Owls, 2 Jackdaws | 2 Rattlers | F | T21 |
| **F2 Hot Springs** | Steaming pools, bathing monkeys, a bathhouse | Safe | Safe | W F | P9 |
| **G2 Old Quarry** | Cranes, minecarts, pop-berry crates | 3 Sentries, 1 Rollerbeetle | The same | F | T22 |
| **G1 Goat Heights** | Goats who shove, woolly rams | 4 Grumpy Goats | Goats asleep | S | T23 |
| **F1 Snowfield** | Sparkling snow under a blue sky, a frozen pond | 2 Owls, 2 Magpies | 2 Knights | W | T24 |
| **D1 The Windworks** | A mill the size of a cathedral. **Dungeon 3** | 2 Sentries | The same | S | |
| **E1 The Summit** | The top of everything. You can see the harbour | 1 Guard, lost | Quiet | F | |
| **C1 White Cliffs** | Chalk, sea pinks, a long way down | 2 Owls | 2 Hounds | | |
| **B1 Gannet Stacks** | Rock towers in the sea, only reached by gliding | Gannets, harmless | The same | | P12 |

**Getting about faster:** the red post boxes in D6, G5, B5, D3 and F2. Once you've posted yourself from one, you can post yourself to it.

---

## 9. Day and night

One full day is **10 minutes**. Time stops indoors, in dungeons, in menus and while someone's talking.

| Golden Hours returned | Day | Night |
| --- | --- | --- |
| 0 | 7:00 | 3:00 |
| 1 | 7:24 | 2:36 |
| 2 | 7:48 | 2:12 |
| 3 | 8:12 | 1:48 |
| 4 | 8:36 | 1:24 |
| 5 | 9:00 | 1:00 |

- **Morning** is gold, **noon** is clear and blue, **late afternoon** is amber, and **sunset** is pink and orange for the last 40 seconds.
- **Night is moonlit, never black.** Everything can be seen without a light. The darkest pixel of grass should still look green.
- A bell rings 20 seconds before dark. Sleeping at the inn, or at any campfire, takes you to morning.
- **Rain** comes on about one day in five for 60 to 90 seconds, with the sun still out and a rainbow after. It puts out fire and gives everyone a Water coat.
- **Why go out at night:** the night market (E6), Wisps that lead to buried buttons, dancing at the Standing Stones, and Badger Knights, who drop the most money.
- At dawn the skeletons say goodnight and fold themselves neatly back into the ground.

---

## 10. Enemies

Damage to you is in half hearts. Damage to them is in points, so compare it with the swords in [section 5](#5-the-fox).

### By day

| Enemy | Health | Hits for | Speed | What it does | How to be clever | Drops |
| --- | --- | --- | --- | --- | --- | --- |
| **Jackdaw** | 4 | 1 | 3.4 | Hops in, winds up for 0.5 s, pecks. Never more than 2 attack at once | Anything. It panics when alight and lights its friends | 1–3 |
| **Magpie** | 6 | 1 | 5.0 | Snatches up to 10 buttons and runs. You get them back if you catch it | Honey the ground in its way | What it took, +5 |
| **Rook Guard** | 10 | 2 | 2.4 | Bin-lid shield blocks the front. Shoves after 0.6 s | Honey sticks the lid to the floor. Heat it and he drops it. Static goes straight through | 5–8 |
| **Bramble Snapper** | 8 | 2 | Rooted | Lunges 3 units, then droops for 1.2 s | Burns in one go. Water makes it bigger (+4 health) | 2–4 |
| **Cider Slug** | 5 | 1 | 1.2 | Leaves a slippery trail that burns | Light the trail | 1–2 |
| **Hornet** | 3 | 1 | 4.2 | Circles, then darts in a straight line after 0.4 s | Honey on a Guard sends it after the Guard | 1 |
| **Rollerbeetle** | 12 | 2 | 7.0 rolling | Hard shell. Curls up and charges. Stunned for 2.5 s if it hits a wall | Mud flips it on its back | 4–6 |
| **Potcrab** | 9 | 1 | 2.8 | Hides in a pot, where nothing hurts it | Drop a pop-berry in. An empty pot sends it looking for a new one | 3–5 |
| **Puffjelly** | 5 | 2 | 1.5 | Crackles for 2 s in every 4. Hitting it then shocks you | Sling it, or wait. Dip your tail in one for Static | 2 |
| **Spitfish** | 4 | 1 | In water | Pops up and spits every 2.4 s | Hit the spit back. Being spat on gives you a Water coat | 1 |
| **Scarecrow** | 14 | 2 | 2.6 | Stands still until you pass, then swings a rake | Burns for triple. Real ones don't blink | 4–6 |
| **Raven Conductor** | 12 | 2 | Blinks 5 units | Marks the ground, and lightning lands there after 0.9 s | Lure the lightning on to someone else, or stand by a storm rod to charge up | 8–10 |
| **Gust Owl** | 10 | 1 | 3.8 | Blows you back 4 units | Its wind spreads your fire. With the Kite Tail, ride it | 5 |
| **Clockwork Sentry** | 16 | 2 | 2.0 | Patrols a set path, fires three bolts | Water stops it for 6 s. Static makes it change sides for 10 s | 6–8 |
| **Grumpy Goat** | Can't be beaten | 0 | 6.0 | Shoves you 5 units, sometimes helpfully | Honey on its hooves. Or say sorry | |

### By night

| Enemy | Health | Hits for | Speed | What it does | How to be clever | Drops |
| --- | --- | --- | --- | --- | --- | --- |
| **Rattler** (skeleton badger) | 6 | 1 | 2.6 | Shuffles and swings. Falls to bits at zero, then rebuilds in 4 s | Hit the pile once more, or knock the skull into water | 2–4 |
| **Bone Hound** | 5 | 1 | 6.2 | Circles in pairs, and one always comes from behind | Will chase a thrown bone, including a Rattler's | 2–3 |
| **Badger Knight** | 18 | 3 | 2.2 | Slow, huge swings with a 0.8 s wind-up. Doesn't flinch | Static through the armour. Salutes if you beat him without being hit | 20 |
| **Wisp** | Can't be hurt | 0 | 4.0 | A friendly light. Follow it to something buried | Don't lose it | A dig spot |

**Fairness rules:** nothing hits from off the screen. Every attack has a clear pose and a sound at least 0.4 s before it lands. No more than 3 enemies attack at the same time, or 2 in Act 1. Enemies come back when you've been two squares away and a day has passed.

---

## 11. Dungeons

In the plans, `───` is open, `═══` needs a small key, `╫` needs something solved, and `★` is the new item. `design/check.mjs` plays through these plans and confirms each can be finished without getting stuck.

### Dungeon 1: the Great Hive (G4)

**Looks like:** glowing amber halls, dripping honey, sunlight through wax. Six-sided rooms. Thousands of polite bees with tiny baskets, and a lot of rude wasps.
**Is about:** honey and fire. Wax melts, smoke calms, honey holds.
**12 rooms, 2 small keys, 1 boss key.**

**Built on 27 December 2026**, at `hive/`. Three things changed on the way: 2 Jackdaws guard the far side of the Drip Gallery (there are no Slugs yet), the hub has one floor and its bells hang over two honey pits, and a wall of honey jars stands in front of key 2 until the Rollerbeetle is tricked into it. Acorns never run out, because running out in a room that needs them is no fun.

```
                              [12 BOSS]
                                  ║ boss key
        [9 boss key]──[8 ★]     [10]───[11 petal]
                        ║ key 2   ╫ two bells (needs the sling)
                       [7]──[5]══[4 HUB]──[6 key 2]
                             key 1   ╫ wax (needs fire)
                      [3 key 1]──[2]
                                  │
                                [1 IN]
```

| Room | What's in it | What it teaches |
| --- | --- | --- |
| 1 Front Door | Bees file past with baskets. One bows. Safe | The mood |
| 2 Pantry | 3 Jackdaws raiding the shelves. A honey pool. North door sealed with wax | Honey in a fight |
| 3 Candle Room | 2 Hornets, candles, a draught that blows out your tail if you dawdle. **Key 1** | Carrying fire |
| 4 The Great Comb | Tall round hub on two floors. Two bells hang out of reach | You'll be back |
| 5 Drip Gallery | Falling honey makes sticky bridges that sag. 3 Slugs | Honey as something to stand on |
| 6 Sorting Room | Moving belts of pollen pots. 1 Rollerbeetle. **Key 2** | Making a charging enemy break things |
| 7 Smokery | Light 3 smokers to calm a swarm guarding the stairs | Using smoke |
| 8 Barracks | **The Roll Brothers:** two Rollerbeetles, 20 health each, who bounce off each other. **★ Acorn sling** | Lining enemies up |
| 9 Turning Combs | Spinning wax wheels. Stop them with honeyed shots. **Boss key** | A coat on a shot |
| 10 Royal Stair | Bells rung, the gate opens. 2 Rook Guards, pop-berries | Everything together |
| 11 Nursery | Rock 3 cradles in the right order by listening. **Petal 3** | A quiet moment |
| 12 Throne of Wax | **The Wasp Baroness** | |

### Dungeon 2: the Sunken Temple (A6)

*Built on 27 December 2026. This is what's there, and it replaces the 13-room plan.* The plan in numbers is `world/temple.js`, and its rules are `sim/temple.js`.

**Looks like:** white marble, blue mosaic and turquoise water, with light moving over everything. Otters built it.
**Is about:** water that's in or out, and static, with care.
**10 rooms, 1 small key, 1 boss key, 1 petal.** About as long as the Hive.

| Room | What's in it |
| --- | --- |
| Bell Porch, Hall of Columns | The hub. The way west is under water, and the far side is across lilies |
| Crab Court | 3 Potcrabs. **Small key** |
| Lamp Room | A jellyfish in a bowl gives your tail static. Two copper posts, lit together, lift the cage off a wheel. **Lets the water out** |
| Drowned Library | Only when the water's out. **Petal** |
| Drowned Garden | A second wheel lets the water in, and the lilies come up level with the floor |
| Eel Pit | **Lady Voltaire,** 120 health. Hard and full of static until she bites a copper column. **★ Diver's goggles** |
| Hall of Falls | Through spray you can't see in without the goggles. Falls put your static out, and stop for breath. A bolt opens the way back to the hub |
| Undercroft | Three posts in 13 seconds, over drifting lilies. **Boss key** |
| Great Basin | **Old Barnacle** |

### Dungeon 3: the Hourglass (K4)

*Built on 27 December 2026.* `world/hourglass.js` and `sim/hourglass.js`.

**Looks like:** sandstone, painted friezes, brass clockwork and cats. The map of it is the shape of an hourglass.
**Is about:** stopping time, sand that fills some holes and empties others, and mirrors.
**9 rooms, 1 small key, 1 boss key, 1 petal.**

| Room | What's in it |
| --- | --- |
| Late Entrance, Great Glass | The hub. A lever turns the great glass over, and with it which holes are full of sand |
| Hall of Minutes | Blades that never stop, and a little glass: hit it and everything stops but you for 5.5 seconds. **Small key** |
| Lost Property | Once the glass has been turned. **Petal** |
| Sun Room | Turn three mirrors to put the sun in the door's eye |
| The long corridor | Five blades and one little glass |
| Guard Room | **Little Hand** (60) and **Big Hand** (84). One moves on the tick, the other on the tock. **★ Kiln boots** |
| Hot Plate | A floor like a frying pan. A bolt opens the way back to the hub |
| Long Wait | Three shutters that are only open together for a moment. The sun has to get through for nearly two seconds. **Boss key** |
| Court of the Late King | **The Late King** |

### Dungeon 4: the Kettle (J2)

**Theme:** lava. Water sets it hard for 6.5 seconds, so a wet tail is a way across. Brick, copper pipes and black iron. Its map is a teapot. The door's in the crater wall, at the end of the road down from the rim.

**Emberthorn** is in here, and breaks cracked rock. Clinker's ember iron makes **Hot Heels** instead: in a fight, each roll leaves a trail of fire.

| Room | What happens |
| --- | --- |
| The Hearth | The way in |
| The Boiler Room | A giant kettle on a fire. Lava across the middle. The royal door's on the far side, and so is some cracked rock |
| The Drip Tray | Drops from the roof land on the lava and leave a stepping stone for a moment, which is the whole lesson. Small key |
| The Range | Four burners, which all have to be alight at once and go out after 8 seconds. Three can be reached from the near side and the fourth's behind a screen over the lava, where there's another bowl of fire and a clear shot at the other three |
| The Forge | **Sir Poker.** Nothing gets through while his poker's red hot. Put it out. Emberthorn |
| The Spout | Cracked rock on the way in, two lakes of lava with steam blowing across, the royal key, and the cold tap. Turning it sets all the lava in the Kettle for good |
| The Coal Hole | A petal, behind more cracked rock |
| Under the Lid | **Mrs Scorch** |

### Dungeon 5: the Windworks (D1)

**Looks like:** brass, canvas and pale wood, huge turning cogs, and clouds going past the windows.
**Is about:** power and wind. Static starts machines, honey holds you still, and gusts carry you.
**12 rooms, 2 small keys, 1 boss key.**

```
                        [11 BOSS] the roof
                            ║ boss key
        [10 boss key]══[9 key 2]──[8 shaft]──[12 petal]
                     key 2           ╫ needs the Kite Tail
     [6]──[7 ★]┄┄┄┄ drops to ┄┄┄┄ [2 HALL]
      │                            │  ╫ dynamo A
     [5]──╫────────────────────────┘ [3 key 1]══[4 dynamo B]
       dynamo B                    │
                                 [1 IN]
```

| Room | What's in it | What it teaches |
| --- | --- | --- |
| 1 Loading Bay | A flock of sheep has wandered in. So that's handy | Where the static is |
| 2 Dynamo Hall | The hub. Three dead dynamos, three dead doors. **A** is in reach | Powering doors |
| 3 Belt Room | Belts that change direction when shocked. 2 Sentries. **Key 1** | Using machines against each other |
| 4 Spring Loft | Giant springs. Weigh them down and let go. Wakes **dynamo B** | Launching things, and yourself |
| 5 Fan Corridor | Wind that blows you off. Honeyed feet hold you | Honey on yourself |
| 6 Sentry Gallery | Turn 3 Sentries to your side to shoot down a barricade | Borrowing enemies |
| 7 Conductors' Box | **The Maestro and the Understudy,** two Raven Conductors, 30 health each, who take turns. **★ Kite Tail** | Making them hit each other |
| 8 Updraught Shaft | Rise up the middle of the mill on warm air | Gliding |
| 9 The Sails | Outside. Glide between turning sails, with the valley far below. **Key 2** | Showing off |
| 10 Bellows Room | Pump three bellows so that all the flames lean the same way. **Boss key** | Fire and wind |
| 11 Weathervane Roof | **The Clockwork Cockerel** | |
| 12 Cuckoo's Attic | A very large cuckoo clock. **Petal 11** | |

### The finale: Cloudnest

**Looks like:** a castle of twigs and stolen silver on top of a sunlit cloud. Not a dark tower. It glitters. Every missing teaspoon in the world is here somewhere.

Four wings, one for each coat, in any order. Each lights one lamp on the great door.

| Room | What's in it |
| --- | --- |
| 1 Gatehouse | 4 Rook Guards with very fine lids |
| 2 Cutlery Hall | The hub. Mountains of spoons that slide when you climb them |
| 3 Kitchen wing (Fire) | Cook a breakfast by lighting stoves in order, while 5 Jackdaws put them out |
| 4 Cellar wing (Water) | Flood the cellar to float up on barrels |
| 5 Larder wing (Honey) | Stick yourself to a moving dumb waiter. 6 Hornets |
| 6 Gallery wing (Static) | His portraits. The eyes are Sentries |
| 7 The Long Stair | One enemy of every kind, a few at a time. Campfire at the top |
| 8 Throne Room | **The Crow King, first and second parts** |
| 9 The Roof | **The Crow King, third part** |

---

## 12. Bosses

Every boss teaches its trick in the first 30 seconds, gives you **3 to 4 seconds to hit it** after each mistake, and changes at two-thirds and one-third health. If you lose, you start again at the door.

| Boss | Health | Your sword by then | Full combos needed | Target time |
| --- | --- | --- | --- | --- |
| The Wasp Baroness | 120 | Wooden, 7 a combo | 17 | 2–3 min |
| Old Barnacle | 250 | Thorn, 11 a combo | 23 | 3 min |
| The Late King | 190 | Thorn, 11 a combo | 17 | 3 min |
| Mrs Scorch | 330 | Emberthorn, 14 a combo | 24 | 3 min |
| The Clockwork Cockerel | 132 | Thorn, 11 a combo | 12 | 3–4 min |
| The Crow King | 240 | Sunthorn, 18 a combo | 14 | 5–6 min |
| **The Souldier** (hidden) | 420 | Sunthorn, 18 a combo | 24 | 8–10 min |

**The Wasp Baroness.** Enormous, wearing a stolen crown of wax.
1. She dives along a line you can see. Honey the floor and she sticks for 3.5 s.
2. *Below 80:* she dries the honey with her wings and calls 3 Hornets. Light a smoker, and get her to dive through the smoke.
3. *Below 40:* she throws slabs of wax. Hit one back at her with the sword or a clean tail.

She shakes herself free at each third, so no single chance can finish her. (Her health went up from 72 when a computer player got through it in half a minute.)

**Mrs Scorch.** A dragon in a tea cosy, glasses and a shawl, so warm that she's molten and a sword goes straight through (`sim/scorch.js`). Wet her (2, 3 and then 4 splashes, close together) and she sets like toffee. Four hits with Emberthorn crack her, and then she's soft for 4.6 s.
1. She swipes, breathes fire in a slow sweep, and coughs up lava where you're about to be.
2. *Below two-thirds:* she dives through the floor, follows you about underneath and comes up where you stop.
3. *Below a third:* she comes up twice, and two bits of the floor go.

**Old Barnacle.** A hermit crab the size of a house, wearing the temple's bell. The sword bounces off unless he's dizzy (`sim/depths.js`).
1. He snips twice, heaves the bell up and slams it, and a ring goes out along the floor to roll through. While it's still ringing, ring it again with the sword or an acorn, and he's dizzy for 4.4 s.
2. *Below two-thirds:* he lets the sea in to your knees and charges. Static in the water would hurt you too, so stand on a dry stone next to a jellyfish and sling a spark at him.
3. *Below a third:* he tucks himself in and goes round the room like a top. Three hits on the bell stop him.

**The Late King.** A mummified cat, late in both senses (`sim/late.js`).
1. Hit him and he turns the clock back and steps out of the way. Hit one of the four little glasses, and with time stopped he can't: 3.7 s, and then that glass wants a rest. A clock's hand sweeps the room, to roll through.
2. *Below two-thirds:* two hands, turning against each other, and he tips the sand out of half the floor.
3. *Below a third:* faster, and he comes at you himself.

**The Clockwork Cockerel.** The mill's weathervane, wound up far too tight.
1. He turns with the wind and breathes fire the way he faces. Shock the fan switches to turn him round, and hit the key in his back.
2. *Below 88:* he crows, and the whole roof tips. Honeyed feet hold you. Whatever isn't stuck down slides off, including his own guards.
3. *Below 44:* he takes off with the roof in bits. Glide between the pieces on the warm air from his fire, and pull the key out.

**The Crow King.** He remembers you. Indigo feathers, a tall gold crown with coloured jewels, a red waistcoat with gold buttons, and a collar and chain that he certainly didn't pay for. Sculpted in `models/king.mjs`, put together in `view/king.js`.
1. *240 to 160, the throne room.* He fights as he did in Tailwind: he dives, and his beak gets stuck in the floor for 3 s. This time the floor's silver, so heat it first and he can't pull free for 5.
2. *160 to 80.* He puts on the five Golden Hours, and wherever he isn't becomes night. Rattlers climb out. They don't like him either: knock a Golden Hour loose and light falls on them, and they turn on him.
3. *80 to 0, the roof.* He takes to the air over a sea of cloud. You follow on warm air, using any coat you like, with every one you've learned to use somewhere on that roof.

### The Souldier: the hidden last fight

**Who he is.** A dead soldier who never quite left. He's twice the fox's height and hangs a little way off the ground, with long pointed boots that fade out before they reach it.

**What he looks like,** from Arthur's painting: a low bell of a helmet over a deep hollow that runs down into his chest. **There's no face in there and no eyes, only dark.** Heavy carved plates lean in around the hollow, with worn copper runes on them. Two tall thin horns stand up behind the helmet and spikes rise off his shoulders. Below the hollow, dark overlapping plates run down to a narrow waist, worn pale along their edges. His arms come in to rest on a long black sword, held point down, in dark iron gauntlets with clawed fingers. A faint light burns behind his hands. A torn coat splits open and blows to one side. Purple and magenta fire streams off the other.

**What he's like.** Courteous, tired and kind. He isn't guarding anything, hasn't stolen anything and doesn't hate anyone. He's waiting for someone good enough to beat him, because that's how he gets to move on. He has the only serious lines in the game, and very few of them. *Arthur's character: nothing about his past gets made up here. Ask Arthur.*

**Where he is.** Only for players who've finished the story and gone looking. How to find him is in [SPOILERS.md](SPOILERS.md).

**How the fight should feel.** The hardest thing in the game, and completely fair. No helpers, no tricks with the scenery, no crowd. He salutes before the first blow. Every attack is slow to start, clear to read and heavy when it lands: 3 or 4 half hearts. You get 1.5 to 2.5 seconds to answer, where other bosses give you 3 or 4. Lose, and you're standing in front of him again within two seconds. He nods and lifts the sword.

1. *420 to 280: the sword.* Long sweeps, a rising cut and a plunge that leaves the blade in the ground for 2 s. He never swings more than three times in a row. This part is all rolling and swordplay.
2. *280 to 140: the fire.* His aura comes off and leaves trails on the ground, and he can step through the mist from one side of the ring to the other. The mist thickens where he'll appear, 0.6 s before he does. **His fire can be picked up:** dip your tail in a trail and you're wearing **Soul**, the fifth coat, found nowhere else. It's the only thing that breaks his guard.
3. *140 to 0: the man.* The fire goes out. He lands, on his own two feet for the first time, and fights at your speed with everything he's shown you so far, one move flowing into the next. There's nothing new to learn here. It's only you and him.

**When he's beaten** he doesn't fall. He kneels, thanks you, and looks up. The mist clears, it's morning, and he walks into it and is gone. His sword stays standing in the ring with foxgloves growing round it, and it's there for good.

**Reward:** the tail can burn purple from then on, for show. No scoreboard and no fuss.

| Setting | He has | He hits for |
| --- | --- | --- |
| Normal | 420 | 3–4 half hearts |
| Gentle mode | 420 | Half that, like everything else |

He's sculpted in `models/souldier.mjs` and put together in `view/foes.js`. *The fight, the numbers, the Soul coat, the ending's details and the reward are proposals.*

---

## 13. People and quests

### Who lives here

| Name | Who | Where | What for |
| --- | --- | --- | --- |
| **Marigold** | Fox. Runs the inn, knows everyone's business | D6 | Beds, hints about where to go |
| **Tansy** | Fox. The smith. Few words, big hammer | D6 | Swords |
| **Saffron** | Fox. The cook. Everything needs more honey | D6 | Cider, cakes |
| **Pip and Fig** | Fox cubs. Trouble | D6, then everywhere | Hide and seek |
| **Quill** | Hedgehog. The post. Fast, forgetful | E6 | Post boxes, letters |
| **Bramwell** | Badger. The beekeeper. The skeletons are his relatives | G5 | The jar, the smoker |
| **Dray** | Ram. The farmer. Proud of his sheep | C6 | Quest 1 |
| **Old Pike** | Otter. The ferryman | D7 | Fishing, sea gossip |
| **Morwenna** | Seal. The lighthouse keeper | E7 | Quest 5 |
| **Wick** | Heron. Fishes, says very little | C7 | Quest 4 |
| **Professor Nettle** | Fox. Digs holes looking for the past | A4 | Quest 8 |
| **Juniper** | Fox. Runs the beach café that never opens | B5 | Quest 6 |
| **Gruff** | Goat. A hermit who hates visitors and never stops talking | D2 | Mountain advice |
| **Corvin** | A young crow who's left the King's army | E6, at night | The night market |

### The main story, step by step

1. Land at the Harbour (D7). Old Pike lends you a wooden sword. *Learn: move, swing, roll.*
2. See the Sundial go dim (D5). Marigold sends you to Bramwell, whose bees have gone quiet.
3. Burn through Orchard Gate (F4), and meet Bramwell (G5). Take the **jar** and his smoker. *Learn: coats.*
4. **The Great Hive** (G4). First Golden Hour.
5. Take star iron from the Crow Camp (H5) to Tansy for **Thorn**.
6. Ring the bell at the drawbridge (C5) with the sling. Cross to Glass Beach (B5).
7. **The Sunken Temple** (A6). Second Golden Hour.
8. Cross to Sandwich (I6) and the desert. **The Hourglass** (K4). Third Golden Hour.
9. Through the Slot (J4) to Little Scorching (I3). **The Kettle** (J2), for **Emberthorn** and the fourth Golden Hour. Clinker makes Hot Heels from the ember iron.
10. Swim under Silver Falls (E3) and open the Mountain Gate (D3).
11. Climb by Highwind Pass (D2) or the Rope Bridges (E2). Either way works.
12. **The Windworks** (D1). Fifth Golden Hour. The Sundial wakes, and your sword becomes **Sunthorn**.
13. From the Summit (E1), ride the warm air to **Cloudnest**.
14. The Crow King, and the ending.

### Side quests

| # | Quest | For | What you do | Reward |
| --- | --- | --- | --- | --- |
| 1 | Shear nerve | Dray | Herd 5 charged sheep home without touching them | Petal 1 |
| 2 | Pressing matters | Saffron | Get the cider press going with a Rollerbeetle | Petal 2 |
| 3 | A proper goodnight | Bramwell | Return a Badger Knight's lost helmet to his grave, at night | Petal 4 |
| 4 | The one that got away | Wick | Land a big Spitfish by hitting its spit back three times | 60 buttons, fishing rod |
| 5 | Keep it lit | Morwenna | Carry fire up the lighthouse past the spray | Petal 5 |
| 6 | Open for business | Juniper | Bring an ice block down from the Snowfield before it melts | Free lemonade: heals fully, once a day |
| 7 | Bee line | Bramwell | Lead 3 lost swarms home with honey | Third jar |
| 8 | It belongs in a shed | Professor Nettle | Find 4 old badger medals, buried where Wisps lead | 100 buttons, then the tomb in H6 opens |
| 9 | Return to sender | Quill | Deliver 6 letters. One is addressed to the Crow King | Springy boots at half price |
| 10 | Ready or not | Pip and Fig | Find them in 5 places, each sillier than the last | Kite for the village green, 50 buttons |
| 11 | Second thoughts | Corvin | Bring him back something he misses from the castle | He helps once in the last fight |
| 12 | Spoonfuls | Marigold | Return the teaspoons | See section 14 |

---

## 14. Things to find

### 12 petals (4 make a heart)

| # | Where | How | When |
| --- | --- | --- | --- |
| P1 | C5 Sheep Pasture | Quest 1 | Act 1 |
| P2 | F5 Cider Orchards | Quest 2 | Act 1 |
| P3 | Great Hive, room 11 | Cradles | Act 1 |
| P4 | G6 Boggy Hollow | Quest 3 | Act 1 |
| P5 | E7 Lighthouse Point | Quest 5 | Act 1 |
| P6 | B6 Rock Pools | Dive through the joined pools | Act 2 |
| P7 | Sunken Temple, room 13 | Library | Act 2 |
| P8 | C4 Windmill Hill | Glide from the third windmill to the first | Act 3 |
| P9 | F2 Hot Springs | Heat all 3 pools at once | Act 3 |
| P10 | C3 Standing Stones | Join in the dance at night | Act 1 |
| P11 | Windworks, room 12 | The cuckoo clock | Act 3 |
| P12 | B1 Gannet Stacks | Glide out over the sea | Act 3 |

### 24 stolen teaspoons

One each, numbered in the table of squares in section 8. The answers are in [SPOILERS.md](SPOILERS.md).

| Returned | Reward |
| --- | --- |
| 6 | The inn serves tea: sleeping gives 1 extra heart for the day |
| 12 | A bigger acorn bag, free |
| 18 | The Bell charm, free |
| 24 | A golden scarf, and the Crow King sulks in the credits |

### And one more thing

The Souldier isn't on the map, isn't in any quest list and isn't counted in a player's percentage. Someone who finishes the game without him should still feel they've finished it.

### A thank-you to Tailwind players

If the same browser has a Tailwind save with all 24 feathers, the fox can wear his **golden tail** here from the start. It's only for show. Foxglove reads that save and never changes it.

---

## 15. Look

**In one line:** a hand-made miniature on a sunny windowsill, photographed up close.

**What makes it look rich**

- **Sculpted, not built from blocks.** Every model is one smooth surface, shaped like clay in `models/*.mjs` and baked into small files. No flat faces, no visible edges.
- **Real materials.** Fur, cloth, leather, steel, wood, stone, feather, bone and leaf each have their own grain and catch the light their own way.
- **Soft light from all round,** a warm sun, soft-edged shadows, and gentle shade wherever two things touch.
- **A miniature camera.** Sharp where the fox is, soft at the near and far edges.

- Rounded, chunky shapes with soft edges. Big readable outlines: you can name anything by its shadow.
- People and animals who talk stand on two legs and wear clothes. Sheep, chickens and bees don't.
- Everyone is built to be read from above: big heads, big hands, one strong colour each.
- The Souldier's ring is the one place that looks different: teal, blue and purple mist. It's still luminous, never black.
- Everything moves a little: grass, bunting, washing, smoke, water, ears.
- Gentle glow on bright things. No heavy effects.

| Used for | Colours |
| --- | --- |
| Grass, noon | `#8FCB4F` `#6DB33F` `#4E9A3A` |
| Foxgloves and heather | `#C65BC9` `#8E4EC6` `#F2A7E0` |
| Buttercups and honey | `#FFD23F` `#F7A81B` `#D97B0B` |
| Sea | `#2FC4C9` `#1597B8` `#0E6E9E` |
| Chalk, marble, sand | `#FFF6E3` `#F1E2BF` `#D9C49A` |
| Fox, tunic and scarf | `#DCE4EF` `#93ABCD` / `#24508F` / `#18B0A2` / gold `#E9AE3C` |
| Crow King and his army | `#2B2140` `#4B3B75` `#C9CEDA` |
| The Souldier | Armour `#1B1526` `#5A4C75`, fire `#EE2FB8` `#7A2FC0`, light `#CFE3EA`, his sky `#5FA9CC` `#215C78` |
| Night | Moonlight `#A9C4FF`, shadows `#2E4A7D`. Never pure black |

**Sun through the day:** morning light `#FFE0A8` from the east at 25°, noon `#FFFBEF` at 62°, late afternoon `#FFC56B` from the west at 28°, sunset `#FF8F5A` at 9°, moon `#A9C4FF` at 48°.

**All of it made in code.** No models, pictures or sounds from anywhere else.

| | Low (older phones) | Medium | High |
| --- | --- | --- | --- |
| Grass blades in view | 6,000 | 25,000 | 70,000 |
| Shadows | 1024, fox and enemies only | 2048 | 4096 |
| Miniature blur and glow | Off | Glow | Both |
| Triangles in view, at most | 400,000 | 1,200,000 | 3,000,000 |
| Draw calls, at most | 120 | 200 | 300 |
| Aim | 30 frames a second | 60 | 60 |

The game picks a setting in the first few seconds and lowers it if it can't keep up. The player can change it.

---

## 16. Sound

- **Music** comes from the same program as Tailwind's soundtrack (`soundtrack/` in that repo). Instruments only, with no singing.
- Each tune has a second file, only drums, that plays in step and fades up in a fight. Night has its own tune. Written in `sound/score.py`, chosen in `sound/music.js`. Also made: Glowcap Hollow, the desert and the Kettle. Still to make: the other dungeons, the Souldier and the King of Spoons.

| Tune | Where | Style |
| --- | --- | --- |
| Foxglove | Title, Sundial | The main theme: whistle, guitar, strings. Hidden in most of the others |
| Bunting | Village, harbour | Accordion waltz |
| Buttercups | Meadows, farm, pasture | Bright and bouncy, plucked strings and clarinet |
| Windfall | Orchards, hive outside | Folk fiddle and stomps |
| Sea Glass | Beach, lagoon | Steel pan and marimba, slow |
| Highwind | Mountain | Wide strings, whistle, big drums far away |
| Bedtime for Badgers | Night | Pizzicato and xylophone, creeping but funny |
| The Great Hive, The Sunken Temple, The Windworks, Cloudnest | Dungeons | Honeyed organ / glass and harp / ticking and brass / a grand, wonky march |
| Stand Easy | The Souldier | Slow, only a cello and a drum at first. It adds an instrument for each part of the fight, and ends on the main theme played by one whistle |
| Champion, The King of Spoons | Bosses | Fast. The King's is Tailwind's castle tune, turned round |

- **Effects** are made on the spot, as in the other games. The fox's feet sound different on grass, sand, wood, stone, water and snow. Every attack has its own warning sound.
- Voices are short animal mutters at a different pitch for each person.

---

## 17. Screens and saving

- **Title:** the Crow King flying off with the sun in his claws and dusk trailing behind him, while the fox stands on a rock with sword raised and tail alight. The valley, windmills and sea are below. Always sunny. The lettering is Caprasimo (open licence, in `type/`), with a foxglove for the letter l.
- **While playing:** hearts and petals top left, buttons under them, a small sundial top right, and the coat, sling and jars bottom right. They fade when nothing's happening.
- **Map:** fills in as you go. You can put down 12 pins. Shows how many finds are left in a square once you've met Marigold.
- **Talking:** a small bubble by the speaker with up to 2 lines. Any button moves on.
- **Options:** sound and music volume, picture quality, bigger text, less shaking and flashing, change buttons, and **Gentle mode**, where hits do half damage and falls cost nothing.
- **Saving:** by itself on entering a square, finishing a room, finding something or sleeping. Three slots in the browser, under `foxglove-1` to `foxglove-3`, plus a short code to copy to another device. Saves carry a version number, and **old saves must always load**.
- **Scoreboard:** none at first. Later, perhaps, fastest finish.

---

## 18. How it's built

Plain files with no build step, like the other experiments, so it's published by copying the repo. Three.js is kept in `vendor/`.

| Part | Job |
| --- | --- |
| `sim/` | The game itself, with no drawing in it. Steps 120 times a second and gives the same result every time from the same inputs |
| `sim/data/` | Enemies, items, coats, squares, rooms and quests as plain tables. Once a table exists there, **the file is right and this document is updated to match** |
| `models/` | The sculptures. `node models/bake.mjs` turns them into `models/baked/`, and `python3 models/textures.py` makes the materials. Run them after a change; the game loads the results |
| `view/` | Everything seen: models, grass, water, light, effects. Only reads the game, never changes it |
| `sound/` | Effects and music |
| `ui/` | Title, map, talking, menus, touch controls |
| `design/` | This plan's map and checks |
| `art/` | The look, in four live scenes |
| `test/` | Automatic players |

**Why keep the game apart from the drawing?** So that automatic players can run through it in seconds without a screen, to prove it can be finished after every change.

**Checks that must always pass**

1. Each dungeon can be finished, from any order of picking things up, and you can never lock yourself out.
2. An automatic player can walk from the harbour to every open square, and to every petal and teaspoon with the right items.
3. Every boss can be beaten with the health and sword you'd have by then.
4. A save made in one version loads in the next.
5. No errors on the page at laptop and phone size.

**What can't be checked automatically:** whether it's fun, whether fights feel right, how it sounds, and how fast it runs on real phones. Those need Arthur.

---

### The bigger valley: stronger enemies and two more dungeons

*Agreed with Arthur on 24 December 2026: five dungeons, each with the theme of its country, and five Golden Hours. The Hourglass and the Kettle are built.*

| Order | Country | Dungeon | Theme | Ordinary enemies' health | Sword by then |
| --- | --- | --- | --- | --- | --- |
| 1 | Meadow, orchards | The Great Hive | Honey and wax | 4 to 10 | Wooden, 7 a combo |
| 2 | Lagoon | The Sunken Temple | Water and tides | 8 to 16 | Thorn, 11 |
| 3 | Desert | **The Hourglass** | Sand, mirrors and time: turn the glass over and the rooms fill or empty with sand | 12 to 20 | Thorn, 11 |
| 4 | Volcano | **The Kettle** | Fire, forges and steam: water on lava makes a path for a few seconds | 16 to 26 | **New: Emberthorn, 4 / 4 / 6, spin 9, 14 a combo.** It's in the Kettle's forge, guarded by Sir Poker |
| 5 | Snowy mountains | The Windworks | Wind and ice | 20 to 32 | Emberthorn, 14 |
| End | The clouds | Cloudnest | Night | 24 to 40 | Sunthorn, 18 |

- With the right sword an ordinary enemy takes 3 to 6 hits everywhere. Coming early is allowed and hard. Going back is easy, which is the reward.
- New countries have enemies of their own, listed below. All of them are built.
- Later bosses need their health raised to match. Sections 10 to 12 still have the old numbers.
- Rough length: 5 hours. Nobody has timed any of it.

| Enemy | Lives in | Health | Hits for | What it does | How to be clever |
| --- | --- | --- | --- | --- | --- |
| **Hornet** | Orchards, the Great Hive | 4 | 1 | Circles, then darts in a straight line | It panics when alight |
| **Conker** | Autumn wood, quarry | 10 | 2 | Curls into a spiky ball and rolls | Get it to hit something and it lands on its back |
| **Potcrab** | Lagoon, beaches | 10 | 1 | Can't be hurt in its pot | Hit it just after it snaps, or finish a combo on the pot |
| **Sporeling** | Swamp | 10 | 1 | Looks like a mushroom till he's close. Puffs a cloud all round | Back away, then go in |
| **Adder** | Desert | 16 | 2 | Swims under the sand and comes up under him | Wet the sand, or honey it, and it has to come up |
| **Cinder** | Volcano | 20 | 2 | Leaps and slams | Water does 6 and stops it. Fire does nothing |
| **Snowman** | Snowy mountains | 24 | 1 | Stands like scenery, then throws snowballs | Hit the snowball back for 6. Fire melts it |

---

## 19. Build order

Each step ends with something that works and is published. [PROGRESS.md](PROGRESS.md) has the live checklist.

| Step | What gets built | Finished when |
| --- | --- | --- |
| **0** | Repo, plan, title screen, the look | Arthur is happy with [`art/`](https://afox.im/experiments/foxglove/art/) |
| **1** | The fox in one meadow: moving, rolling, sword, camera, grass, light | Running about is fun with nothing else there |
| **2** | The tail: ground grid, four coats, everything in the reaction table | You can burn, flood, stick and shock a test field |
| **3** | First enemies: Jackdaw, Guard, Snapper, Slug, Hornet, Rollerbeetle | A fight in the meadow is worth repeating |
| **4** | Village, harbour, Old Town, people, talking, shop, saving, map | You can arrive, look round, buy cider, sleep, leave and come back |
| **5** | Meadow, orchards, pasture, beekeeper's, Crow Camp. Day and night, skeletons | Everything up to the door of the Hive |
| **6** | The Great Hive, the sling and the Wasp Baroness | **Act 1 is a complete game** |
| **7** | Act 1's side quests, music and polish. The rest of rows 3 to 7, C to H | Arthur has played it, and the feel is right |
| **8** | Beach, pools, lagoon, swimming. The Sunken Temple | Act 2 is complete |
| **9** | The mountain, gliding. The Windworks | Act 3 is complete |
| **10** | Cloudnest, the Crow King, the ending | The game can be finished |
| **11** | The Souldier | He's fair, he's the hardest fight in the game, and Arthur recognises him |
| **12** | Remaining finds, balance, phones, trailer | Nothing left on the list |

Until step 6 is done, the public page stays "under construction". After that, each finished act ends on a proper "to be continued" screen.

**Working rules for whoever's building**

- Finish the step you're on before starting another. Commit after every piece that works.
- Update PROGRESS.md in the same commit, including what you were about to do next.
- Never publish a step whose checks fail.
- If a choice isn't covered here, pick the one that best fits the three rules in section 1, and write it down.

---

## 20. If something has to go

In this order. The first ones cost least to lose.

1. Quests 4, 6, 9 and 10
2. Squares A4, B3, G7, F7 and C1 (join their neighbours up)
3. The optional rooms: Hive 11, Temple 13, Windworks 12
4. Corvin's night market
5. Cloudnest's four wings become two
6. Dungeon 3 joins Cloudnest as one big finale

**Never drop:** the feel of the fox, the tail and its reactions, the daylight, a proper ending, or the Souldier.

## 21. What changed after Arthur played three dungeons (1 January 2027)

- **Three sizes of reward.** Small: buttons, lying about for whoever explores. Middle: heart petals and parts, for a champion or a climb. Big: anything that changes him, and always at the end of a burrow, a dungeon, a shop that costs, or a long errand. Nothing big in an open field, and nothing big near the village.
- **Charms need a pocket.** He starts with two, and Stitch sews in two more for 150 and 400 buttons. Charms: padded tunic, long scarf, thorny sleeve, spinning top, lucky button, second breakfast, pearl bubble, sun glass hilt.
- **See it, then work out how to reach it.** Chests stand on rises with the way up round the back. Chests aren't marked on the map.
- **The tail opens things outside too:** fire for thorns and ice, water for dry bushes and coals, static for copper gates. Some things only open after dark.
- **Springy boots don't leap indoors.**
- **Bosses say what they mean,** then make the joke. What they say holds a clue to the fight.
