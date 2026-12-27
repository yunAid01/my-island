"""One place for the look of 꾸익섬: clean, bright, warm colours with quiet textures. Sizes stay real, only colour changes."""
import colorsys
import shapes
import tiles
import trees

EXACT = {
    'glass': 0x7fb3c8, 'glass-light': 0xa3dbe0, 'glass-blue': 0x5fb2e2, 'glass-dark': 0x5b8aa6, 'frame': 0x5d6d7b, 'void': 0x33475a, 'asphalt': 0x848f9b, 'kerb': 0xe8e4d8, 'paving': 0xe6d6b4, 'paving-grid': 0xf0e3c6, 'paving-warm': 0xe2ab82,
    'maroon': 0xb8735c, 'maroon-dark': 0x9a5c4c, 'terracotta': 0xd98a62, 'cream': 0xfbf0d6, 'pearl': 0xfcfaf2, 'white': 0xfaf8f0, 'grey-panel': 0xdce3e4, 'glass-green': 0x48ab90, 'glass-mint': 0x93dfc8, 'glass-noise': 0x6fcfae, 'glass-sky': 0xb4e4f2,
    'sky-roof': 0x86cff0, 'deep-roof': 0x4a90d6, 'roof': 0xe6d6b2, 'roof-dark': 0x6d7885, 'roof-red': 0xe2604f, 'roof-blue': 0x4f9fdc, 'teal-roof': 0x55c7ac, 'tile-brown': 0xb87850, 'tile-slate': 0x7a8fac, 'solar': 0x3f73b4,
    'lawn': 0x8ecb55, 'hedge': 0x63b046, 'wall-ivy': 0x74bd52, 'timber': 0xd9a566, 'ballast': 0xc4b59c, 'sleeper': 0xad9a84, 'rail': 0x9a8d86, 'slate': 0x8492a3, 'steel': 0xc3cdd3, 'metal': 0xb8c2c8, 'louvre': 0xa3b2bf, 'concrete': 0xd6d3c7,
    'granite': 0xe6dfce, 'granite-dark': 0xb7afa1, 'stone': 0xe2d8c2, 'stone-dark': 0xb8ad9a, 'brick-red': 0xd07a5c, 'brick-orange': 0xdc9a6c, 'brick-tan': 0xe0b98c, 'brick-dark': 0xab8a76, 'sand': 0xead6b0, 'beige': 0xf0ddb8, 'rock': 0xa89a8c, 'bark': 0xa07850,
    'leaf-core': 0x4f9440, 'sea': 0x2fb4bd, 'car-white': 0xf6f6f2, 'car-dark': 0x5a7796, 'rail-green': 0x54b083, 'awning-red': 0xec7560, 'awning-green': 0x6fb887, 'art-a': 0x7fa5e6, 'cobble': 0xe2dac8, 'soil': 0xc79a6c,
}
LEAVES = {
    'foliage-oak': (0x559f3c, 0x7cc34b, 0xa9e069), 'foliage-deep': (0x3f8a3b, 0x5cab49, 0x84cd60), 'foliage-gold': (0x86bb3e, 0xb0d652, 0xd6ee74),
    'foliage-red': (0xd0644a, 0xec8d5a, 0xf8b872), 'foliage-pine': (0x348253, 0x4da263, 0x74c278), 'foliage-grass': (0x66ab42, 0x8fcf58, 0xb9e67a),
}
QUIET = .72                                            # how much of the drawn joint and grain contrast stays


def brighten(c):
    h, s, v = colorsys.rgb_to_hsv(*((c >> n & 255) / 255 for n in (16, 8, 0)))
    r = colorsys.hsv_to_rgb(h, min(1, s * 1.18), v + (1 - v) * .16)
    return sum(round(x * 255) << n for x, n in zip(r, (16, 8, 0)))


def apply():
    trees.FOLDER = shapes.FOLDER
    for name, (colour, rough, metal) in list(shapes.PALETTE.items()):
        shapes.PALETTE[name] = (EXACT.get(name) or (colour if name.startswith(('glow', 'mark')) else brighten(colour)), max(rough, .22), metal * .4)
    for name, tones in LEAVES.items(): trees.LEAVES[name] = (tones, *trees.LEAVES[name][1:])
    own = tiles.pattern

    def quiet(kind, seed):
        p = own(kind, seed); p = p / p.mean(); return 1 + (p - 1) * QUIET
    tiles.pattern = quiet
