"""Alpine village: a long half-timbered front with steep brown roofs before one red-roofed hall, clock turret, village gate."""
import math
import numpy as np
from shapely.geometry import Polygon
from form import Kit, beam, ccw, dome, gable, lathe, offset
from facade import crown
from houses import timbering, windows
from mass import Frame, panel, plant, pyramid
from towers import arch, at, clock, faces, finial, square


def chalet(k, f, u0, u1, v0, v1, z, h, wall, roof='shingle', pitch=1.05, wood='half-timber', dormers=0, along='v'):
    """Gabled front with timbering, shop windows, balcony with flowers."""
    r = f.rect(u0, u1, v0, v1); k.walls(r, z - 3, z + h, wall); w = u1 - u0
    windows(k, f, u0 + .5, u1 - .5, z + .5, 2.2, .7, 3, 'glass-light', 'wine')
    if h > 5: timbering(k, f, u0, u1, z + 3.2, z + h, wood, cross=False); windows(k, f, u0 + .6, u1 - .6, z + 3.9, 1.6, .42, 2.5, box='rose-red')
    t = (w if along == 'v' else v1 - v0) / 2 * pitch; gable(k, f, u0, u1, v0, v1, z + h, t, roof, wall, .8, along)
    if along == 'v':
        m = (u0 + u1) / 2; P = lambda u, q: (*f.at(u, v0 - .05), q)
        for s in (.62,): beam(k, P(u0 + (m - u0) * s, z + h + t * s), P(u1 - (u1 - m) * s, z + h + t * s), .1, .22, wood)
        for s in (-.5, .5): beam(k, P(m + s * w * .5, z + h), P(m + s * w * .5, z + h + t * (1 - abs(s)) * .92), .2, .1, wood)
        x, y = f.at(m, v0 - .6); k.box(x, y, z + h - .1, w * .7, 1.2, .16, wood, f.turn)
        for s in (-1, -.33, .33, 1): x, y = f.at(m + s * w * .3, v0 - 1.1); k.box(x, y, z + h + .06, .1, .1, .9, wood, f.turn)
        x, y = f.at(m, v0 - 1.1); k.box(x, y, z + h + .8, w * .64, .3, .22, 'rose-red', f.turn); windows(k, f, m - .8, m + .8, z + h + .7, 1.4, .8, 1.6)
    for i in range(dormers):
        u = u0 + w * (i + .5) / dormers; d = (v1 - v0) * .2; b = z + h + t * .28
        k.walls(f.rect(u - 1.1, u + 1.1, v0 + d * .6, v0 + d * 2), b - 1, b + 1.3, wall); gable(k, f, u - 1.1, u + 1.1, v0 + d * .6, v0 + d * 2.4, b + 1.3, 1.3, roof, wall, .3, 'v')
        windows(k, Frame(f.at(u - 1.1, v0 + d * .6), f.at(u + 1.1, v0 + d * .6)), .2, 2, b, 1.1, .6, 1.8)


def village(park):
    ring, z = park.building(225, -310); ring = max((g for g in [Polygon(ring).difference(Polygon(Frame((207.5, -262), (193, -352)).rect(-8, 100, -30, 11.5)))]), key=lambda g: g.area); ring = max(getattr(ring, 'geoms', [ring]), key=lambda g: g.area); ring = ccw([tuple(p) for p in ring.exterior.coords[:-1]]); k = Kit(); park.building(170, -297)
    k.walls(ring, z - 4, z + 7, 'butter'); crown(k, ring, z + 6.4, 'butter', .9); k.cap(offset(ring, -.6), z + 7.05, 'red-roof')
    for x, y, w, d in ((226, -296, 14, 8), (235, -280, 12, 9), (224, -322, 9, 14), (236, -338, 12, 12)): k.box(x, y, z + 7.05, w, d, .12, 'mint-roof')
    for x, y in ((218, -310), (238, -300), (230, -336)): plant(k, Frame((x, y), (x + 4, y)), 2, 1.5, z + 7, 4, 3, 1.6, 'steel')
    f, u = Frame((207.5, -262), (193, -352)), 0          # west front, north to south, facing the square
    for w, d, h, wall, wood, dorm, along in ((12, 12, 4.6, 'cream', 'half-timber', 2, 'u'), (7, 12, 7, 'plaster', 'half-timber', 0, 'v'), (8, 12, 6.6, 'butter', 'copper', 0, 'v'), (11, 12, 5.4, 'cream', 'half-timber', 3, 'u'), (9, 13, 7.4, 'mint', 'half-timber', 0, 'v'),
                                             (16, 14, 6, 'ivory', 'half-timber', 4, 'u'), (8, 13, 6.8, 'blush', 'half-timber', 0, 'v'), (9, 13, 7.2, 'butter', 'wine', 0, 'v'), (10, 14, 5.6, 'ivory', 'half-timber', 2, 'u')):
        chalet(k, f, u, u + w, -1.2 if along == 'v' else 0, d, z, h, wall, wood=wood, dormers=dorm, along=along); u += w + .05
    p = f.at(12.2, -1.8); lathe(k, *p, z - 2, [(2.2, 0), (2.2, 11), (2.6, 11.3), (2.6, 11.8)], 'ivory', 10); rounds(k, p, 2.2, z); finial(k, *p, dome(k, *p, z + 9.8, 2.5, 2.6, 'slate-roof', 12, 5, .16) - .1, .8)
    q = f.at(38, 5); s = square(*q, 2.1, f.turn); k.prism(s, z + 5, z + 16, 'butter')
    for g in faces(s): clock(k, g, g.long / 2, z + 14.1, 1.2); arch(k, g, g.long / 2, 1.3, z + 10.3, 2, 'glass-dark', .06, 'ivory')
    k.prism(square(*q, 2.5, f.turn), z + 16, z + 16.5, 'ivory'); lathe(k, *q, z + 16.5, [(2.3, 0), (1.3, 1.6), (1.3, 3.2), (1.7, 3.4), (.8, 5), (0, 7.4)], ['mint-roof', 'ivory', 'ivory', 'mint-roof', 'mint-roof'], 8, f.turn); finial(k, *q, z + 23.6, .7)
    k.bake('place-alpine-village'); gateway(park); lodges(park)


def rounds(k, p, r, z):
    for i in range(10):
        a = i / 10 * math.tau; c = at(p, r * .97, a); f = Frame(at(c, .42, a - math.pi / 2), at(c, .42, a + math.pi / 2))
        for h in (1, 4, 6.6): panel(k, f, .1, .74, z + h, z + h + 1.6, 'glass', .06)


def gateway(park):
    """Village sign arch between a hut and a little clock tower, and the free-standing bakery."""
    k = Kit(); p, q = (163, -291), (174, -304); z = park.land.at(168, -298); f = Frame(p, q); L = f.long
    k.prism(square(*q, 1.7, f.turn), z - 1, z + 5, 'butter'); k.prism(square(*q, 2, f.turn), z + 5, z + 5.5, 'green-rail'); s = square(*q, 1.5, f.turn); k.prism(s, z + 5.5, z + 8, 'ivory'); [clock(k, g, g.long / 2, z + 6.8, .85) for g in faces(s)]; pyramid(k, s, z + 8, 5, 'shingle', .5); finial(k, *q, z + 12.7, .6)
    s = square(*p, 1.4, f.turn); k.prism(s, z - 1, z + 4.4, 'butter'); pyramid(k, s, z + 4.4, 2.6, 'shingle', .5)
    pts = [(*f.at(1.4 + (L - 3) * t, 0), z + 3.9 + 1.5 * math.sin(t * math.pi)) for t in np.linspace(0, 1, 9)]
    for a, b in zip(pts, pts[1:]): beam(k, a, b, .25, 1.3, 'cream', True); beam(k, (*a[:2], a[2] + .72), (*b[:2], b[2] + .72), .4, .16, 'green-rail')
    for a in pts[1:-1]: dome(k, a[0], a[1], a[2] + .75, .28, .4, 'rose-red', 6, 2)
    ring, h = park.building(192, -276); g = Frame((183, -283), (195, -274)); chalet(k, g, 0, 13, 0, 8, h, 3.4, 'cream', dormers=2, along='u'); lathe(k, *g.at(0, 4), h - 1, [(2.4, 0), (2.4, 5.4)], 'cream', 12); lathe(k, *g.at(0, 4), h + 4.2, [(3, 0), (1.3, 2.6), (0, 5.6)], 'shingle', 12)
    k.bake('place-alpine-gate')


def shed(k, park, x, y, wall, roof, h, rise=.36):
    """Gabled lodge on a surveyed footprint."""
    ring, z = park.building(x, y); r = ccw([tuple(p) for p in ring]); e = max(range(len(r)), key=lambda i: math.dist(r[i], r[(i + 1) % len(r)])); f = Frame(r[e], r[(e + 1) % len(r)]); d = max((p[0] - f.a[0]) * -f.t[1] + (p[1] - f.a[1]) * f.t[0] for p in r)
    k.walls(f.rect(0, f.long, 0, d), z - 4, z + h, wall); back = Frame(f.at(f.long, d), f.at(0, d))
    for g in (f, back): windows(k, g, .3, f.long - .3, z + .7, 1.7, .6, 3, 'glass-light')
    gable(k, f, 0, f.long, 0, d, z + h, d * rise, roof, wall, .8)


def lodges(park):
    k = Kit()
    for a in ((165, -319, 'timber-dark', 'shingle-wine', 3.4), (173, -337, 'timber', 'cream', 3.2), (163, -371, 'timber-dark', 'shingle', 4.2), (175, -394, 'timber-dark', 'shingle', 4.4), (185, -418, 'timber', 'mint-roof', 3.6), (211, -412, 'timber', 'shingle', 4), (228, -382, 'timber-dark', 'shingle', 4.6), (213, -396, 'timber', 'shingle', 3)): shed(k, park, *a)
    k.bake('place-alpine-lodges')
