"""Future City central station: sky-blue long roof with white curved flanks over the stream, deep-blue front hall at the main road."""
import math
import numpy as np
from mass import Frame
from shapely.geometry import Point, Polygon
from shapes import Kit
from skins import beam, letters
from town import CITY, RAIL

BED, FLOOR = RAIL - .42, RAIL + 1.1
A, B = (-12.1, -116), (-5, 106)
F = Frame(A, B)                                   # u runs north along the platforms, v to the west
LONG, HALF = F.long, 16.2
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


def ring(u0, u1, v0, v1): return F.rect(u0, u1, v0, v1)


def deck(k, town, land):
    k.prism(ring(0, LONG, -HALF, HALF), BED - 1.5, BED, 'concrete', 'ballast'); k.cap(ring(0, LONG, -HALF, HALF), BED - 1.5, 'concrete', False)
    for u in np.arange(4, 74, 14):                 # over the stream and the riverside street the station stands on columns
        for v in (-12.5, -4.2, 4.2, 12.5):
            x, y = F.at(u, v)
            if town.road.buffer(1.6).contains(Point(x, y)): continue
            h = land.at(x, y); k.drum(x, y, h - 2.5, .85, .85, BED - 1.5 - h + 2.5, 'pearl', 14)
    for u in (78, 98, 118, 138, 158, 178, 198, 215):
        for v in (-HALF + .5, HALF - .5): k.box(*F.at(u, v), CITY - .5, 1.6, 1.6, BED - 1 - CITY, 'granite', F.turn)
    lobby = ring(78, LONG - 3, -HALF + 1.2, HALF - 1.2); k.walls(lobby, CITY - .4, CITY + .5, 'granite-dark'); k.walls(lobby, CITY + .5, BED - 1.5, 'glass-sky')
    for a, b in zip(lobby, lobby[1:] + lobby[:1]):
        g = Frame(a, b); n = round(g.long / 3.6)
        for i in range(n + 1): k.box(*g.at(g.long * i / n, 0), CITY, .18, .3, BED - 1.5 - CITY, 'pearl', g.turn)
        k.box(*g.at(g.long / 2, 0), CITY + 3.3, g.long, .34, .25, 'pearl', g.turn)


def platforms(k):
    for s in (-1, 1):
        v0, v1 = sorted((s * 3.75, s * 10.9)); r = ring(2, LONG - 2, v0, v1); k.prism(r, BED, FLOOR, 'concrete', 'paving-grid')
        for v in (v0, v1):
            d = .45 if v == v0 else -.45; k.cap(ring(3, LONG - 3, *sorted((v + d, v + d * 1.9))), FLOOR + .015, 'mark-yellow'); k.cap(ring(3, LONG - 3, *sorted((v + d * .3, v + d * .6))), FLOOR + .02, 'glow-mint')
        for u in np.arange(12, LONG - 6, 9.5):
            c = F.at(u, s * 7.3); k.drum(*c, FLOOR, .26, .2, 8, 'pearl', 10)
            for w in (-3.2, 3.2): beam(k, (*c, FLOOR + 6.2), (*F.at(u, s * 7.3 + w), FLOOR + 8.1), .16, .16, 'pearl')
        for u in np.arange(26, LONG - 20, 28):
            c = F.at(u, s * 7.3); k.box(*c, FLOOR, 3.2, .5, .46, 'timber', F.turn); k.box(*F.at(u + 9, s * 7.3), FLOOR + 3, .2, 3, .9, 'frame', F.turn); [k.box(*F.at(u + 9, s * 7.3 + d), FLOOR + 3.85, .06, .06, 4.9, 'frame', F.turn) for d in (-1.2, 1.2)]; k.box(*F.at(u + 9.15, s * 7.3), FLOOR + 3.1, .06, 2.7, .7, 'glow-white', F.turn)
        for u in (92, 150, 196):                   # stairs down to the lobby inside glass
            r = ring(u, u + 11, s * 7.3 - 1.9, s * 7.3 + 1.9); k.walls(r, FLOOR, FLOOR + 1.15, 'glass-sky'); k.cap(r, FLOOR + .03, 'void')
            for v in (-1.9, 1.9): beam(k, (*F.at(u, s * 7.3 + v), FLOOR + 1.2), (*F.at(u + 11, s * 7.3 + v), FLOOR + 1.2), .09, .09, 'steel')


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


def entrance(k):
    """Way in from the square: doors, a canopy on two posts and the station name."""
    a, b = F.at(100, -HALF + 1.2), F.at(84, -HALF + 1.2); g = Frame(b, a); z = CITY + .17                 # u along the wall, -v towards the square
    k.prism(g.rect(1, g.long - 1, -3.6, 0), z + 3.55, z + 3.85, 'pearl', 'deep-roof'); k.cap(g.rect(1, g.long - 1, -3.6, 0), z + 3.55, 'timber', False)
    for u in (1.6, g.long - 1.6): k.box(*g.at(u, -3.2), z - .3, .24, .24, 3.9, 'pearl', g.turn)
    for i in range(4):
        u = g.long / 2 - 3.6 + i * 2.4
        for d in (-.62, .62): k.box(*g.at(u + d, -.2), z, .06, .1, 2.35, 'frame', g.turn)
        k.box(*g.at(u, -.2), z + 2.3, 1.3, .1, .1, 'frame', g.turn); k.box(*g.at(u, -.17), z + .02, 1.18, .05, 2.28, 'glass-light', g.turn)
    k.box(*g.at(g.long / 2, -3.66), z + 3.9, 9.6, .16, 1.0, 'frame', g.turn); letters(k, '죽전역 중앙 광장', *g.at(g.long / 2, -3.76), z + 4.12, .78, 'glow-white', g.turn - math.pi / 2, .02)


def station(town, land):
    k = Kit(); deck(k, town, land); platforms(k); long_roof(k); front_hall(k); entrance(k); return k.bake('bldg-901-미래도시 중앙역 (죽전역)')
