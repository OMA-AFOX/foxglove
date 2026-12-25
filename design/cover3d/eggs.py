"""Things from the game, hidden round the cover for people to find. Places are pixels on the finished 1200 x 800 picture.
Each is sculpted about 1 unit tall, standing on the ground at 0, facing us. None of them gives away anything in SPOILERS.md: keep it that way."""
from contextlib import contextmanager
from world import *
BONE, SILVER, CROW, CROW2 = hexc('#f6ead0'), hexc('#dfe6f0'), hexc('#4a2fa8'), hexc('#1f1250')
def spot(sx, sy, y): return W(600 + (sx - 600) / .945, 400 + (sy - 405) / .945, y)
@contextmanager
def at(p, px, turn=0, lean=0):
    """Everything made inside this is px pixels tall and stands at p"""
    s = px / 94.5 * (D + p[1]) / D; XF.append((rot(0, lean, turn) * s, np.array(p, float))); yield; XF.pop()
def ground(sx, sy):
    """The patch of grass that shows at this pixel"""
    ys = np.linspace(-4.5, 30, 3000); P = np.array([spot(sx, sy, y) for y in ys]); return P[np.argmin(np.abs(P[:, 2] - high(P[:, 0], P[:, 1])))]
def lump(f, lo, hi, col, m, cell=.012): v, t, n = bake(f, lo, hi, cell); return mesh(v, t, n, col(v, n) if callable(col) else col, m)
def kit(): return mat('plume', rough=.46), mat('horn', rough=.3), mat('soft', rough=.5), mat('gloss', rough=.12, coat=.7), mat('spoon', rough=.22, metal=.75, spec=.6)
def spoon(a, d, L, face, m):
    """A teaspoon from a, pointing along d"""
    a, d = np.array(a, float), unit(d); b = a + d * L; lump(melt(.03, tube([[*a, .022], [*(a + d * L * .4), .013], [*(a + d * L * .74), .016]], 10), cut(tube([[*(a + d * L * .70), .02], [*(a + d * L * .80), .075], [*(a + d * L * .92), .085], [*b, .03]], 14, (face, .42)), ell(a + d * L * .88 + unit(face) * .045, .065), .01)), np.minimum(a, b) - .14, np.maximum(a, b) + .14, SILVER, m, .007)
def jackdaw(p, px, turn=-24):
    plume, horn, soft, gloss, steel = kit()
    with at(p, px, turn):
        body = melt(.10, ell((0, .02, .36), (.27, .25, .33)), ell((0, -.02, .72), (.215, .205, .20)), *[tube([[0, -.02, .86, .07], [x, .03, 1.0 - abs(x) * .4, .04], [x * 1.9, .10, 1.10 - abs(x), .006]], 12) for x in (-.05, .02, .08)]); lump(body, (-.45, -.4, -.05), (.45, .5, 1.2), lambda v, n: mix(mix(np.broadcast_to(CROW, v.shape), CROW2, step(.3, -.6, n[:, 2])), hexc('#a79fd0'), step(.17, .13, np.hypot(v[:, 0], (v[:, 2] - .34) * .72)) * step(.0, -.1, v[:, 1])), plume)
        for s in (-1, 1): lump(tube([[s * .22, .0, .54, .07], [s * .31, .02, .34, .11], [s * .30, .08, .10, .02]], 14, ((1, .2, 0), .55)), (-.5, -.3, 0), (.5, .4, .7), CROW2, plume); ball((s * .095, -.175, .775), (.072, .05, .078), lambda d, s=s: mix(np.array([[1., 1, 1]] * len(d)), hexc('#100820'), step(.52, .44, np.hypot(d[:, 0] + .30, d[:, 2] + .12))), gloss, 96); lump(tube([[s * .02, -.235, .80, .022], [s * .10, -.235, .855, .034], [s * .20, -.15, .90, .008]], 10), (-.3, -.35, .7), (.3, 0, 1), CROW2, plume, .008)
        lump(tube([[0, -.17, .71, .085], [0, -.32, .69, .06], [0, -.45, .64, .008]], 14), (-.15, -.55, .5), (.15, 0, .85), AMBER, horn, .008); spoon((.34, -.40, .60), (-1, -.06, .16), .72, (0, -1, .3), steel)
def rattler(p, px, turn=-14):
    """A skeleton badger in his nightcap, halfway out of bed"""
    plume, horn, soft, gloss, steel = kit(); bone = mat('bone', rough=.55, sss=.05, emit=.14)
    with at(p, px, turn):
        lump(cut(melt(.05, ell((0, 0, .58), (.23, .20, .19)), ell((0, -.17, .51), (.125, .15, .10)), ell((0, -.06, .43), (.13, .15, .05))), melt(.01, *[ell((s * .10, -.19, .61), (.066, .07, .062)) for s in (-1, 1)]), .02), (-.35, -.45, .3), (.35, .3, .85), BONE, bone, .009)
        for s in (-1, 1): ball((s * .10, -.13, .61), (.068, .05, .064), hexc('#1d0d20'), soft, 40); ball((s * .10 - .008, -.185, .605), .026, np.array([1.6, .75, .05]), mat('ember', emit=1.5), 24)
        ball((0, -.32, .545), (.042, .03, .032), hexc('#1a1220'), gloss, 32)
        cap = lambda v, n: mix(np.broadcast_to(hexc('#2a56c8'), v.shape), hexc('#ffffff'), step(-.1, .1, np.sin((v[:, 2] + .3 * v[:, 0]) * 52))); lump(tube([[0, .02, .68, .215], [.0, .02, .86, .17], [.08, .02, 1.02, .09], [.24, -.02, 1.05, .05], [.33, -.04, .93, .03]], 24), (-.35, -.35, .66), (.45, .35, 1.2), cap, soft, .010); lump(lambda q: np.hypot(np.hypot(q[..., 0], q[..., 1] - .01) - .205, q[..., 2] - .70) - .045, (-.3, -.3, .6), (.3, .3, .8), hexc('#ffffff'), soft); ball((.34, -.05, .87), .062, hexc('#ffffff'), soft, 32)
        ribs = [tube([[0, .06, z, .03], [s * .16, .02, z - .01, .024], [s * .13, -.13, z - .04, .022], [0, -.16, z - .05, .02]], 14) for z in (.34, .23, .12) for s in (-1, 1)]; up = [tube([[-.17, 0, .37, .035], [-.36, -.03, .30, .028], [-.43, -.06, .56, .030]], 14), *[tube([[-.43, -.06, .56, .032], [-.43 + dx, -.08, .56 + dz, .018]], 6) for dx, dz in ((-.11, .10), (-.04, .16), (.04, .16), (.10, .08))]]; lump(melt(.02, tube([[0, .06, -.1, .035], [0, .05, .45, .035]], 6), *ribs, *up, tube([[.17, 0, .37, .035], [.30, -.05, .20, .028], [.27, -.18, .02, .03]], 12)), (-.65, -.35, -.1), (.45, .2, .85), BONE, bone, .010)
def postbox(p, px, turn=12):
    plume, horn, soft, gloss, steel = kit(); red = mat('pillar', rough=.25, coat=.5); drum = lambda r, a, b, k=.03: (lambda q: (lambda d, e: np.minimum(np.maximum(d, e), 0) + np.hypot(np.maximum(d, 0), np.maximum(e, 0)) - k)(np.hypot(q[..., 0], q[..., 1]) - r + k, np.abs(q[..., 2] - (a + b) / 2) - (b - a) / 2 + k))
    with at(p, px, turn): lump(cut(melt(.02, drum(.20, .08, .80), drum(.245, .78, .86), ell((0, 0, .86), (.215, .215, .12))), lambda q: np.maximum(np.maximum(np.abs(q[..., 0]) - .115, np.abs(q[..., 2] - .68) - .022), q[..., 1] + .13), .005), (-.3, -.3, 0), (.3, .3, 1.05), hexc('#ee1420'), red, .008); lump(drum(.225, -.05, .11), (-.3, -.3, -.1), (.3, .3, .2), hexc('#15131c'), gloss); lump(lambda q: np.maximum(np.maximum(np.abs(q[..., 0]) - .075, np.abs(q[..., 2] - .47) - .09), np.abs(q[..., 1] + .20) - .015) , (-.1, -.25, .35), (.1, -.15, .6), hexc('#fff8e6'), soft, .006); lump(lambda q: np.maximum(np.maximum(np.abs(q[..., 0] - .01) - .085, np.abs((q[..., 2] - .69) + .25 * (q[..., 1] + .2)) - .010), np.abs(q[..., 1] + .23) - .10), (-.12, -.36, .6), (.14, -.1, .8), hexc('#ffffff'), soft, .006)
def sheep(p, px, turn=-38):
    plume, horn, soft, gloss, steel = kit(); wool = mat('wool', rough=.95, sss=.1, sssc=(1, .9, .8), emit=.10); g = np.arange(26) + .5; a = g * 2.39996; z = 1 - 2 * g / 26; r = np.sqrt(1 - z * z)
    with at(p, px, turn):
        lump(melt(.05, ell((0, .30, .52), (.38, .52, .34)), *[ell((.37 * x, .30 + .50 * y, .52 + .33 * c), .135) for x, y, c in zip(r * np.cos(a), r * np.sin(a), z)], *[ell((x, -.24, .80), .095) for x in (-.09, .0, .09)]), (-.7, -.5, 0), (.7, 1.1, 1.15), hexc('#fffaf0'), wool, .016)
        lump(melt(.04, ell((0, -.30, .60), (.135, .17, .17)), ell((0, -.40, .53), (.10, .12, .10)), *[tube([[s * .10, -.24, .68, .05], [s * .26, -.24, .64, .055], [s * .33, -.24, .58, .01]], 10) for s in (-1, 1)]), (-.4, -.6, .35), (.4, 0, .9), hexc('#4a3a50'), soft, .010)
        for s in (-1, 1): ball((s * .068, -.435, .64), (.042, .03, .046), lambda d: mix(np.array([[1.1, 1.1, 1.1]] * len(d)), hexc('#100818'), step(.62, .52, np.hypot(d[:, 0], d[:, 2]))), gloss, 48); [lump(tube([[s * .18, y, .3, .06], [s * .18, y, -.03, .055]], 4), (-.3, y - .1, -.1), (.3, y + .1, .35), hexc('#3a2d40'), soft) for y in (.05, .58)]
def bee(p, px, turn=-40):
    """One of the polite ones, with her basket"""
    plume, horn, soft, gloss, steel = kit(); wing = mat('beewing', rough=.2, emit=.35)
    with at(p, px, turn, -8):
        lump(melt(.05, ell((0, .16, .52), (.23, .32, .23), rot(12)), ell((0, -.18, .58), (.18, .17, .18))), (-.4, -.5, .1), (.4, .6, .95), lambda v, n: mix(np.broadcast_to(hexc('#ffc21a'), v.shape), hexc('#2a1420'), step(-.15, .15, np.sin((v[:, 1] - .02) * 27)) * step(-.03, .0, v[:, 1])), soft, .011)
        for s in (-1, 1): ball((s * .085, -.315, .62), (.048, .035, .062), lambda d: mix(np.broadcast_to(hexc('#140a18'), d.shape), np.array([1.5] * 3), step(.36, .28, np.hypot(d[:, 0] + .3, d[:, 2] - .4))), gloss, 48); lump(tube([[s * .06, -.24, .73, .018], [s * .11, -.34, .87, .014], [s * .13, -.38, .88, .030]], 10), (-.25, -.5, .65), (.25, -.1, .98), hexc('#2a1420'), soft, .008); lump(tube([[s * .06, .05, .72, .03], [s * .30, .10, .98, .15], [s * .42, .14, 1.12, .10]], 16, ((.2 * s, 1, -.2), .16)), (-.7, -.3, .6), (.7, .5, 1.35), hexc('#f2fbff'), wing, .011); lump(tube([[s * .07, -.10, .40, .02], [s * .05, -.16, .26, .02]], 5), (-.2, -.3, .15), (.2, 0, .5), hexc('#2a1420'), soft, .008)
        lump(melt(.01, cut(ell((0, -.16, .12), (.15, .13, .13)), lambda q: .13 - q[..., 2], .01), lambda q: np.hypot(np.hypot(q[..., 0], q[..., 2] - .13) - .13, q[..., 1] + .16) - .016), (-.22, -.35, -.05), (.22, .05, .32), lambda v, n: mix(np.broadcast_to(hexc('#a8622a'), v.shape), hexc('#e0a050'), step(-.2, .2, np.sin(v[:, 0] * 60) * np.sin(v[:, 2] * 60))), soft, .008); [ball((x, -.17 + y, .15), .055, hexc('#ffd83a'), soft, 24) for x, y in ((-.06, 0), (.05, -.03), (.01, .05))]
def cloudnest(p, px):
    """His castle: twigs, stolen cutlery and a cloud to stand it on"""
    plume, horn, soft, gloss, steel = kit(); fluff = mat('cloudlet', rough=1, sss=.4, sssc=(1, .8, .9), emit=.45); twig = mat('twig', rough=.7, emit=.25)
    with at(p, px):
        lump(melt(.08, *[ell((x, 0, z), r) for x, z, r in [(-.52, .0, .15), (-.32, .05, .20), (-.08, .04, .24), (.18, .06, .22), (.40, .03, .18), (.58, .0, .12)]]), (-.8, -.35, -.3), (.8, .35, .4), hexc('#f3d4ff'), fluff, .016)
        for x, h, r, y in [(-.30, .52, .13, .02), (0, .80, .16, .06), (.29, .60, .125, .0), (-.14, .36, .11, -.10), (.15, .38, .11, -.10)]:
            lump(tube([[x, y, .1, r * 1.1], [x, y, h * .7, r * .9], [x, y, h, r * 1.05]], 8), (x - .25, y - .25, 0), (x + .25, y + .25, h + .02), lambda v, n: mix(np.broadcast_to(hexc('#8a4e2c'), v.shape), hexc('#d89a58'), step(-.2, .4, noise(np.c_[v[:, 0] * 2, v[:, 1] * 2, v[:, 2] * 7], 5))), twig, .012); lump(tube([[x, y, h - .02, r * 1.25], [x, y, h + .13, r * .6], [x, y, h + .30, .006]], 10), (x - .25, y - .25, h - .02), (x + .25, y + .25, h + .4), SILVER, steel); ball((x, y - r * .98, h * .72), (.036, .03, .055), np.array([1.5, .95, .25]), mat('ember', emit=1.5), 24)
        for x, a in ((-.44, -28), (.44, 26)): b = np.array([x, .02, .12]); d = rot(0, a, 0) @ [0, 0, 1.]; e = rot(0, a, 0) @ [1., 0, 0]; lump(melt(.01, tube([[*b, .02], [*(b + d * .36), .02]], 4), tube([[*(b + d * .36 - e * .06), .02], [*(b + d * .36 + e * .06), .02]], 4), *[tube([[*(b + d * .36 + e * u), .014], [*(b + d * .52 + e * u), .010]], 4) for u in (-.06, 0, .06)]), b - .4, b + .7, SILVER, steel, .010)
def souldier(p, px, turn=0):
    """He's a long way off, and he isn't in any hurry. There's nothing under the helmet"""
    iron = mat('iron', rough=.4, metal=.5, spec=.6); K, K2 = hexc('#2a2244'), hexc('#0c0818')
    with at(p, px, turn):
        lump(melt(.03, tube([[0, 0, .72, .10], [0, 0, .52, .085], [0, 0, .40, .10]], 12, ((0, 1, 0), .7)), *[tube([[s * .06, 0, .42, .055], [s * .07, 0, .2, .04], [s * .075, -.02, .0, .035]], 10) for s in (-1, 1)], *[ell((s * .19, 0, .72), (.095, .08, .075)) for s in (-1, 1)], *[tube([[s * .20, 0, .70, .045], [s * .23, -.03, .54, .035], [s * .03, -.13, .44, .032]], 12) for s in (-1, 1)]), (-.4, -.25, -.05), (.4, .2, .85), lambda v, n: mix(np.broadcast_to(K, v.shape), K2, step(.4, -.5, n[:, 2])), iron, .009)
        lump(cut(tube([[0, 0, .74, .095], [0, 0, .86, .10], [0, 0, .95, .055], [0, 0, 1.03, .006]], 16), ell((0, -.09, .84), (.062, .10, .085)), .008), (-.2, -.2, .7), (.2, .2, 1.08), K, iron, .007); ball((0, -.02, .84), (.066, .055, .085), np.zeros(3), mat('void', rough=1, spec=0), 24)
        lump(melt(.01, *[tube([[s * x, .02, .74, .028], [s * (x + dx * .5), .02, .74 + h * .5, .018], [s * (x + dx), .02, .74 + h, .003]], 8) for s in (-1, 1) for x, dx, h in ((.13, .0, .26), (.20, .04, .24), (.25, .10, .13))]), (-.45, -.1, .7), (.45, .12, 1.05), K2, iron, .008); lump(tube([[0, -.15, .50, .012], [0, -.15, .30, .016], [0, -.15, .0, .004]], 6), (-.1, -.25, -.05), (.1, -.05, .55), hexc('#8f7cc8'), iron, .006); lump(tube([[-.07, -.15, .46, .012], [.07, -.15, .46, .012]], 3), (-.12, -.2, .4), (.12, -.1, .5), hexc('#8f7cc8'), iron, .006)
        for s in (-1, 1): lump(tube([[s * .12, .09, .70, .07], [s * .18, .11, .40, .11], [s * .28, .12, .04, .06]], 14, ((0, 1, 0), .25)), (-.5, -.05, -.05), (.5, .25, .85), mix(K2, hexc('#6a1aa8'), np.array(.35)), iron, .010)
        m = bpy.data.materials.new('aura'); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); N = T.nodes.new; o, e, tr, mx, lw = N('ShaderNodeOutputMaterial'), N('ShaderNodeEmission'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeMixShader'), N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .62; e.inputs[0].default_value = (.30, .04, .62, 1); e.inputs[1].default_value = .9; [T.links.new(a, b) for a, b in ((lw.outputs['Facing'], mx.inputs[0]), (e.outputs[0], mx.inputs[1]), (tr.outputs[0], mx.inputs[2]), (mx.outputs[0], o.inputs[0]))]; lump(melt(.08, *[tube([[x, .22, .05, r], [x * 1.25, .24, h * .55, r * 1.05], [x * 1.1 + .03, .24, h, .008]], 14) for x, h, r in ((-.28, .92, .12), (-.12, 1.22, .15), (.08, 1.34, .16), (.26, 1.02, .13))]), (-.6, -.05, -.1), (.6, .5, 1.45), hexc('#c030ff'), m, .014).visible_shadow = False
def hide():
    jackdaw(ground(880, 742), 82); rattler(ground(1133, 622), 72); postbox(ground(428, 640), 50); sheep(ground(196, 652), 58); bee(spot(128, 668, -2.2), 46); cloudnest(spot(804, 74, 40), 52); souldier(ground(822, 597), 48)
