"""Street surfaces with real kerbs, lane lines and crossings; bridges where the bank falls away; raised roads."""
import math
import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapes import Kit
from skins import beam, fill, rim, slab, stretch
from town import AVENUES, CITY, CLIMB, flat, parts, runs

TOP, WALK = CITY + .04, CITY + .17
CROSSINGS = [((96, 163), .34, 29), ((160, 187), .34, 29), ((-170, 64), .4, 29), ((-52, 111.5), .38, 29), ((127, 420), 1.571, 29), ((93, -425), 1.55, 28), ((104, -212), 1.51, 28)]


def surfaces(town, land):
    k = Kit()
    fill(k, town.road, TOP, 'asphalt')
    slab(k, town.walk, CITY - .5, WALK, 'kerb', 'paving')
    slab(k, town.islands, CITY - .5, WALK + .15, 'kerb', 'lawn')
    k.bake('island-streets')
    b = Kit()
    for g in town.bridges:                                    # slab, edge beams, railings, piers in the channel
        g = g.simplify(.3); fill(b, g, CITY - .9, 'concrete', False); edge = LineString(g.exterior.coords)
        rim(b, g, CITY - .9, TOP, 'concrete'); fill(b, g, TOP + .005, 'asphalt')
        for s in parts(edge.difference(town.road.buffer(-.6)).difference(town.keep.buffer(-1))):
            if s.geom_type != 'LineString' or s.length < 4: continue
            q = stretch(s.coords, 2.2)
            for p in q[::2]: b.box(p[0], p[1], TOP, .12, .12, 1.12, 'rail-green')
            for p, r in zip(q, q[1:]):
                beam(b, (p[0], p[1], TOP + 1.12), (r[0], r[1], TOP + 1.12), .12, .1, 'rail-green'); beam(b, (p[0], p[1], TOP + .5), (r[0], r[1], TOP + .5), .05, .5, 'glass-mint')
        for w in parts(g.intersection(town.water)):           # one row of piers down the middle of the channel
            for dx in (-6, 0, 6):
                p = Point(w.centroid.x + dx, w.centroid.y)
                if w.area > 60 and g.buffer(-1.5).contains(p): b.drum(p.x, p.y, -3.5, .7, .7, CITY + 2.7, 'concrete', 12)
    b.bake('island-bridges')


def crossing(k, p, u, wide, z=TOP + .03, long=3.4):
    """Zebra bars; u points along the road, wide is its width."""
    for i in np.arange(-wide / 2 + .5, wide / 2 - .3, 1.0):
        c = p[0] - u[1] * i, p[1] + u[0] * i
        k.face([(c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b, z) for a, b in ((-long / 2, -.24), (long / 2, -.24), (long / 2, .24), (-long / 2, .24))], 'mark-white')


def strokes(k, pts, off, clear, mat='mark-white', wide=.15, on=0, gap=0, lift=TOP - CITY + .03):
    """One painted line at a distance beside the centre line; dashes when `on` is given."""
    q = stretch(pts, on or 5); step = round((on + gap) / on) if on else 1
    side = [(x - ty * off, y + tx * off, CITY + z + lift, -ty * wide / 2, tx * wide / 2) for x, y, z, tx, ty, _ in q]
    for i, (a, b) in enumerate(zip(side, side[1:])):
        if i % step or clear and clear.intersects(LineString([a[:2], b[:2]])): continue
        k.face([(a[0] - a[3], a[1] - a[4], a[2]), (b[0] - b[3], b[1] - b[4], b[2]), (b[0] + b[3], b[1] + b[4], b[2]), (a[0] + a[3], a[1] + a[4], a[2])], mat)


def lines(town):
    k, lanes = Kit(), {n: unary_union([flat(r).buffer(w / 2 + 1) for low, r in runs(p) if low] or [Point(0, 9999)]) for n, (w, p) in AVENUES.items()}
    side = unary_union([w['line'].buffer(w['width'] / 2 + 1) for w in town.lanes if w['kind'] != 'service'])
    for n, (w, p) in AVENUES.items():
        others = unary_union([g for m, g in lanes.items() if m != n and not ('yonggu' in n and 'side' in m)] + [town.hills.buffer(-9)])
        for low, r in runs(p):
            stop = unary_union([others, side.difference(lanes[n].buffer(-w / 2 + 2))]) if low else None
            count = max(1, round((w / 2 - 1.2) / 3.5)); each = (w / 2 - 1.1) / count
            for s in (-1, 1):
                strokes(k, r, s * (w / 2 - .5), stop)
                if n == 'motorway': strokes(k, r, s * .9, stop, 'mark-yellow')
                elif w > 12: strokes(k, r, s * .16, others if low else None, 'mark-yellow')
                for i in range(1, count): strokes(k, r, s * i * each, others if low else None, on=3, gap=6)
            if w < 12: strokes(k, r, 0, stop, on=3, gap=6)
    main = unary_union(list(lanes.values()))
    for w in town.lanes:
        if w['width'] > 7.5: strokes(k, list(w['line'].coords), 0, unary_union([main, Point(303, -91).buffer(20)]), 'mark-yellow', on=3, gap=3)
        if w['width'] < 7 or w['line'].length < 25: continue
        for line in (w['line'], w['line'].reverse()):         # a crossing where a side street meets a main road
            if main.distance(Point(line.coords[0])) > 6: continue
            for s in np.arange(1, min(30, line.length - 4), 1):
                p = line.interpolate(s)
                if main.distance(p) > 3.4: q = line.interpolate(s + 1); crossing(k, (p.x, p.y), (q.x - p.x, q.y - p.y), w['width'] - 1); break
    for p, u, wide in CROSSINGS: crossing(k, p, (math.cos(u), math.sin(u)), wide)
    for c in ((228, -441), (373, -442)):                      # scramble crossings by the cafe street
        for t in (.785, 2.356): crossing(k, c, (math.cos(t), math.sin(t)), 3.6, long=18)
    k.bake('marks')
