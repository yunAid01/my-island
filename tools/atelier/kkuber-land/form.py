"""Shared shapes for the park, on top of ../dankook's Kit: palette, lathes, tubes, beams, roofs, people-scale parts."""
import math, sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / '.local-only/kkuber-land'
OUT.mkdir(parents=True, exist_ok=True)
sys.path.append(str(HERE.parent / 'dankook'))      # append: our own module names win
import bpy                                         # noqa: F401  (must load before bmesh)
import shapes, tiles
from shapes import Kit, ccw, offset                # noqa: F401  (re-exported)
shapes.FOLDER = OUT
shapes.PALETTE.update({
    'roof': (0xd6d5cf, .95, 0),
    'timber': (0x9b8a63, .95, 0), 'timber-dark': (0x6d5a43, .95, 0), 'rail-red': (0x6b3a33, .6, .3), 'deck': (0xa08d6c, .95, 0),
    'thatch': (0xa38f6d, 1, 0), 'thatch-dark': (0x86745a, 1, 0), 'shingle': (0x6a4a3c, .9, 0), 'shingle-wine': (0x7a3a42, .85, 0),
    'red-roof': (0xb8303a, .75, 0), 'terracotta': (0xc06a4c, .9, 0), 'mint-roof': (0x8cc79a, .8, 0), 'slate-roof': (0x59656d, .8, 0), 'copper': (0x6f8f86, .7, .2),
    'cream': (0xefe2c2, .85, 0), 'ivory': (0xf4efe2, .8, 0), 'plaster': (0xe7e2d3, .88, 0), 'butter': (0xf0d184, .85, 0), 'blush': (0xe8a99c, .85, 0), 'rose': (0xe06a86, .7, 0),
    'cyan': (0x7fd0d2, .5, 0), 'sky': (0x86bfe0, .6, 0), 'royal': (0x2f4fa8, .6, 0), 'mint': (0xa9d8c0, .8, 0), 'lilac': (0xb79bd0, .8, 0), 'wine': (0x7d2c33, .8, 0),
    'gold': (0xd9a93c, .35, .6), 'steel-white': (0xf2f3f1, .4, .1), 'green-rail': (0x57b86a, .5, .1), 'orange': (0xee8a35, .6, 0), 'yellow': (0xf4c930, .6, 0), 'red': (0xd63c3c, .6, 0),
    'aqua': (0x3f9fd0, .4, 0), 'flume': (0x3f8fc9, .45, 0), 'pool-blue': (0x4fb6d6, .08, 0), 'pond-green': (0x5f8f86, .08, 0), 'foam': (0xf5fafa, .5, 0), 'cast-rock': (0xa8947a, .95, 0),
    'half-timber': (0x5a4334, .9, 0), 'hedge': (0x4f7a3a, .98, 0), 'hedge-light': (0x76a04a, .98, 0), 'rose-red': (0xd13a4c, .9, 0), 'rose-pink': (0xf0a0b8, .9, 0), 'rose-white': (0xfaf0ea, .9, 0),
    'bloom-yellow': (0xf6cf4a, .9, 0), 'bloom-violet': (0x8f6bc0, .9, 0), 'bloom-orange': (0xf08a3c, .9, 0), 'soil-dark': (0x7a5b43, 1, 0), 'turf': (0x7fb04f, 1, 0),
    'mat': (0xeef4f6, .9, 0), 'snow-lane': (0x9ccbe2, .8, 0), 'dawn': (0x7fa64e, .95, 0), 'dawn-dark': (0x5f8a45, .95, 0), 'bamboo': (0x9ab552, .95, 0),
    'skin': (0xf0c8a4, .8, 0), 'hair': (0x3a2c26, .9, 0), 'denim': (0x4a648a, .9, 0), 'grey-hide': (0x8d8a8a, .95, 0), 'giraffe': (0xe2b25a, .95, 0), 'giraffe-spot': (0x9a5f2e, .95, 0),
    'lion': (0xd3a050, .95, 0), 'mane': (0x8a5528, .95, 0), 'brown-bear': (0x6b4a32, .95, 0), 'flamingo': (0xf29a9a, .9, 0), 'black': (0x2b2b2e, .8, 0), 'ivory-hide': (0xf3efe6, .95, 0),
    'vault': (0xb08d6e, .55, .15), 'vault-light': (0xbd9a7a, .55, .15), 'bulb': (0xffe9b0, .3, 0), 'screen': (0x3f7fd6, .3, 0), 'asphalt': (0x6a6d72, .95, 0), 'brick-park': (0xb9826c, .9, 0),
})
tiles.TILES.update({'roof': ('stain', 26, 26), 'thatch': ('bark', 1.4, 1.4), 'thatch-dark': ('bark', 1.4, 1.4), 'shingle': ('brick', 3.2, 3.2), 'shingle-wine': ('brick', 3.2, 3.2), 'slate-roof': ('brick', 3.2, 3.2),
                    'terracotta': ('brick', 3.2, 3.2), 'red-roof': ('sheet', 3, 6), 'cast-rock': ('stain', 5, 5), 'mint-roof': ('sheet', 3, 6)})

import tone                                        # noqa: E402
tone.settle()

import facade                                      # noqa: E402
# look: bay, window share, sill, head, recess, wall, glass, mullions
facade.LOOKS.update({'arcade': (3.6, .72, .1, 3.0, .7, 'ivory', 'glass-dark', 2), 'shop': (3.4, .74, .5, 2.9, .25, 'cream', 'glass-light', 2), 'sash': (3, .42, .9, 2.8, .22, 'cream', 'glass-light', 1),
                     'tall': (3.4, .5, .6, 3.4, .35, 'cream', 'glass', 1), 'plain': (1e9, 0, 0, 0, 0, 'cream', 'glass', 0), 'brickarch': (4.6, .5, .6, 3.5, .45, 'brick-red', 'glass', 2)})


def lathe(k, x, y, z, profile, mat, n=16, turn=0, sweep=math.tau):
    """profile: (radius, height) from bottom to top; outside faces out."""
    full = sweep >= math.tau - 1e-6
    at = [(math.cos(turn + sweep * i / n), math.sin(turn + sweep * i / n)) for i in range(n + 1)]
    for i, ((r0, h0), (r1, h1)) in enumerate(zip(profile, profile[1:])):
        m = mat[i] if isinstance(mat, (list, tuple)) else mat
        for a, b in zip(at, at[1:]):
            q = [(x + a[0] * r0, y + a[1] * r0, z + h0), (x + b[0] * r0, y + b[1] * r0, z + h0), (x + b[0] * r1, y + b[1] * r1, z + h1), (x + a[0] * r1, y + a[1] * r1, z + h1)]
            k.face(q[:2] + q[3:] if r1 < 1e-6 else q[1:] if r0 < 1e-6 else q, m)
    return full


def dome(k, x, y, z, r, h, mat, n=20, rows=6, onion=0.):
    pts = [(r * (math.cos(t) + onion * math.sin(2 * t)), h * (math.sin(t) + onion * .5 * t * t)) for t in np.linspace(0, math.pi / 2, rows + 1)]
    lathe(k, x, y, z, pts[:-1] + [(0, pts[-1][1])], mat, n)
    return z + pts[-1][1]


def unit(v):
    return np.asarray(v, float) / max(1e-9, float(np.linalg.norm(v)))


def beam(k, p, q, w, h, mat, ends=False):
    """Square member between two points."""
    p, q = np.asarray(p, float), np.asarray(q, float)
    t = unit(q - p); s = np.cross(t, (0, 0, 1))
    s = unit(s) if np.linalg.norm(s) > 1e-3 else np.array((1., 0, 0))
    u = np.cross(s, t)
    a = [s * i * w / 2 + u * j * h / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for c, d in zip(a, a[1:] + a[:1]): k.face([p + d, p + c, q + c, q + d], mat)
    if ends: k.face([p + c for c in a][::1], mat); k.face([q + c for c in a[::-1]], mat)


def tube(k, pts, r, mat, n=6, closed=False):
    """mat may be a list: one colour per piece of the line, repeating."""
    mats = mat if isinstance(mat, (list, tuple)) else [mat]; pts = np.asarray(pts, float); m = len(pts)
    t = np.array([unit((pts[(i + 1) % m] if closed or i < m - 1 else pts[i]) - (pts[i - 1] if closed or i else pts[i])) for i in range(m)])
    s = np.cross(t[0], (0, 0, 1)); s = unit(s) if np.linalg.norm(s) > 1e-3 else np.array((1., 0, 0))
    rings = []
    for i in range(m):
        s = unit(s - t[i] * (s @ t[i])); u = np.cross(t[i], s)
        rings.append([pts[i] + (s * math.cos(a) + u * math.sin(a)) * r for a in np.arange(n) / n * math.tau])
    for i in range(m if closed else m - 1):
        a, b = rings[i], rings[(i + 1) % m]
        for j in range(n): k.face([a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]], mats[i % len(mats)])


def gable(k, f, u0, u1, v0, v1, z, h, roof, wall, eave=.5, along='u', thick=.18):
    """Pitched roof over a rectangle of a Frame; ridge along u or v. Closes both gable ends."""
    if along == 'v':
        P = lambda a, b, zz: (*f.at(b, a), zz); a0, a1, b0, b1 = v0, v1, u0, u1
    else:
        P = lambda a, b, zz: (*f.at(a, b), zz); a0, a1, b0, b1 = u0, u1, v0, v1
    m, drop = (b0 + b1) / 2, eave * h / ((b1 - b0) / 2)
    flip = (lambda q: q[::-1]) if along == 'v' else (lambda q: q)
    lo, hi = a0 - eave, a1 + eave
    k.face(flip([P(lo, b0 - eave, z - drop), P(hi, b0 - eave, z - drop), P(hi, m, z + h), P(lo, m, z + h)]), roof)
    k.face(flip([P(hi, b1 + eave, z - drop), P(lo, b1 + eave, z - drop), P(lo, m, z + h), P(hi, m, z + h)]), roof)
    k.face(flip([P(lo, m, z + h - thick), P(hi, m, z + h - thick), P(hi, b0 - eave, z - drop - thick), P(lo, b0 - eave, z - drop - thick)]), roof)
    k.face(flip([P(hi, m, z + h - thick), P(lo, m, z + h - thick), P(lo, b1 + eave, z - drop - thick), P(hi, b1 + eave, z - drop - thick)]), roof)
    k.face(flip([P(a0, b1, z), P(a0, b0, z), P(a0, m, z + h)]), wall); k.face(flip([P(a1, b0, z), P(a1, b1, z), P(a1, m, z + h)]), wall)
    for a, s in ((lo, 1), (hi, -1)):              # barge boards close the roof thickness
        for q in ([P(a, b0 - eave, z - drop - thick), P(a, m, z + h - thick), P(a, m, z + h), P(a, b0 - eave, z - drop)], [P(a, m, z + h - thick), P(a, b1 + eave, z - drop - thick), P(a, b1 + eave, z - drop), P(a, m, z + h)]):
            k.face(flip(q if s < 0 else q[::-1]), 'half-timber')
    beam(k, P(lo, m, z + h + .05), P(hi, m, z + h + .05), .3, .16, roof, True)              # ridge tiles
