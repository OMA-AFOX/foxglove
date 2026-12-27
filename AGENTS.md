Foxglove is built from a written plan. Read `PROGRESS.md` first: it says where the work stopped and how to carry on. `SPEC.md` is the plan. `SPOILERS.md` holds the ending, so never repeat what's in it to Arthur unless he asks.

Another AI may also be working here. Fetch before you start, and never force push.

**The foxes you play as are all male, in every one of Arthur's games: he, him, his.** That includes the foxes in Tailwind, Foxglove, The Borrowed Crown and Fox Brawl. The exception is Juno, the singer from Teeth & Neon, who is female. Arthur asked for this on 25 December 2026, after the wrong word kept turning up.

**Every core game has the same save system, and has to keep it:** it saves by itself, to a file and to a link, and opening a save or starting again never loses the game you had. Arthur asked for this on 27 December 2026. Here it's in `sim/save.js`, tested by `test/save.test.mjs`. **If you start keeping something new, make sure it survives a trip through a file and a link**, and add it to the test. Old saves must always open. The rules, and the code for a new game, are in [docs/game-saves](https://github.com/OMA-AFOX/arthur-fox-consulting/blob/main/docs/game-saves/README.md) in the site's repo.

## No padding (from Arthur, 27 December 2026, for every game)

- Shorter is better if it's engaging the whole way through. Never stretch a game with repeated fights, long walks, collecting for its own sake or bigger health bars.
- Every item or upgrade has to change something the player notices straight away, without reading about it. If it only nudges a number, make it do something or take it out.
