"""Warm storybook colour, matched to 꾸익섬 in daylight: honey stone, cream walls, coral roofs, lime lawns, teal and navy accents."""
import colorsys
import numpy as np
from PIL import Image
import shapes, trees

OWN = {'glass': 0x4f8b8e, 'glass-light': 0x86c0bd, 'glass-dark': 0x3f6f74, 'glass-blue': 0x4796a6, 'black': 0x4a3b36, 'frame': 0x5c4a40, 'granite': 0xe6d6b8, 'granite-dark': 0xbfa88a, 'stone': 0xe9d6b0, 'stone-dark': 0xbd9f78, 'beige': 0xefd4a2, 'sand': 0xf0d29c, 'concrete': 0xd2bfa0,
       'brick-red': 0xc46a4c, 'brick-orange': 0xd98b5a, 'brick-tan': 0xe2b484, 'brick-dark': 0xa06a4e, 'brick-rough': 0xcfa07a, 'brick-park': 0xdc9468, 'paving-red': 0xdc9468, 'cobble': 0xe6cda2, 'asphalt': 0xa89a8c, 'rock': 0xc29a6c, 'cast-rock': 0xd0a676, 'bark': 0x8a5a3a, 'roof': 0xe6d2a8, 'roof-dark': 0x6b5144,
       'leaf': 0x8bbd4c, 'leaf-core': 0x558238, 'leaf-dark': 0x66983f, 'hedge': 0x5d9440, 'hedge-light': 0x8cb94c, 'turf': 0xa4cc5c, 'dawn': 0x86b04c, 'dawn-dark': 0x628f42, 'bamboo': 0xa4c258, 'pool-blue': 0x62c3cd, 'pond-green': 0x6aa892, 'pool': 0x5fc0c0, 'pond': 0x7fae86, 'water': 0x6cc4c6, 'sea': 0x4fb0bd, 'lamp': 0xffefc0, 'bulb': 0xffe3a0,
       'timber': 0xb5804c, 'timber-dark': 0x84502f, 'wood': 0xc08a55, 'deck': 0xcb9860, 'thatch': 0xd9ae66, 'thatch-dark': 0xb98a4c, 'shingle': 0x9a6240, 'shingle-wine': 0xa84f42, 'half-timber': 0x7a4a2e, 'cream': 0xfae6b8, 'ivory': 0xfff2d8, 'plaster': 0xf5e0b8, 'blush': 0xf2ab8c, 'rose': 0xdd6f78, 'white': 0xfff6e6, 'steel-white': 0xfff4e2,
       'terracotta': 0xdc6f48, 'red-roof': 0xd6523f, 'mint-roof': 0x86bf96, 'slate-roof': 0x4f8791, 'slate': 0x8c7a68, 'copper': 0x3f8f84, 'butter': 0xf7cf72, 'cyan': 0x58b7b4, 'sky': 0x9ed2d4, 'royal': 0x35719f, 'mint': 0xb2d8a4, 'lilac': 0xd3a4bc, 'wine': 0xa8433e, 'gold': 0xeab53e, 'green-rail': 0x4c9a68, 'orange': 0xf0913e, 'yellow': 0xf9c846, 'red': 0xdb4e40, 'aqua': 0x5fbcc0, 'flume': 0x59b2bf,
       'line-white': 0xfff2d6, 'teal': 0x3f8a84, 'steel': 0xc9b498, 'metal': 0xcdb795, 'roof-metal': 0xd4c09c}
LEAVES = {'foliage-oak': (0x5f9340, 0x86b84c, 0xaed35e), 'foliage-deep': (0x4c8040, 0x69a048, 0x90bf58), 'foliage-gold': (0xa8a03c, 0xcdbd4a, 0xe6d566), 'foliage-red': (0xa8503c, 0xd07048, 0xe8955e), 'foliage-pine': (0x3d7a50, 0x55965a, 0x7cb56a), 'foliage-clip': (0x538a3c, 0x74a846, 0x9cc858), 'foliage-bough': (0x4b8640, 0x70a64a, 0x9dc85c),
          'foliage-grass': (0x86b046, 0xa6cb54, 0xc9e070), 'foliage-dawn': (0x5a8c42, 0x7eae4c, 0xa8cc60)}


def split(n): return n >> 16 & 255, n >> 8 & 255, n & 255


def natural(n):
    """Any other paint: a little richer, its shade leaning to honey."""
    h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in split(n))); r, g, b = colorsys.hsv_to_rgb(h, min(1, s * 1.14), min(1, v * 1.04))
    r, g, b = (min(255, round(c * k * 255)) for c, k in ((r, 1.02), (g, .985), (b, .93))); return r << 16 | g << 8 | b


def settle():
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()): shapes.PALETTE[name] = (OWN.get(name, natural(colour)), .3 if name.startswith('glass') else rough, metal * .3)
    settle_leaves()


def settle_leaves():
    for name, tones in LEAVES.items():
        if name in trees.LEAVES: trees.LEAVES[name] = (tones, max(trees.LEAVES[name][1], 40) if not trees.LEAVES[name][2] else trees.LEAVES[name][1], trees.LEAVES[name][2])


def picture(path):
    """Settles a painted ground map in place: lime lawn, warm road, golden cliff."""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]; light = a @ np.array((.3, .59, .11), np.float32); spread = a.max(-1) - a.min(-1); C = lambda *c: np.array(c, np.float32) / 255
    green = np.clip((g - r) * 16, 0, 1) * np.clip((g - b) * 10, 0, 1); grey = np.clip((.07 - spread) * 40, 0, 1) * np.clip((.72 - light) * 9, 0, 1) * (1 - green); cliff = np.clip((r - b * 1.06) * 30, 0, 1) * np.clip((.2 - spread) * 12, 0, 1) * np.clip((.56 - light) * 9, 0, 1) * (1 - green) * (1 - grey)
    out = np.clip(a * np.array((1.015, .99, .95), np.float32), 0, 1)
    for mask, colour, at in ((green, C(146, 186, 74), .58), (grey, C(170, 158, 146), .47), (cliff, C(200, 156, 106), .46)): shade = np.clip(1 + (light - at) * .8, .82, 1.12)[..., None]; out = out * (1 - mask[..., None]) + colour * shade * mask[..., None]
    Image.fromarray(np.uint8(np.clip(out, 0, 1) * 255)).save(path, quality=90)
