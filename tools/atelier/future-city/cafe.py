"""보정동 카페거리: small houses on their mapped plots under mixed hipped roofs, terraces, awnings, string lights, a tree-lined lane."""
import math
from random import Random
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from blocks import edges, mass
from mass import Frame
from shapes import Kit
from shops import pitched
from skins import beam, fill, slab
from town import CITY

Z = CITY + .17
CAFE = box(124, -404, 334, -238)
WALLS = ('cream', 'brick-tan', 'terracotta', 'white', 'brick-orange', 'beige', 'cream', 'brick-red', 'grey-panel')
ROOFS = ('tile-brown', 'tile-slate', 'tile-brown', 'tile-slate', 'tile-brown', 'roof-red', 'tile-slate', 'teal-roof')


def table(k, x, y, z, turn):
    k.drum(x, y, z, .05, .05, .72, 'frame', 6); k.drum(x, y, z + .72, .38, .38, .04, 'timber', 12)
    for a in (0, math.pi):
        c, s = math.cos(turn + a) * .72, math.sin(turn + a) * .72; k.box(x + c, y + s, z + .42, .42, .42, .05, 'awning-cream', turn); k.box(x + c * 1.28, y + s * 1.28, z + .47, .05, .42, .42, 'awning-cream', turn)
        for d in (-.17, .17): k.box(x + c - math.sin(turn) * d, y + s + math.cos(turn) * d, z, .34, .04, .42, 'frame', turn)


def parasol(k, x, y, z, mat):
    k.drum(x, y, z, .04, .04, 2.5, 'timber', 6); k.drum(x, y, z + 2.15, 1.45, .06, .5, mat, 10, False)
    ring = [(x + 1.45 * math.cos(-i * math.tau / 10), y + 1.45 * math.sin(-i * math.tau / 10)) for i in range(10)]; k.cap(ring, z + 2.16, mat, False)


def house(k, o, rng, free):
    n = 2 if o.area < 78 else 3; wall = rng.choice(WALLS); z, r = mass(k, o, None, Z, ['shop'] + ['cosy'] * (n - 1), wall, 3.2, roof=False)
    if o.area > 180: z, r = mass(k, o, None, z, ['cosy'], wall, 3.2, foot=None, roof=False)
    pitched(k, o, z, 1.9 + rng.random() * .9, rng.choice(ROOFS), .55, True, rng.random() < .3); tone = rng.choice(('awning-red', 'awning-cream', 'awning-green'))
    served = False
    for f in sorted(edges(r), key=lambda f: -f.long):
        if f.long < 5 or not free.contains(Polygon(f.rect(.4, f.long - .4, -1.5, -.3))): continue      # awnings only where nobody drives
        p = lambda u, v, h: (*f.at(u, v), Z + h); a = [p(.6, -.05, 3.05), p(f.long - .6, -.05, 3.05), p(f.long - .6, -1.35, 2.6), p(.6, -1.35, 2.6)]
        k.face(a[::-1], tone); k.face([(x, y, h - .03) for x, y, h in a], tone); k.face([(a[3][0], a[3][1], a[3][2] - .28), (a[2][0], a[2][1], a[2][2] - .28), a[2], a[3]], tone)
        for s in range(int((f.long - 1.2) / .9)):                                                  # cream stripes, a finger above the cloth
            if s % 2 == 0: q = [p(.6 + s * .9, -.05, 3.06), p(1.05 + s * .9, -.05, 3.06), p(1.05 + s * .9, -1.35, 2.61), p(.6 + s * .9, -1.35, 2.61)]; k.face(q[::-1], 'cream')
        if served or not free.contains(Polygon(f.rect(.4, f.long - .4, -2.6, -.3))): continue
        served = True; k.prism(f.rect(.4, f.long - .4, -2.6, -.02), CITY, Z + .14, 'timber')
        for i in range(int(f.long / 2.6)):
            u = 1.5 + i * 2.6
            if u < f.long - 1: table(k, *f.at(u, -1.75), Z + .14, f.turn + .3 * i); i % 2 or parasol(k, *f.at(u, -1.75), Z + .14, tone)
        for u in (.6, f.long - .6): k.box(*f.at(u, -2.35), Z + .14, .7, .45, .5, 'timber', f.turn); k.drum(*f.at(u, -2.35), Z + .6, .36, .22, .5, 'hedge', 7)
        d = 1.5 + int((f.long - 2) / 2.6) * 1.3; k.box(*f.at(d, -.06), Z + .14, 1.05, .1, 2.1, rng.choice(('timber', 'cloth-a', 'awning-red', 'awning-green')), f.turn); k.box(*f.at(d, -.12), Z + 1.15, .6, .04, .85, 'glass-light', f.turn)
        k.box(*f.at(f.long / 2, -.1), Z + 3.12, min(4.2, f.long - 1.6), .14, .62, 'timber', f.turn); k.drum(*f.at(f.long / 2 - 1.2, -.24), Z + 3.42, .18, .18, .02, 'pearl', 10); k.box(*f.at(f.long / 2 + .4, -.19), Z + 3.34, 1.9, .04, .16, 'cream', f.turn)
        k.box(*f.at(.3, -.55), Z + 2.75, .07, .9, .62, 'frame', f.turn); k.box(*f.at(.3, -.55), Z + 2.83, .09, .74, .46, 'glow-warm', f.turn)


def lights(k, a, b, z0, z1, sag=.7, gap=1.0):
    """String of warm bulbs that hangs in a curve between two real fixing points."""
    long = math.dist(a, b); n = max(2, round(long / gap)); p = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 + (z1 - z0) * t - sag * 4 * t * (1 - t))
    for i in range(n):
        beam(k, p(i / n), p((i + 1) / n), .025, .025, 'frame')
        if i: q = p(i / n); k.drum(q[0], q[1], q[2] - .2, .035, .075, .11, 'glow-warm', 6); k.drum(q[0], q[1], q[2] - .09, .075, .02, .07, 'glow-warm', 6)


def cafe(town, land):
    rng = Random(110); solid = unary_union([Polygon(b['ring']) for b in town.buildings]); lane = LineString([(232.5, -262), (231.5, -398)]).buffer(4.6, cap_style='flat')
    for i, b in enumerate(town.buildings):
        o = Polygon(b['ring'])
        if b.get('done') or not CAFE.contains(o.centroid): continue
        k = Kit(); free = town.isle.difference(solid.difference(o.buffer(.1)).buffer(1.0)).difference(town.road.buffer(.15)).difference(lane.buffer(-1.6)); house(k, o, rng, free); b['done'] = True; k.bake(f'bldg-{i:03d}-카페거리 집')
    k = Kit(); walk = lane.difference(solid.buffer(.6)).difference(town.road.buffer(.3)); slab(k, walk, CITY - .3, Z + .02, 'kerb', 'paving-warm')
    y = -266
    while y > -397:                                   # festoon poles both sides of the lane
        ends = [(232 + s * 3.9, y) for s in (-1, 1)]
        if all(walk.buffer(.2).contains(Point(p)) for p in ends):
            for p in ends: k.drum(*p, CITY, .07, .05, 4.6, 'frame', 8)
            lights(k, *ends, CITY + 4.5, CITY + 4.5)
            nxt = [(232 + s * 3.9, y - 8) for s in (-1, 1)]
            if all(walk.buffer(.2).contains(Point(p)) for p in nxt): lights(k, ends[0], nxt[1], CITY + 4.5, CITY + 4.5); lights(k, ends[1], nxt[0], CITY + 4.5, CITY + 4.5)
        y -= 8
    k.bake('road-cafe-lane'); spots = []
    for y in range(-270, -396, -8):                  # trees and planters along both edges of the lane
        for s in (-1, 1):
            p = Point(232 + s * 3.4, y + (4 if s > 0 else 0) - 2)
            if walk.contains(p.buffer(1.0)): spots.append((p.x, p.y))
    return spots
