"""Water park on the northern hill: funnel slide, red racer, twisted tower, wave pool, Mediterranean hall. Simplified."""
import math
import numpy as np
from shapely.geometry import Polygon
from form import Kit, beam, ccw, dome, gable, lathe, offset, tube
from entries import entrances
from facade import crown, storeys
from mass import Frame, pyramid
from towers import arch, at, faces, finial, merlons, square, turret


def slide(k, land, pts, r, mats, legs=3):
    """Closed tube along a smoothed path, held by posts."""
    from track import even, smooth
    p = even(smooth(even(pts, 1., False), 2.2, False), 1.6, False)
    tube(k, p, r, [m for m in mats for _ in range(3)], 10)
    for i in range(2, len(p), legs * 2):
        x, y, z = p[i]; g = land.at(x, y)
        if z - g > r + 1: beam(k, (x, y, g - 1), (x, y, z - r + .1), .3, .3, 'steel-white')


def tower(k, x, y, z, w, h, cap):
    s = square(x, y, w)
    for p in s: beam(k, (*p, z - 1), (*p, z + h + 3), .35, .35, 'timber-dark')
    for q in np.arange(3, h + .1, (h - 3) / max(1, round((h - 3) / 3.6))): k.prism(square(x, y, w + .3), z + q - .25, z + q, 'timber')
    for a, b in zip(s, s[1:] + s[:1]): beam(k, (*a, z), (*b, z + h), .16, .16, 'timber-dark'); beam(k, (*a, z + h + 1), (*b, z + h + 1), .12, .12, 'ivory')
    pyramid(k, s, z + h + 3, w * 1.1, cap, .9); finial(k, x, y, z + h + 2.9 + w * 1.1, 1)


def slides(park):
    land, k = park.land, Kit(); g = land.at
    x, y = -215, 440; z = g(x, y); h = 17; tower(k, x, y, z, 3.4, h, 'slate-roof')
    slide(k, land, [(x + 3, y, z + h), (x + 14, y + 8, z + h - 1), (x + 28, y + 4, z + h - 2.4), (x + 36, y - 10, z + h - 3.6), (x + 30, y - 24, z + h - 5), (x + 18, y - 26, z + h - 6)], 1.7, ('royal', 'cyan', 'sky'))
    c = np.array((x + 6., y - 25., max(z, g(x + 6, y - 25)) + 7)); n = 28                      # the great funnel lies on its side
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau; P = lambda t, r, d: (c[0] - d, c[1] + r * math.cos(t), c[2] + r * math.sin(t)); m = ('royal', 'cyan')[i % 2]
        for r0, d0, r1, d1 in ((1.8, -12, 4.6, -4), (4.6, -4, 6.8, 5)): q = [P(a, r0, d0), P(b, r0, d0), P(b, r1, d1), P(a, r1, d1)]; k.face(q[::-1], m); k.face([(u + .06, v, w) for u, v, w in q], 'sky')
    for s in (-5, 5): beam(k, (c[0] - 3, c[1] + s, g(c[0] - 3, c[1] + s) - 1), (c[0] - 3, c[1] + s * .8, c[2] - 3), .5, .5, 'steel-white')
    x, y = -70, 455; z = g(x, y); h = 15; tower(k, x, y, z, 3, h, 'terracotta')
    for s, tone, m in ((0, ('yellow',), 1), (2.1, ('orange',), -1), (4.2, ('red', 'orange'), 1)): slide(k, land, [(*at((x, y), 3 + 7 * min(1, t * 3), s + m * t * 5), z + h - .5 - t * (h - 1.6)) for t in np.linspace(0, 1, 16)], .95, tone)
    x, y = 0, 430; z = g(x, y); tower(k, x, y, z, 2.8, 11, 'mint-roof')
    for j in range(3): slide(k, land, [(x + 3 + 2.5 * i, y - 8 + j * 8 + 6 * math.sin(i * .9 + j * 2), max(z + 10.4 - i * .8, g(x + 3 + 2.5 * i, y) + 1.4)) for i in range(13)], .85, ('mint-roof', 'aqua'))
    a, b = (-168, 432), (-138, 388); h0, h1 = max(g(*a) + 17, g(*b) + 14), g(*b) + 1.2; f = Frame(a, b); L = f.long            # two-lane red racer
    for v in (-2.4, 0, 2.4):
        pts = [(*f.at(L * t, v), h1 + (h0 - h1) * (1 - t) ** 1.5) for t in np.linspace(0, 1, 14)]
        for p, q in zip(pts, pts[1:]): v and beam(k, p, q, 1.9, .16, 'red', True); beam(k, (*p[:2], p[2] + .3), (*q[:2], q[2] + .3), .25, .6, 'ivory')
        for p in pts[1:-2:3]: beam(k, (*p[:2], g(*p[:2]) - 1), (*p[:2], p[2]), .25, .25, 'steel-white')
    x, y = f.at(-2, 0); tower(k, x, y, g(x, y), 2.4, h0 - g(x, y) - .2, 'red-roof'); k.bake('place-water-slides')


def pools(park):
    land, k = park.land, Kit(); w = Kit()
    for (x, y), (a, b), turn, m in (((-125, 330), (30, 21), .5, 'wave'), ((-110, 405), (15, 9), .2, ''), ((-60, 400), (11, 8), 1.1, ''), ((-30, 385), (8, 12), .3, ''), ((-150, 470), (13, 7), .7, '')):
        r = [(x + a * math.cos(t) * math.cos(turn) - b * math.sin(t) * math.sin(turn), y + a * math.cos(t) * math.sin(turn) + b * math.sin(t) * math.cos(turn)) for t in np.arange(40) / 40 * math.tau]; z = max(land.at(*p) for p in r) + .25
        k.walls(offset(r, 2.4), z - 9, z, 'cast-rock'); k.cap(offset(r, 2.4), z, 'cream'); w.cap(r, z + .06, 'pool-blue')
        if m:
            for d in (4, 8, 12): q = offset(r, -d)[3:18]; tube(w, [(*p, z + .1) for p in q], .28, 'foam', 5)
        for i in range(0, 40, 5): p = offset(r, 1.4)[i]; lathe(k, *p, z, [(.05, 0), (.05, 2.2)], 'ivory', 5); lathe(k, *p, z + 1.9, [(1.5, 0), (0, .7)], ('red', 'yellow', 'cyan')[i // 5 % 3], 9); lathe(k, *p, z + 1.88, [(0, .6), (1.48, 0)], 'ivory', 9)
    k.bake('place-water-pools'); w.bake('water-pools')


def hall(park):
    """Painted Mediterranean front before a big grey roof."""
    ring, z = park.building(-60, 525); r = ccw([tuple(p) for p in ring]); k = Kit(); k.walls(r, z - 14, z, 'granite'); storeys(k, r, z, ['tall', 'sash'], 4.4, 'butter'); crown(k, r, z + 8.8, 'cream', 1); [entrances(k, g, z, 4.4, 1.95, 'royal', 'ivory', None, False) for g in faces(r)]; c = Polygon(r).centroid; k.prism(square(c.x + 6, c.y, 15), z + 8.8, z + 12, 'steel-white', 'slate-roof')
    low = min(p[1] for p in r); f = Frame((-71, low), (-24, low)); u = 0
    for i, (w, h, wall, roof) in enumerate(((10, 9, 'blush', 'terracotta'), (8, 12, 'butter', 'terracotta'), (9, 8, 'rose', 'red-roof'), (10, 10.5, 'gold', 'terracotta'), (9.8, 9, 'ivory', 'red-roof'))):
        s = f.rect(u, u + w, -1.8, 5); k.walls(s, z - 12, z, 'granite'); storeys(k, s, z, ['arcade', 'sash', 'sash'][:max(2, int(h / 4))], h / max(2, int(h / 4)), wall); pyramid(k, s, z + h, 2.4, roof, .6); entrances(k, faces(ccw(s))[0], z, h / max(2, int(h / 4)), 3.6, ('royal', 'green-rail', 'wine')[i % 3], 'ivory', ('red', 'cyan', 'yellow')[i % 3]); u += w
    lathe(k, -76, 497, z - 12, [(5, 0), (5, 22), (5.4, 22.4)], 'rose', 18); lathe(k, -76, 497, z + 10, [(6, 0), (0, 3.4)], 'terracotta', 18)
    s = square(-18, 497, 3.2); k.prism(s, z - 12, z + 15, 'gold'); merlons(k, s, z + 15, .8, 1, 'gold')
    for g in faces(s): arch(k, g, g.long / 2, 2, z + 9, 3.4, 'glass-dark', .06, 'ivory')
    x, y = 20, 488; h = park.land.at(x, y)
    for i in range(6): lathe(k, x, y, h - 1 + i * 2.1, [(2.5 - i * .17, 0), (2.5 - (i + 1) * .17, 2.1)], 'ivory' if i % 2 else 'red', 14)         # striped lighthouse
    lathe(k, x, y, h + 11.55, [(0, 0), (2, .01), (2, .4), (1.1, .4), (1.1, 1.8), (1.5, 1.9), (0, 3.2)], ['ivory', 'ivory', 'ivory', 'glass-light', 'red', 'red'], 12); k.bake('place-water-hall')


def water(park): hall(park); slides(park); pools(park)
