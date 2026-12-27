"""Lost valley and safari yards: animals on the survey's loops, rope fences, rock kopjes, safari trucks, bridges."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
import animals
from form import Kit, beam, lathe
from props import blob

HERDS = ((animals.elephant, 7, (330, -290), 26, 1), (animals.giraffe, 7, (395, -312), 24, 1.05), (animals.zebra, 9, (375, -190), 22, 1.05), (animals.flamingo, 22, (345, -218), 16, 1.15), (animals.rhino, 5, (430, -325), 18, 1.05), (animals.deer, 8, (300, -180), 18, .95),
         (animals.lion, 9, (560, -250), 26, 1.15), (animals.tiger, 7, (625, -300), 22, 1.15), (animals.bear, 9, (500, -325), 22, 1.05), (animals.zebra, 6, (700, -325), 20, 1.05), (animals.giraffe, 4, (680, -245), 18, 1.05), (animals.elephant, 3, (470, -350), 14, .95), (animals.deer, 6, (190, -130), 12, .8), (animals.flamingo, 9, (215, -30), 12, 1.1))


def truck():
    """Open safari truck with a striped canopy; nose towards -y."""
    k = Kit(); k.box(0, 0, .6, 2.3, 6.4, .5, 'giraffe-spot'); k.box(0, .7, 1.1, 2.3, 4.8, .7, 'giraffe'); k.box(0, -2.4, 1.1, 2.2, 1.5, .8, 'giraffe'); k.box(0, -1.62, 1.9, 2.1, .1, .8, 'glass-light'); k.box(0, .4, 3.05, 2.5, 5, .12, 'cream')
    for x in (-1.1, 1.1):
        for y in (-1.7, .6, 2.9): k.box(x, y, 1.7, .1, .1, 1.4, 'timber-dark')
        for y in (-2.2, 2): k.box(x, y, 0, .4, 1.1, 1.1, 'black')
    for y in (-.6, .6, 1.8):
        for x in (-.6, .6): lathe(k, x, y, 1.7, [(.22, 0), (.18, .55)], 'sky' if x > 0 else 'rose', 6); lathe(k, x, y, 2.2, [(.1, 0), (.17, .16), (0, .34)], 'skin', 6)
    return k


def valley(park):
    land, rng = park.land, Random(21)
    roads = [LineString(w['line']) for w in park.data['ways'] if LineString(w['line']).centroid.x > 160 and w['kind'] in ('service', 'pedestrian', 'footway')]
    solid = unary_union([Polygon(b).buffer(3) for b in park.data['buildings']] + [g.buffer(5.5) for g in roads] + [Polygon(r).buffer(1.5) for r in park.data['ponds']]); water = unary_union([Polygon(r) for r in park.data['ponds']]); isle = land.campus.buffer(-8)
    for make, count, (cx, cy), spread, size in HERDS:
        name = 'animal-' + make.__name__; wader = make is animals.flamingo and cx > 300; done = 0
        for _ in range(900):
            if done == count: break
            a, r = rng.uniform(0, math.tau), spread * math.sqrt(rng.random()); x, y = cx + r * math.cos(a), cy + r * math.sin(a) * .7; p = Point(x, y)
            if wader and not (water.contains(p) and water.exterior.distance(p) < 2.2 if water.geom_type == 'Polygon' else water.contains(p) and water.boundary.distance(p) < 2.2) or not wader and solid.contains(p) or not isle.contains(p): continue
            park.put(park.keep(name, make), x, y, None, rng.uniform(0, math.tau), size * rng.uniform(.85, 1.12)); done += 1
            if not wader: solid = solid.union(p.buffer(2.2))
    k = Kit()
    for g in roads:                                          # low rope fence along the drive
        if g.centroid.x < 300: continue
        for side in (-4.6, 4.6):
            s = g.offset_curve(side)
            for q in getattr(s, 'geoms', [s]):
                old = None
                for d in np.arange(0, q.length, 5.5):
                    p = q.interpolate(d); bad = any(o is not g and o.distance(p) < 4.2 for o in roads) or water.contains(p) or any(Polygon(b).distance(p) < 1 for b in park.data['buildings'] if abs(b[0][0] - p.x) < 60)
                    if bad: old = None; continue
                    h = land.at(p.x, p.y); beam(k, (p.x, p.y, h - .3), (p.x, p.y, h + 1), .16, .16, 'timber', False); now = (p.x, p.y, h + .8)
                    if old: beam(k, old, now, .05, .05, 'timber-dark')
                    old = now
    k.bake('campus-valley-fence'); k = Kit()
    for x, y, s in ((560, -262, 3.4), (612, -296, 3), (505, -318, 3.2), (386, -300, 2.6), (436, -318, 2.8), (330, -300, 2.4), (690, -300, 3.2), (640, -340, 3)):
        if solid.contains(Point(x, y)): continue
        for i in range(4): blob(k, (x + math.cos(i * 1.7) * s * .8 * (i > 0), y + math.sin(i * 1.7) * s * .8 * (i > 0), land.at(x, y) + s * (.35 if i else .8)), s * (.75 if i else 1), 'cast-rock', rng, 9, 6, .8, .16)
    k.bake('place-valley-rocks'); lorry = truck().bake('truck-safari')
    for g, share in zip(sorted((r for r in roads if r.centroid.x > 380), key=lambda r: -r.length)[:5], (.2, .45, .3, .6, .5)):
        p, q = g.interpolate(share, True), g.interpolate(share + .01, True); park.put(lorry, p.x, p.y, None, math.atan2(q.y - p.y, q.x - p.x) + math.pi / 2)
    for ring, z in land.pools: k = Kit(); k.cap([tuple(p) for p in ring[:-1]], z, 'pond-green'); k.bake('water-pond')
