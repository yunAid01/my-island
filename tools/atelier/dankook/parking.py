"""Car parks: mapped outlines filled with real 2.5 x 5 m bays, 6 m aisles, wheel stops, accessible bays and cars."""
import math
from random import Random
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from mass import Frame
from paint import width
from roads import strip
from shapes import Kit, ccw

BAY, DEEP, AISLE = 2.5, 5.0, 6.0


def hall(data):
    r = ccw([tuple(p) for p in next(b for b in data['buildings'] if (b['name'] or '').startswith('범정관'))['ring']]); return Frame(r[7], r[8])


def apron(data):
    """The wide asphalt forecourt of 범정관 between its door and the two rows of bays (drone film, 0:37)."""
    return Polygon(hall(data).rect(2, 82, -19.6, 0))


def lots(data): return [Polygon(r) for r in data['parking']]


def rows(poly, roads):
    """[(frame, v, facing)]: rows of bays across the lot; every row touches an aisle."""
    q = list(poly.minimum_rotated_rectangle.exterior.coords)[:4]; q = q if math.dist(q[0], q[1]) >= math.dist(q[1], q[2]) else q[1:] + q[:1]
    q = ccw(q); f = Frame(q[0], q[1]); wide = math.dist(q[1], q[2])
    if wide < 11:                       # one row, backed away from the road it opens to
        near = roads.distance(Point(f.at(f.long / 2, 0))) < roads.distance(Point(f.at(f.long / 2, wide))); return f, [(max(0, wide - DEEP), 1) if near else (0, -1)]
    out, v = [], 0
    while v + DEEP <= wide + .3:
        if v + DEEP + AISLE <= wide + .6: out.append((v, -1))
        v += DEEP + AISLE
        if v + DEEP <= wide + .3: out.append((min(v, wide - DEEP), 1))
        v += DEEP
    return f, out


def fill(k, land, f, u0, u1, v, mat, up=.035, deep=DEEP):
    n = 3
    for i in range(n):
        ring = f.rect(u0, u1, v + deep * i / n, v + deep * (i + 1) / n); k.face([(*p, land.at(*p) + up) for p in ring], mat)


def bays(data, land):
    """Returns the painted kit and the parked cars [(x, y, heading)]."""
    k, cars, rng, count = Kit(), [], Random(2007), 0
    drive = [LineString(w['line']).buffer(width(w) / 2) for w in data['ways'] if w['kind'] in ('service', 'secondary', 'residential')]
    walls = unary_union([Polygon(b['ring']).buffer(.6) for b in data['buildings']]); roads = unary_union(drive)
    plans = []
    for poly in lots(data):
        f, rs = rows(poly, roads); plans += [(f, v, face, 0, f.long, poly.buffer(.5), 2 if i == 0 else 0) for i, (v, face) in enumerate(rs)]
    h = hall(data); far = Polygon(h.rect(-50, 150, -40, 40))
    plans += [(h, -19.4, -1, 8.6, 26.2, far, -3), (h, -19.4, -1, 58.4, 81, far, 0)]     # 범정관: accessible bays left of the stair, nine cars right
    for f, v, face, u0, u1, inside, blue in plans:
        n = int((u1 - u0 + .05) / BAY); used = []
        for i in range(n):
            a = u0 + (u1 - u0 - n * BAY) / 2 + i * BAY; spot = Polygon(f.rect(a, a + BAY, v, v + DEEP))
            if not inside.contains(spot) or spot.intersects(walls) or spot.intersection(roads).area > .5: continue
            used.append(a)
        for i, a in enumerate(used):
            count += 1; special = i < blue or blue < 0 and i >= len(used) + blue
            if special: fill(k, land, f, a, a + BAY, v, 'bay-blue')
            for u in (a, a + BAY): strip(k, land, LineString([f.at(u, v), f.at(u, v + DEEP)]), .05, 'line-white', .05)
            back = v + .35 if face < 0 else v + DEEP - .35; x, y = f.at(a + BAY / 2, back)
            strip(k, land, LineString([f.at(a, v if face < 0 else v + DEEP), f.at(a + BAY, v if face < 0 else v + DEEP)]), .05, 'line-white', .05)
            k.box(x, y, land.at(x, y) - .1, 1.7, .14, .2, 'concrete', f.turn)
            if not special and rng.random() < .62: cars.append((*f.at(a + BAY / 2 + rng.uniform(-.12, .12), v + DEEP / 2 + face * .05), f.turn + (math.pi / 2 if rng.random() < .75 else -math.pi / 2) * -face))
    return k, cars, count
