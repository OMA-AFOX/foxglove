"""Sculpting with numpy: smooth shapes, melted together, turned into fine meshes, with fur grown on them."""
import numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
D = 13.0  # how far the camera is from y = 0, where 100 pixels of the cover are 1 unit
ZC = -1.6  # the camera sits low, so everyone towers, and the horizon falls at 560 pixels
def W(px, py, y=0.0): k = (D + y) / D; return np.array([(px - 600) / 100 * k, y, ZC + ((400 - py) / 100 - ZC) * k])
def hexc(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def rot(x=0, y=0, z=0):
    a, b, c = np.radians([x, y, z]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
def ell(c, r, R=None):
    c, r = np.array(c, 'f'), np.array(r if np.ndim(r) else [r] * 3, 'f')
    def f(p): q = p - c; q = q @ R.astype('f') if R is not None else q; k = np.sqrt(((q / r) ** 2).sum(-1)); g = np.sqrt(((q / r ** 2) ** 2).sum(-1)); return k * (k - 1) / np.maximum(g, 1e-6)
    return f
def spline(P, n):
    P = np.array(P, float); m = len(P); t = np.linspace(0, m - 1, n); i = np.clip(t.astype(int), 0, m - 2); u = (t - i)[:, None]; g = lambda k: P[np.clip(k, 0, m - 1)]; a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
    return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
def tube(P, n=22, squash=None):
    """A smooth limb through [x, y, z, radius] points. squash = (axis, how much) flattens it"""
    S = spline(P, n).astype('f'); S[:, 3] = np.maximum(S[:, 3], .002)
    if squash is not None: ax, k = np.array(squash[0], 'f'), squash[1]; ax /= np.linalg.norm(ax); M = np.eye(3, dtype='f') + (1 / k - 1) * np.outer(ax, ax); A = S[:, :3] @ M
    def f(p):
        q = p if squash is None else p @ M; B = S[:, :3] if squash is None else A; best = np.full(p.shape[:-1], 1e9, 'f')
        for i in range(n - 1): a, b = B[i], B[i + 1]; v = b - a; h = np.clip(((q - a) @ v) / max(v @ v, 1e-9), 0, 1); best = np.minimum(best, np.sqrt(((q - a - h[..., None] * v) ** 2).sum(-1)) - (S[i, 3] + (S[i + 1, 3] - S[i, 3]) * h))
        return best * (1 if squash is None else squash[1])
    return f
def melt(k, *fs):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: e = g(p); h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * .25
        return d
    return f
def cut(a, b, k=.02):
    def f(p): d, e = a(p), -b(p); h = np.maximum(k - np.abs(d - e), 0) / k; return np.maximum(d, e) + h * h * k * .25
    return f
def meet(a, b, k=.02): return cut(a, lambda p: -b(p), k)
def puff(a, r): return lambda p: a(p) - r
def pipe(a, b, r): return lambda p: np.sqrt(a(p) ** 2 + b(p) ** 2) - r
def noise(p, s=1.0, seed=0):
    q = np.asarray(p, 'f') * s + seed * 17.3; i = np.floor(q).astype(np.int64); f = q - i; f = f * f * (3 - 2 * f); out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): h = ((i[..., 0] + a) * 73856093 ^ (i[..., 1] + b) * 19349663 ^ (i[..., 2] + c) * 83492791) & 0xffff; h = (h * 40503 + 7919 * (h >> 5)) & 0xffff; out = out + (h / 65535.) * np.where(a, f[..., 0], 1 - f[..., 0]) * np.where(b, f[..., 1], 1 - f[..., 1]) * np.where(c, f[..., 2], 1 - f[..., 2])
    return out * 2 - 1
def bake(f, lo, hi, cell):
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / cell).astype(int) + 1; ax = [(lo[i] + np.arange(n[i]) * cell).astype('f') for i in range(3)]; V = np.empty(n, 'f')
    for i in range(0, n[0], 24): g = np.stack(np.meshgrid(ax[0][i:i + 24], ax[1], ax[2], indexing='ij'), -1); V[i:i + 24] = f(g)
    v, t, _, _ = marching_cubes(V, 0, spacing=(cell,) * 3); v = v + lo; e = cell * .5; v = v.astype('f'); nrm = np.stack([f(v + e * np.eye(3, dtype='f')[k]) - f(v - e * np.eye(3, dtype='f')[k]) for k in range(3)], -1); nrm /= np.linalg.norm(nrm, axis=1)[:, None] + 1e-9
    return v, t[:, ::-1], nrm
def fur(v, t, n, count, length, comb, rng, mask=None, lift=.55, clump=.55, group=22, K=6, wild=.12, curl=0.0):
    """Hairs over a mesh. length and mask take points; comb gives the way the fur lies"""
    A, B, C = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; area = np.linalg.norm(np.cross(B - A, C - A), axis=1); k = rng.choice(len(t), count, p=area / area.sum()); u = rng.random((count, 2)); s = u.sum(1) > 1; u[s] = 1 - u[s]; w = np.c_[1 - u.sum(1), u]; p = (v[t[k]] * w[..., None]).sum(1); m = (n[t[k]] * w[..., None]).sum(1); m /= np.linalg.norm(m, axis=1)[:, None]
    if mask is not None: keep = rng.random(count) < mask(p, m); p, m = p[keep], m[keep]
    N = len(p); L = (length(p, m) if callable(length) else np.full(N, length)) * rng.uniform(.65, 1.1, N); c = comb(p, m); c = c - (c * m).sum(1)[:, None] * m; c = c / (np.linalg.norm(c, axis=1)[:, None] + 1e-6) + rng.normal(size=(N, 3)) * wild; d0 = m * lift + c * (1 - lift); d0 /= np.linalg.norm(d0, axis=1)[:, None]; d1 = c * .9 + m * lift * .35; d1 /= np.linalg.norm(d1, axis=1)[:, None]
    s = np.linspace(0, 1, K)[None, :, None]; pts = p[:, None] + (d0[:, None] * s + (d1 - d0)[:, None] * s ** 2 * .6) * L[:, None, None]
    if clump: G = rng.choice(N, max(1, N // group), replace=False); _, j = cKDTree(p[G]).query(p); lead = pts[G][j]; pts = pts + (lead + (p - p[G][j])[:, None] * .15 - pts) * (clump * rng.uniform(.5, 1.15, N)[:, None, None]) * s ** 1.6
    return pts, p, m
