Foxglove is built from a written plan. Read `PROGRESS.md` first: it says where the work stopped and how to carry on. `SPEC.md` is the plan. `SPOILERS.md` holds the ending, so never repeat what's in it to Arthur unless he asks.

Another AI may also be working here. Fetch before you start, and never force push.

**The foxes you play as are all male, in every one of Arthur's games: he, him, his.** That includes the foxes in Tailwind, Foxglove, The Borrowed Crown and Fox Brawl. The exception is Juno, the singer from Teeth & Neon, who is female. Arthur asked for this on 25 December 2026, after the wrong word kept turning up.

**Every core game has the same save system, and has to keep it:** it saves by itself, to a file and to a link, and opening a save or starting again never loses the game you had. Arthur asked for this on 27 December 2026. Here it's in `sim/save.js`, tested by `test/save.test.mjs`. **If you start keeping something new, make sure it survives a trip through a file and a link**, and add it to the test. Old saves must always open. The rules, and the code for a new game, are in [docs/game-saves](https://github.com/OMA-AFOX/arthur-fox-consulting/blob/main/docs/game-saves/README.md) in the site's repo.

## Items, rewards and padding (from Arthur, 27 December 2026, for every game)

- **Shorter is better** if it's engaging the whole way through. No stretching a game with repeated fights, long walks or bigger health bars.
- **Items should be fun to use and rewarding to get.** Whatever one does has to be noticeable while playing. A number is fine if it's a meaningful one (1 more damage a swing, half as much money again). Where possible, show it on the character too. Nothing pointless.
- **Exploring should always pay.** Small rewards, like a chest of coins, are good for this: they thank the player for looking without shifting the balance. Don't cut them for being small, and don't overstuff the game with them either.
- **Big things come later.** Anything that changes how the game plays, or roughly doubles what the player can do or survive, belongs further in, when the enemies are tougher.
- **Completionists get a count** of every treasure found, tucked away in a menu.
- **Picking up something important is a moment:** hold it up, play its own music and show the change happening. Never just a text box.
