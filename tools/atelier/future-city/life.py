"""Where the small things go: car parks that fit, the station square, lamps, stops, people, traffic for the stills."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.prepared import prep
import gear
import sports
from homes import rect
from mass import Frame
from shapes import Kit
from skins import beam, fill, slab
from town import AVENUES, CITY, VILLAGE, flat, parts, runs

SQUARE = box(9, -46, 100, -7)                       # station square, kept clear in the middle: arrival spot
WALK = CITY + .17
LOTS = [(-191, -292, -141, -214), (-283, 214, -256, 344), (392, -533, 498, -462), (-94, 505, -46, 538), (-330 + 14, -470, -262, -372), (150, -12, 214, 6)]


def sources(): return {**{f'car{i}': gear.car(m).bake(f'mover-car-{i}') for i, m in enumerate(('car-white', 'car-dark', 'cloth-b', 'steel', 'cloth-a', 'cloth-c'))}, 'bus': gear.bus().bake('mover-bus'), 'pod': gear.pod().bake('mover-pod'), 'drone': gear.drone().bake('mover-drone'), 'lamp': gear.lamp().bake('lamp-road'), 'glim': gear.garden_lamp().bake('lamp-garden'), 'bench': gear.bench().bake('road-bench'), 'stop': gear.shelter().bake('road-shelter'), **{f'who{i}': gear.person(i).bake(f'person-{i}') for i in range(4)}}


def car_parks(town, put, src):
    """Mapped open ground first, then one car park beside each apartment slab wherever a whole one fits."""
    k, rng, taken = Kit(), Random(8), []; cars = [src[f'car{i}'] for i in range(6)]; heart = unary_union([town.isle.buffer(-14)])
    block = unary_union([town.road.buffer(3.6), town.solid.buffer(2.6), town.water.buffer(24), town.hills.buffer(4), town.yard.buffer(12), town.station.buffer(3), VILLAGE.buffer(15), SQUARE] + sports.FIELDS + [flat(r).buffer(AVENUES[n][0] / 2 + 2) for n, d in town.decks.items() for r in d]); report = []

    def drive(shape):
        """Straight 6 m way in from the nearest street."""
        near = town.road.boundary.intersection(shape.buffer(45)); best = None
        for g in parts(near):
            if g.geom_type != 'LineString': continue
            for s in np.arange(0, g.length, 3):
                p = g.interpolate(s); q = shape.exterior.interpolate(shape.exterior.project(p)); d = p.distance(q)
                if 3 < d < (best[0] if best else 45):
                    way = LineString([p, q])
                    if not way.buffer(3.2, cap_style='flat').intersects(town.solid): best = (d, way)
        if best:
            a, b = best[1].coords; t = (b[0] - a[0]) / best[0], (b[1] - a[1]) / best[0]; way = LineString([(a[0] - t[0] * .8, a[1] - t[1] * .8), (b[0] + t[0] * 1.5, b[1] + t[1] * 1.5)]).buffer(3, cap_style='flat'); fill(k, way, CITY + .19, 'asphalt'); taken.append(way); return True
        return False

    def add(f, long, wide, cover=False):
        g = Polygon(f.rect(0, long, 0, wide))
        if g.intersection(block).area > .5 or not heart.contains(g) or any(g.buffer(2).intersects(t) for t in taken): return False
        if not drive(g): return False
        taken.append(g); gear.lot(k, f, long, wide, put, cars, rng, cover=cover); report.append((round(g.centroid.x), round(g.centroid.y), int((long - 1) / 2.5) * (2 * int(wide // 16) or 1))); return True
    for x0, y0, x1, y1 in LOTS:
        free = max((p for p in parts(box(x0, y0, x1, y1).difference(block)) if p.geom_type == 'Polygon'), key=lambda p: p.area, default=None)
        if free is None: continue
        a, b, c, d = free.bounds; up = d - b > c - a
        for shrink in np.arange(0, .7, .05):
            w, h = (c - a) * (1 - shrink * (not up)), (d - b) * (1 - shrink * up); f = Frame((a + w, b), (a + w, b + h)) if up else Frame((a, b), (a + w, b))
            if add(f, h if up else w, w if up else h, True): break
    for b in town.buildings:
        o = Polygon(b['ring']); tall = (b['floors'] or 0) >= 9
        if not tall or o.area > 1500: continue
        x, y, long, deep, t = rect(o); c, s = math.cos(t), math.sin(t); done = False
        for side in (-1, 1):
            for wide, gap, part in [(w, g, p) for w in (16, 11) for g in (4.5, 7, 10, 14) for p in (1, .8, .6, .45)]:
                    if done: break
                    L, v = long * part, side * (deep / 2 + gap + (0 if side > 0 else wide)); u = -L / 2; f = Frame((x + u * c - v * s, y + u * s + v * c), (x + (u + L) * c - v * s, y + (u + L) * s + v * c)); done = L > 11 and add(f, L, wide)
            done = False
    k.bake('road-parking'); return taken, report


def square(town, land, put, src, plants):
    k = Kit(); shape = SQUARE.difference(town.road.buffer(3.4)).difference(town.solid.buffer(.4)).difference(town.water.buffer(23.5)); slab(k, shape, CITY - .6, WALK, 'kerb', 'paving-grid'); inner = shape.buffer(-3)
    for r in (15, 10.5): fill(k, Point(50, -26).buffer(r, 40).difference(Point(50, -26).buffer(r - .5, 40)), WALK + .02, 'glow-mint' if r < 11 else 'paving-warm')
    for x in range(20, 98, 9):
        for y in (-41.5, -11.5):
            if inner.contains(Point(x, y).buffer(1.6)): k.prism([(x - 1.4, y - 1.4), (x + 1.4, y - 1.4), (x + 1.4, y + 1.4), (x - 1.4, y + 1.4)], WALK - .2, WALK + .45, 'granite', 'lawn'); put(plants['oak'], x, y, WALK + .42, x, .8); inner.contains(Point(x + 4.5, y)) and put(src['bench'], x + 4.5, y, WALK, 0 if y > -20 else math.pi)
    for x in (30, 70):
        for y in (-38, -15): put(src['glim'], x, y, WALK)
    k.bake('road-station-square'); return shape


def shade(town): return unary_union([flat(r).buffer(AVENUES[n][0] / 2 + 1.5) for n, d in town.decks.items() for r in d] + [town.rail.buffer(10), town.station.buffer(3)])


def verge(town, taken):
    """Pavement strip where a lamp or a tree may stand."""
    from streets import CROSSINGS
    cross = [LineString([(p[0] - math.sin(u) * w * .75, p[1] + math.cos(u) * w * .75), (p[0] + math.sin(u) * w * .75, p[1] - math.cos(u) * w * .75)]).buffer(3.2) for p, u, w in CROSSINGS]
    return town.walk.buffer(.05).difference(unary_union([town.solid.buffer(1.7), town.road.buffer(.6), *[w['line'].buffer(w['width'] / 2 + 2.2) for w in town.lanes], town.water.buffer(8), shade(town), *[t.buffer(1) for t in taken], *cross, Point(228, -441).buffer(13), Point(373, -442).buffer(13)]))


def furnish(town, land, put, src, free, plaza):
    """Lamps every 32 m, benches and garden lamps by the water, bus stops, neighbours."""
    from props import avenue
    clear, rng, lit = prep(free.difference(town.road.buffer(.5))), Random(12), []
    for name, (w, pts) in AVENUES.items():
        for low, r in runs(pts):
            if name in ('motorway', 'flyover', 'ramp') and low: continue
            line = flat(r)
            for s in (-1, 1):
                off = w / 2 + .9 if low else w / 2 - .55
                for x, y, t in avenue(line, s * off, 32, 10 + 16 * (s > 0)):
                    if low and not clear.contains(Point(x, y)): continue
                    if not low:
                        if town.hills.buffer(-3).contains(Point(x, y)): continue
                        d = line.project(Point(x, y)); at = [line.project(Point(p[:2])) for p in r]; z = CITY + float(np.interp(d, at, [p[2] for p in r]))
                    else: z = WALK
                    if z < CITY + 2 and town.road.contains(Point(x, y)) or low and not town.walk.contains(Point(x, y)): continue
                    put(src['lamp'], x, y, z, t if s > 0 else t + math.pi); lit.append(Point(x, y))
    for lane in town.lanes:
        if lane['line'].length > 30:
            for x, y, t in avenue(lane['line'], -(lane['width'] / 2 + .8), 30, 14):
                p = Point(x, y)
                if clear.contains(p) and all(p.distance(q) > 14 for q in lit): put(src['lamp' if lane['width'] > 6.9 else 'glim'], x, y, WALK, t + math.pi); lit.append(p)
    ring = town.water.buffer(13).exterior if town.water.geom_type == 'Polygon' else unary_union([p.exterior for p in parts(town.water.buffer(13))]); away = prep(unary_union([town.road.buffer(3), town.solid.buffer(3), shade(town), town.yard.buffer(14)]))
    for g in parts(ring):
        for i, s in enumerate(np.arange(5, g.length, 24)):
            p, q = g.interpolate(s), g.interpolate(s + 1); z = land.at(p.x, p.y)
            if away.contains(p) or not .9 < z < 4 or not town.isle.contains(p): continue
            put(src['bench' if i % 2 else 'glim'], p.x, p.y, z - .02, math.atan2(q.y - p.y, q.x - p.x))
    who = lambda x, y, z, t=None: put(src[f'who{rng.randrange(4)}'], x, y, z, rng.uniform(0, 6.28) if t is None else t)
    from station import F, FLOOR
    for u, v in ((30, 5.2), (36, 8.6), (60, 5.4), (75, 9.4), (102, 5.3), (103.2, 5.6), (128, 9.3), (146, 5.2), (170, 9.2), (52, -5.3), (88, -9.3), (118, -5.5), (133, -9.2), (164, -5.4), (182, -9.4)): who(*F.at(u, v), FLOOR)
    for x, y in ((34, -20), (35.3, -20.4), (66, -34), (24, -30), (80, -16), (81, -17.2)):
        if plaza.contains(Point(x, y)): who(x, y, WALK)
    for x, y in ((231.2, -270), (232.6, -271.4), (230.4, -288), (233.5, -306), (232.4, -307), (231, -330), (233.8, -352), (230.6, -371)): who(x, y, WALK + .02)
    spots = [p for p in parts(free.buffer(-1.0)) if p.geom_type == 'Polygon' and p.area > 30]
    for i in range(70):
        g = spots[rng.randrange(len(spots))]; p = g.exterior.interpolate(rng.random(), True)
        if clear.contains(p) and all(p.distance(q) > 1 for q in lit): who(p.x, p.y, WALK)
    return lit
