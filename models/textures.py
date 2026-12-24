"""Makes view/stuff.webp: the fine surface of every material, stacked in one picture. All generated here.
Red and green are the slope of the surface, blue is how light or dark it is. Order matches KINDS in clay.mjs."""
import numpy as np
from PIL import Image
N = 512; R = np.random.default_rng(7); Y, X = np.mgrid[0:N, 0:N] / N; T = 2 * np.pi
def noise(fx, fy, seed=0, octaves=4, rough=0.5):
    out = np.zeros((N, N)); k = 1.0
    for o in range(octaves):
        gx, gy = int(fx * 2**o), int(fy * 2**o); g = np.random.default_rng(seed * 97 + o).uniform(-1, 1, (gy, gx)); x, y = X * gx, Y * gy; i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; u, v = u*u*u*(u*(u*6-15)+10), v*v*v*(v*(v*6-15)+10)
        a, b, c, d = g[j % gy, i % gx], g[j % gy, (i+1) % gx], g[(j+1) % gy, i % gx], g[(j+1) % gy, (i+1) % gx]; out += k * ((a*(1-u)+b*u)*(1-v) + (c*(1-u)+d*u)*v); k *= rough
    return out / out.std() * 0.25
def warp(f, a, b): i = ((Y + b) * N).astype(int) % N; j = ((X + a) * N).astype(int) % N; return f[i, j]
def cells(n, seed, jitter=0.8):
    r = np.random.default_rng(seed); p = r.uniform(0.5 - jitter/2, 0.5 + jitter/2, (n, n, 2)); ids = r.uniform(0, 1, (n, n)); x, y = X * n, Y * n; i, j = x.astype(int), y.astype(int); d1 = np.full((N, N), 9.0); d2 = d1.copy(); who = np.zeros((N, N))
    for a in range(-2, 3):
        for b in range(-2, 3):
            q = p[(j+b) % n, (i+a) % n]; d = np.hypot(i + a + q[..., 0] - x, j + b + q[..., 1] - y); near = d < d1; d2 = np.where(near, d1, np.minimum(d2, d)); who = np.where(near, ids[(j+b) % n, (i+a) % n], who); d1 = np.where(near, d, d1)
    return d1, d2, who
fine = noise(64, 64, 1, 3); soft = noise(6, 6, 2, 4); L = {}
strands = warp(noise(90, 7, 3, 3, 0.6), 0.02 * noise(5, 4, 4, 2), 0); clumps = warp(noise(22, 5, 5, 2), 0.03 * noise(4, 3, 6, 2), 0)
L['plain'] = (0.05 * soft + 0.03 * fine, soft * 0.1)
L['fur'] = (strands * 0.55 + clumps * 0.6, strands * 0.28 + clumps * 0.2)
w = 48; a, b = np.sin(X * T * w), np.sin(Y * T * w); over = np.sign(np.sin(X * T * w / 2) * np.sin(Y * T * w / 2)); weave = np.where(over > 0, np.abs(a), np.abs(b)); L['cloth'] = (weave * 0.34 + 0.12 * soft, weave * 0.12 + soft * 0.14 + noise(70, 70, 8, 1) * 0.08)
d1, d2, _ = cells(46, 9); grain = np.clip((d2 - d1) * 2.2, 0, 1); L['leather'] = (grain * 0.45 + soft * 0.4, grain * 0.16 + soft * 0.35)
brush = noise(6, 120, 10, 2); dents = noise(9, 9, 11, 2); L['steel'] = (dents * 0.28 + brush * 0.05, brush * 0.12 + soft * 0.12); L['gold'] = (dents * 0.35 + fine * 0.05, soft * 0.15)
ringy = warp(np.sin((X * 11 + 0.5 * noise(4, 1, 12, 3)) * T), 0, 0); pore = noise(100, 5, 13, 2); L['wood'] = (ringy * 0.14 + pore * 0.35, ringy * 0.13 + pore * 0.24 + soft * 0.12)
pits = np.clip(noise(26, 26, 14, 3) - 0.18, 0, 1); L['stone'] = (noise(10, 10, 15, 5, 0.6) * 0.75 - pits * 0.9, noise(7, 7, 16, 5, 0.6) * 0.42 - pits * 0.35)
u = (X * 14 + np.abs(((Y * 5) % 1) - 0.5) * 1.2) % 1; row = np.clip(((Y * 5) % 1) * 1.0, 0, 1); barb = np.sin((X * 60 + np.abs(((X * 6) % 1) - 0.5) * 0 + Y * 60 * np.sign(((X * 6) % 1) - 0.5)) * T); barb = np.sin((np.abs(((X * 6 + 0.5 * np.floor(Y * 6)) % 1) - 0.5) * 22 + Y * 48) * T); vane = np.abs(((X * 6 + 0.5 * np.floor(Y * 6)) % 1) - 0.5) * 2; edge = np.clip((Y * 6) % 1 + 0.35 * vane**2, 0, 1.2); L['feather'] = (barb * 0.1 + edge * 0.75 - (vane < 0.06) * -0.18, barb * 0.05 + edge * 0.28 - 0.14)
L['bone'] = (noise(8, 30, 17, 3) * 0.2 + soft * 0.25 - np.clip(noise(40, 40, 18, 2) - 0.4, 0, 1), soft * 0.22 - np.clip(noise(40, 40, 18, 2) - 0.35, 0, 1) * 0.6)
L['leaf'] = (noise(14, 30, 19, 3) * 0.3, soft * 0.35 + noise(20, 20, 20, 2) * 0.15); L['glow'] = L['eye'] = (soft * 0, soft * 0)
L['tile'] = (noise(20, 20, 21, 4) * 0.35 + fine * 0.1, noise(9, 9, 22, 4) * 0.4); scr = noise(14, 14, 23, 5, 0.65); L['armour'] = (dents * 0.55 + scr * 0.5, scr * 0.42); L['plaster'] = (noise(16, 16, 24, 5, 0.65) * 0.55, noise(5, 5, 25, 4) * 0.22)
STRENGTH = dict(plain=3, fur=9, cloth=7, leather=8, steel=5, gold=5, wood=9, stone=16, feather=9, bone=8, leaf=6, tile=10, armour=10, plaster=9)
def layer(h, tone, k): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; return np.stack([np.clip(0.5 + gx * 0.5, 0, 1), np.clip(0.5 + gy * 0.5, 0, 1), np.clip(0.5 + tone * 0.9, 0, 1)], -1)
KINDS = ['plain', 'fur', 'cloth', 'leather', 'steel', 'gold', 'wood', 'stone', 'feather', 'bone', 'leaf', 'glow', 'eye', 'tile', 'armour', 'plaster']
sheet = np.concatenate([layer(*L[k], STRENGTH.get(k, 1)) for k in KINDS]); Image.fromarray((sheet * 255).astype(np.uint8)).save('view/stuff.webp', quality=86, method=6)

# The ground, 4 units across: flagstones, then grass, then sand. Height is in the alpha channel's place, as a second picture
N = 1024; Y, X = np.mgrid[0:N, 0:N] / N
wob = lambda s: 0.012 * noise(9, 9, s, 3)
def flags():
    global X, Y
    sx, sy = X.copy(), Y.copy(); X, Y = (sx + wob(31)) % 1, (sy + wob(32)) % 1; d1, d2, who = cells(7, 33, 0.72); X, Y = sx, sy; e = d2 - d1; top = np.clip((e - 0.07) / 0.16, 0, 1); top = top * top * (3 - 2 * top); return e, top, who
e, top, who = flags(); face = noise(12, 12, 34, 5, 0.6); h = top * (0.8 + 0.25 * who) + face * 0.12 * top + (1 - top) * noise(50, 50, 35, 2) * 0.12; tone = 0.5 + (who - 0.5) * 0.36 + face * 0.2 - (1 - top) * 0.32
def put(h, tone, k, height): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; return np.stack([np.clip(0.5 + gx * 0.5, 0, 1), np.clip(0.5 + gy * 0.5, 0, 1), np.clip(tone, 0, 1)], -1), np.clip(height, 0, 1)
F = put(h, tone, 9, top)
pile = noise(110, 110, 36, 2, 0.6); tuft = noise(20, 20, 37, 3, 0.6); patch = noise(5, 5, 38, 4); G = put(pile * 0.35 + tuft * 0.6, 0.5 + pile * 0.2 + tuft * 0.3 + patch * 0.2, 9, 0.5 + tuft * 0.5 + pile * 0.3)
sand = noise(120, 120, 39, 2); lump = noise(10, 10, 40, 5, 0.6); d1, d2, w2 = cells(26, 41); peb = np.where((w2 > 0.86), np.clip(0.42 - d1, 0, 0.3) * 2.6, 0); S = put(lump * 0.5 + sand * 0.16 + peb * 0.8, 0.5 + lump * 0.22 + sand * 0.12 + peb * 0.3, 9, 0.5 + lump * 0.5)
for name, i in (('land', 0), ):
    Image.fromarray((np.concatenate([F[0], G[0], S[0]]) * 255).astype(np.uint8)).save('view/land.webp', quality=88, method=6); Image.fromarray((np.concatenate([F[1], G[1], S[1]]) * 255).astype(np.uint8)).resize((512, 1536)).save('view/land-height.webp', quality=85)
