"""The main gate: two domed towers under the name arch, ticket windows outside, an arcade towards the street."""
import math
import numpy as np
from craft import cornice, door, flowers, pane, pilaster, ribs, shift, slab, soil
from facade import band, crown, storeys
from form import beam, ccw, dome, lathe, tube
from fronts import onto_street
from stamp import stamp
from toys import horse
from mass import Frame, pyramid
from shops import awning, flag, lantern, letters
from towers import arch, at, faces, finial


def inside(k, ring, z):
    """The side of the gate wall that faces the street: arcade, notice boards, flower troughs."""
    for f in faces(ring):
        x, y = f.at(f.long / 2, -3)
        if f.long < 12 or not onto_street(f, 3): continue
        n = round(f.long / 5); w = f.long / n; cornice(k, f, 0, f.long, z + 3.75, 'ivory', .4, .5, 'gold')
        for i in range(n):
            u = (i + .5) * w; b = max(z, soil(f, u - 1.4, u + 1.4)[1]) + .04; pilaster(k, f, max(.3, i * w), b, z + 3.7, 'ivory', .45, .2)
            if z + 3.6 - b < 3.2: continue
            arch(k, f, u, 2.9, b, 3.35, 'royal' if i % 3 == 0 else 'glass-dark', .06, 'sky')
            if i % 3 == 0: door(k, shift(f, .08), u, b + .02, 2, 'cyan', 'gold', False)
            elif i % 3 == 1: flowers(k, shift(f, .16), u - 1.3, u + 1.3, b + .3, 'rose-red')


def gate(k, park):
    """Entrance arch between two striped poles, turnstile wall, ticket booths and the curved canopy outside."""
    ring, z = park.building(215, 165); ring = ccw([tuple(p) for p in ring]); k.prism(ring, z - 2, z + 4.2, 'cream', 'ivory'); band(k, ring, z + 4.2, .5, .5, 'gold'); inside(k, ring, z)
    f = Frame((234, 142), (198, 202)); g = lambda u: f.at(u, -1.2)
    for i in range(1, 9): arch(k, Frame(f.at(4 + i * 7, -2.28), f.at(9 + i * 7, -2.28)), 2.5, 3.6, z, 3.7, 'glass-dark' if i % 3 else 'royal', .1, 'sky')
    o = shift(f, 2.28)
    for i in range(1, 9):
        u = 6.5 + i * 7; pilaster(k, o, u - 3.5, z, z + 4.1, 'ivory', .5, .22); lantern(k, shift(o, .22), u - 3.5, z + 3, 1.1)
        if i % 3: door(k, shift(o, .12), u, z + .05, 2, 'cyan', 'gold', False)
        else: slab(k, o, u - 1.5, u + 1.5, z, z + 1.02, .5, 'ivory'); slab(k, o, u - 1.6, u + 1.6, z + 1.02, z + 1.1, .62, 'gold'); pane(k, o, u - 1.3, u + 1.3, z + 1.1, z + 2.3, 'glass-light', .14); slab(k, o, u - .05, u + .05, z + 1.1, z + 2.3, .2, 'gold'); awning(k, o, u - 1.9, u + 1.9, z + 3.2, 1.4, .5, ('rose', 'ivory'))
    for u in (20, 50): lathe(k, *g(u), z, [(3, 0), (3, 8), (3.6, 8.6), (3.6, 9.4)], ['cream', 'gold', 'ivory'], 16); finial(k, *g(u), dome(k, *g(u), z + 9.4, 3.2, 3.4, 'cyan', 18, 6, .1), .9); ribs(k, *g(u), z + 9.4, 3.2, 3.4, 'gold', 12, .1, .06)
    for u in (20, 50):
        c = g(u); lathe(k, *c, z, [(3.25, -1), (3.25, .9), (3.05, 1.1)], 'granite', 20); lathe(k, *c, z + 4.6, [(3.02, 0), (3.2, .1), (3.2, .4), (3.02, .5)], 'gold', 20)
        for i in range(8):
            a = i / 8 * math.tau; p = at(c, 2.94, a); h = Frame(at(p, .8, a - math.pi / 2), at(p, .8, a + math.pi / 2)); arch(k, h, .8, 1, z + 5.5, 2, 'glass-dark', .06, 'ivory'); q = at(c, 3.55, a + .39); flag(k, *q, z + 9.3, ('red', 'yellow', 'royal', 'green-rail')[i % 4], 1.7, a)
            if h.at(.8, -1)[0] > c[0] and i % 2 == 0: arch(k, h, .8, 1.1, z + 1.5, 2.4, 'glass-light', .1, 'gold')
    pts = [(*f.at(35 + 15 * math.cos(t), -1.2), z + 7 + 5.5 * math.sin(t)) for t in np.linspace(0, math.pi, 17)]; tube(k, pts, .8, 'rose', 8); tube(k, [(x, y, h + 1.2) for x, y, h in pts], .35, 'gold', 6)
    for side in (1, -1): letters(k, lambda u, v, d, side=side: (*f.at(35 + side * u, -1.2 - side * (.79 + d)), z + 8.95 + v), '꾸버랜드', 3.1, 'ivory', .18)
    for side in (1, -1): b = shift(f, 1.2) if side > 0 else Frame(f.at(f.long, -1.2), f.at(0, -1.2)); m = 35 if side > 0 else f.long - 35; slab(k, b, m - 6.6, m + 6.6, z + 8.4, z + 11.5, .8, 'rose'); slab(k, b, m - 6.9, m + 6.9, z + 11.5, z + 11.75, .95, 'gold'); slab(k, b, m - 6.9, m + 6.9, z + 8.15, z + 8.4, .95, 'gold')
    for u in (-5, 5): beam(k, (*f.at(35 + u, -1.2), z + 11.6), (*f.at(35 + u, -1.2), z + 7 + 5.5 * math.sqrt(1 - (u / 15) ** 2) + .3), .16, .16, 'gold')
    for i, p in enumerate(pts[1:-1]): lathe(k, p[0], p[1], p[2] + 1.5, [(0, 0), (.42, .4), (0, .8)], ('yellow', 'bulb', 'sky')[i % 3], 8)
    for x, y in ((176, 172), (168, 154)):
        for i in range(9): lathe(k, x, y, z + i * 1.35, [(.75, 0), (.55, .3), (.55, 1.05), (.75, 1.35)], ('gold', 'royal', 'ivory')[i % 3], 10)
        dome(k, x, y, z + 12.1, .9, 1, 'gold', 10, 4); lathe(k, x, y, z + 11.3, [(0, 0), (.9, .8)], 'gold', 10)
    c = (134, 150); lathe(k, *c, z - .6, [(7.4, 0), (7.4, 1), (6.9, 1), (6.9, .7)], 'granite', 32); k.cap([at(c, 6.95, i / 32 * math.tau) for i in range(32)], z + .2, 'turf'); lathe(k, *c, z, [(1.7, 0), (1.7, 1.6), (1.1, 2)], 'ivory', 12); lathe(k, *c, z + 1.9, [(.66, 0), (.56, 9)], 'white', 14)          # white column with its band of relief and a bronze horse, as in the park's own account of the square
    tube(k, [(*at(c, .64 - t * .0035, t), z + 2 + t * .36) for t in np.arange(0, 24.5, .45)], .11, 'ivory', 5); lathe(k, *c, z + 10.8, [(.62, 0), (.95, .3), (.95, .5), (0, .51)], ['gold', 'ivory', 'ivory'], 14); stamp(k, horse, *c, z + 11.28, 1.2, 1.25)
    for spot in ((230, 118), (270, 100), (262, 128), (274, 85)):
        ring, h = park.building(*spot); ring = ccw([tuple(p) for p in ring]); k.walls(ring, h - 3, h, 'granite'); storeys(k, ring, h, ['shop'], 4, 'butter'); pyramid(k, ring, h + 4, 2.6, 'shingle-wine', .7) if len(ring) < 8 else crown(k, ring, h + 4, 'cream')
