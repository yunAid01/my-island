"""Leaf-card trees: parade trees by the paths, tall dawn redwoods in the valley, mixed forest on every free slope, tufts and rocks."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.prepared import prep
import form                                        # noqa: F401
import props, tone, trees
from groundmap import COURT, SQUARE, STREET, ZOO, wide
from parkland import ROSE, SEASON
from sleds import SLOPES

trees.LEAVES['foliage-dawn'] = ((0x4f7a34, 0x76a348, 0x9cc162), 34, True)
tone.foliage(trees.LEAVES)
PLAY, POOLS = Polygon([(-216, 62), (-150, 66), (-146, 0), (-175, -24), (-240, -34), (-238, 8), (-214, 30)]), Polygon([(-160, 360), (-90, 370), (-70, 300), (-150, 290)])
STOCK = {'oak': (1, 2), 'deep': (3,), 'ginkgo': (4,), 'cherry': (5,), 'pine': (6,), 'wood': (1, 2), 'wooddeep': (3, 4), 'woodpine': (5, 6), 'shrub': (1, 2), 'tuft': (1,)}


def redwood(seed):
    """Dawn redwood: straight stem, narrow feathery cone 17 m tall."""
    k = trees.Plant(seed); k.limb((0, 0, -.9), (0, 0, 15.6), .38, .05, 6)
    for i in range(8): h = 2.8 + i * 1.75; k.cluster((k.rng.uniform(-.15, .15), k.rng.uniform(-.15, .15), h), 2.5 - i * .27, 'foliage-dawn', 15 - i, 2.2 - i * .17, .62, (0, 0, 7))
    return k


def woods(park):
    land, data, rng = park.land, park.data, Random(41); isle = land.campus; near = prep(isle.buffer(34)); cells = {}
    kinds = {n: [trees.tree(n, s).bake(f'tree-{n}-{s}') for s in seeds] for n, seeds in STOCK.items()}; kinds['dawn'] = [redwood(1).bake('tree-dawn-1'), redwood(2).bake('tree-dawn-2')]
    road = unary_union([LineString(w['line']).buffer(wide(w) / 2 + 1.1) for w in data['ways']] + [Point(p).buffer(9.5) for p in data['turns']] + [Polygon(q).buffer(1.5) for _, _, q in data['bays']])
    gardens = [ROSE.buffer(1), SEASON.buffer(1), box(-231, -368, -100, -344), PLAY, STREET, COURT, SQUARE, ZOO, POOLS, Point(-256, 10).buffer(27)] + [LineString(s[:2]).buffer(s[2] / 2 + 5) for s in SLOPES]
    rides = [LineString(r['line']).buffer(5) for r in data['rides']]; shut, hard = prep(unary_union([park.solid.buffer(1.6), road] + gardens + rides)), prep(unary_union([park.solid.buffer(1.1), road]))
    def plant(kind, x, y, size, r, bar=shut):
        p, i, j = Point(x, y), int(x // 6), int(y // 6)
        if bar.contains(p) or not near.contains(p) or land.at(x, y) < land.sea + 2.4 or any(math.hypot(x - u, y - v) < (r + s) / 2 for a in (-1, 0, 1) for b in (-1, 0, 1) for u, v, s in cells.get((i + a, j + b), ())): return False
        cells.setdefault((i, j), []).append((x, y, r)); park.put(rng.choice(kinds[kind]), x, y, None, rng.uniform(0, 6.28), size); return True
    for w in data['ways']:                                         # parade trees
        g = LineString(w['line'])
        if w['kind'] not in ('pedestrian', 'service') or g.length < 20: continue
        x, y = g.centroid.coords[0]; kind = 'cherry' if y > 118 and x < 45 else 'dawn' if x > 290 and y < -170 else 'ginkgo' if x < -200 else 'oak'
        for s in (-1, 1):
            q = g.offset_curve(s * (wide(w) / 2 + 2.6))
            for d in np.arange(5, g.length, 11): q.is_empty or plant(kind, *q.interpolate(min(1, d / g.length), True).coords[0], rng.uniform(.75, 1.1), 7, hard)
    for zone, n in ((ZOO, 34), (SQUARE, 12), (COURT, 26), (STREET, 6), (PLAY, 12)):
        x0, y0, x1, y1 = zone.bounds
        for _ in range(n * 9): x, y = rng.uniform(x0, x1), rng.uniform(y0, y1); n -= n > 0 and zone.contains(Point(x, y)) and plant(rng.choice(('oak', 'deep', 'cherry')), x, y, rng.uniform(.7, 1), 9, hard)
    x0, y0, x1, y1 = isle.buffer(34).bounds; wood = prep(unary_union([Polygon(r).buffer(0) for r in data['woods']])); valley = box(290, -345, 520, -165); safari = prep(box(290, -360, 760, -120).difference(valley))
    for _ in range(27000):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1); p = Point(x, y); up = land.at(x, y) - land.sea; steep = math.hypot(land.at(x + 3, y) - land.at(x - 3, y), land.at(x, y + 3) - land.at(x, y - 3)) / 6; note = math.sin(x * .021) + math.cos(y * .026 + x * .007)
        if steep > 1.45 or safari.contains(p) and rng.random() < .93: continue
        if valley.contains(p): rng.random() < .3 and plant('dawn', x, y, rng.uniform(.7, 1.1), 7.5); continue
        if up < 9: rng.random() < .5 and plant('pine', x, y, rng.uniform(.6, 1), 6); continue
        dense = wood.contains(p) or steep > .24
        if dense or rng.random() < .65: plant('woodpine' if note > .9 else 'wooddeep' if note < -.6 or rng.random() < .22 else 'wood', x, y, rng.uniform(.85, 1.5), 5.6 if dense else 7.6)
    for kind, count, size in (('shrub', 700, (.6, 1.3)), ('tuft', 2200, (.7, 1.4))):
        for _ in range(count):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            if isle.contains(Point(x, y)) and not shut.contains(Point(x, y)) and land.at(x, y) > land.sea + 1.5: park.put(rng.choice(kinds[kind]), x, y, None, rng.uniform(0, 6.28), rng.uniform(*size))
    stones = {'rock-a': props.rock(1).bake('rock-a'), 'rock-b': props.rock(2).bake('rock-b')}
    for name, x, y, z, size, turn in props.boulders(land, 300): shut.contains(Point(x, y)) or park.put(stones[name], x, y, z, turn, size)
    print('trees', sum(map(len, cells.values())))
