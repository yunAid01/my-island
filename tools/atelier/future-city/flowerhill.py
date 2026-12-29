"""꽃메마을 along 죽전로: dark stone gates over the ways in, the pine square with its stone flower buds, and 중앙공원."""
import math
import numpy as np
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union
import fronts
from blocks import loose
from mass import Frame, octagon, pyramid
from shapes import Kit
from skins import beam, fill, slab
from town import CITY

WALK = CITY + .17
GATES = [((932.6, -282.6), 2.0, 2.8, '꽃메마을 3단지'), ((1206.6, -141.6), 2.05, 2.8, '꽃메마을 1단지')]          # middle of the lane, its heading, half its width, name
BUDS = box(722, -437, 752, -412)                                     # pine square at the corner of 4단지
PARK, ROUND = box(722, -513, 866, -452), Point(792, -482)
WAYS = [[(720, -470), (745, -472), (792, -482)], [(770, -451), (780, -466), (792, -482)], [(792, -482), (820, -470), (843, -476), (862, -470)], [(792, -482), (800, -500), (828, -506), (850, -496), (843, -476)], [(745, -472), (752, -494), (775, -503), (800, -500)]]
paths = unary_union([LineString(w).buffer(1.5) for w in WAYS]); PLAY = Point(828, -490).buffer(7.5)
ROOMS = [BUDS, ROUND.buffer(12), paths.buffer(.6), PLAY, Point(752, -484).buffer(4)]


def gate(k, at, turn, half, name):
    """Twin granite piers on both sides of the lane and a long lintel carrying the name, 5 m clear for removal vans."""
    f = Frame((at[0] + math.sin(turn) * 9, at[1] - math.cos(turn) * 9), (at[0] - math.sin(turn) * 9, at[1] + math.cos(turn) * 9)); m = f.long / 2          # seen from the street
    f = f if f.t[0] > 0 else Frame(f.at(f.long, 0), f.at(0, 0))
    for s in (-1, 1):
        for d in (half + 1.0, half + 3.1): k.box(*f.at(m + s * d, 0), CITY - .6, 1.0, 1.5, 6.4, 'granite-dark', f.turn); k.box(*f.at(m + s * d, 0), CITY - .6, 1.3, 1.8, 1.2, 'maroon-dark', f.turn)
        k.box(*f.at(m + s * (half + 2.05), 0), CITY + .1, 1.1, .3, 2.6, 'maroon-dark', f.turn); k.box(*f.at(m + s * (half + 2.05), -.17), CITY + 1.9, .8, .04, .3, 'glow-warm', f.turn)
    k.box(*f.at(m, 0), CITY + 5.1, half * 2 + 8.4, 1.7, .5, 'maroon-dark', f.turn); k.box(*f.at(m, 0), CITY + 5.6, half * 2 + 9, 2.1, .9, 'granite-dark', f.turn); k.box(*f.at(m, 0), CITY + 6.5, half * 2 + 9.4, 2.5, .18, 'pearl', f.turn); k.box(*f.at(m, 0), CITY + 5.06, half * 2, .5, .04, 'glow-warm', f.turn)
    for g in (f, Frame(f.at(f.long, 0), f.at(0, 0))): fronts.word(k, g, m, CITY + 5.72, .72, name, 'glow-white', 1.07, .04)


def bud(k, x, y, r, high):
    """Closed lotus bud in pale stone, as on the corner of the real 4단지: petals wrap up to one point."""
    k.drum(x, y, WALK - .3, r * 1.25, r * 1.15, .5, 'granite-dark', 12); rows = [(0, .62), (.18, .95), (.4, 1.0), (.62, .8), (.82, .42), (1, .02)]
    for (t0, r0), (t1, r1) in zip(rows, rows[1:]): k.drum(x, y, WALK + .2 + t0 * high, r * r0, r * r1, (t1 - t0) * high, 'stone' if t0 < .35 else 'granite', 12, False)
    for i in range(6):
        a = i * math.tau / 6; c, s = math.cos(a), math.sin(a); q = lambda w, o, h: (x + c * o * r - s * w * r, y + s * o * r + c * w * r, WALK + .2 + h * high); k.face([q(-.5, .82, .02), q(.5, .82, .02), q(.36, 1.04, .34), q(0, .96, .62)], 'pearl'); k.face([q(-.5, .82, .02), q(0, .96, .62), q(-.36, 1.04, .34)], 'pearl')


def square(k, put, src, plants):
    x0, y0, x1, y1 = BUDS.bounds; slab(k, BUDS.buffer(-.5), CITY - .4, WALK, 'kerb', 'paving-grid')
    for i in range(4): bud(k, x0 + 5 + i * 6.6, y0 + 5.5, .95, 3.4)
    for x, y in ((x0 + 6, y1 - 6), (x0 + 15, y1 - 5.5), (x0 + 24, y1 - 6)): k.prism(octagon(x, y, 3.1), WALK - .2, WALK + .42, 'granite', 'lawn'); [put(plants['pine'], x + dx, y + dy, WALK + .4, x + dx, .72) for dx, dy in ((-1.1, .4), (1.2, -.3))]; put(plants['flower'], x, y - 1.8, WALK + .42, 1, 1.2)
    for x in (x0 + 10.4, x0 + 19.6): put(src['bench'], x, y1 - 5, WALK, 0)
    f = Frame((x0 + 2, y1 - .9), (x1 - 2, y1 - .9)); k.prism(f.rect(0, f.long, 0, .5), WALK - .3, WALK + 1.3, 'granite-dark', 'pearl'); fronts.word(k, f, f.long / 2, WALK + .36, .68, '꽃메마을 4단지', 'glow-white', .02, .04)


def park(k, town, put, src, plants):
    """Round square with a fountain, winding paths, a timber pavilion and a small playground."""
    slab(k, unary_union([paths, ROUND.buffer(11)]).difference(town.road.buffer(3.3)), CITY - .4, WALK, 'kerb', 'paving'); x, y = ROUND.x, ROUND.y; fill(k, ROUND.buffer(8, 40).difference(ROUND.buffer(7.5, 40)), WALK + .02, 'paving-warm')
    k.drum(x, y, WALK - .2, 4.2, 4.2, .68, 'granite', 28); k.drum(x, y, WALK + .48, 3.7, 3.7, .02, 'glass-sky', 28); k.drum(x, y, WALK + .3, .5, .35, 1.1, 'granite', 12); k.drum(x, y, WALK + 1.4, 1.5, 1.7, .22, 'pearl', 18); k.drum(x, y, WALK + 1.6, .16, .05, 1.5, 'glass-sky', 8)
    for i in range(8):
        a = i * math.tau / 8 + .2; c, s = math.cos(a), math.sin(a); put(src['bench'] if i % 2 else src['glim'], x + c * 9.6, y + s * 9.6, WALK, a - math.pi / 2)
    o = octagon(752, -484, 3.6); slab(k, Point(752, -484).buffer(4.4, 2), CITY - .4, WALK + .3, 'granite', 'timber'); [k.drum(*p, WALK + .3, .14, .14, 2.7, 'timber', 8) for p in o]; pyramid(k, o, WALK + 3.0, 2.2, 'tile-slate', .9)
    for p, q in list(zip(o, o[1:]))[1:7]: f = Frame(p, q); k.box(*f.at(f.long / 2, 0), WALK + .74, f.long - .3, .42, .06, 'timber', f.turn); k.box(*f.at(f.long / 2, 0), WALK + .3, .3, .3, .44, 'timber', f.turn)
    c = PLAY.centroid; fill(k, PLAY.buffer(-.4), CITY + .08, 'track-red'); z = CITY + .08; cx, cy = c.x, c.y
    for dx in (-.9, .9):
        for dy in (-.9, .9): k.box(cx + dx, cy + dy, z, .14, .14, 3.1, 'timber')
    k.box(cx, cy, z + 1.4, 2, 2, .12, 'timber'); pyramid(k, [(cx - 1.1, cy - 1.1), (cx + 1.1, cy - 1.1), (cx + 1.1, cy + 1.1), (cx - 1.1, cy + 1.1)], z + 3.1, 1.1, 'awning-red', .25); [k.box(cx + dx, cy + dy, z + 1.52, w, d, .7, 'art-a') for dx, dy, w, d in ((0, .9, 1.7, .05), (-.9, 0, .05, 1.7))]
    beam(k, (cx + 1, cy, z + 1.46), (cx + 3.8, cy, z + .3), .7, .06, 'cloth-c'); [beam(k, (cx + 1, cy + e, z + 1.6), (cx + 3.8, cy + e, z + .44), .06, .2, 'cloth-c') for e in (-.36, .36)]; [k.box(cx - .4 + .27 * 0, cy - 1.05 - i * .3, z, .8, .28, 1.4 - i * .28, 'timber') for i in range(5)]
    for dx in (-5.4, -2.6): beam(k, (cx + dx - .9, cy + 4.6, z), (cx + dx, cy + 4, z + 2.3), .1, .1, 'awning-green'); beam(k, (cx + dx - .9, cy + 3.4, z), (cx + dx, cy + 4, z + 2.3), .1, .1, 'awning-green')
    beam(k, (cx - 5.4, cy + 4, z + 2.3), (cx - 2.6, cy + 4, z + 2.3), .1, .1, 'awning-green'); [k.box(cx + dx, cy + 4, z + .45, .5, .24, .05, 'timber') for dx in (-4.6, -3.4)]; [k.box(cx + dx + e, cy + 4, z + .5, .03, .03, 1.8, 'steel') for dx in (-4.6, -3.4) for e in (-.22, .22)]
    beds = ((784, -497), (806, -494), (778, -475), (812, -463)); [(k.prism(octagon(a, b, 2.2), CITY - .2, CITY + .38, 'granite', 'soil'), [put(plants['flower'], a + math.cos(i * 1.26) * 1.2, b + math.sin(i * 1.26) * 1.2, CITY + .38, i, 1.3) for i in range(5)]) for a, b in beds]
    for i, (a, b) in enumerate(((731, -482), (736, -500), (747, -506), (765, -494), (766, -480), (757, -464), (742, -462), (790, -463), (806, -479), (814, -500), (838, -462), (854, -486), (812, -510), (726, -463), (860, -500), (830, -474), (786, -507))):
        if all(Point(a, b).distance(r) > 1.6 for r in ROOMS): put(plants[('oak', 'maple', 'deep', 'ginkgo', 'pine')[i % 5]], a, b, CITY - .05, i, .85 + .05 * (i % 4))
    for w in WAYS[2:]:
        g = LineString(w)
        for d in np.arange(8, g.length - 3, 15): p, q = g.interpolate(d), g.interpolate(d + .5); a = math.atan2(q.y - p.y, q.x - p.x); put(src['glim'], p.x - math.sin(a) * 1.95, p.y + math.cos(a) * 1.95, WALK if ROUND.buffer(11).union(paths).contains(Point(p.x - math.sin(a) * 1.95, p.y + math.cos(a) * 1.95)) else CITY)


def village(town, put, src, plants):
    k = Kit()
    for g in GATES: gate(k, *g)
    square(k, put, src, plants); park(k, town, put, src, plants); k.bake('road-flower-hill')


def rooms(): return ROOMS + [Point(g[0]).buffer(9) for g in GATES]
