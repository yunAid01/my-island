"""Lost valley and safari yards: animals on the survey's loops, rope fences, rock kopjes, safari trucks, bridges."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
import animals
from form import Kit, beam, lathe
from props import blob

HERDS = ((animals.elephant, 7, (330, -290), 26, .95), (animals.giraffe, 7, (395, -312), 24, 1.05), (animals.zebra, 9, (375, -190), 22, .92), (animals.flamingo, 22, (345, -218), 16, .8), (animals.rhino, 5, (430, -325), 18, 1.05), (animals.deer, 8, (300, -180), 18, .7),
         (animals.lion, 9, (560, -250), 26, 1.02), (animals.tiger, 7, (625, -300), 22, 1.02), (animals.bear, 9, (500, -325), 22, .76), (animals.zebra, 6, (700, -325), 20, .92), (animals.giraffe, 4, (680, -245), 18, 1.05), (animals.elephant, 3, (470, -350), 14, .9), (animals.deer, 6, (190, -130), 12, .62), (animals.flamingo, 9, (215, -30), 12, .78))


def disc(k, x, y, z, r, side, mat, n=14, start=0., sweep=math.tau):
    """Upright round plate facing sideways: side 1 looks to +x, -1 to -x."""
    ring = [(x, y + r * math.cos(start + sweep * i / n), z + r * math.sin(start + sweep * i / n)) for i in range(n if sweep >= math.tau - 1e-6 else n + 1)]
    k.face(ring if side > 0 else ring[::-1], mat)


def tyre(k, x, y, r, side, wide=.34):
    """Road wheel on a sideways axle: rubber, a pale rim and a hub cap; it stands on z = 0."""
    n = 14; ring = [(y + r * math.cos(math.tau * i / n), r + r * math.sin(math.tau * i / n)) for i in range(n)]; lo, hi = x - wide / 2, x + wide / 2
    for (a, b), (c, d) in zip(ring, ring[1:] + ring[:1]): k.face([(lo, a, b), (hi, a, b), (hi, c, d), (lo, c, d)][::-1], 'black')
    for s, at in ((1, hi), (-1, lo)): disc(k, at, y, r, r, s, 'black', n)
    out = hi if side > 0 else lo
    disc(k, out + side * .012, y, r, r * .6, side, 'cream', n); disc(k, out + side * .024, y, r, r * .24, side, 'timber-dark', 8)


def truck():
    """Open safari truck with a striped canopy; nose towards -y."""
    k = Kit(); k.box(0, 0, .6, 2.3, 6.4, .5, 'giraffe-spot'); k.box(0, .7, 1.1, 2.3, 4.8, .7, 'giraffe'); k.box(0, -2.4, 1.1, 2.2, 1.5, .8, 'giraffe'); k.box(0, -1.62, 1.9, 2.1, .1, .8, 'glass-light')
    for i in range(5): k.box(0, -1.6 + i, 3.05, 2.5, 1, .12, 'cream' if i % 2 == 0 else 'giraffe-spot')            # canopy stripes
    for y in (-3.3, 3.28): k.box(0, y, .62, 2.36, .2, .26, 'timber-dark')                                             # bumpers
    k.box(0, -3.17, 1.22, 1.1, .06, .42, 'timber-dark')                                                               # grille
    for x in (-.82, .82): k.box(x, -3.18, 1.3, .3, .1, .3, 'cream')                                                    # head lamps
    for x in (-1.1, 1.1):
        side = 1 if x > 0 else -1
        for y in (-1.7, .6, 2.9): k.box(x, y, 1.7, .1, .1, 1.4, 'timber-dark')
        for y in (-2.2, 2): disc(k, side * 1.165, y, .56, .68, side, 'timber-dark', 12, 0, math.pi); tyre(k, side * 1.03, y, .52, side)
        k.box(side * 1.2, -.1, .5, .24, 2.2, .1, 'timber-dark')                                                         # step along the side
    for y in (-.6, .6, 1.8): k.box(0, y, 1.8, 1.9, .5, .08, 'timber'); k.box(0, y + .26, 1.88, 1.9, .08, .5, 'timber')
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
            park.put(park.keep(name, make), x, y, None, rng.uniform(0, math.tau), size * rng.uniform(.9, 1.06)); done += 1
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
