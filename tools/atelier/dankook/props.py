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
    k.drum(0, 0, 0, .12, .07, 5, 'frame', 6); k.box(0, -.5, 4.95, .1, 1.2, .08, 'frame'); k.box(0, -.95, 4.86, .26, .5, .09, 'lamp')
    return k


def fountain():
    k = Kit()
    k.drum(0, 0, -.6, 9, 9, 1.1, 'granite', 40); k.drum(0, 0, .5, 8.4, 8.4, .03, 'water', 40)
    for r, z, h in ((3.4, .3, 1.0), (1.8, 1.3, .9)):
        k.drum(0, 0, z, r * .5, r, h, 'granite', 28); k.drum(0, 0, z + h, r * .9, r * .9, .04, 'water', 28)
    k.drum(0, 0, 2.2, .35, .02, 2.6, 'water', 10)
    return k


def tree(kind, seed):
    """Lawn trees carry a full crown; 'wood' kinds are the cheap ones that fill the hill."""
    rng, k = Random(seed), Kit()
    if kind in ('pine', 'woodpine'):        # Korean red pine: tall bent trunk, flat layered clouds
        k.drum(0, 0, -.6, .24, .13, 7, 'bark', 6)
        for i in range(6 if kind == 'pine' else 3):
            a, h = i * 2.4 + seed, 4.2 + i * (.62 if kind == 'pine' else 1.2)
            blob(k, (math.cos(a) * 1.25 * (i % 3 > 0), math.sin(a) * 1.25 * (i % 3 > 0), h), rng.uniform(1.25, 1.75), 'leaf-pine', rng, 8, 5, .45)
        return k
    k.drum(0, 0, -.6, .26, .15, 3.8, 'bark', 6)
    leaf = {'oak': 'leaf', 'deep': 'leaf-dark', 'ginkgo': 'leaf-gold', 'cherry': 'blossom', 'maple': 'maple', 'wood': 'leaf', 'wooddeep': 'leaf-dark'}[kind]
    if kind.startswith('wood'):
        for i in range(3): blob(k, (math.cos(i * 2.1) * 1.2, math.sin(i * 2.1) * 1.2, 4 + i * .9), 2.3 - i * .25, leaf, rng, 8, 5)
        return k
    blob(k, (0, 0, 4.7), 1.75, leaf, rng, 10, 7)
    for i in range(9):
        a = i * 2.4 + seed; h = i / 8; w = 1.5 * math.sin(.5 + h * 2.3) * (.7 if kind == 'ginkgo' else 1)
        blob(k, (math.cos(a) * w, math.sin(a) * w, 3.5 + h * 2.7), rng.uniform(.85, 1.2), leaf, rng, 9, 6)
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
        if w['kind'] != 'steps' or line.length > 200: continue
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


def forest(data, ground, gap=6.6):
    """Trees only where nothing else is mapped: dense on the hill, sparse on lawns."""
    rng = Random(1947)
    solid = [Polygon(b['ring']).buffer(6) for b in data['buildings']]
    solid += [Polygon(a['ring']).buffer(2) for a in data['areas'] if a['kind'] not in ('park', 'cemetery')]
    solid += [Polygon(r).buffer(3) for r in data['ponds']]
    solid += [LineString(w['line']).buffer(width(w) / 2 + 3) for w in data['ways']]
    solid += [ground.stair.buffer(9.5), Point(214, 136).buffer(20), Point(190, 109).buffer(5), Polygon([(84, -75), (62, -100), (30, -140), (15, -120), (50, -70)])]
    solid = unary_union(solid)
    near, block, land = prep(solid.buffer(13)), prep(solid), prep(ground.rim.buffer(-4))
    x0, y0, x1, y1 = ground.rim.bounds
    out = []
    for i in range(int((x1 - x0) / gap)):
        for j in range(int((y1 - y0) / gap)):
            x, y = x0 + (i + rng.random() * .85) * gap, y0 + (j + rng.random() * .85) * gap
            p, tight = Point(x, y), rng.random()
            if not land.contains(p) or block.contains(p): continue
            lawn = near.contains(p)
            if lawn and tight > .34 or tight > .95: continue
            kind = rng.choice(('oak', 'oak', 'deep', 'pine', 'pine', 'ginkgo', 'cherry', 'maple') if lawn else ('wood', 'wood', 'wooddeep', 'wooddeep', 'woodpine'))
            out.append((kind, x, y, ground.at(x, y), rng.uniform(.75, 1.2) * (1 if lawn else 1.35), rng.uniform(0, 6.28)))
    return out
