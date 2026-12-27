"""Small repeating surface maps drawn at true size: brick courses, stone panels, rubble, metal sheets."""
from pathlib import Path
import bpy
import numpy as np
from PIL import Image, ImageFilter

# material: (pattern, tile width in metres, tile height in metres)
TILES = {
    'brick-red': ('brick', 1.6, 1.072), 'brick-orange': ('brick', 1.6, 1.072), 'brick-tan': ('brick', 1.6, 1.072), 'brick-dark': ('brick', 1.6, 1.072), 'brick-rough': ('brick', 1.6, 1.072),
    'granite': ('panel', 2.4, 1.95), 'granite-dark': ('panel', 2.4, 1.95), 'beige': ('panel', 2.4, 1.3), 'sand': ('panel', 2.4, 1.4),
    'bark': ('bark', 1, 1), 'rock': ('stain', 4, 4),
    'cobble': ('cobble', 3, 3), 'paving-red': ('panel', 1.6, 1.2), 'stone-dark': ('panel', 1.6, 1.2),
    'slate': ('rubble', 2.4, 1.2), 'steel': ('sheet', 3, 1.3), 'concrete': ('stain', 6, 4), 'roof': ('stain', 6, 6),
}
SIZE = 512


def noise(rng, cells, size=SIZE):
    small = rng.random((cells, cells))
    im = Image.fromarray(np.uint8(np.tile(small, (3, 3)) * 255)).resize((size * 3, size * 3), Image.BICUBIC)
    return np.asarray(im)[size:size * 2, size:size * 2] / 255 - .5


def blocks(rng, rows, cols, joint, spread, dark):
    """Running bond: every unit gets its own tone, joints are darker or lighter."""
    out = np.ones((SIZE, SIZE))
    h, w = SIZE / rows, SIZE / cols
    for r in range(rows):
        shift = (r % 2) * w / 2
        for c in range(cols + 1):
            tone = 1 + rng.normal(0, spread) if c < cols else None
            x0 = c * w - shift
            tone = first if tone is None else tone
            if c == 0: first = tone
            y0, y1 = int(r * h), int((r + 1) * h)
            a, b = max(0, int(x0)), min(SIZE, int(x0 + w))
            if b > a: out[y0:y1, a:b] = tone
            edge = int(x0)
            if 0 <= edge < SIZE: out[y0:y1, edge:edge + joint] = dark
        out[int(r * h):int(r * h) + joint] = dark
    return out


def pattern(kind, seed):
    rng = np.random.default_rng(seed)
    grain = rng.normal(0, 1, (SIZE, SIZE))
    if kind == 'brick': return blocks(rng, 16, 8, 3, .05, 1.17) + grain * .006
    if kind == 'panel': return blocks(rng, 2, 2, 3, .014, .84) + grain * .006 + noise(rng, 6) * .03
    if kind == 'rubble': return blocks(rng, 8, 5, 3, .1, .74) + grain * .012
    if kind == 'cobble':
        p = blocks(rng, 24, 14, 1, .05, .85); n = SIZE // 24
        for _ in range(34): y, x = rng.integers(0, 24) * n, rng.integers(0, 14) * (SIZE // 14); p[y:y + n, x:x + n + 4] = .74
        return p + grain * .006
    if kind == 'bark': return 1 + np.repeat(noise(rng, 40)[:1], SIZE, 0) * .5 + noise(rng, 17) * .22 + grain * .012
    if kind == 'sheet': return blocks(rng, 1, 1, 4, 0, .72) + noise(rng, 4) * .04
    return 1 + noise(rng, 5) * .08 + noise(rng, 23) * .03 + grain * .004


def tile(name, colour, folder):
    """Writes the map once; its mean stays on the palette colour."""
    kind = TILES[name][0]
    p = pattern(kind, sum(map(ord, name)))
    p = p / p.mean()
    rgb = np.array([colour >> s & 255 for s in (16, 8, 0)])
    im = Image.fromarray(np.uint8(np.clip(p[..., None] * rgb, 0, 255))).filter(ImageFilter.GaussianBlur(.5))
    path = Path(folder) / f'tile-{name}.jpg'
    im.save(path, quality=86)
    return bpy.data.images.load(str(path.resolve()))


def spread(name, pts):
    """UVs in tile units: along the wall and up, or plan position on flat faces."""
    p = np.array(pts, float)
    n = np.cross(p[1] - p[0], p[2] - p[0]) if len(p) == 3 else np.cross(p[2] - p[0], p[3] - p[1])
    long = np.linalg.norm(n)
    _, w, h = TILES[name]
    if long < 1e-9 or abs(n[2]) > .8 * long: return p[:, :2] / (w, h)
    t = np.array((-n[1], n[0])) / np.hypot(n[0], n[1])
    return np.stack((p[:, :2] @ t / w, p[:, 2] / h), 1)
