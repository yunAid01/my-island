"""The rose garden: four parterres round a promenade, read off the film from above and pinned to the survey lines."""
import math
import numpy as np
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from beds import Garden
from form import Kit, beam, dome, lathe, tube
from parkland import ROSE

AXIS, HUB = -281.5, (-256.5, -281.5)
CLOVER, MAZE, WHEEL, COURT = (-294, -239.5), (-352, -238.5), (-352.5, -324), (-295.5, -324.5)
ROSES = ('rose-red', 'rose-pink', 'rose-white', 'bloom-yellow')
at = lambda c, r, a: (c[0] + r * math.cos(a), c[1] + r * math.sin(a))
sq = lambda c, a, b=None: box(c[0] - a, c[1] - (b or a), c[0] + a, c[1] + (b or a))


def wavy(c, r, amp, n, m=160):
    return Polygon([at(c, r + amp * math.cos(n * t), t) for t in np.arange(m) / m * math.tau])


def fountain_plaza(g, z, k):
    """Sixteen-lobed dark ring, pale disc, low round wall in two arcs, pool."""
    g.fill(wavy(HUB, 20.4, 1.15, 16), '#6e7675'); g.flags(wavy(HUB, 18.2, 1.0, 16), '#cbbd98', None, .8)
    g.fill(Point(HUB).buffer(13.6), '#a99f86'); g.flags(Point(HUB).buffer(12.8), '#dccfa9', None, 1)
    for i in range(4): a = i * math.pi / 2; g.line([at(HUB, 6, a), at(HUB, 13.4, a)], '#8f8a78', 2.4)
    for a0 in np.arange(4) * math.pi / 2:                    # wall broken by four openings
        for t in np.linspace(a0 + .2, a0 + math.pi / 2 - .2, 13)[:-1]:
            b = t + (math.pi / 2 - .4) / 12; q = [at(HUB, 13, t), at(HUB, 13.7, t), at(HUB, 13.7, b), at(HUB, 13, b)]
            k.prism(q, z, z + .95, 'ivory')
    lathe(k, *HUB, z, [(7.2, 0), (7.2, .55), (6.7, .55), (6.7, .3)], 'granite', 40); k.cap([at(HUB, 6.75, i / 40 * math.tau) for i in range(40)], z + .42, 'pool-blue')
    lathe(k, *HUB, z + .3, [(1.6, 0), (1.3, .5), (.5, .9), (.42, 2), (2.7, 2.9), (2.8, 3.1), (.35, 2.95), (.3, 4), (1.5, 4.6), (1.55, 4.75), (.2, 4.6), (.25, 5.6), (0, 6.2)], 'ivory', 20)
    for i in range(16):                                       # jets
        a = i / 16 * math.tau; tube(k, [(*at(HUB, 6.2 - 3 * t, a), z + .45 + 6.4 * t * (1 - t) * 1.2) for t in np.linspace(0, 1, 6)], .05, 'foam', 4)


def promenade(g, z, k):
    g.flags(box(-398, AXIS - 14.5, -262, AXIS + 14.5), '#d8c59d', None, 1.2)
    for x0, x1 in ((-311, -279), (-373, -341)):
        channel = box(x0, AXIS - .75, x1, AXIS + .75); g.fill(box(x0 - .6, AXIS - 2.6, x1 + .6, AXIS + 2.6), '#e6dbbc'); g.fill(channel, '#7f97a2')
        k.cap(list(channel.exterior.coords)[:-1], z + .1, 'pool-blue')
        for s in (-1, 1): k.prism(list(box(x0, AXIS + s * 1.05 - .2, x1, AXIS + s * 1.05 + .2).exterior.coords)[:-1], z, z + .32, 'ivory')
        for x in np.arange(x0 + 2, x1, 4): tube(k, [(x, AXIS, z + .1), (x, AXIS, z + 1.5)], .06, 'foam', 5); lathe(k, x, AXIS, z + 1.3, [(.05, 0), (.22, .25), (0, .45)], 'foam', 6)
        for s in (-1, 1):
            bed = box(x0, AXIS + s * 7.4 - 2, x1, AXIS + s * 7.4 + 2); g.fill(bed.buffer(.45, join_style='mitre'), '#f0e9d6')
            g.bed(bed, z, ('bloom-violet', 'rose-white', 'rose-pink'), 'ivory', .35, .35, 1.1, lambda x, y: abs(y - AXIS) * 1.1)
    c = (-326, AXIS); g.fill(sq(c, 7, 15), '#7d918e')
    for s in (-1, 1): g.flags(sq((c[0], AXIS + s * 7), 5.6, 6), '#b9694f', None, .9)
    g.line([at(c, 13, t) for t in np.linspace(math.pi * .2, math.pi * .8, 20)], '#8fa09b', .5); g.line([at(c, 13, -t) for t in np.linspace(math.pi * .2, math.pi * .8, 20)], '#8fa09b', .5)


def quarter(g, z, area, core, paths, flowers):
    """Everything between the core figure and the edges: hedged rose beds cut by narrow curving paths."""
    cuts = unary_union([LineString(p).buffer(.75, quad_segs=3) for p in paths])
    for p in paths: g.line(p, '#cdbb94', 1.7)
    for i, q in enumerate(sorted(getattr(area.difference(core).difference(cuts), 'geoms', [area]), key=lambda q: q.centroid.x)):
        if q.area > 5: g.bed(q.buffer(-.12), z, (flowers[i % len(flowers)], flowers[(i + 1) % len(flowers)]), 'hedge', .5, .4, 1.35, lambda x, y: (x + y) / 2.6)


def web(c, area, inner, spokes, seed):
    """Paths from the core to the rim, with a cross-link, as in the crazy-paved beds of the film."""
    out = []
    for i, a in enumerate(spokes):
        p, q = at(c, inner, a), at(c, 60, a + .1 * (-1) ** i); line = LineString([p, q]).intersection(area)
        if line.is_empty: continue
        line = max(getattr(line, 'geoms', [line]), key=lambda v: v.length); e = list(line.coords); m = ((e[0][0] + e[-1][0]) / 2 + math.sin(seed + i) * 2, (e[0][1] + e[-1][1]) / 2 + math.cos(seed + i * 2) * 2)
        out.append([e[0], m, e[-1]])
        if i % 2: out.append([m, at(m, 9, a + 1.5)])
    return out


def pedestal(k, c, z, r):
    """White four-lobed stand with a flower urn."""
    k.prism([at(c, r * (1 + .16 * math.cos(4 * t)), t) for t in np.arange(32) / 32 * math.tau], z, z + .7, 'ivory')
    lathe(k, *c, z + .7, [(.8, 0), (.8, .3), (.3, .6), (.28, 1.3), (.95, 2), (1.05, 2.3), (.7, 2.3)], 'ivory', 14); dome(k, *c, z + 2.75, .85, .6, 'rose-pink', 10, 3)


def rose_garden(park):
    z = park.land.base['garden'] + .12; g, k = Garden(ROSE.bounds), Kit(); B = '#b67b68'
    north, south = box(-379, -262, -264, -212), box(-379, -353, -264, -300); ring = Point(HUB).buffer(24.5)
    promenade(g, z, k); g.flags(ring, '#d3c09a', None, 1.4)
    # north-east: clover
    lobes = unary_union([Point(at(CLOVER, 9.4, a)).buffer(7.8) for a in np.arange(4) * math.pi / 2 + math.pi / 4] + [Point(CLOVER).buffer(8)])
    maze, wheel, court = sq(MAZE, 19.5), Point(WHEEL).buffer(18), sq(COURT, 14, 21)
    side = -323.5
    for c, y in (((side, -240), 1), ((side, -323.5), -1)): g.flags(Point(c).buffer(7), '#cfc0a0', None, .8); g.fill(Point(c).buffer(3.6), '#9b948a')
    circles = [Point(side, -240).buffer(7), Point(side, -323.5).buffer(7), LineString([(side, -262), (side, -212)]).buffer(1.2), LineString([(side, -353), (side, -300)]).buffer(1.2), ring]
    ne, nw = north.intersection(box(side, -400, -200, 0)), north.intersection(box(-400, -400, side, 0)); se, sw = south.intersection(box(side, -400, -200, 0)), south.intersection(box(-400, -400, side, 0))
    fans = [.35, 1.15, 1.57, 2.0, 2.8, 3.6, 4.3, 4.71, 5.2, 5.9]
    for area, core, c, r, seed, f in ((ne, lobes, CLOVER, 8, 1, ROSES), (nw, maze, MAZE, 10, 2, ROSES[1:] + ROSES[:1]), (se, court, COURT, 10, 3, ROSES[2:] + ROSES[:2]), (sw, wheel, WHEEL, 17, 4, ROSES[::-1])):
        quarter(g, z, area.difference(unary_union(circles)), core.buffer(.9), web(c, area, r, fans, seed), f)
    west = box(-396, -353, -382, -212)
    quarter(g, z, west.difference(LineString([(-400, AXIS), (-380, AXIS)]).buffer(14)), Point(0, 0).buffer(1), [[(-396, y + 4 * math.sin(y)), (-382, y)] for y in range(-346, -212, 9)], ROSES)
    g.flags(lobes, B, None, .7)
    for a in np.arange(4) * math.pi / 2 + math.pi / 4:
        p = at(CLOVER, 9.6, a); wedge = Polygon([p, at(p, 9, a + math.pi - .55), at(p, 9, a + math.pi + .55)]); g.bed(Point(p).buffer(4.6, 5).difference(wedge), z, ('rose-red', 'rose-pink'))
    pedestal(k, CLOVER, z, 2.6)
    g.flags(maze, B, None, .7); gaps = lambda w: unary_union([box(MAZE[0] - 60, MAZE[1] - w, MAZE[0] + 60, MAZE[1] + w), box(MAZE[0] - w, MAZE[1] - 60, MAZE[0] + w, MAZE[1] + 60)])
    g.bed(sq(MAZE, 18.6).difference(sq(MAZE, 16.6)).difference(gaps(2)), z, ('rose-white',), 'hedge', .9)
    g.bed(sq(MAZE, 13.6).difference(sq(MAZE, 11.2)).difference(gaps(6.4)), z, ('rose-pink',), 'hedge', .9); g.bed(unary_union([sq((MAZE[0] + 12.4 * x, MAZE[1] + 12.4 * y), 1.2 if x else 4.2, 1.2 if y else 4.2) for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]), z, ('rose-red',))
    g.bed(sq(MAZE, 8.4).difference(sq(MAZE, 5.6)).difference(gaps(1.6)), z, ('rose-red',), 'hedge', .9); pedestal(k, MAZE, z, 2.4)
    g.flags(court, B, None, .7)
    for s in (-1, 1):
        g.bed(sq((COURT[0], COURT[1] + s * 16.5), 4.6, 1.5), z, ('bloom-yellow',)); g.bed(sq((COURT[0], COURT[1] + s * 6.6), 7.6, 1.5).union(unary_union([sq((COURT[0] + e * 6.6, COURT[1] + s * 5), 1.2, 3) for e in (-1, 1)])), z, ('rose-white', 'rose-red'))
        for e in (-1, 1): g.bed(sq((COURT[0] + e * 10.6, COURT[1] + s * 13.5), 1.6, 5), z, ('rose-pink',))
    pedestal(k, COURT, z, 1.9)
    g.flags(wheel, '#cdb98f', None, .7)
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 8; wedge = Polygon([at(WHEEL, r, a + s * w) for r, s, w in ((5.4, -1, .2), (12.6, -1, .3), (13, 0, 0), (12.6, 1, .3), (5.4, 1, .2))]); g.bed(wedge, z, (ROSES[i % 4],))
    g.bed(Point(WHEEL).buffer(17.6).difference(Point(WHEEL).buffer(15.9)).difference(unary_union([LineString([WHEEL, at(WHEEL, 30, i * math.pi / 2)]).buffer(1.6) for i in range(4)])), z, ('bloom-orange', 'bloom-yellow'))
    pedestal(k, WHEEL, z, 2.4)
    for a in np.arange(4) * math.pi / 2 + math.pi / 4: p = at(WHEEL, 22.5, a); g.flags(Point(p).buffer(3), '#cbb88f', None, .7); lathe(k, *p, z, [(1.2, 0), (1.2, .4), (.3, .6), (.3, 1.2), (.9, 1.7), (.9, 1.9), (0, 1.8)], 'ivory', 12)
    fountain_plaza(g, z, k)
    for c in ((side, -240), (side, -323.5)): lathe(k, *c, z, [(2.6, 0), (2.6, .5), (2.3, .5), (2.3, .3)], 'granite', 20); k.cap([at(c, 2.35, i / 20 * math.tau) for i in range(20)], z + .38, 'pool-blue'); lathe(k, *c, z + .3, [(.4, 0), (.25, 1), (1.1, 1.5), (.2, 1.5), (.15, 2.2), (0, 2.5)], 'ivory', 12)
    details(k, z)
    k.bake('campus-rose-stone'); g.finish(park, 'rose-garden', z); return g


def details(k, z):
    """Pink rose arches over the cross paths and a white summer house."""
    for x, y0, y1 in ((-294, -222, -213), (-294, -312, -302), (-352, -219, -213), (-352, -312, -304), (-352, -353, -344), (-294, -353, -347)):
        for y in np.arange(y0, y1 + .1, 1.5): tube(k, [(x + 1.5 * math.cos(t), y, z + (1.9 if 0 < t < math.pi else 0) + 1.2 * math.sin(t)) for t in np.linspace(0, math.pi, 7)] , .07, 'rose-pink', 5); [beam(k, (x + s, y, z), (x + s, y, z + 1.9), .13, .13, 'rose-pink') for s in (-1.5, 1.5)]
        for t in np.linspace(.3, math.pi - .3, 5): beam(k, (x + 1.5 * math.cos(t), y0, z + 1.9 + 1.2 * math.sin(t)), (x + 1.5 * math.cos(t), y1, z + 1.9 + 1.2 * math.sin(t)), .3, .06, 'rose')
    c = (-303.5, -324.5)
    for a in np.arange(8) / 8 * math.tau: lathe(k, *at(c, 2.6, a), z, [(.16, 0), (.12, 3)], 'ivory', 6)
    lathe(k, *c, z, [(3, 0), (3, .25)], 'granite', 16); lathe(k, *c, z + 2.98, [(0, 0), (3, .01), (3, .3), (2.9, .33)], 'ivory', 16); dome(k, *c, z + 3.3, 2.9, 1.9, 'ivory', 16, 5)
