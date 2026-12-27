"""One place for colour: sampled from the owner's film, then warmed and lifted a little. Sizes stay real, only colour changes here."""
import shapes
import trees

EXACT = {
    'glass': 0x46656a, 'glass-light': 0x6b8785, 'glass-blue': 0x557d90, 'glass-dark': 0x3e545a, 'frame': 0x57534d, 'void': 0x2c2b2a, 'asphalt': 0x8b8782, 'kerb': 0xcfc9bd, 'paving': 0xcfc4b0, 'paving-grid': 0xd9d2c4, 'paving-warm': 0xbd8069,
    'maroon': 0xab7d6b, 'maroon-dark': 0x86604f, 'terracotta': 0xbf7a56, 'cream': 0xe7dcc5, 'pearl': 0xebe6da, 'white': 0xe8e3d7, 'grey-panel': 0xcdc8bd, 'glass-green': 0x4b8672, 'glass-mint': 0x8db5a2, 'glass-noise': 0x6c9c80, 'glass-sky': 0xa4bdbd,
    'olive': 0xa89664, 'sky-roof': 0xa9d2d0, 'deep-roof': 0x5589a3, 'roof': 0xcdc1aa, 'roof-dark': 0x6b655e, 'roof-red': 0xae5145, 'roof-blue': 0x6489a3, 'teal-roof': 0x7ba58d, 'tile-brown': 0x8f6350, 'tile-slate': 0x72716f, 'solar': 0x374a63,
    'lawn': 0xa3ac5e, 'turf': 0x8fa152, 'turf-light': 0x9dae5d, 'hedge': 0x6f8845, 'wall-ivy': 0x7b9549, 'timber': 0xb78d62, 'ballast': 0xaa9d8b, 'sleeper': 0x8f8170, 'rail': 0x7f6e61, 'slate': 0x77726c, 'steel': 0xb3b2ab, 'metal': 0xaaa8a1, 'louvre': 0x9d9b94,
    'concrete': 0xc2bcb0, 'granite': 0xd4cdbf, 'granite-dark': 0xa0978a, 'stone': 0xd9d6d0, 'stone-dark': 0xa9a194, 'brick-red': 0xa46c55, 'brick-orange': 0xb98362, 'brick-tan': 0xc8a486, 'brick-dark': 0x8e7463, 'sand': 0xdcc9a5, 'beige': 0xddcdb0,
    'rock': 0x978b7b, 'bark': 0x775a41, 'leaf-core': 0x4c6330, 'sea': 0x4b9194, 'car-white': 0xece9e1, 'car-dark': 0x4b5057, 'rail-green': 0x5f8a6c, 'cobble': 0xcbc3b4, 'soil': 0xa9825c, 'track-red': 0xb66a51, 'court-blue': 0x688fa0,
    'tile-orange': 0xd08557, 'tile-pink': 0xcc9c8d, 'tile-sky': 0xb4bcbb, 'awning-red': 0xb8604f, 'awning-cream': 0xead9ba, 'awning-green': 0x72906d, 'art-a': 0x7d93a8, 'art-b': 0xcf9468, 'art-c': 0x9bb08a, 'train-yellow': 0xe3b246,
    'cloth-a': 0x6485a3, 'cloth-b': 0xc67a5b, 'cloth-c': 0xdcb463, 'cloth-d': 0x7f9f77, 'skin': 0xe9c3a2, 'hair': 0x55423a, 'glow-warm': 0xffdca8, 'glow-white': 0xfaf3e2, 'glow-mint': 0xcfe6cf,
}
LEAVES = {                                             # shade, middle, sun
    'foliage-oak': (0x5d7a38, 0x7b9849, 0xa0b45f), 'foliage-deep': (0x4c6733, 0x688540, 0x8aa152), 'foliage-gold': (0x8b9040, 0xaeac4e, 0xcdbf68),
    'foliage-red': (0x8d4d37, 0xb06c46, 0xcb925c), 'foliage-pine': (0x415c3a, 0x587548, 0x768f5a), 'foliage-grass': (0x7e8f48, 0x9eaa5a, 0xbdc07c),
}


def apply():
    trees.FOLDER = shapes.FOLDER
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()): shapes.PALETTE[name] = (EXACT.get(name, colour), max(rough, .22), metal * .5)
    for name, tones in LEAVES.items(): trees.LEAVES[name] = (tones, *trees.LEAVES[name][1:])
