"""Lamps, benches, planters, snack carts, visitors, balloons: what makes a plaza read at eye level."""
import math
from random import Random
import bpy
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
from form import Kit, beam, lathe, tube
from groundmap import SQUARE, STREET, ZOO, wide

def lamp():
    k = Kit(); lathe(k, 0, 0, -.4, [(.2, 0), (.2, .7), (.09, .85), (.07, 3.9), (.16, 4)], 'green-rail', 8); beam(k, (-.6, 0, 3.75), (.6, 0, 3.75), .06, .06, 'gold', True); return k


def globes():
    """Hang on the lamp post; same origin."""
    k = Kit(); [lathe(k, x, 0, z, [(0, 0), (.17, .1), (.2, .22), (.12, .36), (0, .42)], 'lamp', 8) for x, z in ((-.6, 3.78), (.6, 3.78), (0, 4.02))]; return k


def bench():
    k = Kit(); [k.box(0, y, .43, 1.7, .14, .05, 'timber') for y in (-.17, 0, .17)]; [k.box(0, .3, z, 1.7, .05, .13, 'timber') for z in (.62, .8)]
    for x in (-.7, .7): k.box(x, 0, -.2, .08, .5, .63, 'frame'); k.box(x, .3, 0, .07, .07, .92, 'frame')
    return k


def planter():
    k = Kit(); lathe(k, 0, 0, -.3, [(1.5, 0), (1.5, .85), (1.3, .85), (1.3, .7)], 'cast-rock', 14); lathe(k, 0, 0, .4, [(1.32, 0), (0, .02)], 'soil-dark', 14)
    for i in range(9):
        r = .86 if i else 0; a = i * math.tau / 8; x, y, t = r * math.cos(a), r * math.sin(a), ('rose-red', 'rose-pink', 'bloom-yellow')[i % 3]; lathe(k, x, y, .38, [(.3, 0), (.38, .22), (.26, .5), (0, .6)], ('hedge', 'hedge-light')[i % 2], 7, a)
        for d in (.5, 2.6, 4.7): lathe(k, x + .24 * math.cos(a + d), y + .24 * math.sin(a + d), .72, [(.05, 0), (.15, .08), (0, .18)], t, 5)
    return k


def stall(tone):
    """Snack cart with a striped awning."""
    k = Kit(); k.box(0, 0, .35, 2.4, 1.3, .85, tone); k.box(0, 0, 1.2, 2.5, 1.4, .07, 'cream'); k.box(0, 0, -.2, 1.6, .9, .56, 'frame')
    for x in (-1.1, 1.1): [k.box(x, y, 1.2, .07, .07, 1.2, 'ivory') for y in (-.6, .6)]; tube(k, [(x * .75, -.76, .34), (x * .75, -.62, .34)], .34, 'frame', 10)
    for i in range(6):
        x = -1.5 + i * .5; q = [(x, -1.1, 2.3), (x + .5, -1.1, 2.3), (x + .5, 0, 2.75), (x, 0, 2.75)]
        for r in (q, [(-u, -v, w) for u, v, w in q]): k.face(r, 'ivory' if i % 2 else tone); k.face([(u, v, w - .04) for u, v, w in r[::-1]], 'cream')
    return k


def hull(names, land, grow=.02):
    """Footprints, below head height, of the parts really built."""
    bpy.context.view_layer.update(); hulls = []
    for o in bpy.context.scene.objects:
        if not o.name.startswith(names) or o.name.startswith('campus-ground'): continue
        w = o.matrix_world; vs = [w @ v.co for v in o.data.vertices]
        for p in o.data.polygons:
            q = [vs[i] for i in p.vertices]; c = w @ p.center; g = land.at(c.x, c.y)
            if min(v.z for v in q) < g + 3.4 and max(v.z for v in q) > g + .05: hulls.append((Polygon if len(q) > 2 and abs(p.normal.z) > .2 else LineString)([(v.x, v.y) for v in q]).buffer(grow, 2))
    return [h for h in hulls if h.is_valid]


def free(park):
    """Where loose things must not stand."""
    solid = [Polygon(b).buffer(1.4) for b in park.data['buildings']] + [Polygon(r).buffer(1) for r in park.data['ponds']]
    return unary_union(solid + hull(('place-', 'ride-', 'campus-', 'water-', 'spin-', 'wheel-', 'swing-', 'truck', 'animal', 'ferry'), park.land, .9))


def dressing(park):
    land, data, rng = park.land, park.data, Random(17); solid = park.solid = free(park); shut = prep(solid)
    post, glow, seat, tub = lamp().bake('lamp-post'), globes().bake('lamp'), bench().bake('bench'), planter().bake('planter'); carts = [stall(m).bake('stall-' + m) for m in ('red', 'cyan', 'yellow')]
    lanes = [(LineString(w['line']), wide(w) / 2) for w in data['ways']]; ok = lambda x, y, r=.4: not shut.intersects(Point(x, y).buffer(r)) and land.campus.contains(Point(x, y)); lit = []
    for w, (g, half) in zip(data['ways'], lanes):
        if w['kind'] not in ('pedestrian', 'footway'): continue
        big = half > 3
        for n, d in enumerate(np.arange(4, g.length, 13 if big else 24)):
            p, q = g.interpolate(d), g.interpolate(min(g.length, d + .5)); a = math.atan2(q.y - p.y, q.x - p.x); side = 1 if n % 2 else -1; x, y = p.x - math.sin(a) * side * (half + .5), p.y + math.cos(a) * side * (half + .5)
            if not ok(x, y) or any(math.hypot(x - u, y - v) < 9 for u, v in lit) or any(o.distance(Point(x, y)) < h for o, h in lanes if o is not g): continue
            if n % 2 == 0: park.put(post, x, y, None, a); park.put(glow, x, y, None, a); lit.append((x, y))
            elif big: park.put(seat, x, y, None, a + (0 if side > 0 else math.pi)); lit.append((x, y))
    for zone, tubs in ((STREET, 12), (SQUARE, 12), (ZOO, 16)):
        x0, y0, x1, y1 = zone.bounds; inner = zone.buffer(-1)
        for _ in range(4000):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            if not tubs or not inner.contains(Point(x, y)) or not ok(x, y, 2.6): continue
            tubs -= 1; park.put(tub if rng.random() < .72 else carts[tubs % 3], x, y, None, rng.uniform(0, 6.28)); lit.append((x, y))
