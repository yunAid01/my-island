"""보정동 카페거리: small houses on their mapped plots under mixed hipped roofs, terraces, awnings, string lights, a tree-lined lane."""
import math
from random import Random
import laneside
import fronts
import trades
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from blocks import edges, mass
from facade import band
from mass import Frame
from shapes import Kit
from roofs import pitched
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


TALL = 3.6


def house(k, o, rng, free, road):
    """Cafe with a timber terrace on the side where nobody drives: door, lit windows, name board; flower boxes, shutters, a balcony and a chimney above."""
    n = 2 if o.area < 78 else 3; wall = rng.choice(WALLS); z, r = mass(k, o, None, Z, ['shop'] + ['cosy'] * (n - 1), wall, TALL, roof=False)
    if o.area > 180: z, r = mass(k, o, None, z, ['cosy'], wall, TALL, foot=None, roof=False); n += 1
    high = 1.9 + rng.random() * .9; pitched(k, o, z, high, rng.choice(ROOFS), .55, True, rng.random() < .3); tone = rng.choice(('awning-red', 'awning-cream', 'awning-green')); shutter = rng.choice((None, 'awning-green', 'deep-roof', 'timber'))
    c = o.representative_point(); k.box(c.x + .9, c.y + .5, z, .8, .8, high + .7, 'brick-dark'); k.box(c.x + .9, c.y + .5, z + high + .7, 1.0, 1.0, .14, 'granite'); [k.drum(c.x + .9 + e, c.y + .5, z + high + .84, .13, .1, .34, 'terracotta', 7) for e in (-.2, .2)]
    band(k, r, Z + TALL + .28, .16, .1, 'granite' if wall != 'grey-panel' else 'pearl'); sides = trades.street_sides(r, free, road, 3); served = False
    for f, deep in sides:
        doors = trades.shopfront(k, f, Z, TALL, rng, 1.2, share=.9, tags=.35)
        if served or not free.contains(Polygon(f.rect(.4, f.long - .4, -2.7, -.3))): fronts.planter(k, f, f.long - .9, CITY + .1, .1, 1.2, 'timber'); continue
        served = True; p = lambda u, o0, h: (*f.at(u, -o0), Z + h); k.prism(f.rect(.4, f.long - .4, -2.6, -.02), CITY, Z + .012, 'timber')
        for i in range(int(f.long / 2.2)):
            u = 1.4 + i * 2.2
            if u < f.long - 1.1 and all(abs(u - d) > 1.7 for d in doors): table(k, *f.at(u, -1.7), Z + .012, f.turn + .3 * i); i % 2 or parasol(k, *f.at(u, -1.7), Z + .012, tone)
        for u in (.6, f.long - .6): k.box(*f.at(u, -2.35), Z + .01, .7, .45, .5, 'timber', f.turn); k.drum(*f.at(u, -2.35), Z + .5, .36, .22, .5, 'hedge', 7)
        d = min(f.long - .5, doors[0] + 1.35); k.box(*f.at(d, -1.9), Z + .01, .6, .06, .95, 'timber', f.turn); fronts.pane(k, f, d - .25, d + .25, Z + .14, Z + .9, 1.935, 'frame'); [fronts.pane(k, f, d - .18, d + .1 - .05 * j, Z + .66 - j * .16, Z + .7 - j * .16, 1.94, 'cream') for j in range(3)]     # menu board
        lights(k, p(.3, .2, 4.35), p(f.long - .3, .2, 4.35), Z + 4.35, Z + 4.35, .3, .8)
    for f in edges(r):
        if f.long < 4: continue
        for j in range(1, n): trades.window_care(k, f, Z + j * TALL, TALL, rng, 'cosy', shutter if j < 3 else None, .55 if j < 3 else .2)
    if sides and sides[0][0].long > 6: f = sides[0][0]; w = fronts.openings(f, 'cosy', TALL); q = rng.randrange(len(w)); rng.random() < .5 and trades.balcony(k, f, w[q][0] - .5, w[q][1] + .5, Z + TALL + .3, .95)
    trades.back_yard(k, r, [f for f, _ in sides], Z, n, TALL, rng, 2)


def lights(k, a, b, z0, z1, sag=.7, gap=1.0):
    """String of warm bulbs that hangs in a curve between two real fixing points."""
    long = math.dist(a, b); n = max(2, round(long / gap)); p = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 + (z1 - z0) * t - sag * 4 * t * (1 - t))
    for i in range(n):
        beam(k, p(i / n), p((i + 1) / n), .025, .025, 'frame')
        if i: q = p(i / n); k.drum(q[0], q[1], q[2] - .2, .035, .075, .11, 'glow-warm', 6); k.drum(q[0], q[1], q[2] - .09, .075, .02, .07, 'glow-warm', 6)


def cafe(town, land):
    rng = Random(110); solid = unary_union([Polygon(b['ring']) for b in town.buildings]); lane = LineString([(232.5, -262), (231.5, -398)]).buffer(4.6, cap_style='flat'); near_street = town.road.union(lane)
    for i, b in enumerate(town.buildings):
        o = Polygon(b['ring'])
        if b.get('done') or not CAFE.contains(o.centroid): continue
        k = Kit(); free = town.isle.difference(solid.difference(o.buffer(.1)).buffer(1.0)).difference(town.road.buffer(.15)).difference(lane.buffer(-2.4)); house(k, o, rng, free, near_street); b['done'] = True; k.bake(f'bldg-{i:03d}-카페거리 집')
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
    laneside.furnish(k, walk, town.isle.difference(solid.buffer(.3)).difference(town.road.buffer(.3)))
    k.bake('road-cafe-lane'); spots = []
    for y in range(-270, -396, -8):                  # trees and planters along both edges of the lane
        for s in (-1, 1):
            p = Point(232 + s * 3.4, y + (4 if s > 0 else 0) - 2)
            if walk.contains(p.buffer(1.0)): spots.append((p.x, p.y))
    return spots
