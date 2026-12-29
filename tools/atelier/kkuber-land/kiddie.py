"""Magic zone: round children's rides under striped canopies, tents, the boat pool, small halls."""
import math
import numpy as np
from form import Kit, beam, ccw, dome, gable, lathe, tube
from craft import window
from entries import corners, ground
from mass import Frame, panel
from towers import arch, at, faces, finial, merlons, square, turret

ROUND = ((-236, -66, 8.6, ('ivory', 'mint'), ('rose', 'cyan', 'yellow')), (-268, -91, 11.8, ('ivory', 'cream'), ('red', 'royal', 'orange')), (-236, -99, 6.8, ('butter', 'ivory'), ('lilac', 'green-rail', 'rose')),
         (-212, -105, 6.8, ('cyan', 'ivory'), ('yellow', 'rose', 'sky')), (-235, -165, 6, ('mint', 'cyan'), ('orange', 'lilac', 'red')))


def canopy(k, x, y, z, r, tones, high=4.4):
    """Striped tent roof with scalloped edge on slim posts; open sides."""
    n = 20; P = lambda d, t, h: (*at((x, y), d, t), z + h); tops = [(r, high), (r * .62, high + r * .13), (r * .28, high + r * .3), (0, high + r * .5)]
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau; c = (a + b) / 2; m = tones[i % 2]
        for (r0, h0), (r1, h1) in zip(tops, tops[1:]): q = [P(r0, a, h0), P(r0, b, h0), P(r1, b, h1), P(r1, a, h1)]; k.face(q[:3] if r1 == 0 else q, m)
        k.face([P(r, a, high - .5), P(r, c, high - .85), P(r, b, high - .5), P(r, b, high), P(r, a, high)], tones[(i + 1) % 2]); k.face([P(r - .05, b, high - .5), P(r - .05, a, high - .5), P(r - .05, a, high), P(r - .05, b, high)], tones[0]); k.face([P(r, b, high - .05), P(r, a, high - .05), P(0, a, high + r * .12)], 'cream')
        if i % 2 == 0: lathe(k, *at((x, y), r - .5, a), z - .4, [(.13, 0), (.11, high + .5)], 'ivory', 6)
    finial(k, x, y, z + high + r * .5 - .1, .9)


def turntable(r, colours):
    """Spinning floor with little round cars; origin at its middle."""
    k = Kit(); lathe(k, 0, 0, 0, [(r - 1.2, 0), (r - 1.2, .35), (0, .36)], ['cream', 'deck'], 28); lathe(k, 0, 0, .35, [(1, 0), (.7, 1.6), (1.2, 2.2), (.3, 3)], [colours[0], 'gold', colours[1]], 12); n = max(6, int(r * 1.1))
    for i in range(n):
        a = i / n * math.tau; c = at((0, 0), r - 2.7, a); m = colours[i % 3]; beam(k, (0, 0, .9), (*c, .8), .12, .12, 'steel-white'); lathe(k, *c, .4, [(.55, 0), (.95, .35), (.95, .8), (.7, .85), (.7, .4)], [m, m, 'ivory', 'ivory'], 10)
    return k


def hall(k, park, x, y, wall, roof, h, rise=.3, trim='ivory'):
    """Pitched hall on the surveyed footprint's main rectangle."""
    from shapely.geometry import Polygon
    ring, z = park.building(x, y); r = ccw([tuple(p) for p in Polygon(ring).minimum_rotated_rectangle.exterior.coords[:-1]]); f = max((Frame(a, b) for a, b in zip(r, r[1:] + r[:1])), key=lambda f: f.long); d = math.dist(r[0], r[1]) + math.dist(r[1], r[2]) - f.long
    k.walls(f.rect(0, f.long, 0, d), z - 4, z + h, wall); gable(k, f, 0, f.long, 0, d, z + h, d / 2 * rise, roof, wall, .8)
    for g in (f, Frame(f.at(f.long, d), f.at(0, d))): ground(k, g, .4, f.long - .4, z, ('royal', 'red', 'green-rail', 'wine')[int(abs(x)) % 4], 'ivory', 'granite', 3.2, 1.9, .75, 'glass-light', 'rose-pink', None, 'cloth'); corners(k, g, 0, f.long, z - .3, z + h, trim); panel(k, g, 0, g.long, z + h - .8, z + h - .3, trim, .06)
    for g in (Frame(f.at(f.long, 0), f.at(f.long, d)), Frame(f.at(0, d), f.at(0, 0))):          # gable ends
        ground(k, g, .4, d - .4, z, 'copper', 'ivory', 'granite', 3.4, 1.9, .75, 'glass-light', 'bloom-violet', None, 'cloth', 99); corners(k, g, 0, d, z - .3, z + h, trim); high = d / 2 * rise; high > 1.4 and window(k, g, d / 2, z + h + .15, 1.6, min(1.5, high * .55), trim, 'glass-blue')
    return f, d, z


def boats(park):
    c = (-252, -130); z = max(park.land.at(*at(c, 12, a)) for a in np.arange(12) / 12 * math.tau); park.building(*c); k = Kit(); lathe(k, *c, z - 2, [(13, 0), (13, 2.55), (12.3, 2.55), (12.3, 2.2)], 'cast-rock', 40); k.cap([at(c, 12.4, i / 40 * math.tau) for i in range(40)], z + .32, 'pool-blue')
    lathe(k, *c, z + .2, [(2.6, 0), (2.4, .7), (1, .9), (.7, 2.2), (1.5, 2.5), (.3, 2.7), (.2, 3.6), (0, 4)], ['cast-rock', 'cast-rock', 'ivory', 'cyan', 'cyan', 'ivory', 'ivory'], 14); k.bake('campus-boat-pool')
    k = Kit()
    for i in range(9):
        a = i / 9 * math.tau; p = at((0, 0), 8.6, a); d = (-math.sin(a), math.cos(a)); m = ('red', 'yellow', 'royal', 'green-rail')[i % 4]; tube(k, [(p[0] - d[0] * 1.3, p[1] - d[1] * 1.3, .45), (*p, .3), (p[0] + d[0] * 1.3, p[1] + d[1] * 1.3, .5)], .62, m, 9)
        for s in (-1.3, 1.3): lathe(k, p[0] + d[0] * s, p[1] + d[1] * s, .4, [(.05, -.4), (.55, 0), (0, .4)], m, 8)
    o = k.bake('spin-boats'); o.location = (*c, z + .1); park.rides.append({'name': 'spin', 'object': 'spin-boats', 'at': [*c, z + .1], 'speed': .22})


def kiddie(park):
    k = Kit()
    for i, (x, y, r, tones, cars) in enumerate(ROUND):
        park.building(x, y); z = max(park.land.at(*at((x, y), r, a)) for a in np.arange(12) / 12 * math.tau); lathe(k, x, y, z - 2.5, [(r + .5, 0), (r + .5, 2.65), (0, 2.66)], ['granite', 'paving-red'], 32); canopy(k, x, y, z + .1, r, tones)
        o = turntable(r, cars).bake(f'spin-table-{i}'); o.location = (x, y, z + .14); park.rides.append({'name': 'spin', 'object': o.name, 'at': [x, y, z + .14], 'speed': (.5, -.4, .6, -.55, .5)[i]})
    k.bake('place-round-rides'); boats(park); k = Kit()
    hall(k, park, -272, -65, 'cream', 'mint-roof', 4.6, .4, 'rose'); hall(k, park, -218, -130, 'ivory', 'steel-white', 5, .22, 'cyan'); hall(k, park, -288, -117, 'plaster', 'green-rail', 5, .3, 'orange'); hall(k, park, -302, -88, 'mint', 'red-roof', 3.4, .5, 'ivory')
    k.bake('place-magic-halls'); k = Kit()
    f, d, z = hall(k, park, -284, -149, 'lilac', 'slate-roof', 5.4, .5, 'gold'); g = Frame(f.at(f.long, d), f.at(0, d)) if f.at(0, -1)[0] < f.at(0, d)[0] else f
    for u in (1.5, g.long - 1.5): turret(k, *g.at(u, 0), z - 2, 1.5, 9, 4.6, 10, 'lilac', 'royal')
    f, d, z = hall(k, park, -271, -184, 'stone-dark', 'slate-roof', 6.5, .8, 'half-timber'); r = f.rect(0, f.long, 0, d)      # grey haunted manor
    for p in r: turret(k, *p, z - 2, 1.3, 9.5, 5, 10, 'stone-dark', 'slate-roof')
    for u in (f.long * .3, f.long * .7): arch(k, f, u, 2, z + 3.4, 2.8, 'glass-dark', .1, 'half-timber')
    k.bake('place-story-halls')
