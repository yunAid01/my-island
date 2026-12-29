"""City bus one can look into and sit in: 11.4 x 2.5 x 3.2 m, +x forward, doors on the right (-y). One shared cabin, one painted shell per colour, one set of number boards per line."""
import math
import numpy as np
from gear import wheel
from lettering import letters
from shapes import Kit
from skins import beam

FLOOR, SILL, HEAD, HIGH, HALF, NOSE = .38, 1.16, 2.52, 3.1, 1.25, 5.7
ARCHES, DOORS = ((-3.7, -2.5), (2.3, 3.5)), ((-.65, .75), (3.8, 5.05))
SINGLES = [(x, .92) for x in (1.7, .9, .1, -.7, -1.5, -2.2)] + [(x, -.92) for x in (1.75, -1.3, -2.1)]
BENCH = [(x, y) for x in (-4.95, -4.1) for y in (-.93, -.47, .47, .93)]
EYE = (.1, .92, 1.62)                             # a rider on the left seat behind the middle door


def bend(front):
    """Rounded end of the plan, counter-clockwise from one side to the other."""
    r = .34; arc = [(NOSE - r + r * math.sin(t), -HALF + r - r * math.cos(t)) for t in np.linspace(0, math.pi / 2, 5)]; half = [(5.05, -HALF), *arc]; ring = half + [(x, -y) for x, y in half[::-1]]
    return ring if front else [(-x, -y) for x, y in ring]


def strip(k, line, z0, z1, mat, inner=None, thick=.06, edge=True):
    """Upright sheet along a plan line, both faces real, so it holds up from the street and from the seats."""
    n = len(line); push = []
    for i, p in enumerate(line):
        a, b = line[max(0, i - 1)], line[min(n - 1, i + 1)]; d = math.dist(a, b); push.append((p[0] - (b[1] - a[1]) / d * thick, p[1] + (b[0] - a[0]) / d * thick))
    for a, b, c, d in zip(line, line[1:], push, push[1:]):
        k.face([(*a, z0), (*b, z0), (*b, z1), (*a, z1)], mat); k.face([(*d, z0), (*c, z0), (*c, z1), (*d, z1)], inner or mat)
        if edge: k.face([(*a, z1), (*b, z1), (*d, z1), (*c, z1)], mat); k.face([(*c, z0), (*d, z0), (*b, z0), (*a, z0)], mat)


def side(s, a, b): return [(a, -HALF), (b, -HALF)] if s < 0 else [(b, HALF), (a, HALF)]


def spans(s):
    """Stretches of side wall between the arches (and the doors on the right)."""
    cuts = sorted(ARCHES + (DOORS if s < 0 else ())); xs = [-5.05] + [v for c in cuts for v in c] + [5.05]; return [(a, b) for a, b in zip(xs[::2], xs[1::2]) if b - a > .02]


def shell(paint, trim='pearl'):
    """Painted skin: skirt with wheel arches, band over the windows, rounded roof."""
    k = Kit()
    for front in (True, False): strip(k, bend(front), .3, 1.02 if front else 1.6, paint, 'pearl'); strip(k, bend(front), HEAD + (.34 if front else 0), 2.88, paint, 'pearl')
    for s in (-1, 1):
        for a, b in spans(s): strip(k, side(s, a, b), .3, .98, paint, 'pearl'); strip(k, side(s, a, b), .98, SILL, trim, 'pearl')
        for a, b in ARCHES: strip(k, side(s, a, b), .98, SILL, trim, 'pearl')
        strip(k, side(s, -5.05, 5.05), HEAD, 2.88, paint, 'pearl')
    rows = [(-NOSE, .3, 2.88), (-5.45, .12, 3.02), (-5.1, 0, HIGH), (5.0, 0, HIGH), (5.45, .1, 3.02), (NOSE, .3, 2.88)]; arch = lambda x, cut, top: [(x, s * (HALF - cut - .3 * (1 - math.cos(t))), 2.88 + (top - 2.88) * math.sin(t)) for s, ts in ((-1, np.linspace(0, math.pi / 2, 4)), (1, np.linspace(math.pi / 2, 0, 4))) for t in ts]
    lines = [arch(*r) for r in rows]
    for p, q in zip(lines, lines[1:]):
        for i in range(len(p) - 1): k.face([p[i], q[i], q[i + 1], p[i + 1]], paint)
    return k


def seat(k, x, y, mat='cloth-a'):
    k.box(x, y, FLOOR + .38, .42, .43, .07, mat); k.box(x - .2, y, FLOOR + .45, .07, .43, .5, mat); k.box(x - .2, y, FLOOR + .95, .06, .28, .14, 'train-yellow'); k.box(x, y, FLOOR, .1, .3, .38, 'metal')


def arches(k):
    """Boxes over the wheels, seen from the aisle and from the street."""
    for a, b in ARCHES:
        for s in (-1, 1):
            y0, y1, z = s * .72, s * (HALF - .06), 1.0; m = (a + b) / 2
            for quad in ([(a, y0, z), (b, y0, z), (b, y1, z), (a, y1, z)], [(a, y0, .3), (b, y0, .3), (b, y0, z), (a, y0, z)], [(a, y0, .3), (a, y0, z), (a, y1, z), (a, y1, .3)], [(b, y0, .3), (b, y1, .3), (b, y1, z), (b, y0, z)]): k.face(quad, 'metal'); k.face([(x, y - s * .02 * (y == y0), z0 - .02 * (z0 == z)) for x, y, z0 in quad[::-1]], 'metal')
            wheel(k, m, s * 1.07, .48, .28)


def cabin():
    """What every bus shares: floor, glass, posts, doors, seats, rails, lights, wheels."""
    k = Kit(); xs = [-NOSE + .08, *[v for c in ARCHES for v in c], NOSE - .08]
    for i, (a, b) in enumerate(zip(xs, xs[1:])): k.box((a + b) / 2, 0, .28, b - a, 1.44 if i % 2 else 2.36, FLOOR - .28, 'metal')
    k.cap([(-5.6, -.72), (5.6, -.72), (5.6, .72), (-5.6, .72)], FLOOR + .006, 'stone'); k.cap([(-5.6, -1.2), (5.6, -1.2), (5.6, 1.2), (-5.6, 1.2)], 2.7, 'pearl', False); arches(k)
    for s in (-1, 1): k.box(-.4, s * .42, 2.66, 8.6, .16, .035, 'glow-white')
    strip(k, bend(True), 1.02, HEAD + .34, 'bus-glass', thick=.03, edge=False); strip(k, bend(False), 1.6, HEAD, 'bus-glass', thick=.03, edge=False)
    for s in (-1, 1):
        strip(k, side(s, -5.05, 3.8 if s < 0 else 5.05), SILL, HEAD, 'bus-glass', thick=.03, edge=False)
        for x in (-5.05, -3.7, -2.35, -.65, .75, 2.3, 3.8, 5.05): k.box(x, s * (HALF - .035), SILL, .1, .09, HEAD - SILL, 'frame')
    for a, b in DOORS:                             # two glazed leaves each, closed, with a step light
        strip(k, side(-1, a, b), .36, HEAD, 'bus-glass', thick=.03, edge=False)
        for x in (a + .05, (a + b) / 2, b - .05): k.box(x, -HALF + .02, .34, .09, .08, HEAD - .34, 'frame')
        for z in (.34, 1.1, HEAD - .1): k.box((a + b) / 2, -HALF + .02, z, b - a, .08, .1, 'frame')
        k.box((a + b) / 2, -HALF + .1, .38, b - a, .1, .02, 'mark-yellow')
    for x, y in SINGLES + BENCH: seat(k, x, y, 'train-yellow' if x == 1.75 else 'cloth-a')
    for s in (-1, 1):
        beam(k, (-4.3, s * .6, 2.2), (3.6, s * .6, 2.2), .035, .035, 'train-yellow')
        for x in (-3.6, -1.75, .95 if s < 0 else .5, 2.2, 3.6): k.drum(x, s * .6, FLOOR, .018, .018, 2.7 - FLOOR, 'train-yellow', 6, False)
        for x in np.arange(-3.2, 3.4, .8): k.box(x, s * .6, 2.0, .03, .012, .2, 'cloth-c'); k.box(x, s * .6, 1.88, .13, .025, .025, 'cloth-c'); [k.box(x + e, s * .6, 1.9, .02, .025, .11, 'cloth-c') for e in (-.055, .055)]
    seat(k, 4.35, .66); k.box(5.28, .1, FLOOR, .5, 2.1, .72, 'frame'); beam(k, (5.08, .66, 1.02), (4.9, .66, 1.2), .05, .05, 'frame'); ring = [(4.9 - .1 * math.sin(t), .66 + .22 * math.cos(t), 1.2 + .19 * math.sin(t)) for t in np.linspace(0, math.tau, 11)]; [beam(k, a, b, .03, .03, 'frame') for a, b in zip(ring, ring[1:])]
    k.box(3.72, .7, FLOOR, .05, .95, 1.05, 'bus-glass'); k.box(4.3, -.35, FLOOR, .16, .16, .95, 'train-yellow'); k.box(4.3, -.35, FLOOR + .95, .2, .2, .22, 'deep-roof')     # screen behind the driver, card reader
    ends(k); return k


def ends(k):
    """Lamps, bumpers, mirrors, board housings and the roof pack."""
    for y in (-.86, .86):
        k.box(-NOSE + .05, y, .8, .1, .2, .42, 'awning-red'); beam(k, (NOSE - .2, y * 1.26, 2.5), (NOSE + .16, y * 1.3, 2.35), .05, .05, 'frame'); k.box(NOSE + .16, y * 1.3, 1.86, .1, .2, .5, 'frame')
    k.box(NOSE - .02, 0, .3, .1, 1.9, .16, 'frame'); k.box(-NOSE + .02, 0, .3, .1, 1.9, .16, 'frame'); k.box(NOSE - .13, 0, HEAD - .02, .22, 1.84, .34, 'void'); k.box(-NOSE + .02, 0, 1.18, .06, .9, .34, 'void'); [k.face([(NOSE + o, y * .87 + r * math.cos(t), .72 + r * math.sin(t)) for t in np.linspace(0, math.tau, 15)[:-1]], m) for r, o, m in ((.19, .006, 'frame'), (.15, .012, 'glow-white'))]
    k.box(-2.2, 0, HIGH - .02, 3.2, 1.5, .2, 'pearl'); k.box(1.9, 0, HIGH - .02, 2.4, 1.3, .14, 'solar')


def boards(line, place, ink='pearl'):
    """Lit number and direction in front, number behind and by the front door."""
    k = Kit(); letters(k, f'{line} {place}', NOSE - .015, 0, HEAD + .06, .24 if len(place) > 3 else .27, 'glow-warm', 0, .004); letters(k, line, -NOSE - .015, 0, 1.24, .27, 'glow-warm', math.pi, .004)
    k.box(3.0, -HALF + .0, 1.98, .9, .03, .42, 'void'); letters(k, line, 3.0, -HALF - .017, 2.09, .27, 'glow-warm', -math.pi / 2, .004)
    for s in (-1, 1): letters(k, line, -1.6 if s < 0 else .2, s * (HALF + .006), .5, .4, ink, s * math.pi / 2, .004)
    return k
