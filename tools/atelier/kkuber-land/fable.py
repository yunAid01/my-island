"""Fable village: crooked houses round a fountain, octagon hall, play castles, ball pool, spiral hedge maze."""
import math
import facade
from random import Random
import numpy as np
from shapely.geometry import LineString, Polygon
from form import Kit, beam, ccw, dome, gable, lathe, offset, tube
from craft import door, shift, slab
from shops import lantern
from entries import corners, ground, hood
from facade import crown
from houses import timbering, windows
from mass import Frame, pyramid
from props import blob
from towers import arch, at, faces, finial, square


def crooked(k, x, y, z, w, d, h, turn, wall, roof, rng):
    """Storybook house: leaning steep roof, round door, bent chimney."""
    r = Frame(at((x, y), w / 2, turn + math.pi), at((x, y), w / 2, turn)).rect(0, w, -d / 2, d / 2); k.walls(r, z - 3, z + h, wall); lean = rng.uniform(-.8, .8); c = (x + lean, y + lean * .6); top = z + h + w * rng.uniform(.9, 1.2); o = offset(r, .8); k.cap(o, z + h - .3, 'half-timber', False)
    for a, b in zip(o, o[1:] + o[:1]):
        m = [((p[0] + c[0]) / 2 + (p[0] - c[0]) * -.14, (p[1] + c[1]) / 2 + (p[1] - c[1]) * -.14, (z + h) * .55 + top * .45 - .4) for p in (a, b)]; k.face([(*a, z + h - .3), (*b, z + h - .3), m[1], m[0]], roof); k.face([m[0], m[1], (*c, top)], roof)
    finial(k, *c, top - .15, .7); f = Frame(r[0], r[1]); up = max(facade.GROUND(*f.at(w / 2 + s, -.6)) for s in (-.6, 0, .6)); b = max(z, up) + .04; door(k, f, w / 2, b, 1, ('wine', 'green-rail', 'royal')[int(abs(x)) % 3], 'gold', False); arch(k, shift(f, .02), w / 2, 1.2, b + 2.35, .75, 'glass-light', .06, 'gold'); hood(k, f, w / 2, b + 3.35, 2.5, roof); [lantern(k, f, w / 2 + s, b + 2.2, .8) for s in (-.95, .95)]
    for g in faces(r): corners(k, g, 0, g.long, z - .4, z + h - .25, 'half-timber'); timbering(k, g, 0, g.long, z + h * .62, z + h - .3); slab(k, g, 0, w * .5 - .7 if g.long == f.long and g.a == f.a else g.long, z - 1, z + .5, .12, 'cast-rock', under=False)
    for g in faces(r):
        if g.long > 4: windows(k, g, .3, g.long * .34, z + 1, 1.3, .7, 9, box='rose-red'); windows(k, g, g.long * .66, g.long - .3, z + 1, 1.3, .7, 9, box='bloom-yellow')
    p = f.at(w * .8, d * .7); lathe(k, *p, z + h, [(.4, 0), (.34, w * .55), (.5, w * .6), (.5, w * .68)], 'brick-red', 7)


def village(park):
    rng, k = Random(5), Kit(); hub = (-194, -5)
    for (x, y), houses in (((-225, -15), ((-229, -21, 8, .5), (-220, -12, 7, .95), (-213, -4, 6.4, 1.3))), ((-195, -25), ((-206, -30, 6.4, .3), (-197, -23, 7.4, .35), (-186, -18, 6.6, .4)))):
        ring, z = park.building(x, y); r = ccw([tuple(p) for p in ring]); k.walls(offset(r, -.3), z - 3, z + 3.6, 'butter'); crown(k, offset(r, -.3), z + 3.6, 'cream', .7); k.cap(offset(r, -.8), z + 3.72, 'green-rail'); [ground(k, g, .4, g.long - .4, z, 'royal', 'ivory', 'cast-rock', 2.8, 1.6, .85, 'glass-light', 'rose-pink', 'mint', 'cloth') for g in faces(offset(r, -.3)) if g.long > 2.5]
        for i, (a, b, w, t) in enumerate(houses): crooked(k, a, b, z, w, w * .9, 4.6 + i % 2, math.atan2(hub[1] - b, hub[0] - a) + math.pi / 2, ('cream', 'blush', 'sky')[i], ('thatch', 'shingle-wine', 'thatch-dark')[i], rng)
    ring, z = park.building(-212, 67); r = ccw([tuple(p) for p in Polygon(ring).minimum_rotated_rectangle.exterior.coords[:-1]]); k.walls(offset(r, -1.2), z - 3, z + 5, 'cream'); f = max(faces(offset(r, -1.2)), key=lambda f: f.long); d = Polygon(offset(r, -1.2)).area / f.long
    gable(k, f, 0, f.long, 0, d, z + 5, d * .42, 'thatch', 'cream', 1.2)
    for g in faces(offset(r, -1.2)): ground(k, g, .5, g.long - .5, z, 'green-rail', 'half-timber', 'cast-rock', 3.4, 1.7, .85, 'glass-light', 'rose-red', None); corners(k, g, 0, g.long, z - .3, z + 5); timbering(k, g, 0, g.long, z + 3.5, z + 4.8)
    ring, z = park.building(-161, 73); f = max(faces(ccw([tuple(p) for p in Polygon(ring).minimum_rotated_rectangle.exterior.coords[:-1]])), key=lambda f: f.long); d = Polygon(ring).minimum_rotated_rectangle.area / f.long
    for u in np.arange(0, f.long + .1, f.long / 6):
        for v in (0, d): x, y = f.at(u, v); k.box(x, y, z - 1.5, .4, .4, 5.7, 'timber', f.turn)
    gable(k, f, 0, f.long, 0, d, z + 4, 4.6, 'thatch', 'timber', 1.4); k.prism(f.rect(0, f.long, 0, d), z - 2, z + .1, 'granite', 'deck')
    ring, z = park.building(-133, 33); f = Frame((-128.6, 25), (-128.6, 41)); k.walls(f.rect(0, f.long, 0, 5), z - 3, z + 3.8, 'mint'); gable(k, f, 0, f.long, 0, 5, z + 3.8, 2.6, 'shingle', 'mint', .4); ground(k, f, .5, f.long - .5, z, 'wine', 'ivory', 'cast-rock', 2.7, 1.6, .85, 'glass-light', 'bloom-violet', 'wine'); corners(k, f, 0, f.long, z - .3, z + 3.8)
    k.bake('place-fable-houses')
    k = Kit(); c = (-181, -14); z = park.land.at(*c); o = [at(c, 6, i * math.pi / 4 + .4) for i in range(8)]; k.prism(offset(o, .3), z - 2, z + .15, 'granite', 'paving-red')
    for p in o: lathe(k, *p, z, [(.3, 0), (.24, 3.8)], 'ivory', 8)
    k.prism(offset(o, .2), z + 3.7, z + 4.2, 'cyan'); pyramid(k, o, z + 4.2, 4.2, 'thatch', 1.3); finial(k, *c, z + 8.2, 1); k.bake('place-octagon'); return hub


def fountain(k, c, z):
    lathe(k, *c, z - 1, [(9.4, 0), (9.4, 1.06), (0, 1.07)], ['cast-rock', 'butter'], 36); lathe(k, *c, z, [(4, 0), (4, .9), (3.5, .9), (3.5, .5)], 'cast-rock', 28); k.cap([at(c, 3.6, i / 28 * math.tau) for i in range(28)], z + .62, 'pool-blue')
    lathe(k, *c, z + .4, [(.8, 0), (.45, .8), (.4, 1.6), (1.9, 2.1), (2, 2.3), (.35, 2.2), (.3, 3.2), (1.1, 3.6), (1.15, 3.75), (.25, 3.6), (.3, 4.4), (0, 4.9)], ['stone', 'stone', 'stone', 'stone', 'pool-blue', 'stone', 'stone', 'stone', 'pool-blue', 'gold', 'gold'], 20)
    for i in range(10): a = i / 10 * math.tau; tube(k, [(*at(c, r, a), z + h) for r, h in ((.4, 4.6), (1.3, 5), (2.2, 4), (2.7, .7))], .03, 'foam', 4)


def castle(k, x, y, z, turn, wall, cap):
    """Climbing castle: four turrets, bridges, slides."""
    s = square(x, y, 3.4, turn); k.prism(square(x, y, 3.1, turn), z + 1.7, z + 2, 'deck', 'deck')
    for i, p in enumerate(s): lathe(k, *p, z - .6, [(1.2, 0), (1.2, 4.6), (1.45, 4.9), (1.45, 5.5)], wall, 10); lathe(k, *p, z + 4.8, [(1.7, 0), (.6, 1.8), (0, 3.2 + i % 2)], cap, 10); finial(k, *p, z + 7.8 + i % 2, .4)
    for a, b in zip(s, s[1:] + s[:1]): beam(k, (*a, z + 2.9), (*b, z + 2.9), .25, 1.7, wall)
    for i, a in enumerate((turn, turn + math.pi)):
        pts = [(*at((x, y), r, a), z + h) for r, h in ((3.2, 2.1), (4.4, 1.9), (6.4, .7), (7.6, .35))]
        for p, q in zip(pts, pts[1:]): beam(k, p, q, 1.1, .1, ('yellow', 'red')[i], True); [beam(k, (p[0] - .55 * s * math.sin(a), p[1] + .55 * s * math.cos(a), p[2] + .2), (q[0] - .55 * s * math.sin(a), q[1] + .55 * s * math.cos(a), q[2] + .2), .08, .4, ('yellow', 'red')[i], True) for s in (-1, 1)]


def play(park):
    land, k, rng = park.land, Kit(), Random(9); fountain(k, (-194, -5), land.at(-194, -5) + .1)
    for x, y, t, w, c in ((-178, 41, .5, 'steel-white', 'sky'), (-187, 24, 1.1, 'stone', 'green-rail')): castle(k, x, y, land.at(x, y), t, w, c)
    x, y = -168, 11; z = land.at(x, y); lathe(k, x, y, z - 1, [(5.4, 0), (5.4, 1.5), (4.9, 1.5), (4.9, 1.2)], 'butter', 28); k.cap([at((x, y), 5, i / 28 * math.tau) for i in range(28)], z + .3, 'sky')
    for i in range(46): r, a = 4.4 * math.sqrt(rng.random()), rng.uniform(0, 6.28); lathe(k, *at((x, y), r, a), z + .42, [(0, -.24), (.24, 0), (0, .24)], ('red', 'yellow', 'royal', 'green-rail', 'orange')[i % 5], 6)
    x, y = -199, 40; z = land.at(x, y)                          # the pink cake-like slide tower
    lathe(k, x, y, z - .5, [(3.4, 0), (3.2, 1.6), (3.5, 1.8), (2.6, 2.2), (2.4, 3.8), (2.7, 4.1), (1.8, 4.5), (1.6, 6), (2, 6.3), (1.2, 6.8), (0, 8.6)], ['rose', 'ivory', 'cyan', 'rose', 'ivory', 'cyan', 'rose', 'ivory', 'cyan', 'gold'], 18); tube(k, [(*at((x, y), 3.5 + i * .02, i * .35), z + 5 - i * .28) for i in range(17)], .42, 'yellow', 7)
    for x, y, m in ((-205, 52, 'red'), (-210, 30, 'rose'), (-160, 50, 'orange'), (-172, 60, 'yellow'), (-206, 12, 'red')): h = land.at(x, y); lathe(k, x, y, h - .3, [(.5, 0), (.34, 1.6)], 'ivory', 9); dome(k, x, y, h + 1.2, 1.5, 1.1, m, 12, 4); lathe(k, x, y, h + 1.2, [(0, 0), (1.5, .01)][::-1], 'cream', 12)
    k.bake('place-play-garden')


def maze(park):
    """Spiral walk with clipped hedges, following the survey's snail line."""
    c, land, k = (-256, 10), park.land, Kit(); z = land.at(*c); beds = Kit()
    for turn in np.arange(0, 2.86 * math.tau, .17):
        a, b = turn, turn + .17; r = lambda q: 24.6 - 3.45 * q / math.tau * 2; gap = (a % math.tau) > 5.95
        if gap: continue
        P = lambda q, d, h: (*at(c, r(q) + d, q), land.at(*at(c, r(q) + d, q)) + h); w = .75
        for q, m in (([P(a, w, -.4), P(b, w, -.4), P(b, w, 1.5), P(a, w, 1.5)], 'hedge'), ([P(b, -w, -.4), P(a, -w, -.4), P(a, -w, 1.5), P(b, -w, 1.5)], 'hedge'), ([P(a, w, 1.5), P(b, w, 1.5), P(b, -w, 1.5), P(a, -w, 1.5)], 'hedge-light')): k.face(q, m)
    lathe(k, *c, z - .5, [(2.8, 0), (2.8, 1), (0, 1.02)], ['cast-rock', 'soil-dark'], 20); crooked(k, *c, z + .5, 2.8, 2.8, 2.6, .6, 'cream', 'thatch', Random(1)); k.bake('place-spiral-garden')


def fable(park): village(park); play(park); maze(park)
