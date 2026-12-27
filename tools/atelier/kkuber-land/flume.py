"""Log flume on the western slope: station, chain lift, hillside channel, last drop into the splash pool, and the cable lines."""
import math
import numpy as np
from form import Kit, beam, gable, lathe, tube, unit
from mass import Frame
from props import blob
from track import Track, heights
from random import Random

LINE = [(-302, 34), (-304, 22), (-306, 8), (-308, -8), (-312, -18), (-320, -19), (-338, -12), (-355, -5), (-380, 7), (-400, 17), (-406, 23), (-403, 31), (-395, 35), (-386, 33), (-378, 28), (-369, 29), (-360, 33), (-350, 33), (-330, 36), (-314, 39), (-306, 39)]


def course(park):
    land = park.land; base = max(land.at(-306, 8), land.at(-302, 34), land.at(-312, -16)) + 1.1; p = np.array(LINE, float); s = np.concatenate(([0], np.cumsum(np.hypot(*np.diff(p, axis=0).T)))); top = max(land.at(x, y) for x, y in LINE[9:13]) + 5.5
    q = np.arange(0, s[-1], 2.); xy = np.stack([np.interp(q, s, p[:, i]) for i in (0, 1)], 1); at = lambda i: s[i]
    h = heights(q, [(0, base), (at(4), base), (at(5), base + .6), (at(9), top), (at(11), top), (at(14), top - 1.6), (at(17), top - 2.4), (at(17) + 24, base - .1), (at(19), base - .2), (s[-1], base)])
    h = np.maximum(h, [land.at(*c) + .5 for c in xy])
    for i in range(len(h) - 2, int(h.argmax()), -1): h[i] = max(h[i], h[i + 1])          # water only ever runs downhill
    return Track([(x, y, z) for (x, y), z in zip(xy, h)], 2., 1.4, floor=3.2, bank=0, lift=((.12, .42),)), base


def trough(k, land, t):
    """U-shaped channel with water, plus trestle legs where it stands clear of the slope."""
    c = [(-1.25, 1), (-1.05, -.25), (1.05, -.25), (1.25, 1), (1.45, 1), (1.2, -.5), (-1.2, -.5), (-1.45, 1)]; mats = ('aqua', 'aqua', 'aqua', 'cream', 'flume', 'flume', 'flume', 'cream')
    for i, j in t.pairs():
        for n, m in enumerate(mats): a, b = c[n], c[(n + 1) % 8]; k.face([t.at(i, *a), t.at(i, *b), t.at(j, *b), t.at(j, *a)][::-1], m)
        q = [t.at(i, -1.1, .25), t.at(i, 1.1, .25), t.at(j, 1.1, .25), t.at(j, -1.1, .25)]; k.face(q, 'foam' if t.p[i][2] - t.p[j][2] > .5 else 'pool-blue')
    for i in range(0, len(t.p), 3):
        p = t.p[i]; r = unit((*t.r[i][:2], 0)); g = [land.at(*(p + r * v)[:2]) for v in (-1.3, 1.3)]
        if p[2] - min(g) < .9: continue
        for v, h in zip((-1.3, 1.3), g): beam(k, (*(p + r * v * (1 + (p[2] - h) * .03))[:2], h - .8), (*(p + r * v)[:2], p[2] - .4), .28, .28, 'steel-white')
        beam(k, (*(p - r * 1.4)[:2], p[2] - .6), (*(p + r * 1.4)[:2], p[2] - .6), .25, .25, 'steel-white')
        if p[2] - min(g) > 5: beam(k, (*(p - r * 1.35)[:2], (p[2] + g[0]) / 2), (*(p + r * 1.35)[:2], (p[2] + g[1]) / 2), .2, .2, 'steel-white')


def boat():
    k = Kit(); tube(k, [(0, -1.75, .5), (0, 1.75, .5)], .82, 'timber', 9); [lathe(k, 0, y, .5, [(0, -.8), (.58, -.58), (.82, 0), (.58, .58), (0, .8)], 'timber-dark', 9) for y in (-1.75, 1.75)]
    for i in range(8): x, y = (-.3, .3)[i % 2], -1.4 + i // 2 * .95; lathe(k, x, y, .95, [(.22, 0), (.19, .45), (.1, .55), (.13, .72), (0, .88)], [('yellow', 'red', 'sky', 'ivory')[i * 3 % 4], 'skin', 'skin', 'hair'], 7)
    return k


def flume(park):
    import parts
    t, base = course(park); k = Kit(); trough(k, park.land, t); k.bake('ride-flume'); b = boat().bake('car-log'); parts.run(park, t, b, 5, t.long / 5, 0, .1); land = park.land
    f = Frame((-300.5, 18), (-302.8, 1)); k = Kit(); L = f.long; g = min(land.at(*f.at(u, v)) for u in (0, L) for v in (-2, 9)); park.building(-299, 21)
    k.prism(f.rect(0, L, -.6, 2.6), g - 1, base + .3, 'granite', 'deck'); k.prism(f.rect(0, L, 5.6, 8), g - 1, base + .3, 'granite', 'deck')
    for u in np.arange(.5, L, 4):
        for v in (-.3, 7.6): x, y = f.at(u, v); k.box(x, y, base + .3, .25, .25, 3.6, 'timber-dark', f.turn)
    gable(k, f, 0, L, -.6, 8, base + 3.9, 2.4, 'shingle', 'timber', .8); k.bake('place-flume-station'); k = Kit(); rng = Random(3)
    for u in range(24):
        a = u / 24 * math.tau; x, y = -327 + 11 * math.cos(a), 21 + 7 * math.sin(a)
        if math.hypot(x + 305, y - 22) > 7: blob(k, (x, y, land.at(x, y) + .3), rng.uniform(.8, 1.5), 'cast-rock', rng, 8, 5, .8, .2)
    z = max(land.at(-327 + 9 * math.cos(a), 21 + 5.5 * math.sin(a)) for a in np.arange(12) / 12 * math.tau); k.walls([(-327 + 10.6 * math.cos(a), 21 + 6.6 * math.sin(a)) for a in np.arange(24) / 24 * math.tau], z - 3, z + .35, 'cast-rock'); k.cap([(-327 + 10.6 * math.cos(a), 21 + 6.6 * math.sin(a)) for a in np.arange(24) / 24 * math.tau], z + .3, 'pool-blue'); k.bake('water-splash-pool')
    [park.building(*p) for p in ((-317, 16), (-329, 0), (-321, -10), (-300, -2), (-285, -21))]


CABLES = (((26, -10), (-146, -166), ('rose', 'cyan', 'yellow', 'green-rail'), 22, 15), ((40, -247), (-8.5, -102), ('sky', 'orange'), 14, 9), ((95, 18), (205, -47), ('mint', 'royal'), 10, 9))


def chair(colour):
    """Two-seat gondola; hangs 3 m below the origin."""
    k = Kit(); beam(k, (0, 0, .1), (0, 0, -1.5), .08, .08, 'steel'); lathe(k, 0, 0, -3, [(0, 0), (.6, .02), (.85, .3), (.88, .7)], colour, 10); lathe(k, 0, 0, -1.7, [(1, 0), (.6, .25), (0, .35)], colour, 10)
    for i in range(4): a = i * math.pi / 2 + .78; beam(k, (.82 * math.cos(a), .82 * math.sin(a), -2.4), (.8 * math.cos(a), .8 * math.sin(a), -1.6), .06, .06, 'ivory')
    for y in (-.35, .35): lathe(k, 0, y, -2.97, [(.22, 0), (.18, .5), (.11, .6), (.16, .8), (0, 1)], ['red' if y > 0 else 'ivory', 'skin', 'skin', 'hair'], 6)
    return k


def cables(park):
    import parts
    land = park.land
    for n, (a, b, tones, count, high) in enumerate(CABLES):
        a, b = np.array(a, float), np.array(b, float); long = float(np.hypot(*(b - a))); d = (b - a) / long; s = np.array((-d[1], d[0])); m = max(3, round(long / 42)); h = []
        for i in range(m + 1): p = a + d * long * i / m; h.append(land.at(*p) + (4.9 if i in (0, m) else high))
        for i in range(1, m): h[i] = max(h[i], (h[i - 1] + h[i + 1]) / 2 - 3)
        side = lambda v, back: [(*(a + d * long * u / 40 + s * v), float(np.interp(u / 40 * m, range(m + 1), h)) - .9 * abs(math.sin(u / 40 * m * math.pi))) for u in (range(40, -1, -1) if back else range(41))]
        t = Track(side(-2, False) + side(2, True), 2., .6, bank=0); t.v[:] = 2.2; k = Kit(); tube(k, t.p, .05, 'black', 4, True)
        for i in range(1, m):
            p = a + d * long * i / m; g = land.at(*p); lathe(k, *p, g - 1, [(.55, 0), (.35, h[i] - g + 1)], 'mint-roof', 10); beam(k, (*(p - s * 2.5), h[i] - .05), (*(p + s * 2.5), h[i] - .05), .3, .3, 'mint-roof', True)
        for e, z in ((a, h[0]), (b, h[-1])): lathe(k, *e, land.at(*e) - 1, [(.5, 0), (.4, z - land.at(*e) + .7)], 'mint-roof', 10); lathe(k, *e, z - .15, [(2.1, 0), (2.1, .3), (0, .32)], 'steel-white', 20); lathe(k, *e, z - .16, [(0, 0), (2.1, .01)][::-1], 'steel-white', 20)
        k.bake(f'ride-cable-{n}')
        cars = [chair(c).bake(f'car-cable-{n}{chr(97 + i)}') for i, c in enumerate(tones)]
        for c, car in enumerate(cars): parts.run(park, t, car, count // len(tones), t.long / (count // len(tones)), 0, 0); park.rides[-1]['shift'] = t.long / count * c; shift(t, car, count, c, len(tones))


def shift(t, car, count, c, tones):
    """Space the colours out along the rope for the still renders too."""
    import bpy
    from track import pose
    for i, o in enumerate(o for o in bpy.data.objects if o.data == car.data): pose(o, t, -round((c + i * tones) * t.long / count / 2) % len(t.p))
