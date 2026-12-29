"""Woods, street trees, stream edges, stones and flowers. Every plant asks the plan whether the spot is free."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union
from shapely.prepared import prep
import props
import trees
from shapes import Kit
from skins import rim, fill
from town import AVENUES, CITY, VILLAGE, flat, parts, runs


def stone_edge(town):
    """Low quay on both sides of the streams: a clean waterline and the inner edge of the promenade."""
    k = Kit(); mouth = town.isle.buffer(6)
    edge = town.water.buffer(4.4).difference(town.water.buffer(-.7)).intersection(mouth); rim(k, edge, -3.2, 1.42, 'granite'); fill(k, edge, 1.42, 'cobble')
    k.bake('island-stream-edge')
    for y in ((-94,), ()):                                # stepping stones where the promenades face each other
        for y0 in y:
            row = LineString([(-60, y0 - 40), (-60, y0 + 40)]).intersection(town.water.buffer(-.7))
            for g in parts(row):
                if 6 < g.length < 40:
                    s = Kit()
                    for d in np.arange(.5, g.length, 1.25): p = g.interpolate(d); s.box(p.x, p.y, -3, 1.1, .9, 3.45, 'granite', .1 * math.sin(d))
                    s.bake('road-stepping-stones')


def path_kerbs(town, land):
    """Granite edging on both sides of the stream paths, laid on the slope."""
    k, clear = Kit(), prep(unary_union([town.road.buffer(1), under_decks(town)]))
    for off in (3.6, 7.3, 11.2):
        for g in parts(town.water.buffer(off)):
            ring = g.exterior; n = int(ring.length / 3); p = [ring.interpolate(i / n, normalized=True) for i in range(n + 1)]
            for a, b in zip(p, p[1:]):
                za, zb = land.at(a.x, a.y), land.at(b.x, b.y); mid = Point((a.x + b.x) / 2, (a.y + b.y) / 2)
                if max(za, zb) > CITY - .35 or min(za, zb) < .8 or clear.contains(mid): continue
                d = math.dist((a.x, a.y), (b.x, b.y)) or 1; u, v = (b.y - a.y) / d * .07, -(b.x - a.x) / d * .07
                q = lambda p, z, s: (p.x + u * s, p.y + v * s, z)
                k.face([q(a, za + .06, -1), q(a, za + .06, 1), q(b, zb + .06, 1), q(b, zb + .06, -1)], 'granite')
                for s in (1, -1): f = [q(a, za - .15, s), q(b, zb - .15, s), q(b, zb + .06, s), q(a, za + .06, s)]; k.face(f if s > 0 else f[::-1], 'granite')
    k.bake('island-path-kerbs')


def sources():
    out = {n: trees.tree(k, s).bake(f'tree-{n}') for n, k, s in (('oak', 'oak', 3), ('deep', 'deep', 5), ('ginkgo', 'ginkgo', 8), ('pine', 'pine', 11), ('wood', 'wood', 2), ('wooddeep', 'wooddeep', 4), ('woodgold', 'wood', 9), ('woodpine', 'woodpine', 6), ('shrub', 'shrub', 7), ('tuft', 'tuft', 1), ('maple', 'maple', 12))}
    for a in (1, 2): out[f'rock-{a}'] = props.rock(a).bake(f'tree-rock-{a}')
    f = Kit()
    for i, c in enumerate(('cloth-c', 'awning-red', 'pearl', 'tile-pink')):
        for j in range(3): a = i * 1.57 + j * 2.1; x, y = math.cos(a) * (.25 + j * .22), math.sin(a) * (.25 + j * .22); f.drum(x, y, 0, .012, .012, .26, 'hedge', 3, False); f.drum(x, y, .26, .05, .09, .05, c, 6)
    out['flower'] = f.bake('tree-flower'); return out


def under_decks(town):
    return unary_union([flat(r).buffer(AVENUES[n][0] / 2 + 3) for n, d in town.decks.items() for r in d] + [town.rail.buffer(11)])


def nature(town, land, put, taken):
    """`taken`: ground used by sports fields, car parks and squares."""
    stone_edge(town); path_kerbs(town, land); src = sources(); rng = Random(1127); count = {}
    wide = unary_union([town.road.buffer(2.8), town.solid.buffer(3.4), town.yard.buffer(3), town.station.buffer(4), town.water.buffer(4.8), under_decks(town), taken.buffer(1.8), VILLAGE.buffer(9)] + [p.buffer(2.2) for p in town.path])
    block, isle = prep(wide), prep(town.isle.buffer(-7)); walk = prep(town.walk.buffer(.9)); x0, y0, x1, y1 = town.isle.bounds

    def plant(kind, x, y, size, sink=0):
        z = land.at(x, y); steep = max(abs(land.at(x + 1.5, y) - z), abs(land.at(x, y + 1.5) - z)); put(src[kind], x, y, z - sink - steep * .25, rng.uniform(0, 6.28), size); count[kind] = count.get(kind, 0) + 1
    tunnel = LineString([(1206, 122), (1240, 56)]).buffer(17)          # cars come out here
    gap = 6.4                                              # closed canopy on the hills
    for i in range(int((x1 - x0) / gap)):
        for j in range(int((y1 - y0) / gap)):
            x, y = x0 + (i + rng.random() * .8) * gap, y0 + (j + rng.random() * .8) * gap; p = Point(x, y)
            if not isle.contains(p) or block.contains(p): continue
            z = land.at(x, y)
            if tunnel.contains(p): continue
            if z > CITY + 2 and town.hills.contains(p):
                if x > 900 and (i + 2 * j) % 6 == 0: continue          # the large ridge gets by with fewer trees
                plant(rng.choice(('wood', 'wood', 'wooddeep', 'wooddeep', 'woodgold', 'woodpine')), x, y, rng.uniform(1.0, 1.45)); continue
            if walk.contains(p) or z < 1.6: continue
            r = rng.random()
            if z < CITY - .4:                              # banks: grasses, stones, a willow-green tree now and then
                if r < .34: plant('tuft', x, y, rng.uniform(.8, 1.5))
                elif r < .39: plant(f'rock-{1 + (r > .365)}', x, y, rng.uniform(.4, .9), .1)
                elif r < .44 and town.water.distance(p) > 13: plant('oak', x, y, rng.uniform(.8, 1.05))
                continue
            if r < .15: plant(rng.choice(('oak', 'deep', 'oak', 'ginkgo', 'pine', 'maple' if rng.random() < .3 else 'deep')), x, y, rng.uniform(.85, 1.2))
            elif r < .21: plant('shrub', x, y, rng.uniform(.7, 1.1))
            elif r < .25: plant('flower', x, y, rng.uniform(1, 1.4))
    shore = town.isle.exterior; n = int(shore.length / 9)
    for i in range(n):                                     # boulders along the waterline
        p = shore.interpolate(i * 9 + rng.random() * 6); a = rng.uniform(0, 6.28); d = rng.uniform(2, 14); x, y = p.x + math.cos(a) * d, p.y + math.sin(a) * d
        if rng.random() < .3 and -1 < land.at(x, y) < 3.5 and town.water.distance(Point(x, y)) > 12: plant(f'rock-{1 + i % 2}', x, y, rng.uniform(.6, 2.0), .25)
    return src, count


def avenue_trees(town, land, put, src, free):
    """Street trees 8 m apart on both pavements of the main roads, clear of crossings, decks and walls."""
    rng, n, clear = Random(5), 0, prep(free)
    for name, (w, pts) in AVENUES.items():
        if name in ('motorway', 'ramp'): continue
        for low, r in runs(pts):
            if not low: continue
            line = flat(r)
            for s in (-1, 1):
                for x, y, _ in props.avenue(line, s * (w / 2 + 2.5), 9):
                    if name == 'dongbaek' and y > -84: continue          # the glass tunnel stands here
                    if clear.contains(Point(x, y)): put(src['ginkgo' if 'yonggu' in name else 'oak'], x, y, CITY + .17, rng.uniform(0, 6.28), rng.uniform(.78, .9)); n += 1
    for lane in town.lanes:
        if lane['width'] < 6.9 or lane['line'].length < 30: continue
        main = lane['kind'] == 'tertiary' and town.east.intersects(lane['line'])               # 죽전로 on the way of bus 24: big trees on both sides
        for s in (1, -1) if main else (1,):
            for x, y, _ in props.avenue(lane['line'], s * (lane['width'] / 2 + (2.5 if main else 2.1)), 9 if main else 13, 9):
                if clear.contains(Point(x, y)): put(src['oak' if main else 'deep'], x, y, CITY + .17, rng.uniform(0, 6.28), rng.uniform(.8, .95) if main else rng.uniform(.62, .8)); n += 1
    return n
