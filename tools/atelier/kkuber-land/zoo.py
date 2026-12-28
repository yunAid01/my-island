"""Animal quarter: thatched ring, round roofs, covered walk, huts, seal pool, panda hall."""
import math
from random import Random
import numpy as np
from shapely.geometry import Polygon
import animals
import facade
from form import Kit, beam, ccw, gable, lathe, offset
from craft import door, slab, window
from entries import corners, entrances, ground
from facade import crown, storeys
from houses import timbering
from mass import Frame, pyramid
from props import blob
from towers import arch, at, clock, faces, square


SHEDS = ((62, 1.45), (112, 1), (158, 1), (12, 1), (322, 1), (284, 1.1), (194, 1.1))      # degrees round the court, size


def thatched_ring(park):
    """Open round court: seven sheds with peaked thatch joined by a lower thatched arcade."""
    c = (262, -219); z = park.land.at(*c); k = Kit(); r0, r1, n = 13.2, 20, 48; gap = math.radians(205), math.radians(262)
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau
        if gap[0] < a < gap[1]: continue
        P = lambda r, t, h: (*at(c, r, t), z + h)
        for q, m in (([P(r1 + .9, a, 2.7), P(r1 + .9, b, 2.7), P(16.6, b, 5.6), P(16.6, a, 5.6)], 'thatch'), ([P(16.6, a, 5.6), P(16.6, b, 5.6), P(r0 - .9, b, 2.9), P(r0 - .9, a, 2.9)], 'thatch-dark'), ([P(r0 - .9, a, 2.7), P(r0 - .9, b, 2.7), P(r1 + .9, b, 2.5), P(r1 + .9, a, 2.5)], 'timber-dark'),
                     ([P(r1, a, -2), P(r1, b, -2), P(r1, b, 3), P(r1, a, 3)], 'timber'), ([P(17.4, b, -.3), P(17.4, a, -.3), P(17.4, a, 3.4), P(17.4, b, 3.4)], 'wine' if i % 4 == 1 else 'timber')): k.face(q, m)
        if i % 3 == 0: lathe(k, *at(c, r0, a), z - .3, [(.16, 0), (.13, 3.2)], 'bark', 5)
    for t, s in SHEDS:
        a = math.radians(t); p = at(c, 16.7, a); w = 4.4 * s; r = square(*p, w, a); k.prism(offset(r, -.8), z - 1, z + 3.6 * s, 'timber'); pyramid(k, r, z + 3.3 * s, 5.4 * s, 'thatch', .6); lathe(k, *p, z + 8.5 * s, [(.5, 0), (.3, .5), (0, 1)], 'thatch-dark', 6)
        o = max(faces(offset(r, -.8)), key=lambda g: math.dist(g.at(g.long / 2, 0), c)); [corners(k, q, 0, q.long, z - .8, z + 3.3 * s, 'timber-dark') for q in faces(offset(r, -.8))]; facade.GROUND(*o.at(o.long / 2, -.8)) < z + .8 and window(k, o, o.long / 2, z + 1.1, 1.7, 1.35, 'gold', 'glass-light', 'wine', 'rose-red', 'flat', (2, 1))
        g = min(faces(offset(r, -.8)), key=lambda g: math.dist(g.at(g.long / 2, 0), c)); arch(k, g, g.long / 2, 2.6, z, 2.5, 'glass-dark', .05, 'gold')
    for i in range(1, n, 3):                                 # shuttered openings and posts on the outside wall
        t = i / n * math.tau; p = at(c, r1 * .9975, t); f = Frame(at(p, 1.3, t - math.pi / 2), at(p, 1.3, t + math.pi / 2)); up = facade.GROUND(*f.at(1.3, -.8))
        if gap[0] < t < gap[1] or any(math.dist(p, at(c, 16.7, math.radians(q))) < 5.4 * w for q, w in SHEDS) or up > z + .6: continue
        slab(k, f, .1, .32, z - 1, z + 2.75, .1, 'timber-dark'); slab(k, f, 2.28, 2.5, z - 1, z + 2.75, .1, 'timber-dark'); window(k, f, 1.3, z + 1.05, 1.15, 1.1, 'timber-dark', 'glass-light', 'wine' if i % 2 else 'green-rail', 'bloom-yellow' if i % 2 else None)
    for i in range(9): a, d = i * 2.4, 2.6 + i * .55; table(k, *at(c, d, a), z, ('green-rail', 'red', 'yellow')[i % 3])
    k.bake('place-thatched-ring')


def table(k, x, y, z, m):
    lathe(k, x, y, z, [(0, .68), (.5, .68), (.5, .74), (0, .74)], 'timber', 8); lathe(k, x, y, z, [(.05, 0), (.05, 2.4)], 'frame', 5); lathe(k, x, y, z + 2.1, [(1.3, 0), (0, .55)], m, 8); lathe(k, x, y, z + 2.08, [(0, .52), (1.28, 0)], 'cream', 8)
    for a in (0, 2.1, 4.2): k.box(*at((x, y), .95, a), z, .38, .38, .44, 'timber', a)


def rooms(k, x, y, z, r):
    """Doors and wide windows round the drum under the eaves."""
    n = 12
    for i in range(n):
        a = i / n * math.tau; p = at((x, y), r * .995, a); f = Frame(at(p, 1.6, a - math.pi / 2), at(p, 1.6, a + math.pi / 2)); up = max(facade.GROUND(*f.at(u, -.9)) for u in (.6, 1.6, 2.6))
        if up > z + .9: continue
        if i % 3 == 0: door(k, f, 1.6, max(z, up) + .04, 2, 'timber-dark', 'timber', False)
        else: window(k, f, 1.6, z + 1.05, 1.5, 1.2, 'timber', 'glass-light', None, 'bloom-orange' if i % 2 else None, 'flat', (2, 1))


def round_roofs(park):
    """Two big round halls with low radial brown roofs, open below."""
    k = Kit()
    for x, y, r in ((208, -183, 13), (166.5, -161, 10.5)):
        _, z = park.building(x, y); lathe(k, x, y, z - 2, [(r - 2.4, 0), (r - 2.4, 5.4)], 'brick-tan', 24); rooms(k, x, y, z, r - 2.4); lathe(k, x, y, z - 2, [(r + .4, 0), (r + .4, 3.15), (r, 3.15), (r, 2)], 'stone', 32)
        for i in range(18): lathe(k, *at((x, y), r - .3, i / 18 * math.tau), z - .5, [(.18, 0), (.15, 3.9)], 'timber-dark', 6)
        for i in range(24):
            a, b = i / 24 * math.tau, (i + 1) / 24 * math.tau; P = lambda d, t, h: (*at((x, y), d, t), z + h); m = 'shingle' if i % 2 else 'shingle-wine'
            k.face([P(r + 1.4, a, 3), P(r + 1.4, b, 3), P(0, a, 3 + r * .34)], m); k.face([P(r + 1.4, b, 2.7), P(r + 1.4, a, 2.7), P(r - 2.4, a, 3.2), P(r - 2.4, b, 3.2)], 'timber-dark'); k.face([P(r + 1.4, a, 2.7), P(r + 1.4, b, 2.7), P(r + 1.4, b, 3), P(r + 1.4, a, 3)], 'half-timber')
        lathe(k, x, y, z + 2.8 + r * .34, [(.9, 0), (.9, .7), (0, 1.4)], 'shingle', 8)
    k.bake('place-round-halls')


def covered_walk(park):
    """The long shingled queue walk with its slate-hatted clock tower."""
    ring, z = park.building(240, -243); k = Kit(); pts = [(233, -247), (246, -259), (262, -273), (268, -279), (267.5, -304), (266, -322), (277, -324), (281, -333)]
    for i, (p, q) in enumerate(zip(pts, pts[1:])):
        f = Frame(p, q); h = [park.land.at(*f.at(f.long * t, v)) for t in (0, .5, 1) for v in (-3, 3)]; top = max(h); w = 3.6 if i else 7
        k.walls(f.rect(-.6, f.long + .6, -w, w), min(h) - 2, top + 1.2, 'timber-dark')
        for u in np.arange(.5, f.long, 3):
            for v in (-w + .2, w - .2): x, y = f.at(u, v); k.box(x, y, top + 1.2, .25, .25, 2.2, 'timber-dark', f.turn)
        gable(k, f, -.8, f.long + .8, -w, w, top + 3.4, w * .62, 'thatch-dark' if i else 'shingle', 'timber-dark', .7)
    c = (232, -252); s = square(*c, 2.5, .8); k.prism(s, z - 2, z + 6.4, 'timber')
    for g in faces(s): arch(k, g, g.long / 2, 2.4, z, 3.5, 'glass-dark', .06, 'gold'); timbering(k, g, 0, g.long, z + 3.9, z + 6.4)
    pyramid(k, s, z + 6.4, 4, 'slate-roof', 1.3); s = square(*c, 1.2, .8); k.prism(s, z + 8.2, z + 11.4, 'ivory'); [clock(k, g, g.long / 2, z + 10.2, .75) for g in faces(s)]; pyramid(k, s, z + 11.4, 3.4, 'slate-roof', .7)
    k.bake('place-covered-walk')


def huts(park):
    k = Kit()
    for x, y in ((187, -237), (164, -259), (198, -239), (241, -87), (497, -227), (503, -215), (573, -372), (589, -372)):
        ring, z = park.building(x, y); c = Polygon(ring).centroid; r = [at((c.x, c.y), 3.6, i * math.pi / 4) for i in range(8)]
        k.walls(offset(r, -.6), z - 2, z + 2.8, 'timber'); pyramid(k, r, z + 2.6, 3.4, 'thatch', .8); g = faces(offset(r, -.6))[5]; door(k, g, g.long / 2, max(z, park.land.at(*g.at(g.long / 2, -.6))) + .04, 1, 'green-rail', 'timber-dark', False); [corners(k, q, 0, q.long, z - .4, z + 2.75, 'timber-dark', .16) for q in faces(offset(r, -.6))]; [window(k, faces(offset(r, -.6))[j], g.long / 2, z + 1, .9, 1, 'timber-dark', 'glass-light', None, 'bloom-yellow', 'flat', (1, 1)) for j in (3, 7) if park.land.at(*faces(offset(r, -.6))[j].at(g.long / 2, -.6)) < z + .8]
    for x, y in ((325, -186), (393, -199), (467, -274), (570, -227), (533, -283), (686, -278), (738, -273), (593, -205), (529, -195), (341, -142), (328, -91), (316, -104)):
        ring, z = park.building(x, y); r = ccw([tuple(p) for p in ring]); k.walls(r, min(park.land.at(*p) for p in r) - 1, z, 'cast-rock'); storeys(k, r, z, ['shop'], 3.6, 'cast-rock'); crown(k, r, z + 3.6, 'cast-rock', .9); [entrances(k, g, z, 3.6, 3.4, 'timber-dark', 'timber', None, g.long > 8, True, 'timber-dark', 1.6, 1) for g in faces(r)]
        c = Polygon(r).representative_point(); s = square(c.x, c.y, 3.4, .5); k.walls(s, z + 3.6, z + 5, 'timber'); pyramid(k, s, z + 4.8, 3.2, 'thatch', 1.2)
    k.bake('place-valley-huts')


def seal_pool(park):
    """Seal stadium: blue pool, stage rocks, stepped stand under a sail."""
    ring, z = park.building(270, -102); k = Kit(); r = ccw([tuple(p) for p in ring]); k.walls(r, z - 5, z + 1, 'cast-rock'); k.cap(r, z + 1, 'stone')
    c = (263, -108); q = [(c[0] + 9 * math.cos(t), c[1] + 5.6 * math.sin(t)) for t in np.arange(24) / 24 * math.tau]; k.walls(offset(q, .6), z + 1, z + 1.9, 'sky'); k.cap(offset(q, .6), z + 1.88, 'sky'); k.cap(q, z + 1.93, 'pool-blue')
    f = Frame((282, -112), (274, -88))
    for i in range(6): k.prism(f.rect(1, 24, -9 + i * 1.3, -7.7 + i * 1.3), z + 1, z + 1.5 + i * .55, 'royal' if i % 2 else 'cyan', 'stone')
    for i in range(5): u = i * 5.6; p, q2 = f.at(u, -9.6), f.at(u, 1.5); beam(k, (*q2, z + 1), (*q2, z + 9), .3, .3, 'steel-white'); beam(k, (*q2, z + 9), (*p, z + 7.4), .22, .22, 'steel-white')
    for i in range(4): a, b = i * 5.6, (i + 1) * 5.6; t = [(*f.at(a, -9.6), z + 7.5), (*f.at(b, -9.6), z + 7.5), (*f.at(b, 1.5), z + 9.1), (*f.at(a, 1.5), z + 9.1)]; k.face(t, 'ivory' if i % 2 else 'cyan'); k.face([(x, y, h - .05) for x, y, h in t[::-1]], 'ivory')
    rng = Random(4); [blob(k, (252 + i * 2.6, -99 + (i % 2) * 2.5, z + 1.6), 2 + i % 3 * .6, 'cast-rock', rng, 8, 5, .8, .2) for i in range(5)]
    k.bake('place-seal-pool')
    for x, y, t in ((257, -106, .5), (264, -110, 1.6), (268, -106, 2.6)): park.put(park.keep('animal-seal', animals.seal), x, y, z + 1.85, t)


def panda_hall(park):
    """White hall with a stepped timber and glass canopy towards the road, bamboo yard outside."""
    ring, z = park.building(66, -49); r = ccw([tuple(p) for p in ring]); k = Kit(); k.walls(r, z - 12, z, 'cast-rock'); storeys(k, r, z, ['shop'], 4.4, 'ivory'); crown(k, r, z + 4.4, 'bamboo', .7); [entrances(k, g, z, 4.4, 3.4, 'green-rail', 'timber', None, True, True, 'bamboo') for g in faces(r)]; f = Frame((37, -60), (60, -80)); n = 6; w = f.long / n
    top = lambda j: z + 9.4 - abs(j - 3) * .55
    for j in range(n + 1): beam(k, (*f.at(j * w, 2), z + 5.2), (*f.at(j * w, 32), top(j)), .5, .9, 'timber', True); beam(k, (*f.at(j * w, 32), z + 4.4), (*f.at(j * w, 32), top(j)), .4, .4, 'timber'); beam(k, (*f.at(j * w, 2), z + 4), (*f.at(j * w, 2), z + 5.4), .4, .4, 'timber')
    for j in range(n): p = lambda i, v, e=0.: (*f.at(i * w, v), (z + 5.75 if v < 9 else top(i) + .5) + e); q = [p(j, 2), p(j + 1, 2), p(j + 1, 32), p(j, 32)]; k.face(q, 'mint-roof' if j % 2 else 'glass-light'); k.face([(a, b, c - .06) for a, b, c in q[::-1]], 'cream')
    k.bake('place-panda-hall')
    for x, y, t in ((100, -72, 1), (105, -66, 3.4), (97, -80, 5)): park.put(park.keep('animal-panda', animals.panda), x, y, None, t, .62)


def zoo(park):
    for draw in (thatched_ring, round_roofs, covered_walk, huts, seal_pool, panda_hall): draw(park)
