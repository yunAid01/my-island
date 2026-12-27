"""Car park by the entrance: the survey's lanes, 2.5 x 5 m bays on both sides of a 6.5 m aisle, wheel stops, real-size cars."""
import math
from random import Random
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
import form                                        # noqa: F401
import props, roads
from form import Kit

BAY, DEEP, AISLE = 2.5, 5., 6.5
CARS = ('ivory', 'red', 'sky', 'yellow', 'mint')


def lanes(data):
    """Straight drives that run beside each other north and east of the gate."""
    got = [LineString([w['line'][0], w['line'][-1]]) for w in data['ways'] if w['kind'] == 'service' and w['line'][0][0] > 45 and w['line'][0][1] > 170 and 15 < LineString(w['line']).length < 80 and LineString(w['line']).length < 1.02 * math.dist(w['line'][0], w['line'][-1])]
    return [g for g in got if any(g is not h and g.distance(h) < 22 for h in got)]


def bays(data):
    """(centre, heading, corner points) of every bay that stands free."""
    isle = prep(Polygon(data['isle']).buffer(-7)); rows, out = lanes(data), []; shut = unary_union([Polygon(b).buffer(1.5) for b in data['buildings']]); taken = []
    others = unary_union([LineString(w['line']).buffer(3.4) for w in data['ways']])
    for g in rows:
        (ax, ay), (bx, by) = g.coords; a = math.atan2(by - ay, bx - ax); u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
        for side in (-1, 1):
            for i in range(int((g.length - 3) / BAY)):
                P = lambda s, d: (ax + u[0] * s + v[0] * d * side, ay + u[1] * s + v[1] * d * side); s = 1.5 + i * BAY; d0 = AISLE / 2 + .15; q = [P(s, d0), P(s + BAY, d0), P(s + BAY, d0 + DEEP), P(s, d0 + DEEP)]; box = Polygon(q)
                if not isle.contains(box) or box.intersects(shut) or box.intersection(others).area > .3 or any(box.intersection(t).area > .2 for t in taken[-160:]): continue
                taken.append(box); out.append((P(s + BAY / 2, d0 + DEEP / 2), a + side * math.pi / 2, q))
    return out


def park_cars(park):
    land, rng = park.land, Random(12); k = Kit(); cars = []
    for m in CARS: c = props.car(m); cars.append(c.bake('parked-' + m))
    for (x, y), turn, q in park.data['bays']:
        for a, b in ((q[0], q[3]), (q[1], q[2])): roads.strip(k, land, LineString([a, b]), .06, 'ivory', .05, 2.5)
        m = [((q[2][i] + q[3][i]) / 2 * .88 + (q[0][i] + q[1][i]) / 2 * .12) for i in (0, 1)]; k.box(*m, land.at(*m) - .1, 1.7, .16, .22, 'yellow', turn + math.pi / 2)
        if rng.random() < .62: c, s = math.cos(turn), math.sin(turn); o = park.put(rng.choice(cars), x, y, None, turn + math.pi / 2); o.rotation_euler = (math.atan2(land.at(x - c * 2, y - s * 2) - land.at(x + c * 2, y + s * 2), 4), 0, turn + math.pi / 2)
    k.bake('road-bays'); print('bays', len(park.data['bays']))
