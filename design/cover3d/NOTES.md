# The 3D cover, half done

The live cover is still the drawn one (`design/cover.html`). Arthur wants one that shows Foxglove is a 3D game, in the spirit of the Banjo-Kazooie and Echoes of Wisdom covers, without using the game's own models. Nothing here goes on the site until he's seen the finished picture.

**Agreed (25 Dec 2026):** the fox in `fox-approved.jpg`, made by `hero.py`. Smooth, simple, rounded shapes. An adult knight with a long muzzle, a calm half-smile and an old scar. The name keeps a real letter l.

**Turned down:** the furry, realistic look (`fox.py`, and the king as he is in `king.py`), snarls and fangs, glassy eyes, a childlike head and body, and the game's own blocky models.

**Next**
1. Tidy the fox: the jagged colour change on his tail, the scar where it breaks under the eyebrow, the tip of one ear.
2. The Crow King in the same smooth style: no fuzz, clean sculpted feathers, big and simple, reaching out of the picture towards us. Show Arthur the king on his own first.
3. Put them together: the fox leaping towards us with one boot big in front, the king looming with the stolen sun, the valley behind (`world.py` has sky, clouds, hills, windmill, village, grass, foxgloves and flames to restyle), then the name on top.
4. Show him, then replace the thumbnail.

**After Foxglove:** Arthur will probably want proper game covers for the rest of the Core games on the experiments page too: Tailwind, The Borrowed Crown and Fox Brawl, plus any added to that section later. Each should show what kind of game it is, in a polished version of its own style, with a big title and large characters. Do one at a time, and show him the main character before building the whole picture.

**Running it:** Python 3.13 with `bpy scipy scikit-image pillow`. `python hero.py full` writes `/tmp/s/toy.png` in about five minutes on two cores. `clay.py` is the sculpting kit and `stage.py` puts things into Blender.
