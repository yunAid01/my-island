"""The game's look: bright clean colours, sky-blue glass, soft patterns, saturated lawns. Size and structure stay real."""
import colorsys
import numpy as np
from PIL import Image, ImageFilter
import shapes, tiles

OWN = {'glass': 0x86c8dc, 'glass-light': 0xa4e0ea, 'glass-dark': 0x62a6c2, 'glass-blue': 0x5cbcec, 'black': 0x5a5262, 'frame': 0x7a7d86, 'car-dark': 0x5b87b8, 'leaf-core': 0x67a043, 'leaf': 0x8cc850, 'hedge': 0x67a63f, 'hedge-light': 0x92cc55, 'turf': 0x92d052,
       'pool-blue': 0x52d2e4, 'pond-green': 0x4cc4bc, 'cast-rock': 0xc9a582, 'rock': 0xa98e7c, 'granite': 0xeadfc8, 'cobble': 0xe6d6b8, 'grey-hide': 0xa8a6b4, 'roof': 0xe6d2aa, 'stone': 0xe2d8c4, 'stone-dark': 0xb7aa9c, 'timber': 0xc4a26c, 'timber-dark': 0x966f4c, 'thatch': 0xd2aa66, 'thatch-dark': 0xb58d54}


def lift(rgb):
    h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in rgb)); s, v = min(1, s * 1.16 + (.02 if s > .05 else 0)), 1 - (1 - v) * .72
    return tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h, s, v))


def number(rgb): return rgb[0] << 16 | rgb[1] << 8 | rgb[2]


def split(n): return n >> 16 & 255, n >> 8 & 255, n & 255


plain = tiles.pattern


def soft(kind, seed):
    """Bricks, slabs and boards stay readable; grain and dirt go."""
    p = plain(kind, seed); im = Image.fromarray(np.uint8(np.clip(p * 110, 0, 255))).filter(ImageFilter.GaussianBlur(1.6)); p = np.asarray(im, float); return 1 + (p / p.mean() - 1) * .55


def settle():
    tiles.pattern = soft
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()): shapes.PALETTE[name] = (OWN.get(name, number(lift(split(colour)))), max(rough, .3) if not name.startswith(('pool', 'pond', 'water')) else rough, metal * .25)


def foliage(leaves):
    for name, (tones, size, needle) in list(leaves.items()): leaves[name] = (tuple(number(lift(lift(split(t)))) for t in tones), size, needle)


def picture(path):
    """Recolours a painted ground map in place: one family of greens, warm sand, tan rock."""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255; top, low = a.max(-1), a.min(-1); light = a @ np.array((.3, .59, .11), np.float32)
    v = 1 - (1 - top) * .72; s = np.clip((top - low) / np.maximum(top, 1e-3) * 1.2, 0, 1); hue = (a - low[..., None]) / np.maximum(top - low, 1e-3)[..., None]; out = v[..., None] * (1 - s[..., None] * (1 - hue))
    green = np.clip((a[..., 1] - a[..., 0]) * 16, 0, 1) * np.clip((a[..., 1] - a[..., 2]) * 10, 0, 1); shade = np.clip(.86 + (light - .5) * .5, .74, 1.1); lawn = np.array((142, 206, 80), np.float32) / 255 * shade[..., None]
    cliff = np.clip((a[..., 0] - a[..., 2] * 1.06) * 30, 0, 1) * np.clip((.3 - (top - low)) * 8, 0, 1) * np.clip((.6 - light) * 8, 0, 1) * (1 - green); rock = np.array((206, 158, 118), np.float32) / 255 * (.55 + light)[..., None]; out = out * (1 - cliff[..., None]) + rock * cliff[..., None]
    out = out * (1 - green[..., None]) + lawn * green[..., None]; Image.fromarray(np.uint8(np.clip(out, 0, 1) * 255)).save(path, quality=88)
