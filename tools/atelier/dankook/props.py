"""Things that repeat: trees, lamps, cars, small stairs."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
from paint import width
from shapes import Kit


def figure():
    k = Kit()
    k.box(0, 0, -.5, 1.8, 1.8, 1.9, 'granite'); k.box(0, 0, 1.4, 1.5, 1.5, .15, 'stone-dark')
    k.drum(0, 0, 1.55, .42, .3, 1.0, 'bronze', 10); k.drum(0, 0, 2.55, .3, .12, .3, 'bronze', 10)
    k.drum(0, 0, 2.8, .16, .16, .28, 'bronze', 10); k.drum(0, 0, 3.08, .16, .05, .08, 'bronze', 10)
    return k


def lamp():
    k = Kit()
    k.drum(0, 0, -.5, .12, .07, 5.5, 'frame', 6); k.box(0, -.5, 4.95, .1, 1.2, .08, 'frame'); k.box(0, -.95, 4.86, .26, .5, .09, 'lamp')
    return k


def fountain():                            # round pool inside low curved steps
    k = Kit()
    for r, h in ((15, .15), (14.2, .3), (13.4, .45), (12.6, .6)): k.drum(0, 0, -.8, r, r, .8 + h, 'granite', 56)
    k.drum(0, 0, .5, 11.8, 11.8, .13, 'pool', 56)
    for i in range(8): k.drum(6 * math.cos(i * math.pi / 4), 6 * math.sin(i * math.pi / 4), .6, .12, .03, 1.6, 'fall', 6)
    return k


def blob(k, c, r, mat, rng, n=7, m=5, flat=.86, wild=.1):
    ring = [[(0, 0)] * n for _ in range(m + 1)]
    for j in range(m + 1):
        for i in range(n):
            p, q, w = j / m * math.pi, (i + j * .5) / n * math.tau, r * rng.uniform(1 - wild, 1 + wild)
            ring[j][i] = (c[0] + w * math.sin(p) * math.cos(q), c[1] + w * math.sin(p) * math.sin(q), c[2] - (r if j in (0, m) else w) * math.cos(p) * flat)
    for j in range(m):
        for i in range(n):
            a, b, u, v = ring[j][i], ring[j][(i + 1) % n], ring[j + 1][(i + 1) % n], ring[j + 1][i]
            k.face([a, u, v] if not j else [a, b, v] if j == m - 1 else [a, b, u, v], mat)


def stairs(data, ground):
    """Other mapped flights of steps, as real treads on the slope."""
    k = Kit()
    for w in data['ways']:
        line = LineString(w['line'])
        if w['kind'] != 'steps' or line.length > 200 or line.distance(Point(-166, 230)) < 15: continue
        n = max(3, int(line.length / .45))
        for i in range(n):
            p, q = line.interpolate(i / n, True), line.interpolate((i + 1) / n, True)
            z = max(ground.at(p.x, p.y), ground.at(q.x, q.y)) + .12
            k.box((p.x + q.x) / 2, (p.y + q.y) / 2, z - 1.2, math.dist((p.x, p.y), (q.x, q.y)) * 1.02, 4.5, 1.2, 'granite', math.atan2(q.y - p.y, q.x - p.x))
    return k


def car(mat):
    k = Kit()
    k.box(0, 0, .28, 1.8, 4.4, .55, mat); k.box(0, .15, .83, 1.6, 2.3, .55, 'glass-dark'); k.box(0, .15, 1.38, 1.5, 1.9, .06, mat)
    for x in (-.8, .8):
        for y in (-1.4, 1.4): k.box(x, y, 0, .22, .64, .64, 'frame')
    return k


def avenue(line, side, gap, start=6):
    for s in np.arange(start, line.length - 6, gap):
        p, q = line.interpolate(s), line.interpolate(s + .5)
        u = ((q.x - p.x) * 2, (q.y - p.y) * 2)
        yield p.x - u[1] * side, p.y + u[0] * side, math.atan2(u[1], u[0])


def forest(data, ground, gap=5.9):
    """Trees only where nothing else is mapped: dense on the hill, sparse on lawns."""
    rng = Random(1947)
    solid = [Polygon(b['ring']).buffer(4) for b in data['buildings']]
    solid += [Polygon(a['ring']).buffer(2) for a in data['areas'] if a['kind'] not in ('park', 'cemetery')]
    solid += [Polygon(r).buffer(3) for r in data['ponds']]
    solid += [LineString(w['line']).buffer(width(w) / 2 + 2.6) for w in data['ways']]
    solid += [ground.stair.buffer(9.5), LineString([(214, 132), (214, 162)]).buffer(7), Point(238, 106).buffer(5), Point(200, 100).buffer(9), LineString([(-184, 248), (-151, 215)]).buffer(16, cap_style='flat')]
    from parking import apron, lots
    solid += [g.buffer(2) for g in lots(data)] + [apron(data).buffer(1.5)]
    solid = unary_union(solid)
    near, block, land = prep(solid.buffer(13)), prep(solid), ground.campus.buffer(190)
    x0, y0, x1, y1 = land.bounds
    out = []
    for i in range(int((x1 - x0) / gap)):
        for j in range(int((y1 - y0) / gap)):
            x, y = x0 + (i + rng.random() * .85) * gap, y0 + (j + rng.random() * .85) * gap
            p, tight = Point(x, y), rng.random()
            z = ground.at(x, y)
            if z < ground.sea + 4.5 or block.contains(p): continue
            if not ground.campus.contains(p) and (tight > .85 or ground.campus.distance(p) > 25 and ground.at(x + 5, y) - z > 7): continue
            lawn = near.contains(p)
            if lawn and tight > .8 or tight > .97: continue
            kind = rng.choice(('oak', 'deep', 'pine', 'pine', 'fir', 'fir', 'cherry', 'ginkgo', 'shrub', 'shrub', 'shrub', 'tuft', 'tuft', 'tuft', 'tuft', 'maple' if rng.random() < .35 else 'deep') if lawn else ('wood', 'wood', 'wooddeep', 'wooddeep', 'woodpine'))
            out.append((kind, x, y, z, rng.uniform(.75, 1.2) * (1 if lawn else 1.35), rng.uniform(0, 6.28)))
    return out


def boulders(ground, count=420):
    """Rocks where the shore and the cliffs would shed them."""
    rng, out = Random(77), []
    x0, y0, x1, y1 = ground.campus.buffer(190).bounds
    while len(out) < count:
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1); z = ground.at(x, y); up = z - ground.sea
        if ground.campus.distance(Point(x, y)) < 8 or not -1.5 < up < 70: continue
        steep = abs(ground.at(x + 4, y) - z) + abs(ground.at(x, y + 4) - z)
        if up < 1.4 and rng.random() < .8 or up > 1.4 and steep < 3.5: continue
        out.append((rng.choice(('rock-a', 'rock-b')), x, y, z - .25, rng.uniform(.5, 2.4), rng.uniform(0, 6.28)))
    return out


def rock(seed):
    k, rng = Kit(), Random(seed)
    for i in range(2): blob(k, (i * .7, i * .3, .2 - i * .1), 1 - i * .3, 'rock', rng, 7, 5, .7, .22)
    return k
