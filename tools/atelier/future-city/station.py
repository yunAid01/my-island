"""Future City central station: sky-blue long roof with white curved flanks over the stream, deep-blue front hall at the main road."""
import math
import numpy as np
from random import Random
import fronts
from mass import Frame
from shapely.geometry import Point, Polygon
from shapes import Kit
import concourse, hall    # noqa: E401
from platforms import BED, F, FLOOR, HALF, LONG, OPEN, TOP, platforms, ring
from lettering import letters
from skins import beam, slab
from town import CITY

HALL = 158                                        # where the long roof meets the front hall
FLANK = [(HALF, FLOOR + 3.2)] + [(HALF - 5.4 * (1 - math.cos(t)), FLOOR + 3.2 + 4.6 * math.sin(t)) for t in np.linspace(.2, math.pi / 2, 7)]


def sheet(k, profile, u0, u1, mat, back=None):
    """Extrudes a cross-section [(v, z)…] along the platforms, facing up; `back` is seen from below."""
    for (v0, z0), (v1, z1) in zip(profile, profile[1:]):
        p = [(*F.at(u0, v0), z0), (*F.at(u1, v0), z0), (*F.at(u1, v1), z1), (*F.at(u0, v1), z1)]
        a, b, c = p[:3]; up = (b[0] - a[0]) * (p[3][1] - a[1]) - (b[1] - a[1]) * (p[3][0] - a[0])
        p = p if up > 0 or abs(up) < 1e-6 and v0 < 0 else p[::-1]
        k.face(p, mat)
        if back: k.face([(x, y, z - .05) for x, y, z in p[::-1]], back)


def deck(k, town, land):
    slab(k, Polygon(ring(0, LONG, -HALF, HALF)).difference(concourse.holes(OPEN, TOP)), BED - 1.5, BED, 'concrete', 'ballast', True)
    for u in np.arange(4, 74, 14):                 # over the stream and the riverside street the station stands on columns
        for v in (-12.5, -4.2, 4.2, 12.5):
            x, y = F.at(u, v)
            if town.road.buffer(1.6).contains(Point(x, y)): continue
            h = land.at(x, y); k.drum(x, y, h - 2.5, .85, .85, BED - 1.5 - h + 2.5, 'pearl', 14)
    for u in (78, 98, 118, 138, 158, 178, 198, 215):
        for v in (-HALF + .5, HALF - .5): k.box(*F.at(u, v), CITY - .5, 1.6, 1.6, BED - 1 - CITY, 'granite', F.turn)
    a, b, w = *concourse.DOOR, HALF - 1.2; ends = [((78, w), (78, -w)), ((LONG - 3, -w), (LONG - 3, -concourse.HALL)), ((LONG - 3, concourse.HALL), (LONG - 3, w)), ((78, -w), (a, -w)), ((b, -w), (LONG - 3, -w)), ((LONG - 3, w), (b, w)), ((a, w), (78, w))]
    for p, q in ends:                              # glass round the lobby, open where one walks in
        g = Frame(F.at(*p), F.at(*q)); n = max(1, round(g.long / 3.6)); wall = [g.at(0, 0), g.at(g.long, 0)]
        for z0, z1, mat in ((CITY - .4, CITY + .5, 'granite-dark'), (CITY + .5, BED - 1.5, 'glass-sky')): k.face([(*wall[0], z0), (*wall[1], z0), (*wall[1], z1), (*wall[0], z1)], mat)
        for i in range(n + 1): k.box(*g.at(g.long * i / n, 0), CITY, .18, .3, BED - 1.5 - CITY, 'pearl', g.turn)
        k.box(*g.at(g.long / 2, 0), CITY + 3.3, g.long, .34, .25, 'pearl', g.turn)
    for p, q in (((a, -w), (b, -w)), ((b, w), (a, w)), ((LONG - 3, -concourse.HALL), (LONG - 3, concourse.HALL))): g = Frame(F.at(*p), F.at(*q)); fronts.block(k, g, 0, g.long, CITY + 3.38, BED - 1.5, -.05, 0, 'glass-sky')


def long_roof(k):
    for s in (-1, 1):
        wall = [(s * HALF, BED), (s * HALF, FLOOR + 1.1)]; sheet(k, wall, 0, HALL, 'pearl', 'concrete')
        sheet(k, [(s * (HALF - .02), FLOOR + 1.1), (s * (HALF - .02), FLOOR + 3.2)], 0, HALL, 'glass-sky', 'glass-sky')
        sheet(k, [(s * v, z) for v, z in FLANK], 0, HALL, 'pearl', 'pearl')
        for u in np.arange(0, HALL + 1, 7.9):      # ribs that show as teeth along the edge, as on the real roof
            for (v0, z0), (v1, z1) in zip(FLANK, FLANK[1:]): beam(k, (*F.at(u, s * (v0 + .1)), z0), (*F.at(u, s * (v1 + .05)), z1 + .08), .32, .26, 'steel')
            k.box(*F.at(u, s * HALF), BED, .5, .4, FLOOR + 3.4 - BED, 'pearl', F.turn)
        z = FLOOR + 9.3; roof = [(s * 11.4, z), (0, z - 1.7)]
        sheet(k, roof, -3.5, HALL + 1, 'sky-roof', 'pearl'); sheet(k, [(s * 11.4, z - .5), (s * 11.4, z)], -3.5, HALL + 1, 'deep-roof')
        for u, d in ((-3.5, 1), (HALL + 1, -1)):   # blue edge that makes the V at each end
            a, b = (*F.at(u, s * 11.4), z), (*F.at(u, 0), z - 1.7); beam(k, (a[0], a[1], a[2] - .25), (b[0], b[1], b[2] - .25), .3, .55, 'deep-roof')
        for u in np.arange(4, HALL - 6, 11): sheet(k, [(s * 9.6, z - .2), (s * 4.2, z - 1.0)], u, u + 8, 'solar')
        for v in (2.2, 9.4): beam(k, (*F.at(1, s * v), z - 1.55 + (v - 2.2) * .149), (*F.at(HALL, s * v), z - 1.55 + (v - 2.2) * .149), .22, .08, 'glow-white')


def front_hall(k):
    top, eave = FLOOR + 10.2, FLOOR + 7.4
    for s in (-1, 1):
        sheet(k, [(s * HALF, BED), (s * HALF, FLOOR + 1.2)], HALL, LONG, 'granite', 'concrete'); sheet(k, [(s * (HALF - .05), FLOOR + 1.2), (s * (HALF - .05), eave)], HALL, LONG, 'glass-blue', 'glass-blue')
        for u in np.arange(HALL, LONG + .1, 6.4): k.box(*F.at(u, s * HALF), BED, .5, .5, eave - BED, 'pearl', F.turn)
        sheet(k, [(s * (HALF + .9), eave), (0, top)], HALL + .6, LONG + 3, 'deep-roof', 'pearl'); sheet(k, [(s * (HALF + .9), eave - .5), (s * (HALF + .9), eave)], HALL + .6, LONG + 3, 'pearl')
        for u in np.arange(HALL + 4, LONG, 6.4): beam(k, (*F.at(u, s * (HALF + .8)), eave + .08), (*F.at(u, 0), top + .08), .22, .14, 'pearl')
    for u, turn in ((LONG + 2.2, 1), (HALL + .8, -1)):   # glazed gable above the trains
        p = [(*F.at(u, -HALF), eave - .2), (*F.at(u, HALF), eave - .2), (*F.at(u, 0), top - .1)]; k.face(p if turn > 0 else p[::-1], 'glass-blue'); k.face(p[::-1] if turn > 0 else p, 'glass-blue')
        beam(k, (*F.at(u, -HALF), eave - .3), (*F.at(u, HALF), eave - .3), .4, .6, 'pearl')
    k.box(*F.at(LONG + 3, 0), eave - .9, .5, 25, 2.4, 'frame', F.turn)
    letters(k, '죽전역  미래도시 중앙역', *F.at(LONG + 3.32, 0), eave - .25, 1.45, 'glow-white', F.turn)


def flank(k):
    """What a walker sees along both long sides: cladding joints, a light line, big letters, rain pipes, lit lobby windows."""
    rng = Random(41)
    for s in (-1, 1):
        w = HALF; g = Frame(F.at(0, -w), F.at(LONG, -w)) if s < 0 else Frame(F.at(LONG, w), F.at(0, w)); at = lambda u: u if s < 0 else LONG - u
        fronts.block(k, g, *sorted((at(0), at(LONG))), BED - .1, BED + .12, 0, .16, 'steel'); fronts.block(k, g, *sorted((at(1), at(LONG - 1))), BED - .2, BED - .1, 0, .1, 'glow-warm'); fronts.block(k, g, *sorted((at(0), at(HALL))), FLOOR + .98, FLOOR + 1.12, 0, .2, 'pearl')
        for u in np.arange(1.98, HALL, 1.975):
            if u % 7.9 > .3 and 7.9 - u % 7.9 > .3: fronts.block(k, g, at(u) - .03, at(u) + .03, BED + .12, FLOOR + .98, 0, .05, 'steel')
        fronts.block(k, g, *sorted((at(0), at(HALL))), BED + 1.22, BED + 1.27, 0, .05, 'steel')
        for u in np.arange(7.9, HALL, 23.7): k.box(*F.at(u + .42, s * (HALF + .12)), CITY + .1 if u > 78 else BED - 1.5, .14, .14, (FLOOR + 3.2) - (CITY + .1 if u > 78 else BED - 1.5), 'steel', F.turn)
        for u, text, size in ((118.5, '미래도시 중앙역', 1.7), (39.5, '죽전역', 1.7)): fronts.block(k, g, at(u) - len(text) * .95, at(u) + len(text) * .95, BED + .2, FLOOR + .9, .05, .2, 'deep-roof'); fronts.word(k, g, at(u), BED + .75, 1.35, text, 'glow-white', .22)
        h = Frame(F.at(78, -w + 1.2 - .62), F.at(LONG - 3, -w + 1.2 - .62)) if s < 0 else Frame(F.at(LONG - 3, w - 1.2 + .62), F.at(78, w - 1.2 + .62)); z = CITY + .17; n = 38; q = h.long / n     # shop windows of the arcade under the platforms
        for i in range(n):
            c = (i + .5) * q; u = 78 + c if s < 0 else LONG - 3 - c
            if 77 < u < 99 or min(abs(u - x) for x in (78, 98, 118, 138, 158, 178, 198, 215)) < 2.2: continue
            if i % 4 == 1: fronts.door(k, h, c, z, 2, -.15, 'pearl', deep=.62)
            elif i % 4 != 3: fronts.block(k, h, c - q / 2 + .12, c + q / 2 - .12, z - .6, z + .4, -.6, 0, 'granite'); fronts.display(k, h, c - q / 2 + .15, c + q / 2 - .15, z + .4, z + 3.0, rng, .6); [fronts.block(k, h, x - .04, x + .04, z + .4, z + 3.0, -.6, 0, 'pearl') for x in (c - q / 2 + .12, c + q / 2 - .12)]; fronts.block(k, h, c - q / 2 + .1, c + q / 2 - .1, z + 3.0, z + 3.12, -.6, .06, 'pearl')


def entrance(k, side, title):
    """Way in from the street: a wide sliding door behind a curved blue canopy on four posts, a clock and the name."""
    w = side * (HALF - 1.2); g = Frame(F.at(79.4, w), F.at(96.6, w)) if side < 0 else Frame(F.at(96.6, w), F.at(79.4, w)); z = CITY + .17; m = g.long / 2; P = lambda u, o, h: (*g.at(u, -o), z + h); [fronts.block(k, g, *q, 0, .06, 'pearl') for q in ((1, m - 5.1, z, z + 4.3), (m + 5.1, g.long - 1, z, z + 4.3), (m - 5.1, m + 5.1, z + 3.22, z + 4.3))]; k.prism(g.rect(-1.5, g.long + 1.5, -6.6, 0), CITY - .3, z + .005, 'kerb', 'paving-grid')
    for u in (m - 6.4, m + 6.4): fronts.block(k, g, u - 1.0, u + 1.0, z + .5, z + 2.9, .06, .16, 'frame'); fronts.pane(k, g, u - .9, u + .9, z + .6, z + 2.8, .17, 'glow-white'); fronts.block(k, g, u - .7, u + .7, z + 1.0, z + 1.06, .17, .19, 'art-a'); fronts.block(k, g, u - .35, u - .3, z + .8, z + 2.6, .17, .19, 'art-b'); fronts.block(k, g, u - .7, u + .4, z + 1.9, z + 1.96, .17, .19, 'art-c')
    arc = [(4.9 * t, 3.75 + 1.15 * math.sin(t * math.pi * .62)) for t in np.linspace(0, 1, 8)]
    for (o0, h0), (o1, h1) in zip(arc, arc[1:]): k.face([P(.4, o1, h1), P(g.long - .4, o1, h1), P(g.long - .4, o0, h0), P(.4, o0, h0)], 'sky-roof'); k.face([P(.4, o0, h0 - .16), P(g.long - .4, o0, h0 - .16), P(g.long - .4, o1, h1 - .16), P(.4, o1, h1 - .16)], 'timber')
    for u in np.linspace(.4, g.long - .4, 7): [beam(k, P(u, a[0], a[1] - .06), P(u, b[0], b[1] - .06), .16, .3, 'pearl') for a, b in zip(arc, arc[1:])]
    o, h = arc[-1]; beam(k, P(.3, o, h - .1), P(g.long - .3, o, h - .1), .16, .42, 'pearl'); beam(k, P(.5, o + .1, h - .28), P(g.long - .5, o + .1, h - .28), .05, .06, 'glow-white')
    for u in (1.2, 6.2, g.long - 6.2, g.long - 1.2): k.drum(*g.at(u, -4.1), z - .3, .17, .14, arc[6][1] + .2, 'pearl', 12); k.drum(*g.at(u, -4.1), z, .28, .22, .18, 'granite-dark', 12)
    fronts.block(k, g, m - 5.6, m + 5.6, z + 4.95, z + 6.15, o - .3, o - .08, 'deep-roof'); fronts.word(k, g, m, z + 5.25, .84, title, 'glow-white', o - .06); [fronts.block(k, g, m + e - .06, m + e + .06, z + h - .1, z + 5.0, o - .24, o - .14, 'steel') for e in (-4.8, 0, 4.8)]
    for t in (0, math.pi):                        # clock on a slim pillar beside the way in, readable from both sides
        c = g.at(-.6, -5.6); f = Frame(c, (c[0] + math.cos(g.turn + t), c[1] + math.sin(g.turn + t))); p = lambda r, q, o=.13: (*f.at(r * math.cos(q), -o), z + 3.9 + r * math.sin(q)); turns = np.linspace(0, math.tau, 25); k.face([p(.55, q) for q in turns[:-1]], 'pearl')
        for a, b in zip(turns, turns[1:]): k.face([p(.55, a), p(.64, a), p(.64, b), p(.55, b)], 'deep-roof'); k.face([p(.64, a), p(.64, a, 0), p(.64, b, 0), p(.64, b)], 'deep-roof')
        for i in range(12): q = i * math.tau / 12; beam(k, p(.43, q, .14), p(.5, q, .14), .02, .035, 'frame')
        beam(k, p(0, 0, .15), p(.4, math.pi / 2 - .2, .15), .02, .04, 'frame'); beam(k, p(0, 0, .16), p(.27, math.pi * .85, .16), .02, .06, 'frame')
    c = g.at(-.6, -5.6); k.drum(*c, z - .4, .11, .08, 3.7, 'deep-roof', 10); k.drum(*c, z - .1, .3, .2, .3, 'granite-dark', 12)


def station(town, land):
    k = Kit(); deck(k, town, land); platforms(k); long_roof(k); front_hall(k); flank(k); entrance(k, -1, '죽전역 중앙 광장'); entrance(k, 1, '죽전역 서쪽 나가는 곳'); k.prism(F.rect(LONG - 2.9, LONG + 2.2, -7, 7), CITY - .3, CITY + .175, 'kerb', 'paving-grid'); k.bake('bldg-901-미래도시 중앙역 (죽전역)')
    k = Kit(); concourse.lobby(k); hall.fittings(k); return k.bake('bldg-901-죽전역 대합실')
