"""Planted trees: the avenue, the loops, and the thick belts beside Deulsaem-gil (all seen in the drone film)."""
from random import Random
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
from paint import AXIS, width
from parking import apron, lots
from props import avenue

ROADS = ('service', 'secondary', 'residential')


def belt(data, land):
    """Ground on both sides of the stair that is planted, not paved."""
    walls = unary_union([Polygon(b['ring']).buffer(3) for b in data['buildings']])
    lanes = unary_union([LineString(w['line']).buffer(width(w) / 2 + .8) for w in data['ways'] if w['kind'] != 'steps' and LineString(w['line']).distance(land.stair) < 40])
    open_yards = unary_union([Polygon(a['ring']).buffer(1) for a in data['areas'] if a['kind'] in ('plaza', 'pitch') or a['kind'] == 'pedestrian' and Point(-33, 87).distance(Polygon(a['ring'])) < 1])
    stair = LineString(land.stair)
    ends = Point(stair.coords[0]).buffer(16).union(Point(stair.coords[-1]).buffer(16)).union(LineString([(-184, 248), (-151, 215)]).buffer(16))
    return stair.buffer(22, cap_style='flat').difference(unary_union([stair.buffer(9), walls, lanes, open_yards, ends]))


def planted(data, land, gaon):
    out, rng = [], Random(219)
    loops = sorted((LineString(w['line']) for w in data['ways'] if w['kind'] == 'service'), key=lambda l: -l.length)
    cherry, ginkgo = [next(l for l in loops if l.intersects(Point(p).buffer(3))) for p in ((-246, 65), (-4, 286))]
    taken = prep(unary_union([Polygon(b['ring']).buffer(3.4) for b in data['buildings']] + [land.stair.buffer(8.6), *[g.buffer(1.4) for g in lots(data)], apron(data).buffer(.5), LineString([(-184, 248), (-151, 215)]).buffer(15)] + [LineString(w['line']).buffer(width(w) / 2 + 1.1) for w in data['ways'] if w['kind'] in ROADS]))
    for kind, line, off, gap in (('cherry', cherry, 7, 9), ('ginkgo', ginkgo, 7, 9), ('street', gaon, 10.2, 7.4)):
        for side in (off, -off):
            for x, y, _ in avenue(line, side, gap):
                if taken.contains(Point(x, y)): continue
                pick = kind if kind != 'street' else rng.choice(('oak', 'oak', 'cherry', 'deep', 'cherry', 'pine', 'maple'))
                out.append((pick, x, y, land.at(x, y), rng.uniform(.95, 1.25) if kind == 'street' else .95, rng.uniform(0, 6.28)))
    green = belt(data, land); inside, used = prep(green.buffer(-.7)), []
    x0, y0, x1, y1 = green.bounds
    for _ in range(26000):
        p = Point(rng.uniform(x0, x1), rng.uniform(y0, y1)); low = rng.random() < .3
        if not inside.contains(p) or taken.contains(p) or any(abs(p.x - x) + abs(p.y - y) < (1.9 if low else 3.9) for x, y in used): continue
        used.append((p.x, p.y)); kind = rng.choice(('shrub', 'shrub', 'tuft') if low else ('pine', 'pine', 'pine', 'deep', 'oak', 'fir', 'maple' if rng.random() < .3 else 'pine'))
        out.append((kind, p.x, p.y, land.at(p.x, p.y), rng.uniform(1.0, 1.55) if kind != 'fir' else rng.uniform(.8, 1.1), rng.uniform(0, 6.28)))
    return out
