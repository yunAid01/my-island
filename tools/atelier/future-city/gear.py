"""Small things at true size: people, cars, buses, pods, drones, lamps, benches, parking bays."""
import math
import numpy as np
from shapely.geometry import Point, Polygon
from blocks import canopy
from mass import Frame
from props import blob
from random import Random
from shapes import Kit
from skins import beam
from town import CITY
from trains import end, hoop, skin


def wheel(k, x, y, r, w, mat='car-dark'):
    c = [(math.cos(i * math.tau / 12), math.sin(i * math.tau / 12)) for i in range(12)]
    for (a, b), (p, q) in zip(c, c[1:] + c[:1]):
        k.face([(x + a * r, y - w / 2, r + b * r), (x + a * r, y + w / 2, r + b * r), (x + p * r, y + w / 2, r + q * r), (x + p * r, y - w / 2, r + q * r)], 'frame')
        for s in (-1, 1):
            t = [(x, y + s * w / 2, r), (x + a * r, y + s * w / 2, r + b * r), (x + p * r, y + s * w / 2, r + q * r)]; k.face(t if s < 0 else t[::-1], 'frame')
            t = [(x + u * .6, y + s * (w / 2 + .01), r + (v - r) * .6) for u, v in ((0, r), (a * r, r + b * r), (p * r, r + q * r))]; k.face(t if s < 0 else t[::-1], 'metal')


def body(k, rows, mat):
    h = [[(x, y, min(max(z, z0), z1)) for x, y, z in hoop(x, w, z0, z1, r, 3)] for x, w, z0, z1, r in rows]; skin(k, h, mat); end(k, h[-1], mat, True); end(k, h[0], mat, False)


def car(mat):
    """Family car, 4.5 x 1.85 x 1.45 m, +x forward."""
    k = Kit(); body(k, [(-2.25, 1.62, .38, .86, .12), (-2.08, 1.8, .26, .98, .16), (-1.2, 1.85, .22, .98, .16), (1.1, 1.85, .22, .94, .16), (1.95, 1.8, .24, .84, .16), (2.25, 1.55, .36, .7, .12)], mat)
    body(k, [(-1.95, 1.4, .9, .99, .04), (-1.25, 1.44, .9, 1.4, .14), (.25, 1.44, .9, 1.41, .14), (1.2, 1.4, .88, .95, .03)], 'glass-dark'); body(k, [(-1.3, 1.2, 1.36, 1.44, .04), (.28, 1.2, 1.36, 1.45, .04)], mat)
    for x in (-1.36, 1.36):
        for y in (-.84, .84): wheel(k, x, y, .33, .2)
    for y in (-.6, .6): k.box(2.18, y, .55, .14, .3, .13, 'glow-white'); k.box(-2.2, y, .68, .1, .3, .12, 'awning-red')
    return k


def bus():
    """City bus 11.4 x 2.5 x 3.2 m."""
    k = Kit(); body(k, [(-5.7, 2.4, .4, 3.05, .2), (-5.5, 2.5, .3, 3.15, .24), (5.4, 2.5, .3, 3.15, .24), (5.7, 2.36, .4, 3.0, .2)], 'cloth-d')
    for s in (-1, 1):
        for i in range(6): k.box(-4.6 + i * 1.75, s * 1.25, 1.25, 1.5, .05, 1.2, 'glass-dark')
    for x in (1.2, 4.9): k.box(x, -1.26, .42, 1.1, .05, 2.1, 'glass-light')
    k.box(5.68, 0, 1.1, .06, 2.1, 1.5, 'glass-dark'); k.box(5.69, 0, 2.66, .06, 1.5, .24, 'glow-warm'); k.box(-.5, 0, 3.12, 6.5, 1.5, .1, 'solar')
    for x in (-3.4, 3.5):
        for y in (-1.12, 1.12): wheel(k, x, y, .48, .28)
    return k


def pod():
    """Six-seat driverless pod, 3.9 x 1.9 x 2.2 m."""
    k = Kit(); body(k, [(-1.95, 1.5, .4, 1.7, .3), (-1.7, 1.86, .25, 2.05, .4), (1.7, 1.86, .25, 2.05, .4), (1.95, 1.5, .4, 1.7, .3)], 'pearl'); body(k, [(-1.0, 1.4, 1.98, 2.15, .06), (1.0, 1.4, 1.98, 2.15, .06)], 'solar')
    for s in (-1, 1): k.box(0, s * .925, .85, 2.6, .04, .85, 'glass-sky'); k.box(0, s * .93, .5, 3.0, .03, .06, 'glow-mint')
    for s in (-1, 1): k.box(s * 1.86, 0, .95, .06, 1.35, .6, 'glass-sky')
    for x in (-1.2, 1.2):
        for y in (-.82, .82): wheel(k, x, y, .28, .2)
    return k


def drone():
    """Parcel drone, 1.5 m across, origin at its feet."""
    k = Kit(); k.box(0, 0, .28, .55, .4, .2, 'pearl'); k.box(0, 0, .04, .36, .34, .24, 'timber'); k.box(.28, 0, .33, .04, .2, .08, 'glow-mint')
    for a in (-1, 1):
        k.box(0, a * .26, 0, .5, .04, .05, 'frame')
        for u in (-.2, .2): k.box(u, a * .26, .04, .04, .04, .28, 'frame')
        for b in (-1, 1): beam(k, (0, 0, .42), (a * .52, b * .52, .46), .05, .05, 'frame'); k.drum(a * .52, b * .52, .44, .04, .04, .1, 'frame', 6); k.drum(a * .52, b * .52, .54, .24, .24, .015, 'glass-sky', 12)
    return k


def person(n):
    """Standing neighbour 1.64 to 1.76 m tall, rounded like the game's villagers but in true proportion to doors and cars."""
    k = Kit(); rng = Random(n); shirt = ('cloth-a', 'cloth-b', 'cloth-c', 'cloth-d')[n % 4]; legs = ('car-dark', 'soil', 'steel', 'roof-blue')[n % 4]; h = (1.64, 1.76, 1.68, 1.72)[n % 4]; s = h / 1.7
    for y in (-.1, .1): k.drum(0, y, .05 * s, .07, .09, .76 * s, legs, 8); k.box(.05, y, 0, .28, .11, .08, 'frame')
    k.drum(0, 0, .78 * s, .17, .2, .3 * s, shirt, 10); k.drum(0, 0, 1.08 * s, .2, .1, .3 * s, shirt, 10); k.drum(0, 0, 1.36 * s, .05, .05, .06 * s, 'skin', 8, False)
    for y in (-1, 1): beam(k, (0, y * .2, 1.3 * s), (.05, y * .27, .85 * s), .09, .09, shirt); blob(k, (.06, y * .28, .8 * s), .055, 'skin', rng, 6, 4, 1, 0)
    blob(k, (0, 0, h - .16), .145, 'skin', rng, 10, 7, 1.06, 0); blob(k, (-.035, 0, h - .13), .162, 'hair', rng, 10, 7, .8, 0)
    for y in (-.05, .05): k.box(.139, y, h - .17, .02, .025, .04, 'frame')
    return k


def lamp():
    """Street lamp, 9 m, arm to -Y over the road."""
    k = Kit(); k.drum(0, 0, -.6, .16, .16, .9, 'steel', 8); k.drum(0, 0, .3, .1, .06, 8.7, 'pearl', 8); beam(k, (0, .1, 8.8), (0, -2.1, 9.0), .08, .08, 'pearl'); k.box(0, -1.9, 8.86, .3, .9, .1, 'pearl'); k.box(0, -1.9, 8.83, .22, .8, .03, 'lamp'); k.box(0, .25, 8.95, .9, .6, .04, 'solar'); k.box(0, 0, 4.2, .05, .05, 1.1, 'glow-mint'); return k


def garden_lamp():
    k = Kit(); k.drum(0, 0, -.4, .1, .1, .6, 'steel', 8); k.drum(0, 0, .2, .05, .04, 3.2, 'frame', 8); k.drum(0, 0, 3.4, .12, .2, .34, 'lamp', 10); k.drum(0, 0, 3.74, .26, .06, .14, 'frame', 10); return k


def bench():
    k = Kit()
    for i in range(4): k.box(0, -.2 + i * .13, .43, 1.8, .11, .04, 'timber')
    for i in range(2): k.box(0, .27 + i * .03, .62 + i * .15, 1.8, .04, .11, 'timber')
    for x in (-.75, .75): k.box(x, 0, 0, .06, .46, .43, 'frame'); k.box(x, .27, .4, .06, .05, .46, 'frame')
    return k


def shelter():
    """Bus stop: glass back, solar roof with a light edge."""
    k = Kit(); canopy(k, Frame((-3, -.9), (3, -.9)), 0, 6, 0, 1.8, 0, 2.6); k.box(0, .82, .1, 5.6, .06, 2.2, 'glass-sky'); k.box(-.6, .5, .42, 3.4, .42, .06, 'timber')
    for x in (-2, .8): k.box(x, .5, 0, .08, .36, .42, 'frame')
    k.box(2.5, .3, 0, .12, .9, 2.0, 'frame'); k.box(2.43, .3, .5, .03, .75, 1.3, 'glow-white'); return k


def lot(k, f, long, wide, put, cars, rng, full=.62, cover=False):
    """Marked car park on frame f (u along, v across): bays 2.5 x 5 m at right angles to 6 m aisles, planted island every ten bays."""
    z = CITY + .05; ring = f.rect(0, long, 0, wide); k.cap(ring, z, 'asphalt'); mods = max(1, int(wide // 16)); start = max(0, (wide - mods * 16) / 2); line = lambda u0, u1, v0, v1: k.cap(f.rect(u0, u1, v0, v1), z + .02, 'mark-white')
    for m in range(mods):
        for v, turn in ((start + m * 16, 1), (start + m * 16 + 11, -1))[:2 if wide >= 16 else 1]:
            n = int((long - 1) / 2.5); line(.5, .5 + n * 2.5, *((v, v + .1) if turn > 0 else (v + 4.9, v + 5)))
            for i in range(n + 1): line(.45 + i * 2.5, .55 + i * 2.5, v, v + 5)
            for i in range(n):
                if i % 11 == 10: k.prism(f.rect(.6 + i * 2.5, 2.9 + i * 2.5, v + .15, v + 4.85), z - .1, z + .15, 'kerb', 'lawn'); continue
                k.box(*f.at(1.75 + i * 2.5, v + (.55 if turn > 0 else 4.45)), z, 1.6, .15, .1, 'pearl', f.turn)
                if rng.random() < full: put(rng.choice(cars), *f.at(1.75 + i * 2.5, v + 2.55), z, f.turn + math.pi / 2 * (turn if rng.random() < .5 else -turn))
            if cover:
                for u in np.arange(.5, n * 2.5 - 9, 12.5): canopy(k, f, u, u + 10, v, v + 4.9, z, 2.6)
