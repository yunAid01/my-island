"""Railway: mapped tracks, viaduct, yard over the stream, overhead line frames, sheds, tunnel mouths."""
import heapq
import math
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapes import Kit
from skins import beam, fill, rim, slab, stretch
from town import CITY, PORTALS, RAIL, YARD, parts

BED = RAIL - .42


MAIN = []                                                 # the two running lines, north to south


def tracks(town):
    """Mapped rails on the raised level, cut to the island. The two running lines are eased into smooth curves and go on into the hills."""
    out = []
    for w in town.data['rails']:
        line = LineString(w['line'])
        if w['level'] < 0 or line.centroid.x < -300: continue
        out += [g for g in parts(line.intersection(box(-120, -612, 60, 572))) if g.geom_type == 'LineString' and g.length > 4]
    MAIN.clear()
    for north, south, cut, side in ((3.3, -11.8, -470, 2), (-1.2, -19.8, -600, -2)):
        p = np.array([q for q in route(out, (north, 572), (south, -612)) if q[1] > cut] + [(south, -646)]); p = p[np.argsort(p[:, 1])]; y = np.arange(-646, 573, 3.0); x = np.interp(y, p[:, 1], p[:, 0])
        x = np.where((y > -162) & (y < 150), -12.1 + (y + 116) * 7.1 / 222 + side, x)      # straight and parallel along the platforms
        x = np.convolve(np.pad(x, 12, mode='edge'), np.hanning(27)[1:-1] / np.hanning(27).sum(), 'same')[12:-12]; MAIN.append(LineString(np.stack((x, y), 1)[::-1]).simplify(.02))
    near = unary_union([m.buffer(1.45) for m in MAIN]); return [g for w in out for g in parts(w.difference(near)) if g.geom_type == 'LineString' and g.length > 7] + MAIN


def route(lines, a, b):
    """Shortest way along the tracks between two points: the path a running train follows."""
    near, key = {}, lambda p: (round(p[0], 1), round(p[1], 1))
    for g in lines:
        c = [key(p) for p in g.coords]
        for p, q in zip(c, c[1:]): d = math.dist(p, q); near.setdefault(p, []).append((d, q)); near.setdefault(q, []).append((d, p))
    every = list(near)
    for g in lines:                                            # joints that miss each other by a little
        for p in (key(g.coords[0]), key(g.coords[-1])):
            for q in every:
                if 0 < (d := math.dist(p, q)) < 6: near[p].append((d + 5, q)); near[q].append((d + 5, p))
    start, end = (min(near, key=lambda p: math.dist(p, t)) for t in (a, b)); heap, seen = [(0, start, None)], {}
    while heap:
        d, p, back = heapq.heappop(heap)
        if p in seen: continue
        seen[p] = back
        if p == end: break
        for e, q in near[p]: heapq.heappush(heap, (d + e + (0 if q[1] < p[1] else 60), q, p))
    path, p = [], end
    while p: path.append(p); p = seen.get(p)
    return path[::-1]


def lay(k, line, i=0):
    q = stretch([(*p[:2], RAIL + i % 7 * .003) for p in line.simplify(.05).coords], 12 if line.length > 12 else line.length)
    at = lambda p, o, z: (p[0] - p[4] * o, p[1] + p[3] * o, p[2] + z)
    for a, b in zip(q, q[1:]):
        for o in (-.7675, .7675):        # 1.435 m between the inner faces
            for (o0, z0), (o1, z1) in zip(((-.05, -.2), (-.05, 0), (.05, 0)), ((-.05, 0), (.05, 0), (.05, -.2))): k.face([at(a, o + o1, z1), at(b, o + o1, z1), at(b, o + o0, z0), at(a, o + o0, z0)][::-1], 'rail')


def viaduct(town, land, lines):
    k = Kit()
    near = unary_union([g.intersection(box(-60, 98, 60, 572)).buffer(3.1, cap_style='flat') for g in lines]).buffer(2.4).buffer(-2.4)
    south = unary_union([g.intersection(box(-60, -147, 60, -110)).buffer(3.1, cap_style='flat') for g in lines]).buffer(3).buffer(-3)
    for g in parts(near.simplify(.25)) + parts(south.simplify(.25)):
        slab(k, g, BED - 1.5, BED, 'concrete', 'ballast', True); wall = g.difference(g.buffer(-.28)).intersection(box(-60, 106.2, 60, 570).union(box(-60, -139, 60, -117)))
        slab(k, wall, BED, BED + 1.15, 'concrete')
    slab(k, near.difference(near.buffer(-.34)).intersection(box(-60, 107, 60, 569)), BED + 1.15, BED + 1.25, 'rail-green')
    foot = BED - 1.5
    for g, y0, y1 in ((near, 104, 560), (south, -138, -117)):
        for y in np.arange(y0, y1, 19):
            cut = g.intersection(LineString([(-60, y), (60, y)]))
            if cut.is_empty: continue
            x0, _, x1, _ = cut.bounds; n = 1 if x1 - x0 < 14 else 3
            for i in range(n):
                x = x0 + (x1 - x0) * (i + .5) / n
                if town.road.buffer(1.4).contains(Point(x, y)): continue
                k.box(x, y, land.at(x, y) - 1.5, 3.2, 1.8, foot - 1.2 - land.at(x, y) + 1.5, 'concrete'); k.box(x, y, foot - 1.2, min(8.6, (x1 - x0) / n), 2, 1.2, 'concrete')
    k.bake('rail-viaduct')


def yard(town, land, lines):
    k = Kit()
    fill(k, town.yard.buffer(-.6), YARD + .03, 'ballast')
    over = town.yard.buffer(1.5).intersection(town.water.buffer(12)); slab(k, over, YARD - 1.6, YARD + .02, 'concrete', None, True)
    x0, y0, x1, y1 = over.bounds
    for x in np.arange(x0 + 5, x1, 15):
        for y in np.arange(y0, y1, 11):
            p = Point(x, y); h = land.at(x, y)
            if over.buffer(-2).contains(p) and h < 4: k.drum(x, y, h - 1.5, .8, .8, YARD - 1.5 - h + 1.5, 'concrete', 10)
    fence = town.yard.buffer(-1.0).exterior; q = stretch(fence.simplify(1).coords, 6)
    for a, b in zip(q, q[1:]):
        if a[1] > -150 and -32 < a[0] < 12: continue                                       # the tracks come in here
        k.box(a[0], a[1], YARD, .1, .1, 1.9, 'rail-green'); beam(k, (a[0], a[1], YARD + 1.8), (b[0], b[1], YARD + 1.8), .06, .06, 'rail-green'); beam(k, (a[0], a[1], YARD + .9), (b[0], b[1], YARD + .9), .03, .06, 'rail-green')
    fill(k, unary_union([g.buffer(1.3, cap_style='flat') for g in lines]), RAIL - .2, 'sleeper')
    for i, g in enumerate(lines): lay(k, g, i)
    for g in lines:                                                                        # buffer stops
        x, y = min(g.coords, key=lambda p: p[1])[:2]
        if y < -610 and abs(x + 15.8) > 6: k.box(x, y + .4, YARD, 2.6, .9, 1.3, 'concrete'); k.box(x, y + .95, YARD + .8, 2.2, .2, .35, 'train-yellow')
    k.bake('rail-yard')


def frames(town, lines, put):
    """Overhead line portals: narrow ones on the viaduct, wide ones over the fan of tracks."""
    made = {}
    for w in (11, 30):
        k = Kit(); h = 7.4
        for s in (-1, 1): k.box(s * w / 2, 0, -.6, .32, .32, h + 1.1, 'steel')
        for z in (h - .55, h + .1): beam(k, (-w / 2, 0, z), (w / 2, 0, z), .16, .12, 'steel')
        n = w // 2
        for i in range(n): a = -w / 2 + w * i / n; beam(k, (a, 0, h - .55 + .65 * (i % 2)), (a + w / n, 0, h - .55 + .65 * ((i + 1) % 2)), .07, .07, 'steel')
        for i in range(1, w // 5 + 1): x = -w / 2 + i * w / (w // 5 + 1); beam(k, (x, 0, h - .6), (x, 0, h - 1.7), .06, .06, 'frame'); beam(k, (x, -.02, h - 1.7), (x + 1, 0, h - 1.7), .05, .05, 'frame')
        made[w] = k.bake(f'gantry-{w}')
    main = [g for g in lines if g.bounds[3] > 300]
    for y in np.arange(150, 556, 45):
        cut = [g.intersection(LineString([(-60, y), (60, y)])) for g in lines]; xs = [c.x for c in cut if c.geom_type == 'Point']
        if xs: put(made[11], sum((min(xs), max(xs))) / 2, y, BED)
    for y in np.arange(-150, -606, -38):
        cut = [g.intersection(LineString([(-200, y), (100, y)])) for g in lines]; xs = [c.x for c in cut if c.geom_type == 'Point']
        lo, hi = min(xs) - 2.4, max(xs) + 2.4
        if y > -215: lo, hi = -28, 4
        n = max(1, math.ceil((hi - lo) / 31))
        for i in range(n): put(made[30], lo + (hi - lo) * (i + .5) / n, y, YARD, size=(max(.3, (hi - lo) / n / 30), 1, 1))
    return main


def portals(town, land):
    """Concrete tunnel mouths with a planted lid and a warm ring of light."""
    k = Kit()
    for kind, wide, high, base in (('motorway', 35.5, 7, CITY + 6.5), ('ramp', 18.5, 7, CITY), ('yonggu', 32.5, 7, CITY), ('poeun', 32.5, 7, CITY), ('rail', 15, 7.2, RAIL - .4)):
        for x, y, a in PORTALS[kind]:
            c, s = math.cos(a), math.sin(a); at = lambda u, v: (x + c * u - s * v, y + s * u + c * v); long, t = 46, 1.4; h = wide / 2
            ring = lambda u0, u1, v0, v1: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; low = CITY - 2
            for v0, v1 in ((-h - t, -h), (h, h + t)): k.prism(ring(-3, long, v0, v1), low, base + high + 1.3, 'granite'); k.prism(ring(-9, -3, v0, v1), low, base + 3.4, 'granite')
            k.prism(ring(-3, long, -h, h), base + high, base + high + 1.3, 'granite', 'hedge'); k.cap(ring(-3, 4, -h, h), base + high, 'concrete', False)
            k.prism(ring(-3.4, -2.2, -h - t, h + t), base + high + 1.3, base + high + 2.3, 'granite-dark')
            k.face([(*at(3.6, h), base - .6), (*at(3.6, -h), base - .6), (*at(3.6, -h), base + high), (*at(3.6, h), base + high)], 'void')
            for v0, v1 in ((-h, -h + .2), (h - .2, h)): k.prism(ring(-2.6, -2.3, v0, v1), base + .5, base + high, 'glow-warm')
            k.prism(ring(-2.6, -2.3, -h, h), base + high - .2, base + high - .02, 'glow-warm'); k.cap(ring(-2.6, -2.3, -h, h), base + high - .2, 'glow-warm', False)
    k.bake('tunnel-mouths')


def sheds(town, put):
    k = Kit()
    def shed(x, y, w, d, h, roof, wall='cream'):
        k.walls([(x - w / 2, y - d / 2), (x + w / 2, y - d / 2), (x + w / 2, y + d / 2), (x - w / 2, y + d / 2)], YARD, YARD + h, wall)
        for s in (-1, 1):
            k.face([(x, y - s * (d / 2 + .5), YARD + h + w * .22), (x + s * (w / 2 + .5), y - s * (d / 2 + .5), YARD + h - .2), (x + s * (w / 2 + .5), y + s * (d / 2 + .5), YARD + h - .2), (x, y + s * (d / 2 + .5), YARD + h + w * .22)][::1], roof)
            k.face([(x - s * w / 2, y + s * d / 2, YARD + h), (x, y + s * d / 2, YARD + h + w * .2), (x + s * w / 2, y + s * d / 2, YARD + h)][::1 if s < 0 else 1], wall)
            for i in range(int(d / 5)): k.box(x + s * (w / 2 + .03), y - d / 2 + 2.5 + i * 5, YARD + 1.2, .08, 1.8, 1.2, 'glass')
        for i in range(int(d / 6) - 1): k.face([(x + w / 2 * f, y - d / 2 + 4 + i * 6 + g, YARD + h + .12 + w * .22 * (1 - f)) for f, g in ((.88, 0), (.88, 4.6), (.15, 4.6), (.15, 0))], 'solar')
    shed(46, -455, 11, 44, 5, 'roof-red'); shed(45, -498, 11, 28, 4.6, 'roof-red'); shed(44, -535, 11, 34, 5, 'roof-red')
    for x, y, d in ((44, -572, 16), (43, -596, 14), (33, -210, 13), (-108, -214, 20), (46, -405, 16)): shed(x, y, 8, d, 3.6, 'roof-blue', 'grey-panel')
    for x, y, h in ((-60, -176, 7), (36, -164, 5)): k.prism([(x - 9, y - 7), (x + 9, y - 7), (x + 9, y + 7), (x - 9, y + 7)], YARD, YARD + h, 'grey-panel', 'roof')
    k.bake('bldg-900-차량기지 창고')
