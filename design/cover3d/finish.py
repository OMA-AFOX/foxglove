"""The darkroom: a little glow round anything bright, richer colour, and darker corners. python finish.py in.png out.png"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
a = np.asarray(Image.open(sys.argv[1]).convert('RGB'), 'f') / 255; h, w = a.shape[:2]; lin = a ** 2.2; hot = np.clip(lin - .86, 0, 1) * 1.3; glow = sum(gaussian_filter(hot, (w * s, w * s, 0)) * k for s, k in ((.004, .22), (.014, .24), (.045, .22))); c = (lin + glow) ** (1 / 2.2)
l = (c @ np.array([.3, .59, .11]))[..., None]; c = l + (c - l) * 1.16; c = np.clip(c, 0, 1); c = c * .72 + (c * c * (3 - 2 * c)) * .28; y, x = np.mgrid[0:h, 0:w]; r = np.hypot((x / w - .52) * 1.05, (y / h - .52)); c *= (1 - .55 * np.clip(r - .42, 0, 1) ** 1.5 * 2)[..., None]; Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).save(sys.argv[2])
