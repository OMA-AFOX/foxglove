"""The Crow King, in the same style as the fox: big smooth shapes, a few clean feathers, and a face you can read from across the room."""
from hero import *
P0, P1, P2, P3, INKY = [hexc(c) for c in ('#5b34d6', '#4322b0', '#24106e', '#8f6bf2', '#1a0d4a')]; AMBER, AMBER2, AMBER3 = hexc('#ff9d14'), hexc('#d9560a'), hexc('#ffc83a'); RED, RED2 = hexc('#d4122e'), hexc('#8a0a26')
unit = lambda v: np.array(v, float) / np.linalg.norm(v)
def mats(): return mat('plume', rough=.46, spec=.4, sss=.05), mat('horn', rough=.3, coat=.35, sss=.10, sssc=(1, .35, .1)), mat('velvet', rough=.75), mat('gold', rough=.34, metal=.85), mat('gloss', rough=.12, coat=.7), mat('kingeye', rough=.18, coat=.6, emit=.22), mat('soft', rough=.5, sss=.10, spec=.35), mat('gem', rough=.05, coat=1)
def quill(a, b, width, face, bend, m, tone=0., n=110, thick=.05):
    """One big feather: rounded, a little cupped, with a ridge down the middle and a paler edge"""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; s = unit(np.cross(d, face)); f = np.cross(s, d); U, V = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, 25), indexing='ij'); w = width * (np.clip(U * 5, .2, 1) ** .7) * np.sqrt(np.clip(1 - np.clip((U - .62) / .38, 0, 1) ** 2.2, 0, 1)); w = np.maximum(w, .010)
    P = a + d * (U * L)[..., None] + s * (V * w)[..., None] + f * (bend * np.sin(U * 2.4) - .16 * width * V ** 2 + .07 * width * step(.09, .0, np.abs(V)) * step(1, .75, U))[..., None]; col = mix(np.broadcast_to(P1, P.shape), P2, step(.35, 1.05, U) * .75 + tone); col = mix(col, P0, step(.45, .0, U) * .5); return sheet(P, mix(col, P3, step(.84, .95, np.abs(V)) * .30), m, thick)
def crow_head(M, T, q=1.0, look=(-.28, -.94, -.16)):
    plume, horn, velvet, gold, gloss, eyeM, soft, gem = mats(); S = (-1, 1); flat = ((0, 1, 0), .62)
    skull = melt(.3, ell((0, .05, .08), (.88, .90, .86)), ell((0, .05, -.38), (.78, .76, .46)), *[ell((s * .42, -.35, -.18), (.42, .42, .42)) for s in S]); back = [tube([[s * x0, .0, z0, r], [s * (x0 + w * .5), .10, z0 + dz * .30, r * .85], [s * (x0 + w), .22, z0 + dz, .01]], 34, flat) for s in S for x0, z0, w, dz, r in [(.50, .12, .66, .08, .28), (.52, -.16, .70, -.10, .29), (.48, -.42, .56, -.24, .28)]]
    # A great hook of a beak, open and laughing
    up = tube([[0, -.35, -.08, .42], [0, -.86, -.04, .37], [0, -1.32, -.06, .29], [0, -1.70, -.20, .19], [0, -1.90, -.46, .095], [0, -1.90, -.70, .008]], 60, ((1, 0, 0), .95)); low = tube([[0, -.35, -.46, .34], [0, -.84, -.58, .25], [0, -1.24, -.71, .165], [0, -1.52, -.76, .015]], 50, ((1, 0, 0), 1.05)); gape = ell((0, -1.06, -.395), (.50, .78, .135), rot(-14)); lo, hi = (-1.6, -2.2, -1.5), (1.6, 1.2, 1.2)
    v, t, n = bake(cut(melt(.07, skull, *back), gape, .04), lo, hi, .018 / q); tips = step(.72, 1.15, np.abs(v[:, 0])) * step(.5, -.1, v[:, 2]); mesh(v, t, n, mix(mix(np.broadcast_to(P1, v.shape), P0, step(-.1, .8, v[:, 2])), P2, tips * .75), plume, M, T)
    for f in (cut(up, gape, .035), cut(low, gape, .035)): v, t, n = bake(f, (-.7, -2.2, -1.1), (.7, .1, .7), .014 / q); col = mix(np.broadcast_to(AMBER, v.shape), AMBER2, step(-1.30, -2.0, v[:, 1]) * .55 + step(-.2, -.9, n[:, 2]) * .35); mesh(v, t, n, mix(col, hexc('#8c1430'), step(.012, -.004, gape(v))), horn, M, T)
    ball((0, -.74, -.475), (.19, .46, .055), hexc('#ff5f74'), gloss, 80, M, T, rot(-15)); ball((0, -.46, -.36), (.30, .24, .16), hexc('#5a0a22'), soft, 64, M, T)
    for s in S:
        ball((s * .27, -1.06, .19), (.028, .070, .020), hexc('#6b2407'), soft, 32, M, T, rot(0, s * 28, s * 12))
        c = np.array([s * .42, -.68, .40]); Re = rot(12, 0, s * 25); r = np.array([.30, .16, .31]); lk = unit(look)
        def eye(d, s=s): u, k = d[:, 0], d[:, 2]; col = np.broadcast_to(hexc('#ffe45c'), d.shape); iu, ik = (u - (-.10 + .16 * -s)) / .56, (k + .16) / .56; rr = np.hypot(iu, ik); col = mix(col, mix(np.broadcast_to(hexc('#e01c0c'), d.shape), hexc('#ff9a1a'), step(.3, -.8, ik)), step(1.03, .97, rr)); col = mix(col, hexc('#5a0808'), step(.80, .88, rr) * step(1.03, .97, rr)); col = mix(col, hexc('#120308'), step(1.05, .95, np.sqrt((iu / .30) ** 2 + (ik / .62) ** 2))); return mix(col, np.array([1.5] * 3), step(.24, .20, np.hypot(iu + .36, ik - .36)))
        ball(c, r, eye, eyeM, 420, M, T, Re)
        for up_, off in ((1, .085), (-1, -.225)): sl = unit([s * (.50 if up_ > 0 else .12), 0, -1.]) * up_; at = c + np.array([0, 0, off]); lid = meet(ell(c, r + .035, Re), lambda p: (p - at) @ sl.astype('f'), .03); v, t, n = bake(lid, c - .42, c + .42, .009); d_ = -((v - at) @ sl); mesh(v, t, n, mix(np.broadcast_to(P1, v.shape), INKY, step(.034, .020, d_) if up_ > 0 else step(.016, .006, d_)), plume, M, T)
        # Brows that sweep up into horns
        br = melt(.04, tube([[s * .09, -.93, .47, .06], [s * .34, -.93, .64, .13], [s * .70, -.66, .85, .13], [s * 1.04, -.24, 1.10, .085], [s * 1.30, .05, 1.42, .006]], 40, ((0, 1, .3), .72)), tube([[s * .60, -.72, .78, .10], [s * .94, -.36, .92, .08], [s * 1.24, -.08, 1.04, .006]], 30, ((0, 1, .3), .72))); v, t, n = bake(br, (min(0, s * 1.5), -1.2, .15), (max(0, s * 1.5), .3, 1.55), .013); mesh(v, t, n, INKY, plume, M, T)
    # Crown: a tall gold ring with seven points, a bit too small for him
    CM, CT = M @ rot(-9, 9, 0) * .82, T + M @ np.array([.03, .02, .88]); r_ = lambda p: np.hypot(p[..., 0], p[..., 1]); an = lambda p: np.arctan2(p[..., 1], p[..., 0]) + 1.571; flare = lambda p: .60 + .22 * np.clip(p[..., 2], -.1, 1.2); lo, hi = (-1., -1., -.18), (1., 1., 1.05); top = lambda p: .24 + .56 * (1 - np.abs(((an(p) * 7 / 6.2832 + .5) % 1) - .5) * 2) ** 1.25
    sm = lambda f, col, m, cell=.013: (lambda r: mesh(*r, col, m, CM, CT))(bake(f, lo, hi, cell)); sm(lambda p: np.maximum(np.maximum(np.abs(r_(p) - flare(p)) - .040, p[..., 2] - top(p)), -p[..., 2] - .08) * .55, GOLD, gold); [sm(lambda p, z=z: np.hypot(r_(p) - flare(p), p[..., 2] - z) - .055, GOLD, gold) for z in (-.05, .15)]
    gems = [hexc('#f0142f'), hexc('#0c9cf5'), hexc('#1ecb46')]
    for i in range(7): a = i * 2 * np.pi / 7 - 1.571; f = .60 + .22 * .80; ball((f * np.cos(a), f * np.sin(a), .84), .085, gems[i % 3], gem, 48, CM, CT); f = .60 + .22 * .32 + .03; ball((f * np.cos(a), f * np.sin(a), .33), (.075, .075, .10), gems[(i + 1) % 3], gem, 48, CM, CT)
def leg(hip, knee, ankle, r=(.30, .19, .15)): return tube([[*hip, r[0]], [*(hip * .4 + knee * .6), r[1]], [*knee, r[1] * .95], [*(knee * .4 + ankle * .6), r[2]], [*ankle, r[2] * 1.25]], 40)
def claw(P, r0, r1, m, q=1.0):
    """A black talon through P"""
    f = tube([[*P[0], r0], [*P[1], r0 * .86], [*P[2], r0 * .5], [*P[3], .006]], 30); lo, hi = np.min(P, 0) - r0 * 1.4, np.max(P, 0) + r0 * 1.4; v, t, n = bake(f, lo, hi, .014 / q); mesh(v, t, n, mix(np.broadcast_to(hexc('#1c1144'), v.shape), hexc('#6d5bc0'), step(.3, 1., n[:, 2]) * .5), m)
def skin(f, lo, hi, cell, m): v, t, n = bake(f, lo, hi, cell); mesh(v, t, n, mix(mix(np.broadcast_to(AMBER, v.shape), AMBER2, step(.0, -.9, n[:, 2]) * .55), AMBER3, step(.3, 1, n[:, 2]) * .4), m)
def grab(q=1.0, hip=(880, 545, 1.5), knee=(812, 470, -.9), ankle=(752, 574, -2.9), size=1.34):
    """The foot that's coming for you: toes spread, talons curling in"""
    plume, horn, *_ = mats(); nail = mat('nail', rough=.18, coat=.7); H, K, A = W(*hip), W(*knee), W(*ankle); toes, ends = [leg(H, K, A, (.38, .27, .23)), ell(A + [0, -.04, 0], (.34 * size, .20 * size, .33 * size))], [A]
    for a, l, c in [(162, .98, .0), (110, 1.08, .0), (58, 1.0, .0), (282, .80, .1)]:
        a = np.radians(a); d = np.array([np.cos(a), 0, np.sin(a)]) * size; P = [A + d * .10, A + d * .46 * l + [0, -.20 * size, 0], A + d * .74 * l + [0, -.55 * size, 0], A + d * .78 * l + [0, -.95 * size, 0]]; toes.append(tube([[*P[0], .185 * size], [*P[1], .165 * size], [*P[2], .165 * size], [*P[3], .13 * size]], 34)); toes += [ell(P[1] + [0, -.02, 0], .185 * size), ell(P[2] + [0, -.02, 0], .182 * size)]; e = P[3]; claw(np.array([e + [0, .04, 0], e + d * .02 + [0, -.17 * size, 0], e + d * -.06 + [0, -.36 * size, 0], e + d * -.22 + [0, -.56 * size, 0]]), .125 * size, 0, nail, q); ends.append(e)
    E_ = np.array(ends + [H, K]); skin(melt(.09, *toes), E_.min(0) - .5, E_.max(0) + .5, .022 / q, horn); return A
def stolen_sun(q=1.0, at=(1034, 652), y=-.2, R=.98, hip=(1010, 545, 1.6)):
    """The sun, and the foot that's got hold of it"""
    C = W(*at, y); plume, horn, *_ = mats(); nail = mat('nail', rough=.18, coat=.7); fire = mat('fire', rough=.6, emit=1.0)
    def lava(d): w = noise(d, 1.7) * 1.1 + noise(d + .35 * noise(d, 2.4)[:, None], 3.4) * .7; col = mix(np.broadcast_to(np.array([1.0, .42, .03]), d.shape), np.array([1.25, .86, .26]), step(.02, .20, w)); col = mix(col, np.array([.98, .20, .01]), step(-.30, -.48, w)); return mix(col, np.array([1.0, .26, .0]), step(-.55, .0, d[:, 1]) * .6) * .86
    ball(C, R, lava, fire, 420); foot = unit((-.02, -.34, .94)); P = C + foot * (R + .24); H = W(*hip); K = P + np.array([.12, .45, .95]); f = [leg(H, K, P, (.34, .22, .18)), ell(P, (.27, .27, .22))]
    for d in [(-1, -.35, -.5), (-.34, -1, -.6), (.42, -1, -.6), (1, -.25, -.5)]:
        ax = unit(np.cross(foot, unit(d))); turned = lambda a: foot * np.cos(a) + np.cross(ax, foot) * np.sin(a); a1 = 1.02; f.append(tube([[*(C + turned(a) * (R + h)), r] for a, r, h in [(0, .19, .20), (a1 * .38, .165, .25), (a1 * .72, .16, .19), (a1, .13, .13)]], 34)); f += [ell(C + turned(a1 * .38) * (R + .24), .185), ell(C + turned(a1 * .74) * (R + .18), .178)]; claw(np.array([C + turned(a1 + a) * (R + h) for a, h in [(-.04, .13), (.14, .17), (.32, .12), (.48, .0)]]), .125, 0, nail, q)
    skin(melt(.08, *f), np.minimum(C - R * 1.45, np.minimum(H, K) - .5), np.maximum(C + R * 1.45, np.maximum(H, K) + .5), .024 / q, horn); return C
def crow_king(rng, q=1.0, y=2.2):
    plume, horn, velvet, gold, gloss, eyeM, soft, gem = mats(); k = (D + y) / D; X = lambda px, py, dy=0.: W(px, py, y + dy)
    B = X(948, 474); body = melt(.35, ell(B, (1.10 * k, .92 * k, 1.16 * k)), ell(X(945, 372), (.90 * k, .8 * k, .7 * k))); lo, hi = B - [1.5 * k, 1.4 * k, 1.8 * k], B + [1.5 * k, 1.4 * k, 1.9 * k]; hemz = X(0, 552)[2]; v, t, n = bake(body, lo, hi, .035); mesh(v, t, n, P2, plume)
    # Belly feathers, below the coat
    for row, (pz, m_, L) in enumerate([(566, 7, .62), (540, 7, .55)]):
        for i in range(m_): a = np.radians(200 + (i + .5 * (row % 2)) * 140 / (m_ - 1)); a0 = np.array([B[0] + np.cos(a) * .88 * k, B[1] + np.sin(a) * .78 * k, X(0, pz)[2]]); quill(a0, a0 + [np.cos(a) * .10, np.sin(a) * .16, -L * k], .23 * k, np.array([np.cos(a), np.sin(a), .1]), .05, plume)
    lap = lambda p: np.maximum(hemz + .20 * np.abs(p[..., 0] - B[0]) ** 1.5 - p[..., 2], p[..., 1] - B[1] - .35); edge = puff(body, .12); part(cut(meet(edge, lap, .05), puff(body, .0), .01), lo, hi, .024 / q, lambda v, n: mix(np.broadcast_to(RED, v.shape), RED2, step(.3, -.8, n[:, 2]) * .5), velvet); part(meet(pipe(edge, lambda p: hemz + .20 * np.abs(p[..., 0] - B[0]) ** 1.5 - p[..., 2], .062), lambda p: p[..., 1] - B[1] - .35, .01), lo, hi, .018, GOLD, gold); mid = X(915, 0)[0]; part(meet(pipe(edge, lambda p: p[..., 0] - mid, .04), lambda p: np.maximum(p[..., 1] - B[1], hemz - p[..., 2]), .01), lo, hi, .018, GOLD, gold)
    for sgn in (-1, 1):
        for pz in (446, 488, 530): z = X(0, pz)[2]; xx = mid + sgn * .24; ys = np.linspace(B[1] - 1.6 * k, B[1], 300); g = edge(np.stack([np.full(300, xx), ys, np.full(300, z)], -1).astype('f')); at = np.array([xx, ys[np.argmax(g < 0)], z]); ball(at, (.10, .07, .10), GOLD, gold, 48)
    # Ermine: one fat white roll with painted tails
    N = X(944, 400); R = 1.0 * k; roll = [(N + [R * np.cos(a), R * .84 * np.sin(a), .10 * np.sin(a) + .05 * np.cos(i * 2.6)], .33 * k * (1 + .06 * np.cos(i * 1.9))) for i, a in enumerate(np.linspace(0, 2 * np.pi, 17)[:-1])]; f = melt(.16, *[ell(c_, r_) for c_, r_ in roll]); v, t, n = bake(f, N - [1.7 * k, 1.6 * k, .7 * k], N + [1.7 * k, 1.6 * k, .7 * k], .022 / q); a = np.arctan2((v[:, 1] - N[1]) / .84, v[:, 0] - N[0]); u = ((a / (2 * np.pi) * 13) % 1 - .5) * .46 * k; h_ = v[:, 2] - N[2] - .10 * np.sin(a) + np.where(np.floor(a / (2 * np.pi) * 13) % 2 == 0, .11, -.09); w = np.interp(h_, [-.16, -.10, .02, .12], [.0, .055, .035, .0]); mesh(v, t, n, mix(np.broadcast_to(hexc('#fff4e2'), v.shape), hexc('#1a1030'), step(.008, -.004, np.abs(u) - w) * (w > .003)), soft)
    J = N + [-.24 * k, -R * .84 - .32 * k, -.20 * k]; ball(J, (.22, .10, .26), GOLD, gold, 64); ball(J + [0, -.05, 0], (.16, .10, .20), hexc('#00cfae'), gem, 64)
    crow_head(rot(5, 7, -30) * 1.30 * k, X(942, 250, -.85), q)
    # Wings: an arm, then three rows of feathers, longest at the back
    face = np.array([0, -1., .12])
    def wing(arm, *rows):
        A = np.array([[*X(px, py, d), r * k] for px, py, d, r in arm]); v, t, n = bake(tube(A, 50), A[:, :3].min(0) - .6, A[:, :3].max(0) + .6, .035); mesh(v, t, n, P1, plume)
        for (row, dd, bend) in rows:
            for i, (x0, y0, x1, y1, w) in enumerate(row): quill(X(x0, y0, dd + i * .03), X(x1, y1, dd - .30 + i * .03), w * k, face + [.10 * np.sin(i * 2.1), 0, 0], bend, plume, tone=.10 * np.sin(i * 1.7))
    def fan(A, B_, n, w, sag=26): A, B_ = np.array(A, float), np.array(B_, float); return [(*(A[:2] + (B_[:2] - A[:2]) * u), *(A[2:] + (B_[2:] - A[2:]) * u + [0, sag * np.sin(u * 3.14)]), w) for u in np.linspace(0, 1, n)]
    wing([(880, 340, .1, .42), (800, 250, .12, .42), (690, 200, .06, .37), (600, 194, 0, .28), (545, 206, 0, .12)], ([(566, 190, 408, 196, .36), (578, 200, 412, 270, .37), (598, 208, 436, 346, .38), (624, 214, 480, 414, .38), (656, 222, 540, 468, .38)], .34, -.24), (fan((694, 232, 612, 506), (830, 330, 800, 500), 4, .40), .16, -.20), (fan((604, 184, 520, 280), (850, 276, 812, 416), 6, .35), .02, -.12))
    wing([(1040, 340, .1, .36), (1110, 256, .12, .42), (1190, 180, .06, .38), (1270, 116, 0, .28)], ([(1250, 120, 1350, 290, .37), (1222, 146, 1310, 380, .38), (1190, 175, 1262, 446, .38)], .34, -.24), (fan((1165, 200, 1206, 500), (1062, 326, 1092, 520), 4, .40), .16, -.20), (fan((1226, 136, 1262, 276), (1052, 290, 1060, 426), 5, .35), .02, -.12))
    for i, (x1, y1) in enumerate([(868, 700), (908, 726), (952, 734), (998, 724), (1040, 696)]): quill(X(928 + i * 12, 570, .8), X(x1, y1, .7 - abs(i - 2) * .08), .32 * k, face, -.10, plume)
def lights(C=None):
    lamp('SUN', (-5, -8, 8), (0, 0, 0), 2.05, (1, .94, .85), .25); lamp('AREA', (0, -12, 0), (0, 0, 0), 60, (1, .98, .96), 8)
    if C is not None: lamp('POINT', C + [-.5, -1.9, .5], C, 120, (1, .55, .16), .8); lamp('POINT', C + [-1.7, .3, .6], C, 130, (1, .55, .16), .6)
if __name__ == '__main__':
    import time; t0 = time.time(); s = start(); rng = np.random.default_rng(3); sky(.8); s.render.film_transparent = True; e = s.world.node_tree.nodes['Color Ramp'].color_ramp.elements; e[0].color = (.20, .20, .24, 1); e[1].color = (.34, .32, .32, 1); q = .7
    crow_king(rng, q); grab(q); C = stolen_sun(q); lights(C); lamp('AREA', (8, 6, 6), (3, 2, 1), 1500, (.7, .6, 1), 4); print('built', time.time() - t0); shoot('/tmp/s/toy.png', 1500, 1000, 28, (380, 0, 1200, 800)); print('done', time.time() - t0)
