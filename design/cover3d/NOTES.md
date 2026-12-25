# The 3D cover

The Experiments page's picture of Foxglove, finished 25 Dec 2026. `design/cover-3d.html` puts the name on `art.jpg`, and `design/cover.py` photographs it. The drawn cover before it is still at `design/cover.html`.

**What Arthur wanted:** a cover that shows Foxglove is a 3D game, in the spirit of the Banjo-Kazooie and Echoes of Wisdom covers, without using the game's own models. Smooth, simple, rounded shapes. The fox is an adult knight with a long muzzle, a calm half-smile and an old scar (`fox-approved.jpg`). The name keeps a real letter l.

**Turned down:** furry or realistic surfaces, snarls and fangs, glassy eyes, a childlike head and body, and the game's own blocky models.

**Files:** `clay.py` is the sculpting kit, `stage.py` puts things into Blender, `hero.py` is the fox, `crow.py` the Crow King, `world.py` everything round them, `eggs.py` the things from the game hidden in the background, `finish.py` the glow and colour.

**Making it again** (Python 3.13 with `bpy scipy scikit-image pillow`, from this folder)
1. `python cast.py` sculpts the two of them into `cast.blend`: 12 minutes on two cores. Skip it if only the world is changing.
2. `python cover.py out.png 960 24 .8` for a quick look (90 seconds), or `out.png 1500 90 1` for the real thing (10 minutes). Add `0,560,1200,640` to render only that part.
3. `python finish.py out.png art.png`, save it as `art.jpg`, then run `design/cover.py`.

**Hidden on it** (Arthur asked for these, 25 December 2026): a jackdaw with a teaspoon, a sleepy Rattler in his nightcap, a post box, a sheep, a bee with her basket, Cloudnest, and the Souldier a long way off. Only show things a player could meet; nothing from SPOILERS.md. The first two in `hide()` are easily covered up by the King's foot and the foxgloves, so look closely after moving anything.

**Next:** Arthur loves this one ("now you've nailed it"). He wants proper game covers for the rest of the Core games on the Experiments page too: Tailwind, The Borrowed Crown and Fox Brawl, plus any added later. Each should show what kind of game it is, in a polished version of its own style, with a big title and large characters. He thinks those three are already in a good place and wants to hear suggestions before anything changes. Do one at a time, and show him the main character before building the whole picture.
