"""One place for colour: the main island's honey stone, cream walls, terracotta and fresh green. Sizes stay real, only colour changes here."""
import shapes
import trees

EXACT = {
    'glass': 0x78aab2, 'glass-light': 0xa6d0c8, 'glass-blue': 0x82bad0, 'glass-dark': 0x5f909c, 'frame': 0x6b5344, 'void': 0x3a2f28, 'asphalt': 0x968a80, 'kerb': 0xe0cfae, 'paving': 0xe3c899, 'paving-grid': 0xecd7ae, 'paving-warm': 0xcf8f6a,
    'maroon': 0xbd7f63, 'maroon-dark': 0x925b47, 'terracotta': 0xd2875c, 'cream': 0xf6e3b9, 'pearl': 0xf7ecd2, 'white': 0xf5ead2, 'grey-panel': 0xddd0b8, 'glass-green': 0x5fb089, 'glass-mint': 0x93cda9, 'glass-noise': 0x74b184, 'glass-sky': 0xa9d3d0,
    'olive': 0xd8b762, 'sky-roof': 0x9fdcd5, 'deep-roof': 0x3f93b0, 'roof': 0xdcc598, 'roof-dark': 0x7b6452, 'roof-red': 0xcf5a41, 'roof-blue': 0x5a95ba, 'teal-roof': 0x5fb091, 'tile-brown': 0xa96546, 'tile-slate': 0x80736b, 'solar': 0x35557c,
    'lawn': 0x95c44f, 'turf': 0x7fb846, 'turf-light': 0x95cb52, 'hedge': 0x5f9c3c, 'wall-ivy': 0x74ad45, 'timber': 0xcf9455, 'ballast': 0xb9a282, 'sleeper': 0x9a7c5d, 'rail': 0x846c5b, 'slate': 0x857566, 'steel': 0xbdb6a6, 'metal': 0xb7ae9d, 'louvre': 0xafa088,
    'concrete': 0xd2c4a8, 'granite': 0xe4d3b0, 'granite-dark': 0xb5a080, 'stone': 0xe8dcc2, 'stone-dark': 0xbfa98a, 'brick-red': 0xc27455, 'brick-orange': 0xd58f5d, 'brick-tan': 0xdfb584, 'brick-dark': 0x9f6c4f, 'sand': 0xefd299, 'beige': 0xefd7a6,
    'rock': 0xa89072, 'bark': 0x86593a, 'leaf-core': 0x47752c, 'sea': 0x3fa9ac, 'car-white': 0xf5eedc, 'car-dark': 0x565760, 'rail-green': 0x4f9a68, 'cobble': 0xdcc8a0, 'soil': 0xb57f4c, 'track-red': 0xcf6a48, 'court-blue': 0x5f9fbd,
    'tile-orange': 0xe88a4c, 'tile-pink': 0xe6a28b, 'tile-sky': 0xb2d0cb, 'awning-red': 0xd9573f, 'awning-cream': 0xf8e0ae, 'awning-green': 0x5fa866, 'art-a': 0x6f9fc0, 'art-b': 0xe8964f, 'art-c': 0x95c573, 'train-yellow': 0xf2b93a,
    'cloth-a': 0x6485a3, 'cloth-b': 0xc67a5b, 'cloth-c': 0xdcb463, 'cloth-d': 0x7f9f77, 'skin': 0xe9c3a2, 'hair': 0x55423a, 'glow-warm': 0xffdca8, 'glow-white': 0xfaf3e2, 'glow-mint': 0xcfe6cf,
}
LEAVES = {                                             # shade, middle, sun
    'foliage-oak': (0x4f8a2c, 0x6cae3a, 0x98cb52), 'foliage-deep': (0x3f7430, 0x57953a, 0x7cb848), 'foliage-gold': (0xb08f2c, 0xd6b13c, 0xeed063),
    'foliage-red': (0xa94a2e, 0xd2703c, 0xe99b55), 'foliage-pine': (0x35683a, 0x4b8548, 0x6ca35c), 'foliage-grass': (0x76a53c, 0x98c44c, 0xc0d870),
}

EXTRA = {'bus-glass': (0xcfe9e6, .22, 0), 'hall-wall': (0xf3ddb4, .6, 0), 'hall-white': (0xfbf3e2, .6, 0), 'hall-floor': (0xe2cfae, .35, 0), 'hall-light': (0xffffff, .6, 0)}        # the viewer makes the first see-through and lights the hall ones from within


def apply():
    trees.FOLDER = shapes.FOLDER; shapes.PALETTE.update(EXTRA)
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()): shapes.PALETTE[name] = (EXACT.get(name, colour), max(rough, .22), metal * .5)
    for name, tones in LEAVES.items(): trees.LEAVES[name] = (tones, *trees.LEAVES[name][1:])
