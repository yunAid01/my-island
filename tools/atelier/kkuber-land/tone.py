"""Warm natural colour, taken from the owner's film and photos: sun-warmed walls, olive lawns, ride paint a little muted."""
import colorsys
import numpy as np
from PIL import Image
import shapes, trees

OWN = {'glass': 0x46656a, 'glass-light': 0x6b9295, 'glass-dark': 0x3c5558, 'glass-blue': 0x3d7580, 'black': 0x3f3b38, 'frame': 0x5a534c, 'granite': 0xd9d6d0, 'granite-dark': 0xa5a3a2, 'stone': 0xd9cfbb, 'stone-dark': 0xa89c8a, 'beige': 0xdfcdaa, 'sand': 0xe2cda5, 'concrete': 0xbdb6a9,
       'brick-red': 0xa46c55, 'brick-orange': 0xb48368, 'brick-tan': 0xc8a486, 'brick-dark': 0x8b7163, 'brick-rough': 0xb39680, 'brick-park': 0xbd8069, 'paving-red': 0xbd8069, 'cobble': 0xcfc6b5, 'asphalt': 0x8b8782, 'rock': 0xa8937a, 'cast-rock': 0xb99e80, 'bark': 0x7d5b41, 'roof': 0xd3c8b2,
       'leaf': 0x86a050, 'leaf-core': 0x56733a, 'leaf-dark': 0x64813f, 'hedge': 0x60793a, 'hedge-light': 0x86994e, 'turf': 0xa3ac5e, 'dawn': 0x7d9550, 'dawn-dark': 0x627b44, 'bamboo': 0x98a45c, 'pool-blue': 0x74aab0, 'pond-green': 0x71897a, 'pool': 0x6b9a98, 'pond': 0x7c8a50, 'water': 0x7fa9a5, 'lamp': 0xfff1c9, 'bulb': 0xffe9b0,
       'timber': 0xa78f68, 'timber-dark': 0x7b6147, 'thatch': 0xb39a70, 'thatch-dark': 0x967e5b, 'cream': 0xeddcb8, 'ivory': 0xf0e7d3, 'plaster': 0xe5dac3, 'blush': 0xd9a58f, 'rose': 0xc4707c, 'white': 0xf0ebdf, 'steel-white': 0xefeadf}
LEAVES = {'foliage-oak': (0x5d7a38, 0x7b9849, 0xa0b45f), 'foliage-deep': (0x4b6a36, 0x64843f, 0x84a052), 'foliage-gold': (0x7f9340, 0x9dab50, 0xbcbd68), 'foliage-red': (0x6e4034, 0x8a5342, 0xa86f55), 'foliage-pine': (0x42603a, 0x587748, 0x7a935a),
          'foliage-grass': (0x84964a, 0xa0ac59, 0xbfc274), 'foliage-dawn': (0x56743a, 0x748f4a, 0x98a95c)}


def split(n): return n >> 16 & 255, n >> 8 & 255, n & 255


def natural(n):
    """Paint seen in late-morning sun: a fifth less saturated, blues and greens turned toward the warm side."""
    h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in split(n)))
    if .22 < h < .6: h -= .025
    r, g, b = colorsys.hsv_to_rgb(h, s * (.66 if .22 < h < .6 else .8), v); r, g, b = (min(255, round(c * k * 255)) for c, k in ((r, 1.02), (g, .97), (b, .9))); return r << 16 | g << 8 | b


def settle():
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()): shapes.PALETTE[name] = (OWN.get(name, natural(colour)), .3 if name.startswith('glass') else rough, metal * .3)
    settle_leaves()


def settle_leaves():
    for name, tones in LEAVES.items():
        if name in trees.LEAVES: trees.LEAVES[name] = (tones, max(trees.LEAVES[name][1], 40) if not trees.LEAVES[name][2] else trees.LEAVES[name][1], trees.LEAVES[name][2])


def picture(path):
    """Settles a painted ground map in place: olive lawn, warm asphalt, tan rock, and a slightly warmer everything else."""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]; light = a @ np.array((.3, .59, .11), np.float32); spread = a.max(-1) - a.min(-1); C = lambda *c: np.array(c, np.float32) / 255
    green = np.clip((g - r) * 16, 0, 1) * np.clip((g - b) * 10, 0, 1); grey = np.clip((.07 - spread) * 40, 0, 1) * np.clip((.72 - light) * 9, 0, 1) * (1 - green); cliff = np.clip((r - b * 1.06) * 30, 0, 1) * np.clip((.2 - spread) * 12, 0, 1) * np.clip((.56 - light) * 9, 0, 1) * (1 - green) * (1 - grey)
    out = np.clip(a * np.array((1.015, .985, .93), np.float32), 0, 1)
    for mask, colour, at in ((green, C(163, 172, 94), .58), (grey, C(139, 135, 130), .47), (cliff, C(172, 143, 110), .46)): shade = np.clip(1 + (light - at) * .8, .82, 1.12)[..., None]; out = out * (1 - mask[..., None]) + colour * shade * mask[..., None]
    Image.fromarray(np.uint8(np.clip(out, 0, 1) * 255)).save(path, quality=90)
