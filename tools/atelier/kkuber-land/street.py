"""Entrance street: gate, palace with the turquoise dome, campanile hall, castle front, mural halls, domed bazaar, red-roof hall, brick station."""
import math
import numpy as np
from form import Kit, ccw, dome, gable, lathe, offset, tube
from facade import band, crown, storeys
from mass import Frame, block, panel, pyramid
from towers import arch, at, campanile, clock, faces, finial, light_tree, merlons, minaret, pagoda, square, turret


def hall(k, ring, z, h, wall, looks=('plain',), tall=4., top=None):
    """Plain large hall with a parapet; the detail hangs in front."""
    ring = ccw([tuple(p) for p in ring]); k.walls(ring, z - 8, z, 'granite-dark'); t = storeys(k, ring, z, list(looks), tall, wall)
    if t < z + h: k.walls(ring, t, z + h, wall)
    band(k, ring, z + h - .5, .4, .3, top or 'ivory'); crown(k, ring, z + h, wall, .9); return z + h


def palace(k, park):
    """North tip of the east side: cream and pale blue panels, crenellations, one large and four small turquoise domes."""
    ring, z = park.building(150, 90); hall(k, ring, z, 7, 'ivory', ('shop',), 4.2)
    box = ccw([(151, 126), (151, 146), (172, 156), (183, 150), (185, 137), (172, 124)]); k.prism(box, z, z + 10.5, 'cream', 'ivory'); merlons(k, box, z + 10.5, .8, .9, 'cream')
    for f in faces(box):
        n = max(1, round(f.long / 4.2)); w = f.long / n
        for i in range(n): u = (i + .5) * w; panel(k, f, u - w * .38, u + w * .38, z + .6, z + 9.8, 'sky', .05); arch(k, f, u, w * .56, z + .2, 5.2, 'glass-dark', .1, 'ivory'); arch(k, f, u, w * .34, z + 6.3, 2.6, 'glass-light', .1, 'gold')
        band(k, box, z + 5.8, .35, .18, 'gold')
    lathe(k, 167, 140, z + 10.5, [(6.6, 0), (6.6, 2.4), (7, 2.7), (6.4, 3)], ['cream', 'gold', 'gold'], 28)
    for i in range(14): a = i / 14 * math.tau; p = at((167, 140), 6.64, a); f = Frame(at(p, .5, a - math.pi / 2), at(p, .5, a + math.pi / 2)); arch(k, f, .5, .9, z + 10.9, 1.7, 'glass-dark', .03)
    finial(k, 167, 140, dome(k, 167, 140, z + 13.4, 6.4, 6.6, 'cyan', 32, 9, .06) - .2, 1.4)
    for x, y in ((153, 144), (153, 128), (173, 153), (182, 140)): lathe(k, x, y, z, [(2, 0), (2, 11.5), (2.4, 12), (2.4, 12.5), (1.9, 12.7), (1.9, 14.2)], ['cream', 'gold', 'ivory', 'ivory', 'cream'], 14); finial(k, x, y, dome(k, x, y, z + 14, 2.05, 2.4, 'cyan', 16, 6, .1) - .1, .7)
    court = ccw([(152, 100), (152, 122), (190, 122), (196, 100), (176, 92)]); k.prism(court, z + 7, z + 7.95, 'ivory', 'roof'); merlons(k, court, z + 7.9, .8, .8)


def bazaar(k, park):
    """Grey-green domed hall with its minaret, then the pavilion with four slate domes on columns."""
    _, z = park.building(150, 90); minaret(k, 137, 94, z)
    q = [at((131, 78), 10.5, math.pi / 8 + i * math.pi / 4) for i in range(8)]; k.prism(q, z, z + 8.4, 'ivory'); merlons(k, q, z + 8.4, .6, .7)
    for f in faces(q): [arch(k, f, f.long * u, 1.9, z + .2, 5, 'glass-dark', .08, 'butter') for u in (.27, .73)]
    lathe(k, 131, 78, z + 8.4, [(8.6, 0), (8.6, 1.5)], 'ivory', 28); finial(k, 131, 78, dome(k, 131, 78, z + 9.9, 8.6, 5.6, 'copper', 28, 7) - .1, 1.2)
    k.box(118, 74, z, 6, 5, 6.6, 'ivory', .5); arch(k, Frame((116.4, 77.4), (113.7, 73)), 2.6, 3, z, 5.6, 'gold', .1, 'butter')
    for x, y, r in ((104, 50, 6.4), (90, 41, 5.4), (108, 38, 4.4), (118, 58, 4.6)):
        lathe(k, x, y, z, [(r + .8, 0), (r + .8, .5), (0, .51)], 'granite', 20); lathe(k, x, y, z, [(r - 1, 0), (r - 1, 7.6)], 'butter', 16)
        for i in range(10): a = i / 10 * math.tau; lathe(k, *at((x, y), r, a), z + .4, [(.38, 0), (.3, .4), (.26, 6), (.42, 6.4)], 'ivory', 8)
        lathe(k, x, y, z + 6.9, [(r + .7, 0), (r + .9, .5), (r + .9, 1), (r * .8, 1.3), (r * .78, 2.4)], 'ivory', 20); t = dome(k, x, y, z + 9.2, r * .8, r * .62, 'slate-roof', 20, 6); lathe(k, x, y, t - .2, [(.8, 0), (.8, 1), (1, 1.2)], 'ivory', 10); finial(k, x, y, dome(k, x, y, t + .9, .85, .7, 'slate-roof', 10, 3) - .1, .5)


def castle(k, park):
    """Grey fairy castle standing in front of the hall whose wall carries a painted hill town."""
    ring, z = park.building(80, 130); hall(k, ring, z, 11, 'blush', ('plain',))
    f = Frame((52, 69), (124, 104)); L = f.long
    tall = ccw([(66, 108), (100, 108), (106, 150), (66, 150)]); hall(k, tall, z, 25, 'cream'); merlons(k, tall, z + 25.9, 1.6, 1.5, 'cream')
    town(k, Frame((66, 107.99), (100, 107.99)), z + 11.2, 13, 34, 5); town(k, Frame((100.01, 108), (106.01, 150)), z + 11.2, 13, 42, 6); town(k, f, z + 5.2, 5.6, L * .52, 4)
    for u, v, r, h in ((40, -4, 2.2, 13), (52, -7.5, 1.9, 11), (65, -3.2, 2.4, 15), (75, -1, 1.8, 12), (46, -1, 1.7, 15), (60, 0, 2.2, 18)): turret(k, *f.at(u, v), z, r, h)
    for u0, u1, h in ((40, 52, 8.4), (52, 66, 9.4), (66, 76, 8.4)):
        r = f.rect(u0, u1, {40: -5.4, 52: -6.4, 66: -3.2}[u0], 1); k.prism(r, z - 1, z + h, 'stone'); merlons(k, r, z + h, .7, .8, 'stone'); g = Frame(r[0], r[1]); gable(k, f, u0 + 2, u1 - 2, -4, 1, z + h, 4.4, 'slate-roof', 'stone', .2)
        for i in range(3): arch(k, g, g.long * (i + .5) / 3, 2.3, z, 4.6, 'glass-dark' if i != 1 else 'royal', .1, 'sky'); arch(k, g, g.long * (i + .5) / 3, 1, z + 5.8, 2, 'glass-light', .1, 'ivory')
    c = Frame((122, 118), (126.5, 138)); r = c.rect(0, 20.5, -.5, 9); k.prism(r, z - 1, z + 5.6, 'wine', 'roof-dark'); panel(k, Frame(r[0], r[1]), 1, 19.5, z + .3, z + 4.4, 'glass-dark', .1); k.box(*c.at(10, -1.4), z + 4.6, 21, 2.4, .35, 'timber-dark', c.turn)      # modern dark-red cafe


def town(k, f, z, h, wide, rows):
    """Painted mural as thin relief: green hill, little red-roofed houses, a fort on top."""
    from random import Random
    rng = Random(5); p = lambda u, w, o=.06: (*f.at(u, -o), z + w); n = 10
    for i in range(n): a, b = wide * i / n, wide * (i + 1) / n; g = lambda u: h * (.45 + .2 * math.sin(u * .21 + 1)); k.face([p(a, 0), p(b, 0), p(b, g(b)), p(a, g(a))], 'hedge-light')
    for r in range(rows):
        u = rng.uniform(0, 1.5)
        while u < wide - 3.4:
            w, t, y = rng.uniform(2, 3.4), rng.uniform(1, 1.9), h * r / rows * .82 + rng.uniform(0, .5); o = .13 - r * .01
            k.face([p(u, y, o), p(u + w, y, o), p(u + w, y + t, o), p(u, y + t, o)], rng.choice(('cream', 'blush', 'butter'))); k.face([p(u - .2, y + t, o), p(u + w + .2, y + t, o), p(u + w - .5, y + t + .8, o), p(u + .5, y + t + .8, o)], 'terracotta')
            k.face([p(u + w * .4, y + .4, o + .03), p(u + w * .6, y + .4, o + .03), p(u + w * .6, y + .95, o + .03), p(u + w * .4, y + .95, o + .03)], 'glass-dark'); u += w + rng.uniform(.2, 1.6)


def campanile_hall(k, park):
    ring, z = park.building(140, 190); hall(k, ring, z, 7.6, 'cream', ('tall',), 4.4); campanile(k, 154, 175, z, .32)
    c = (166, 200); q = [at(c, 8.4, math.pi / 8 + i * math.pi / 4) for i in range(8)]; k.walls(q, z - 1, z, 'granite'); storeys(k, q, z, ['brickarch', 'sash'], 4, 'brick-red'); band(k, q, z + 3.9, .4, .25, 'ivory'); band(k, q, z + 8, .6, .5, 'butter')
    lathe(k, *c, z + 8.5, [(8.9, 0), (7.6, 2), (5, 3.7), (2, 4.6), (2, 5.6), (0, 6.6)], ['slate-roof'] * 3 + ['ivory', 'slate-roof'], 8, math.pi / 8)
    for a, b in (((158.5, 189), (156, 179)), ((166, 218), (172, 210))): f = Frame(a, b); w = f.long; k.walls(f.rect(0, w, 0, 9), z - 1, z + 6, 'brick-red'); gable(k, f, 0, w, 0, 9, z + 6, 3.2, 'slate-roof', 'butter', .5, 'v'); [arch(k, f, w * u, 1.8, z + .3, 4.2, 'sky', .08, 'ivory') for u in (.27, .73)]


def lower_street(k, park):
    """Red-roofed hall with market stalls, and the brick station with its clock tower."""
    ring, z = park.building(10, 60); ring = ccw([tuple(p) for p in ring]); k.walls(ring, z - 4, z + 7.4, 'butter'); band(k, ring, z + 6.6, .8, .4, 'cream'); k.cap(offset(ring, .5), z + 7.5, 'red-roof'); k.walls(offset(ring, .5), z + 7.2, z + 7.5, 'red-roof')
    f = Frame((-12, 41), (42, 47)); gable(k, f, 4, 50, 6, 32, z + 7.5, 3, 'red-roof', 'butter', .6)
    for i in range(7): u = 3 + i * 7.4; panel(k, f, u, u + 5.6, z + .3, z + 4.8, 'glass-dark' if i % 2 else 'glass-light', .08); r = f.rect(u - .4, u + 6, -2.6, 0); m = ('red', 'yellow', 'green-rail', 'royal')[i % 4]; k.face([(*r[0], z + 3.1), (*r[1], z + 3.1), (*r[2], z + 4.4), (*r[3], z + 4.4)], m); k.face([(*r[3], z + 4.3), (*r[2], z + 4.3), (*r[1], z + 3), (*r[0], z + 3)], 'cream')
    for x, y, h, m in ((47, 66, 13, 'copper'), (57, 70, 11, 'copper')): lathe(k, x, y, z, [(2.4, 0), (2.4, h), (2.9, h + .5), (2.9, h + 1)], ['blush', 'cream', 'cream'], 12); finial(k, x, y, dome(k, x, y, z + h + 1, 2.7, 3.4, m, 14, 6, .12), .8)
    ring, z = park.building(42, 5); ring = ccw([tuple(p) for p in ring]); block(k, ring, z, ['brickarch'], 'brick-red', 6.6, top='cream'); band(k, ring, z + 6.2, .7, .6, 'cream'); band(k, ring, z, 1, .15, 'granite')
    s = square(41, 23, 3.4, .78); k.prism(s, z - 1, z + 8, 'brick-red'); k.prism(offset(s, .4), z + 7.6, z + 8.4, 'cream'); k.prism(square(41, 23, 3, .78), z + 8.4, z + 13.4, 'cream'); [clock(k, g, g.long / 2, z + 10.9, 1.35) for g in faces(square(41, 23, 3, .78))]
    [arch(k, g, g.long / 2, 3, z, 5.6, 'glass-dark', .1, 'cream') for g in faces(s)]; k.prism(square(41, 23, 3.5, .78), z + 13.4, z + 14, 'cream'); lathe(k, 41, 23, z + 14, [(2.6, 0), (2.6, 1)], 'cream', 16); finial(k, 41, 23, dome(k, 41, 23, z + 15, 2.7, 2.5, 'copper', 16, 6), .8)


def gate(k, park):
    """Entrance arch between two striped poles, turnstile wall, ticket booths and the curved canopy outside."""
    ring, z = park.building(215, 165); ring = ccw([tuple(p) for p in ring]); k.prism(ring, z - 2, z + 4.2, 'cream', 'ivory'); band(k, ring, z + 4.2, .5, .5, 'gold')
    f = Frame((234, 142), (198, 202)); g = lambda u: f.at(u, -1.2)
    for i in range(1, 9): arch(k, Frame(f.at(4 + i * 7, -2.28), f.at(9 + i * 7, -2.28)), 2.5, 3.6, z, 3.7, 'glass-dark' if i % 3 else 'royal', .1, 'sky')
    for u in (20, 50): lathe(k, *g(u), z, [(3, 0), (3, 8), (3.6, 8.6), (3.6, 9.4)], ['cream', 'gold', 'ivory'], 16); finial(k, *g(u), dome(k, *g(u), z + 9.4, 3.2, 3.4, 'cyan', 18, 6, .1), .9)
    pts = [(*f.at(35 + 15 * math.cos(t), -1.2), z + 7 + 5.5 * math.sin(t)) for t in np.linspace(0, math.pi, 17)]; tube(k, pts, .8, 'rose', 8); tube(k, [(x, y, h + 1.2) for x, y, h in pts], .35, 'gold', 6)
    for i, p in enumerate(pts[1:-1]): lathe(k, p[0], p[1], p[2] + 1.5, [(0, 0), (.42, .4), (0, .8)], ('yellow', 'bulb', 'sky')[i % 3], 8)
    for x, y in ((176, 172), (168, 154)):
        for i in range(9): lathe(k, x, y, z + i * 1.35, [(.75, 0), (.55, .3), (.55, 1.05), (.75, 1.35)], ('gold', 'royal', 'ivory')[i % 3], 10)
        dome(k, x, y, z + 12.1, .9, 1, 'gold', 10, 4); lathe(k, x, y, z + 11.3, [(0, 0), (.9, .8)], 'gold', 10)
    c = (134, 150); lathe(k, *c, z - .6, [(7.4, 0), (7.4, 1), (6.9, 1), (6.9, .7)], 'granite', 32); k.cap([at(c, 6.95, i / 32 * math.tau) for i in range(32)], z + .2, 'turf'); lathe(k, *c, z, [(1.7, 0), (1.7, 1.6), (1.1, 2)], 'ivory', 12); lathe(k, *c, z + 1.9, [(.62, 0), (.52, 9)], 'cream', 10)
    tube(k, [(*at(c, .66, t), z + 2 + t * .36) for t in np.arange(0, 24.5, .45)], .16, 'gold', 5); lathe(k, *c, z + 10.8, [(.9, 0), (.9, .3), (.3, .5), (.75, 1.3), (0, 2.1)], 'gold', 10)
    for spot in ((230, 118), (270, 100), (262, 128), (274, 85)):
        ring, h = park.building(*spot); ring = ccw([tuple(p) for p in ring]); k.walls(ring, h - 3, h, 'granite'); storeys(k, ring, h, ['shop'], 4, 'butter'); pyramid(k, ring, h + 4, 2.6, 'shingle-wine', .7) if len(ring) < 8 else crown(k, ring, h + 4, 'cream')


def street(park):
    for name, draw in (('gate', gate), ('palace', palace), ('bazaar', bazaar), ('castle', castle), ('campanile', campanile_hall), ('station', lower_street)): k = Kit(); draw(k, park); k.bake('place-street-' + name)
    k = Kit(); light_tree(k, 0, 0, 0); park.put(k.bake('place-light-tree'), 104, 77, None, 0, .76); k = Kit(); pagoda(k, 143.5, 122, park.land.at(143, 122)); k.bake('place-onion-tower')
