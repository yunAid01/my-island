"""Colours, repeating surfaces and small mesh helpers this island adds to the shared kit."""
import math
from functools import lru_cache
import bpy                        # noqa: F401  (brings mathutils)
import numpy as np
from mathutils.geometry import tessellate_polygon
from shapely.geometry import LineString, Point
import paths
import facade
import shapes
import tiles
import tone
from shapes import Kit
from town import parts

shapes.FOLDER = paths.OUT
shapes.PALETTE.update({
    'maroon': (0x8d695d, .82, 0), 'maroon-dark': (0x6f5048, .85, 0), 'terracotta': (0xb0775c, .9, 0), 'cream': (0xe9e1d0, .85, 0), 'pearl': (0xf0f1ee, .5, .1), 'grey-panel': (0xc3c6c6, .7, .1),
    'glass-green': (0x2f6e64, .12, .3), 'glass-mint': (0x6fb3a4, .12, .25), 'glass-noise': (0x3f7f74, .25, .1), 'glass-sky': (0x9cc9d8, .1, .2), 'sky-roof': (0x79c3e6, .45, .15), 'deep-roof': (0x3a72a8, .4, .2),
    'asphalt': (0x5a5d60, .95, 0), 'asphalt-red': (0x9a5a4c, .95, 0), 'kerb': (0xc9c7c0, .9, 0), 'paving': (0xc7bba9, .92, 0), 'paving-grid': (0xd9d2c4, .9, 0), 'paving-warm': (0xc79a7c, .92, 0),
    'mark-white': (0xf1f1ec, .7, 0), 'mark-yellow': (0xe8b63a, .7, 0), 'rail-green': (0x3f8f6a, .5, .2), 'ballast': (0x9b8f80, 1, 0), 'sleeper': (0x8b8176, 1, 0), 'rail': (0x7d6b5d, .35, .7),
    'void': (0x0b0e11, 1, 0), 'solar': (0x24395c, .18, .3), 'timber': (0xb98a5c, .85, 0), 'lawn': (0x7ea552, 1, 0), 'hedge': (0x4f7a3c, 1, 0), 'teal-roof': (0x4fae98, .9, 0), 'roof-red': (0xa8403c, .7, .1), 'roof-blue': (0x3f7fb8, .6, .15),
    'tile-slate': (0x565a66, .85, 0), 'tile-brown': (0x7a5548, .85, 0), 'awning-red': (0xc9604f, .85, 0), 'awning-cream': (0xf0dfc0, .85, 0), 'awning-green': (0x5b8f6b, .85, 0), 'train-steel': (0xcfd4d6, .3, .6), 'train-yellow': (0xf2c230, .4, .1),
    'olive': (0xa89664, .85, 0), 'track-red': (0xe0805e, .95, 0), 'court-blue': (0x5fa8dc, .9, 0), 'turf': (0x7fc24c, 1, 0), 'turf-light': (0x93d05a, 1, 0), 'tile-orange': (0xec9a54, .85, 0), 'tile-pink': (0xefa09a, .85, 0), 'tile-sky': (0xa9d3ea, .7, 0), 'skin': (0xf6cfae, .8, 0), 'cloth-a': (0x5f9ce0, .9, 0), 'cloth-b': (0xf0845e, .9, 0), 'cloth-c': (0xf6cf5a, .9, 0), 'cloth-d': (0x73bf86, .9, 0), 'hair': (0x5e4638, .9, 0),
    'glow-warm': (0xffd9a0, .4, 0), 'glow-white': (0xe9f4ff, .4, 0), 'glow-mint': (0xa9f0dc, .4, 0), 'art-a': (0x6d8fd0, .6, 0), 'art-b': (0xe09a62, .6, 0), 'art-c': (0x7fc3a2, .6, 0), 'wall-ivy': (0x5f8a4a, 1, 0),
})
tiles.TILES.update({
    'maroon': ('course', 3.2, 4), 'maroon-dark': ('panel', 2.4, 1.3), 'olive': ('panel', 3.2, 2.2), 'terracotta': ('brick', 1.84, 1.2), 'cream': ('panel', 3, 1.6), 'grey-panel': ('sheet', 3, 1.3), 'asphalt': ('stain', 7, 7), 'asphalt-red': ('stain', 5, 5),
    'paving': ('panel', 1.6, 1.2), 'paving-grid': ('grid', 6, 6), 'paving-warm': ('brick', 2.4, 1.6), 'ballast': ('gravel', 4, 4), 'sleeper': ('sleeper', 3, 3), 'solar': ('solar', 2.2, 3.4), 'timber': ('plank', 2, 1.2),
    'lawn': ('stain', 5, 5), 'hedge': ('gravel', 2, 2), 'wall-ivy': ('gravel', 3, 3), 'sky-roof': ('sheet', 1.2, 60), 'deep-roof': ('sheet', 1.2, 60), 'roof-red': ('sheet', .9, 40), 'roof-blue': ('sheet', .9, 40), 'tile-slate': ('brick', 2.4, 2.2), 'tile-brown': ('brick', 2.4, 2.2), 'tile-orange': ('brick', 2.4, 2.2), 'tile-pink': ('brick', 2.4, 2.2), 'tile-sky': ('sheet', .9, 40),
})
own = tiles.pattern


def pattern(kind, seed):
    rng = np.random.default_rng(seed); n = tiles.SIZE; grain = rng.normal(0, 1, (n, n)); v = np.arange(n) / n
    if kind == 'course':                                   # stone panels with one pale string course a storey
        p = tiles.blocks(rng, 6, 3, 2, .03, .82) + grain * .02 + tiles.noise(rng, 5) * .06; p[int(n * .93):int(n * .965)] = 1.45; return p
    if kind == 'grid': p = tiles.blocks(rng, 8, 8, 2, .025, .85) + grain * .02; p[:28] = p[:, :28] = .8; return p
    if kind == 'gravel': return 1 + grain * .13 + tiles.noise(rng, 60) * .5 + tiles.noise(rng, 7) * .12
    if kind == 'sleeper': p = 1 + grain * .1 + tiles.noise(rng, 60) * .3; p[(v * 5 % 1) < .42] = 1.35 + grain[(v * 5 % 1) < .42] * .03; return p
    if kind == 'solar': p = np.ones((n, n)) + tiles.noise(rng, 3) * .1; p[:, (v * 6 % 1) < .04] = 1.6; p[(v * 10 % 1) < .04] = 1.6; p[:9] = p[:, :9] = 3; return p
    if kind == 'plank': return tiles.blocks(rng, 8, 2, 4, .06, .5) + np.repeat(tiles.noise(rng, 80)[:, :1], n, 1) * .2 + grain * .02
    return own(kind, seed)


tiles.pattern = pattern
facade.LOOKS.update({
    'flat-front': (3.4, .86, .55, 2.75, .7, 'cream', 'glass', 1), 'flat-back': (3.4, .42, 1.1, 2.5, .22, 'cream', 'glass', 0), 'flat-end': (1e9, 0, 0, 0, 0, 'cream', 'glass', 0),
    'shop': (4.6, .88, .25, 3.1, .5, 'cream', 'glass-light', 2), 'office': (3.4, .82, .9, 3.0, .25, 'grey-panel', 'glass-blue', 1), 'cosy': (2.9, .44, .9, 2.8, .25, 'cream', 'glass', 0), 'louvre': (9, .93, 1.55, 2.75, 1.2, 'pearl', 'frame', 0),
    'mint-wall': (2.4, .94, .35, 3.6, .2, 'steel', 'glass-mint', 1), 'deep-green': (2.1, .96, .1, 3.8, .12, 'glass-green', 'glass-green', 0), 'narrow': (3.3, .3, 1.0, 3.2, .35, 'maroon', 'glass-dark', 0), 'cut': (4.2, .86, .4, 3.4, .5, 'maroon', 'glass-dark', 1),
})
facade.OWN += ('louvre', 'mint-wall', 'deep-green')
tone.apply()
plain = facade.Edge.hole


def framed(self, u0, u1, z0, z1, d, wall, glass, bars, low=0):
    """Windows near eye level get a real casing standing proud of the glass and a sill that throws a shadow."""
    plain(self, u0, u1, z0, z1, d, wall, glass, bars, low)
    if z0 > (9 if facade.GROUND is None else 17) or wall == 'frame' or u1 - u0 < .6: return
    k, w, e = self.kit, .08, d - .07; m = 'frame' if wall in ('white', 'pearl', 'cream', 'grey-panel') else 'pearl'
    for a, b, p, q in ((u0, u1, z0, z0 + w), (u0, u1, z1 - w, z1), (u0, u0 + w, z0 + w, z1 - w), (u1 - w, u1, z0 + w, z1 - w)): self.pane(a, b, p, q, m, e)
    if z0 > .7 and z1 - z0 < 2.4:
        f = lambda u, z, o: self.at(u, z, -o); a, b, z = u0 - .06, u1 + .06, z0 - .07
        k.face([f(a, z, .07), f(b, z, .07), f(b, z0, .07), f(a, z0, .07)], 'granite'); k.face([f(a, z0, .07), f(b, z0, .07), f(b, z0 + .01, -.1), f(a, z0 + .01, -.1)], 'granite')


facade.Edge.hole = framed


def fill(k, shape, z, mat, up=True):
    """Level polygon with holes. z may be a number or a function of x, y."""
    high = z if callable(z) else lambda x, y: z
    for g in parts(shape):
        if g.geom_type != 'Polygon' or g.area < .05: continue
        rings = [[(p[0], p[1], 0) for p in r.coords[:-1]] for r in (g.exterior, *g.interiors) if len(r.coords) > 3]
        pts = [p for r in rings for p in r]
        for tri in tessellate_polygon(rings):
            a, b, c = (pts[i] for i in tri); turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            if abs(turn) < 1e-6: continue
            k.face([(p[0], p[1], high(p[0], p[1])) for p in ((a, b, c) if (turn > 0) == up else (c, b, a))], mat)


def rim(k, shape, z0, z1, mat):
    """Outer and inner walls round a polygon with holes."""
    for g in parts(shape):
        if g.geom_type != 'Polygon' or g.area < .05: continue
        for r, ccw in [(g.exterior, True)] + [(i, False) for i in g.interiors]:
            pts = [p[:2] for p in r.coords[:-1]]; pts = pts if r.is_ccw == ccw else pts[::-1]
            for a, b in zip(pts, pts[1:] + pts[:1]): k.face([(*a, z0), (*b, z0), (*b, z1), (*a, z1)], mat)


def slab(k, shape, z0, z1, mat, top=None, under=False):
    rim(k, shape, z0, z1, mat); fill(k, shape, z1, top or mat)
    if under: fill(k, shape, z0, mat, False)


def beam(k, p, q, w, h, mat):
    """Box between two points in space; w across, h up; p and q are on its centre line."""
    dx, dy, dz = (q[i] - p[i] for i in range(3)); flat = math.hypot(dx, dy); long = math.sqrt(flat * flat + dz * dz)
    if long < 1e-6: return
    s = (-dy / flat, dx / flat, 0) if flat > 1e-6 else (1, 0, 0)
    u = (s[1] * dz / long - 0, -s[0] * dz / long, (s[0] * dy - s[1] * dx) / long); u = u if u[2] >= 0 else tuple(-c for c in u)
    if flat < 1e-6: u = (0, 1, 0)
    at = lambda o, a, b: tuple(o[i] + s[i] * a * w / 2 + u[i] * b * h / 2 for i in range(3))
    a, b = ([at(o, *c) for c in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for o in (p, q))
    mid = [(p[i] + q[i]) / 2 for i in range(3)]
    for f in [[a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]] for i in range(4)] + [a, b]:
        n = np.cross(np.subtract(f[1], f[0]), np.subtract(f[2], f[0])); c = np.mean(f, 0) - mid
        k.face(f if np.dot(n, c) > 0 else f[::-1], mat)


def stretch(pts, gap):
    """Even points (x, y, z) with unit tangent along a line given as points with heights."""
    line = LineString([p[:2] for p in pts]); at = [line.project(Point(p[:2])) for p in pts]; n = max(1, round(line.length / gap)); out = []
    for i in range(n + 1):
        s = line.length * i / n; p, a, b = line.interpolate(s), line.interpolate(max(0, s - 1)), line.interpolate(min(line.length, s + 1)); d = max(a.distance(b), 1e-6)
        out.append((p.x, p.y, float(np.interp(s, at, [q[2] if len(q) > 2 else 0 for q in pts])), (b.x - a.x) / d, (b.y - a.y) / d, s))
    return out


@lru_cache(None)
def glyphs(word, size, depth):
    """Triangles of a raised word lying in its own plane; each word is built once."""
    path = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
    c = bpy.data.curves.new(word, 'FONT'); c.font = bpy.data.fonts.load(path, check_existing=True)
    flat = depth <= .03      # small signs are painted, not raised: a third of the triangles
    c.body, c.size, c.extrude, c.align_x, c.resolution_u = word, size, 0 if flat else depth, 'CENTER', 1
    o = bpy.data.objects.new(word, c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    faces = [[(*m.vertices[i].co[:2], depth if flat else m.vertices[i].co.z) for i in f.vertices] for f in m.polygons if f.normal.z > -.5]       # nobody sees the back
    bpy.data.objects.remove(o); return faces


def letters(k, word, x, y, z, size, mat, turn, depth=.05):
    """Raised letters centred at x, y whose face looks along the angle `turn`."""
    tx, ty = math.cos(turn), math.sin(turn)
    for f in glyphs(word, size, depth): k.face([(x - a * ty + c * tx, y + a * tx + c * ty, z + b) for a, b, c in f], mat)
