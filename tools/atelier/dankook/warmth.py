"""꾸익섬 colours for the campus: sunnier, fresher and a little lighter than the drone film. Only build.py turns this on; islands that borrow the kit keep their own."""
import colorsys
import numpy as np
from PIL import Image
import shapes, trees

OWN = {'pond': 0x4f9f9a, 'glass': 0x5f9ba3, 'glass-light': 0x86bfc2, 'glass-dark': 0x487a82, 'glass-blue': 0x4d9fb4, 'frame': 0x5a4a40, 'brick-red': 0xbd6a4c, 'brick-orange': 0xcf8560, 'brick-tan': 0xe2b083, 'brick-dark': 0xa1705a, 'rose': 0xc98775,
       'white': 0xfaf1dd, 'blind': 0xf0dfb8, 'granite': 0xe9dfcd, 'granite-dark': 0xb8a996, 'roof': 0xdcc9a4, 'roof-metal': 0xc3beae, 'louvre': 0xa5aaa2, 'steel': 0xc0bbae, 'slate': 0x83736a, 'concrete': 0xcfc1a8, 'lamp': 0xfff1c9}
KEEP = ('solar', 'skylight', 'line-white', 'line-yellow', 'flag-navy', 'flag-red', 'flag-blue')


def sunny(r, g, b):
    """0..1 in and out. Greens turn from olive to spring, everything gains a quarter of colour."""
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    if .14 < h < .36: h += .022 * min(1, s * 3); s *= 1.06
    r, g, b = colorsys.hsv_to_rgb(h, min(.86, s * 1.2), min(1, v * 1.06)); return min(1, r * 1.02), g, b * .97


def paint(n): return sum(round(c * 255) << s for c, s in zip(sunny(*((n >> s & 255) / 255 for s in (16, 8, 0))), (16, 8, 0)))


def settle():
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()):
        if name not in KEEP: shapes.PALETTE[name] = OWN.get(name, paint(colour)), rough, metal * .6
    for name, (tones, long, needles) in list(trees.LEAVES.items()): trees.LEAVES[name] = tuple(paint(t) for t in tones), long, needles


def picture(path):
    """The same change for a painted ground map, through a small colour cube."""
    n = 33; cube = np.array([[[sunny(r / 32, g / 32, b / 32) for b in range(n)] for g in range(n)] for r in range(n)], np.float32)
    a = np.asarray(Image.open(path).convert('RGB')); out = np.empty_like(a)
    for top in range(0, len(a), 256):                            # strips: the map is large
        q = a[top:top + 256].astype(np.float32) / 255 * 32; i = np.minimum(q.astype(int), 31); f = q - i; total = 0
        for k in range(8):
            d = np.array([k >> 2 & 1, k >> 1 & 1, k & 1]); w = np.where(d, f, 1 - f).prod(-1)[..., None]; j = i + d; total = total + cube[j[..., 0], j[..., 1], j[..., 2]] * w
        out[top:top + 256] = np.uint8(np.clip(total * 255, 0, 255))
    Image.fromarray(out).save(path, quality=88)
