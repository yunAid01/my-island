"""Lobby under the platforms, laid out like the real 죽전역: shops and ticket machines before the gates, round columns, stairs with an escalator beside them, lifts."""
import math
import numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from platforms import BASES, BED, F, FLOOR, LIFTS, LONG, OPEN, TOP, ring
from skins import beam, fill
from town import CITY

Z, CEIL = CITY + .18, CITY + 4.8                  # walking level, ceiling
SOUTH, NORTH, SIDE = 78.4, LONG - 3.4, 14.2       # inner faces of the walls
DOOR, HALL = (82.9, 93.1), 5.0                    # openings: along u in both long walls, half width in the north wall
GATES, FAR = 106, 210                             # the two gate lines; between them one needs a ticket
CUT = 10.3                                        # from here on a stair runs above the ceiling


def bar(k, u, v, z, du, dv, h, mat): k.box(*F.at(u, v), z, du, dv, h, mat, F.turn)


def quad(k, pts, mat, both=False):
    k.face([(*F.at(u, v), z) for u, v, z in pts], mat)
    if both: k.face([(*F.at(u, v + .03), z) for u, v, z in pts[::-1]], mat)


def holes(u0, u1): return unary_union([Polygon(ring(b + u0, b + u1, s * 7.3 - 1.9, s * 7.3 + 1.9)) for b in BASES for s in (-1, 1)] + [Polygon(ring(u - 1.2, u + 1.2, s * 7.3 - 1.3, s * 7.3 + 1.3)) for u in LIFTS for s in (-1, 1)])


def wall(k, a, b, z0=Z, z1=CEIL):
    """Inner wall between two (u, v) points, seen from the right of the way a to b: stone below, cream above, steel joints."""
    long = math.dist(a, b); at = lambda q, o=0: (a[0] + (b[0] - a[0]) * q / long + (b[1] - a[1]) / long * o, a[1] + (b[1] - a[1]) * q / long - (b[0] - a[0]) / long * o)
    for lo, hi, mat in ((z0, min(z1, Z + .16), 'granite-dark'), (max(z0, Z + .16), Z + 2.7, 'hall-wall'), (max(z0, Z + 2.7), z1, 'hall-wall')):
        if hi - lo > .01: quad(k, [(*at(0), lo), (*at(long), lo), (*at(long), hi), (*at(0), hi)], mat)
    if z0 == Z:
        for q in np.arange(2.4, long - .5, 2.4): p, r = at(q - .015, .006), at(q + .015, .006); quad(k, [(*p, Z + .16), (*r, Z + .16), (*r, CEIL), (*p, CEIL)], 'steel')
        p, r = at(0, .012), at(long, .012); quad(k, [(*p, Z + 2.66), (*r, Z + 2.66), (*r, Z + 2.74), (*p, Z + 2.74)], 'steel')


def shell(k):
    room = Polygon(ring(SOUTH, NORTH, -SIDE, SIDE)); fill(k, room, Z, 'hall-floor'); fill(k, room.difference(holes(OPEN, CUT)), CEIL, 'hall-white', False); a, b = DOOR
    for u in np.arange(SOUTH + 2.4, NORTH, 2.4): k.cap(ring(u - .012, u + .012, -SIDE, SIDE), Z + .004, 'granite-dark')
    for v in np.arange(-12, 12.1, 2.4): k.cap(ring(SOUTH, NORTH, v - .012, v + .012), Z + .004, 'granite-dark')
    for s in (-1, 1):                             # long walls with one opening each, and the reveals of the opening
        run = lambda p, q, *z: wall(k, *(((p, SIDE), (q, SIDE)) if s > 0 else ((q, -SIDE), (p, -SIDE))), *z); run(SOUTH, a); run(b, NORTH); run(a, b, Z + 3.2)
        fill(k, Polygon(ring(a, b, *sorted((s * SIDE, s * 15.1)))), Z, 'hall-floor'); bar(k, (a + b) / 2, s * 14.66, Z + 3.2, b - a, .9, .2, 'pearl')
        for u in (a - .1, b + .1): bar(k, u, s * 14.66, Z - .1, .2, .92, 3.5, 'pearl')
        for u, e in ((a, 1), (b, -1)): bar(k, u + e * 1.0, s * 14.9, Z + .02, 1.8, .05, 3.1, 'glass-sky'); bar(k, u + e * 1.92, s * 14.9, Z + .02, .07, .08, 3.1, 'steel')          # sliding leaves, parked open
    wall(k, (SOUTH, -SIDE), (SOUTH, SIDE)); wall(k, (NORTH, SIDE), (NORTH, HALL)); wall(k, (NORTH, -HALL), (NORTH, -SIDE)); wall(k, (NORTH, HALL), (NORTH, -HALL), Z + 3.2)
    fill(k, Polygon(ring(NORTH, LONG - 2.9, -HALL, HALL)), Z, 'hall-floor'); bar(k, NORTH + .3, 0, Z + 3.2, .62, 2 * HALL, .2, 'pearl')
    for v in (-HALL - .1, HALL + .1): bar(k, NORTH + .3, v, Z - .1, .64, .2, 3.5, 'pearl')
    for v, e in ((-HALL, 1), (HALL, -1)): bar(k, NORTH + .25, v + e * 1.0, Z + .02, .05, 1.8, 3.1, 'glass-sky'); bar(k, NORTH + .25, v + e * 1.92, Z + .02, .08, .07, 3.1, 'steel')
    for u in np.arange(90, NORTH - 4, 10):        # big round columns, four in a row
        for v in (-11.8, -3.2, 3.2, 11.8):
            if u < 95 and abs(v) > 5: continue
            c = F.at(u, v); k.drum(*c, Z, .55, .55, CEIL - Z, 'hall-white', 16, False); k.drum(*c, Z, .6, .6, .22, 'granite-dark', 16); k.drum(*c, Z + 2.66, .565, .565, .08, 'steel', 16, False)
    shut = holes(OPEN - .4, CUT + .4)
    for u in np.arange(81, NORTH - 1, 5):         # lights sunk in the ceiling
        for v in (-12.6, -7.3, -1.6, 1.6, 7.3, 12.6):
            p = Point(F.at(u, v))
            if not shut.buffer(.3).contains(p): k.face([(p.x + .26 * math.cos(t), p.y + .26 * math.sin(t), CEIL - .01) for t in np.linspace(0, -math.tau, 11)[:-1]], 'hall-light')


def stair(k, b, s):
    """52 steps of 0.17 x 0.30 m with a landing half way, an escalator beside them, both in one shaft."""
    c = s * 7.3; lo, hi = c - 1.9, c + 1.9; w = s * -1; edge = c + w * .45; far = c - w * 1.9; n = 52; rise = (FLOOR - Z) / n; u = 0
    walk = sorted((far, edge)); m = (walk[0] + walk[1]) / 2; wide = walk[1] - walk[0]
    for i in range(n):
        run = 1.7 if i == 25 else .3; bar(k, b + u + run / 2, m, Z + (i + 1) * rise - .4 if i else Z, run, wide, .4 if i else rise, 'granite'); bar(k, b + u + .03, m, Z + (i + 1) * rise, .05, wide - .2, .006, 'mark-yellow'); u += run
    e0, e1 = sorted((edge, c + w * 1.9)); mid = (e0 + e1) / 2; steps = 40; go = (TOP - .9) / steps      # escalator: comb plates, ridged steps, glass sides, black hand rails
    bar(k, b + .2, mid, Z, .9, 1.3, .02, 'steel'); up = lambda q: Z + (FLOOR - Z) * max(0, min(1, (q - .4) / (TOP - .9)))
    for i in range(steps): q = .4 + i * go; bar(k, b + q + go / 2, mid, up(q + go) - .35, go, 1.02, .35, 'metal'); bar(k, b + q + .02, mid, up(q + go), .04, .98, .005, 'train-yellow')
    bar(k, b + TOP - .25, mid, FLOOR - .3, .5, 1.3, .3, 'steel')
    for v in (e0 + .07, e1 - .07):
        for q0, q1 in ((-.5, .4), (.4, TOP - .5), (TOP - .5, TOP)): quad(k, [(b + q0, v, up(q0) - .3 if q0 > 0 else Z), (b + q1, v, up(q1) - .3), (b + q1, v, up(q1) + .9), (b + q0, v, up(q0) + .9)], 'glass-sky', True); beam(k, (*F.at(b + q0, v), up(q0) + .92), (*F.at(b + q1, v), up(q1) + .92), .09, .07, 'frame')
        beam(k, (*F.at(b, v), up(0) + .04), (*F.at(b + TOP, v), up(TOP) + .04), .1, .3, 'steel')
    for v, out in ((lo, -1), (hi, 1)):            # closed below the flight, open above it, walls inside the ceiling
        bends = [(0, Z + .1), (7.5, Z + 26 * rise), (9.2, Z + 26 * rise), (TOP, FLOOR)] if abs(v - far) < .01 else [(0, Z + .1), (.4, Z + .1), (TOP - .5, FLOOR), (TOP, FLOOR)]
        side = [(q, h) for q, h in bends if h < CEIL]; q, h = side[-1]; (p, g) = next(e for e in bends if e[1] >= CEIL); side += [(q + (p - q) * (CEIL - h) / (g - h), CEIL)]; quad(k, [(b, v, Z), (b + CUT, v, Z), (b + CUT, v, CEIL), *[(b + q, v, h) for q, h in side[::-1]]], 'hall-white', True)
        quad(k, [(b + OPEN, v, CEIL), (b + TOP, v, CEIL), (b + TOP, v, FLOOR), (b + OPEN, v, FLOOR)], 'hall-white', True); bar(k, b, v, Z, .09, .09, 1.15, 'steel')
        for (p, g), (q, h) in zip(side, side[1:]) if abs(v - far) < .01 else ():
            quad(k, [(b + p, v, g), (b + q, v, h), (b + q, v, min(CEIL, h + .95)), (b + p, v, min(CEIL, g + .95))], 'glass-sky', True); beam(k, (*F.at(b + p, v), g + .03), (*F.at(b + q, v), h + .03), .1, .12, 'steel')
        r = v - out * .09
        for (p, g), (q, h) in zip(bends, bends[1:]): beam(k, (*F.at(b + p, r), g + .95), (*F.at(b + q, r), h + .95), .05, .05, 'steel')
    bar(k, b + OPEN, c, CEIL, .1, 3.8, FLOOR - CEIL, 'hall-white'); quad(k, [(b + CUT, lo, Z), (b + CUT, hi, Z), (b + CUT, hi, CEIL), (b + CUT, lo, CEIL)], 'hall-white', True)


def lift(k, u, s):
    c = s * 7.3
    for z, high in ((Z, CEIL - Z), (FLOOR, 2.6)):
        for a in (-1, 1):
            bar(k, u, c + a * 1.25, z, 2.4, .06, high, 'glass-sky'); bar(k, u + 1.17, c + a * .66, z, .06, 1.2, high, 'glass-sky'); [bar(k, u + e * 1.16, c + a * 1.25, z, .1, .1, high, 'steel') for e in (-1, 1)]
        for a in (-1, 1): bar(k, u - 1.17, c + a * .95, z, .08, .55, 2.3, 'steel'); bar(k, u - 1.2, c + a * .34, z + .02, .05, .66, 2.2, 'metal')
        bar(k, u - 1.17, c, z + 2.3, .08, 2.5, high - 2.3, 'steel'); bar(k, u - 1.23, c + .95, z + 1.0, .03, .14, .3, 'glow-mint')
    bar(k, u, c, FLOOR + 2.6, 2.6, 2.7, .16, 'pearl')
    for a in (-1, 1): quad(k, [(u - 1.2, c + a * 1.3, CEIL), (u + 1.2, c + a * 1.3, CEIL), (u + 1.2, c + a * 1.3, FLOOR), (u - 1.2, c + a * 1.3, FLOOR)], 'hall-white', True)


def lobby(k):
    shell(k)
    for s in (-1, 1): [stair(k, b, s) for b in BASES]; [lift(k, u, s) for u in LIFTS]
