"""아르피아 스포츠파크: running track, pitches, ball park and rink, drawn as flat fields with real line sizes; X-shaped playground park."""
import math
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from blocks import canopy
from mass import Frame
from shapes import Kit
from skins import beam, fill
from town import CITY, parts

G = CITY + .05
FIELDS = []                                           # outlines kept free of trees and lamps


def stripe(k, line, z=G + .035, wide=.1, mat='mark-white', cap='flat'): fill(k, line.buffer(wide / 2, cap_style=cap, join_style='mitre'), z, mat)


def goal(k, x, y, turn, w=7.32, h=2.44):
    c, s = math.cos(turn), math.sin(turn); p = lambda u, v, z: (x + u * c - v * s, y + u * s + v * c, G + z)
    for v in (-w / 2, w / 2): beam(k, p(0, v, 0), p(0, v, h), .12, .12, 'pearl'); beam(k, p(0, v, h), p(-2, v, 0), .06, .06, 'pearl')
    beam(k, p(0, -w / 2, h), p(0, w / 2, h), .12, .12, 'pearl'); beam(k, p(-2, -w / 2, .03), p(-2, w / 2, .03), .06, .06, 'pearl')


def pitch(k, x0, y0, x1, y1, size=1.0):
    """Football pitch, long side north-south, mown in bands."""
    FIELDS.append(box(x0 - 2, y0 - 2, x1 + 2, y1 + 2)); n = 10; d = (y1 - y0) / n; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for i in range(n): fill(k, box(x0 - 2, y0 + i * d - (2 if i == 0 else 0), x1 + 2, y0 + (i + 1) * d + (2 if i == n - 1 else 0)), G + .02, 'turf' if i % 2 else 'turf-light')
    a, b = min(16.5 * size, (y1 - y0) * .2), min(20.16 * size, (x1 - x0) * .36)
    for g in (box(x0, y0, x1, y1).exterior, LineString([(x0, cy), (x1, cy)]), Point(cx, cy).buffer(9.15 * size).exterior, LineString([(cx - b, y0), (cx - b, y0 + a), (cx + b, y0 + a), (cx + b, y0)]), LineString([(cx - b, y1), (cx - b, y1 - a), (cx + b, y1 - a), (cx + b, y1)])): stripe(k, g, wide=.12)
    w = 7.32 if size > .9 else 5; goal(k, cx, y0, math.pi / 2, w, 2.44 if size > .9 else 2); goal(k, cx, y1, -math.pi / 2, w, 2.44 if size > .9 else 2)


def track(k):
    x0, y0, x1, y1 = -237, 194, -153, 362; r = (x1 - x0) / 2; cx = (x0 + x1) / 2; core = LineString([(cx, y0 + r), (cx, y1 - r)])
    outer = core.buffer(r, 32); lanes = 8 * 1.22; inner = core.buffer(r - lanes, 32); FIELDS.append(outer.buffer(2)); fill(k, outer.difference(inner), G, 'track-red'); fill(k, inner, G, 'teal-roof')
    for i in range(9): stripe(k, core.buffer(r - .1 - i * (lanes - .2) / 8, 24).exterior, G + .02, .06)
    pitch(k, cx - 26, y0 + 34, cx + 26, y1 - 34, .8); FIELDS.pop()
    f = Frame((x0 - 4.5, y1 - 42), (x0 - 4.5, y0 + 42)); L = f.long                      # west stand looking at the field, solar roof above it
    for i in range(6): k.prism(f.rect(0, L, 1.0 * i - 1, 1.0 * i + 1.02 - 1), CITY - .4, CITY + .55 + i * .45, 'concrete', ('court-blue', 'cream')[i % 2])
    FIELDS.append(Polygon(f.rect(-2, L + 2, -2, 9)))
    for u in np.arange(0, L - 9, 10): canopy(k, f, u + .4, u + 9.6, -.5, 6.5, CITY, 6.6)
    for x, y in ((x0 - 3, y0 + 10), (x1 + 3, y0 + 10), (x0 - 3, y1 - 10), (x1 + 3, y1 - 10)): mast(k, x, y)


def mast(k, x, y, h=24):
    k.drum(x, y, CITY - .6, .38, .2, h + .6, 'pearl', 8); t = math.atan2(278 - y, -195 - x); k.box(x, y, CITY + h - 1.6, .3, 4.2, 2, 'steel', t)
    for i in (-1.3, 0, 1.3):
        for j in (0, 1): k.box(x + .2 * math.cos(t) - i * math.sin(t), y + .2 * math.sin(t) + i * math.cos(t), CITY + h - 1.4 + j, .16, .9, .7, 'glow-white', t)


def ballpark(k):
    """Quarter circle that opens to the south-west; bases 27.4 m apart."""
    h, r = (-24, 322), 86; fan = lambda q, o=(0, 0): Polygon([(h[0] + o[0], h[1] + o[1])] + [(h[0] + o[0] + q * math.cos(a), h[1] + o[1] + q * math.sin(a)) for a in np.linspace(math.pi, 1.5 * math.pi, 28)])
    out = fan(r).buffer(4, join_style='mitre'); FIELDS.append(out.buffer(1)); fill(k, out, G + .005, 'sand')
    for i in range(5): ring = fan(r - i * 11).difference(fan(r - (i + 1) * 11) if r - (i + 1) * 11 > 31 else Point(h).buffer(29)); fill(k, ring.difference(Point(h).buffer(29)), G + .02, 'turf' if i % 2 else 'turf-light')
    d = 27.4; diamond = Polygon([h, (h[0] - d, h[1]), (h[0] - d, h[1] - d), (h[0], h[1] - d)]); fill(k, diamond.buffer(-3), G + .02, 'turf-light'); fill(k, Point(h[0] - 13.0, h[1] - 13.0).buffer(2.7), G + .05, 'sand')
    for p in diamond.exterior.coords[:4]: fill(k, box(p[0] - .25, p[1] - .25, p[0] + .25, p[1] + .25), G + .05, 'mark-white')
    for e in ((h[0] - r, h[1]), (h[0], h[1] - r)): stripe(k, LineString([h, e]), G + .05, .1)
    edge = LineString([(h[0] + (r + 3) * math.cos(a), h[1] + (r + 3) * math.sin(a)) for a in np.linspace(math.pi, 1.5 * math.pi, 30)]); q = list(edge.coords)
    for a, b in zip(q, q[1:]):
        for m, z0, t in (('rail-green', .1, 0), ('rail-green', 1.2, 0), ('rail-green', 2.4, 0)): beam(k, (*a, G + z0), (*b, G + z0), .06, .1, m)
        k.drum(*a, CITY - .4, .06, .06, 2.9, 'rail-green', 6)
    for i in range(8): a = i * .22 + .12; x, y = h[0] + 7 * math.cos(a), h[1] + 7 * math.sin(a); k.drum(x, y, CITY - .4, .07, .07, 7.4, 'rail-green', 6)
    for z in np.arange(.6, 7, 1.1):
        for i in range(7): a, b = i * .22 + .12, (i + 1) * .22 + .12; beam(k, (h[0] + 7 * math.cos(a), h[1] + 7 * math.sin(a), G + z), (h[0] + 7 * math.cos(b), h[1] + 7 * math.sin(b), G + z), .03, .03, 'rail-green')


def rink(k):
    core = LineString([(-61.5, 361), (-61.5, 400)]); outer = core.buffer(18.5, 24); inner = core.buffer(12.5, 24); FIELDS.append(outer.buffer(2.5)); fill(k, outer.difference(inner), G, 'track-red'); fill(k, inner, G, 'tile-sky')
    for q in (18.3, 15.5, 12.6): stripe(k, core.buffer(q, 24).exterior, G + .02, .07)
    ring = list(outer.buffer(.3).simplify(.1).exterior.coords)
    for a, b in zip(ring, ring[1:]): beam(k, (*a, G + 1.15), (*b, G + 1.15), .07, .07, 'rail-green'); beam(k, (*a, G + .6), (*b, G + .6), .05, .05, 'rail-green'); k.box(*a, CITY - .3, .08, .08, 1.5, 'rail-green')


def tennis(k, cx, cy):
    b = box(cx - 9, cy - 18, cx + 9, cy + 18); FIELDS.append(b); fill(k, b, G, 'teal-roof'); w, l, s = 10.97 / 2, 23.77 / 2, 8.23 / 2; fill(k, box(cx - w, cy - l, cx + w, cy + l), G + .02, 'court-blue')
    for g in (box(cx - w, cy - l, cx + w, cy + l).exterior, LineString([(cx - s, cy - l), (cx - s, cy + l)]), LineString([(cx + s, cy - l), (cx + s, cy + l)]), LineString([(cx - s, cy - 6.4), (cx + s, cy - 6.4)]), LineString([(cx - s, cy + 6.4), (cx + s, cy + 6.4)]), LineString([(cx, cy - 6.4), (cx, cy + 6.4)])): stripe(k, g, G + .04, .06)
    for x in (-6.4, 6.4): k.drum(cx + x, cy, CITY - .3, .05, .05, 1.42, 'frame', 6)
    beam(k, (cx - 6.4, cy, G + .98), (cx + 6.4, cy, G + .98), .05, .06, 'pearl'); q = [(cx - 6.4, cy, G + .3), (cx + 6.4, cy, G + .3), (cx + 6.4, cy, G + .98), (cx - 6.4, cy, G + .98)]; k.face(q, 'glass-sky'); k.face(q[::-1], 'glass-sky')


def cross_park(k, town):
    """The X-shaped teal playground between the stream and the street."""
    x, y = 262, -186; a = max(parts(box(214, -236, 294, -114).difference(town.water.buffer(24)).difference(town.road.buffer(3.4))), key=lambda p: p.area); FIELDS.append(a)
    arms = unary_union([LineString([(x - 34, y - 46), (x + 34, y + 60)]), LineString([(x - 34, y + 46), (x + 34, y - 50)])]).buffer(4.5).union(Point(x, y).buffer(15)).intersection(a)
    fill(k, a.difference(arms), G, 'lawn'); fill(k, arms, G + .02, 'teal-roof'); fill(k, Point(x, y).buffer(10.5), G + .05, 'cloth-c'); fill(k, Point(x, y).buffer(5), G + .08, 'tile-pink')
    x -= 4; k.box(x, y, CITY + .1, 2.2, 2.2, 2.3, 'timber'); k.drum(x, y, CITY + 3.6, 2.0, .05, 1.4, 'awning-red', 8)
    for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)): k.box(x + u, y + v, CITY + 2.4, .12, .12, 1.25, 'timber')
    beam(k, (x + 1.1, y, CITY + 2.3), (x + 5.2, y, CITY + .35), .8, .08, 'cloth-c'); beam(k, (x + 3.6, y, CITY), (x + 3.6, y, CITY + 1.0), .1, .1, 'pearl'); x += 10; y -= 6
    for s in (-1, 1):
        for d in (-1, 1): beam(k, (x, y + s * 2.2, CITY + 2.5), (x + d * .9, y + s * 2.2, CITY), .1, .1, 'court-blue')
        for d in (-.22, .22): beam(k, (x, y + s + d, CITY + 2.5), (x, y + s + d, CITY + .55), .03, .03, 'steel')
        k.box(x, y + s, CITY + .5, .22, .5, .05, 'timber')
    beam(k, (x, y - 2.2, CITY + 2.5), (x, y + 2.2, CITY + 2.5), .1, .1, 'court-blue')


def sports(town):
    k = Kit(); track(k); ballpark(k); rink(k); pitch(k, -271, 417, -230, 491, .66); pitch(k, -214, 417, -173, 491, .66)
    for i in range(3): tennis(k, -146 + i * 19, 440)
    cross_park(k, town); k.bake('road-sports-park'); busy = town.road.union(town.solid)
    return [(round(f.centroid.x), round(f.centroid.y), round(f.intersection(busy).area)) for f in FIELDS if f.intersection(busy).area > 4]
