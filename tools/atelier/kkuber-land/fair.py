"""Square between stage and animal quarter: carnival hall with blue tower, café, space halls, tent stadium, pond, white restaurant."""
import math
from random import Random
import numpy as np
from shapely.geometry import Polygon
from form import Kit, beam, ccw, dome, gable, lathe, offset, tube
from entries import corners, entrances, ground
from facade import crown, storeys
from mass import Frame, panel, pyramid
from props import blob
from towers import arch, at, clock, faces, finial, merlons, square

ringof = lambda ring: ccw([tuple(p) for p in ring])
boxof = lambda ring: ringof(Polygon(ring).minimum_rotated_rectangle.exterior.coords[:-1])


def carnival(park):
    """White flat hall ending in a round colonnade, blue-panelled clock tower on the square side."""
    ring, z = park.building(75, -310); r = ringof(ring); k = Kit(); k.walls(r, z - 6, z, 'granite'); storeys(k, r, z, ['arcade'], 4.5, 'cream'); crown(k, r, z + 4.5, 'blush', 1.5); [entrances(k, g, z, 4.5, 3.6, 'royal', 'ivory', 'red', True, True, 'gold') for g in faces(r)]; c = (50, -297)
    lathe(k, *c, z + 4.4, [(12.4, 0), (12.4, 2.4), (11.6, 2.4), (11.6, 1.6), (0, 1.61)], ['cream', 'ivory', 'cream', 'roof'], 36); lathe(k, *c, z + 5.9, [(7, 0), (7, 1.5), (6.4, 1.5), (6.4, 1), (0, 1.01)], ['ivory', 'ivory', 'cream', 'roof'], 30)
    for i in range(20): p = at(c, 12.5, i / 20 * math.tau); lathe(k, *p, z + 4.6, [(.18, 0), (.18, 2.1)], 'gold', 6)
    t = (74, -302.5); s = square(*t, 3, 0); k.prism(s, z - 1, z + 13, 'butter'); k.prism(offset(s, .35), z + 9.6, z + 10.1, 'gold')
    for f in faces(s): panel(k, f, 1.2, 4.8, z + 5.4, z + 9.2, 'royal', .06); arch(k, f, 3, 2.6, z, 3.6, 'glass-dark', .06, 'gold'); clock(k, f, 3, z + 11.5, 1)
    pyramid(k, s, z + 13, 6, 'terracotta', .6); finial(k, *t, z + 18.8, .8); f = Frame((102, -299), (78, -299)); gable(k, f, 0, 24, .2, 5, z + 5.5, 2, 'terracotta', 'cream', .5)
    k.prism([(28 + 60, -331), (100, -331), (100, -322), (88, -322)], z + 4.6, z + 7.4, 'blush'); k.bake('place-carnival-hall')


def cafe(park):
    ring, z = park.building(131, -303); r = ringof(ring); k = Kit(); k.walls(r, z - 6, z, 'granite'); storeys(k, r, z, ['shop'], 4.6, 'cream'); crown(k, r, z + 4.6, 'cream', .7); [entrances(k, g, z, 4.6, 3.4, 'red', 'ivory', None) for g in faces(r)]; f = Frame((142, -296.5), (134, -296.5)); s = f.rect(0, 8, 0, 7); k.walls(s, z + 4.6, z + 7, 'ivory'); pyramid(k, s, z + 7, 2.2, 'terracotta', .7)
    for x in (120, 146): s = square(x, -301, 3.2, 0); k.walls(s, z + 4.6, z + 5.4, 'ivory'); pyramid(k, s, z + 5.4, 2, 'terracotta', .4)
    f = Frame((149, -296), (115, -296)); [k.box(*f.at(u, -.8), z + 3, 2.6, 1.8, .1, ('red', 'ivory')[i % 2], f.turn) for i, u in enumerate(np.arange(2, 33, 2.7))]; k.bake('place-corner-cafe'); k = Kit()
    for (x, y), wall, roof, h, rise in (((18, -320), 'butter', 'red-roof', 4.6, .9), ((111, -313), 'plaster', 'shingle-wine', 4.2, .5), ((119, -327), 'cream', 'mint-roof', 3.2, .5)):
        ring, z = park.building(x, y); r = boxof(ring); f = max(faces(r), key=lambda f: f.long); d = Polygon(r).area / f.long; k.walls(r, z - 5, z + h, wall); gable(k, f, 0, f.long, 0, d, z + h, d / 2 * rise, roof, wall, .6)
        for g in faces(r): ground(k, g, .3, g.long - .3, z, 'green-rail', 'ivory', 'cast-rock', 3, 1.6, .85, 'glass-light', 'rose-red', 'mint'); corners(k, g, 0, g.long, z - .3, z + h)
    ring, z = park.building(47, -259); r = ringof(ring); k.walls(r, z - 3, z + .3, 'granite'); k.cap(r, z + .3, 'deck'); [lathe(k, *p, z, [(.3, 0), (.25, 5)], 'ivory', 8) for p in offset(r, -.6)]; k.walls(offset(r, -3.6), z, z + 3.6, 'cream'); k.prism(offset(r, .2), z + 4.8, z + 5.4, 'rose'); pyramid(k, r, z + 5.4, 4.4, 'wine', 1); finial(k, *Polygon(r).centroid.coords[0], z + 9.6, 1); k.bake('place-square-halls')


def space(park):
    """Sweeping blue-grey theatre plus long green and white halls."""
    k = Kit(); ring, z = park.building(57, -215); r = ringof(ring); n = [offset(r, -d) for d in (0, .4, 1.4, 3)]
    k.walls(n[0], z - 6, z + 6.4, 'steel-white'); [k.face([(*a, z + 6.4), (*b, z + 6.4), (*d, z + 8.6), (*c, z + 8.6)], 'cyan') for a, b, c, d in zip(n[0], n[0][1:] + n[0][:1], n[3], n[3][1:] + n[3][:1])]; k.cap(n[3], z + 8.6, 'mint-roof'); k.prism(offset(r, .35), z + 3.4, z + 4, 'royal')
    for g in faces(r):
        if g.long > 6: ground(k, g, .3, g.long - .3, z, 'royal', 'steel-white', 'granite', 3, 2.1, .55, 'glass-blue', None, None, None, 4)
    for (x, y), m, wall in (((87, -217), 'mint-roof', 'ivory'), ((114, -221), 'steel-white', 'cream')):
        ring, z = park.building(x, y); r = boxof(ring); f = max(faces(r), key=lambda f: f.long); d = Polygon(r).area / f.long; k.walls(r, z - 6, z + 6, wall); gable(k, f, 0, f.long, 0, d, z + 6, 3.4, m, wall, .8)
        for g in faces(r): ground(k, g, .4, g.long - .4, z, 'royal', 'cyan', 'granite', 3.8, 2.2, .8, 'glass-blue', None, None, 'cloth'); corners(k, g, 0, g.long, z - .3, z + 6, 'steel-white')
    ring, z = park.building(147, -204); f = max(faces(ringof(ring)), key=lambda f: f.long); k.walls(ringof(ring), z - 3, z + 3.2, 'timber'); gable(k, f, 0, f.long, 0, Polygon(ring).area / f.long, z + 3.2, 2, 'shingle', 'timber', .6); k.bake('place-space-halls')
    ring, z = park.building(127, -145); r = ringof(ring); k = Kit(); k.walls(r, z - 6, z + 3, 'timber'); c = Polygon(r).centroid; peak = [at((c.x, c.y), 9, a) for a in (.3, 2.4, 4.5)]        # tented show stage
    k.walls(offset(r, -.3), z + 3, z + 5, 'cream'); o = offset(r, 1.2); n = 3
    for a, b in zip(o, o[1:] + o[:1]):
        k.face([(*a, z + 5), (*b, z + 5), (c.x + (b[0] - c.x) * .45, c.y + (b[1] - c.y) * .45, z + 8.2), (c.x + (a[0] - c.x) * .45, c.y + (a[1] - c.y) * .45, z + 8.2)], 'steel-white'); k.face([(c.x + (a[0] - c.x) * .45, c.y + (a[1] - c.y) * .45, z + 8.2), (c.x + (b[0] - c.x) * .45, c.y + (b[1] - c.y) * .45, z + 8.2), (c.x, c.y, z + 13)], 'mint-roof')
    k.cap(o, z + 4.95, 'cream', False); lathe(k, c.x, c.y, z + 12.7, [(.5, 0), (.12, .8), (.1, 3)], 'gold', 8); k.bake('place-show-tent')


def bank(park):
    """White curved restaurant above the steel coaster."""
    ring, z = park.building(-46, 20); r = ringof(ring); k = Kit(); k.walls(r, z - 8, z, 'cast-rock'); storeys(k, r, z, ['arcade'], 5, 'ivory'); crown(k, r, z + 5, 'blush', 1); [entrances(k, g, z, 4.55, 3.6, 'rose', 'ivory', None, True, True, 'gold') for g in faces(r)]; k.prism(offset(r, .5), z + 4.6, z + 5, 'rose')
    for x, y in ((-72, 20), (-22, 20)): lathe(k, x, y, z + 5, [(4, 0), (4, 2.6), (4.4, 2.9)], 'ivory', 20); finial(k, x, y, dome(k, x, y, z + 7.8, 4.3, 3.4, 'rose', 20, 5) - .1, 1)
    k.bake('place-white-terrace')


def lagoon(park):
    rng, k = Random(6), Kit(); ring, z = next(p for p in park.land.pools if abs(p[0][0][0] - 90) < 40 and abs(p[0][0][1] + 273) < 40); r = Polygon(ring)
    for i in range(46):
        p = r.exterior.interpolate(i / 46, True); blob(k, (p.x, p.y, park.land.at(p.x, p.y) - .15), rng.uniform(.6, 1.5), 'cast-rock', rng, 7, 4, .75, .2)
    for i in range(9): blob(k, (92 + rng.uniform(-6, 6), -272 + rng.uniform(-6, 6), z - .3 + i * .36), 3.8 - i * .25, 'cast-rock', rng, 8, 5, .7, .2)
    for a in (0, 1.6, 3.6): tube(k, [(*at((92, -272), d, a), z + h) for d, h in ((.5, 5.6), (2.2, 5), (3.6, 2.6), (5, .1))], .45, 'foam', 6)
    k.bake('place-rock-lagoon')


def fair(park): carnival(park); cafe(park); space(park); bank(park); lagoon(park)
