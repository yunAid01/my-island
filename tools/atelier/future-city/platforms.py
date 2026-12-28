"""Platforms of the central station and everything on them: stair wells, seats, drinks machines, departure boards."""
import math
import numpy as np
import fronts
from mass import Frame
from shapely.geometry import Polygon
from lettering import letters
from skins import beam, slab
from town import RAIL

BED, FLOOR = RAIL - .42, RAIL + 1.1
A, B = (-12.1, -116), (-5, 106)
F = Frame(A, B)                                   # u runs north along the platforms, v to the west
LONG, HALF = F.long, 16.2


def ring(u0, u1, v0, v1): return F.rect(u0, u1, v0, v1)


STAIRS = (92, 150, 196)                           # where each platform goes down to the lobby


def way_down(k, u, s):
    """Stair well cut into a platform: glass on three sides, real steps, a lit head house over the far half."""
    c = s * 7.3; w = 1.9; r = ring(u, u + 11, c - w, c + w); g = Frame(F.at(u, c - w), F.at(u + 11, c - w)); W = 2 * w
    for i in range(9): k.prism(g.rect(.05 + i * .32, .05 + (i + 1) * .32, 0, W), BED, FLOOR - (i + .5) * .165, 'granite'); k.box(*g.at(.1 + i * .32, w), FLOOR - (i + .5) * .165, .05, W - .2, .012, 'mark-yellow', g.turn)
    k.cap(g.rect(2.9, 11, 0, W), BED + .02, 'void')
    for v in (0, W):
        k.box(*g.at(5.5, v), FLOOR, 11, .08, 1.1, 'glass-sky', g.turn); k.box(*g.at(5.5, v), FLOOR + 1.1, 11, .12, .06, 'steel', g.turn); [k.box(*g.at(q, v), FLOOR, .08, .14, 1.12, 'steel', g.turn) for q in np.linspace(0, 11, 6)]
        beam(k, (*g.at(.3, v + (.12 if v == 0 else -.12)), FLOOR + .9), (*g.at(3, v + (.12 if v == 0 else -.12)), FLOOR - .5), .05, .05, 'steel')
    k.box(*g.at(11, w), FLOOR, .12, W, 2.6, 'grey-panel', g.turn); k.box(*g.at(7.6, w), FLOOR + 2.6, 7, W + .5, .22, 'pearl', g.turn); k.box(*g.at(7.6, w), FLOOR + 2.56, 6.4, .3, .04, 'glow-white', g.turn)
    for q in (4.3, 10.9):
        for v in (0, W): k.box(*g.at(q, v), FLOOR, .16, .16, 2.6, 'pearl', g.turn)
    for v in (.02, W - .02): k.box(*g.at(7.6, v), FLOOR + 1.16, 6.5, .06, 1.44, 'glass-sky', g.turn)
    k.box(*g.at(4.0, w), FLOOR + 2.24, .14, W, .56, 'deep-roof', g.turn); letters(k, '나가는 곳  중앙 광장', *g.at(3.91, w), FLOOR + 2.4, .27, 'glow-white', g.turn + math.pi, .01)


def seat(k, u, v, turn=0):
    """Slatted bench with a back and arm rests, seat at 0.45 m."""
    f = Frame(F.at(u - 1.2, v), F.at(u + 1.2, v))
    for i in range(3): k.box(*f.at(1.2, -.18 + i * .17), FLOOR + .41, 2.4, .14, .05, 'timber', f.turn)
    for i in range(2): k.box(*f.at(1.2, .27 + i * .03), FLOOR + .6 + i * .17, 2.4, .04, .13, 'timber', f.turn)
    for q in (.15, 1.2, 2.25): k.box(*f.at(q, 0), FLOOR, .07, .44, .41, 'steel', f.turn); k.box(*f.at(q, .27), FLOOR + .38, .07, .05, .54, 'steel', f.turn); k.box(*f.at(q, .02), FLOOR + .62, .06, .4, .04, 'steel', f.turn)


def machine(k, u, v, tone):
    """Drinks machine with a lit front, 1.83 m high, facing south."""
    f = Frame(F.at(u, v + .45), F.at(u, v - .45)); f = f if f.at(0, 1)[1] > f.at(0, 0)[1] else Frame(F.at(u, v - .45), F.at(u, v + .45)); k.box(*f.at(.45, .38), FLOOR, .9, .76, 1.83, tone, f.turn)
    fronts.pane(k, f, .07, .66, FLOOR + .75, FLOOR + 1.7, .01, 'glow-white'); fronts.pane(k, f, .07, .83, FLOOR + .22, FLOOR + .5, .01, 'frame'); fronts.pane(k, f, .71, .83, FLOOR + .9, FLOOR + 1.4, .012, 'frame')
    for y in (.8, 1.1, 1.4):
        for i in range(5): fronts.block(k, f, .11 + i * .11, .18 + i * .11, FLOOR + y, FLOOR + y + .2, 0, .025, ('art-a', 'art-b', 'art-c', 'awning-red', 'cloth-c')[(i + int(y * 10)) % 5])


def board(k, u, v, text):
    """Hanging departure board, both faces lit."""
    k.box(*F.at(u, v), FLOOR + 3, .22, 3.4, .86, 'frame', F.turn)
    for d in (-1.3, 1.3): k.box(*F.at(u, v + d), FLOOR + 3.86, .06, .06, 4.7, 'frame', F.turn)
    for e in (-1, 1): p = F.at(u + e * .125, v); k.box(*p, FLOOR + 3.08, .02, 3.2, .7, 'deep-roof', F.turn); letters(k, text, *F.at(u + e * .14, v), FLOOR + 3.28, .34, 'glow-white', F.turn + (0 if e > 0 else math.pi), .008)


def screens(k, v, d):
    """Half-height platform doors along one edge: glass panels 1.35 m high, a pair of sliding leaves in every bay, housings with a light on top."""
    n = 44; w = (LONG - 6) / n; box = lambda a, b, z0, z1, deep, mat: k.box(*F.at((a + b) / 2, v + d * .2), FLOOR + z0, b - a, deep, z1 - z0, mat, F.turn)
    for i in range(n):
        u = 3 + i * w; m = u + w / 2; box(u, m - 1.25, 0, .24, .2, 'pearl'); box(m + 1.25, u + w, 0, .24, .2, 'pearl')
        for a, b in ((u, m - 1.25), (m + 1.25, u + w)): box(a, b, .24, 1.27, .05, 'glass-sky'); box(a, b, 1.27, 1.35, .14, 'steel')
        for e in (-1, 1):
            a, b = sorted((m + e * 1.25, m + e * .97)); box(a, b, .24, 1.4, .26, 'deep-roof'); box(a + .05, b - .05, 1.4, 1.45, .12, 'glow-mint'); a, b = sorted((m + e * .97, m + e * .02))
            box(a, b, .03, .3, .07, 'steel'); box(a, b, .3, 1.24, .04, 'glass-sky'); box(a, b, 1.24, 1.32, .07, 'steel'); a, b = sorted((m + e * .02, m + e * .08)); box(a, b, .3, 1.24, .08, 'train-yellow')


def platforms(k):
    for s in (-1, 1):
        v0, v1 = sorted((s * 3.75, s * 10.9)); r = Polygon(ring(2, LONG - 2, v0, v1))
        for u in STAIRS: r = r.difference(Polygon(ring(u, u + 11, s * 7.3 - 1.9, s * 7.3 + 1.9)))
        slab(k, r, BED, FLOOR, 'concrete', 'paving-grid')
        for v in (v0, v1):
            d = .45 if v == v0 else -.45; k.cap(ring(3, LONG - 3, *sorted((v + d, v + d * 1.9))), FLOOR + .015, 'mark-yellow'); screens(k, v, d / .45)
        for u in np.arange(12, LONG - 6, 9.5):
            if any(q - 1 < u < q + 12 for q in STAIRS): continue
            c = F.at(u, s * 7.3); k.drum(*c, FLOOR, .26, .2, 8, 'pearl', 12); k.drum(*c, FLOOR, .42, .3, .28, 'granite-dark', 12); k.drum(*c, FLOOR + 6.0, .3, .3, .3, 'steel', 12)
            for w in (-3.2, 3.2): beam(k, (*c, FLOOR + 6.2), (*F.at(u, s * 7.3 + w), FLOOR + 8.1), .16, .16, 'pearl')
        for q in STAIRS:                          # the canopy still needs posts beside each stair well
            for e in (-.5, 11.6): c = F.at(q + e, s * 7.3); k.drum(*c, FLOOR, .22, .18, 8, 'pearl', 12); [beam(k, (*c, FLOOR + 6.2), (*F.at(q + e, s * 7.3 + w), FLOOR + 8.1), .16, .16, 'pearl') for w in (-3.2, 3.2)]
        for i, u in enumerate(np.arange(26, LONG - 20, 28)):
            if any(q - 5 < u < q + 13 for q in STAIRS): u += 14
            if u > LONG - 8 or any(q - 5 < u < q + 13 for q in STAIRS): continue
            u = 12 + 9.5 * round((u - 12) / 9.5); seat(k, u + 2.4, s * 7.3 + .5); seat(k, u + 5.2, s * 7.3 + .5); machine(k, u - 2.4, s * 8.0, 'deep-roof'); machine(k, u - 2.4, s * 9.0, 'awning-red'); board(k, 16.75 + 9.5 * round((u - 10) / 9.5), s * 7.3, '미래도시 순환' if s < 0 else '꾸익역 방면')
            k.drum(*F.at(u + 5, s * 7.3 - .8), FLOOR, .22, .26, .8, 'steel', 10)
        for u in (24, 66, 128, 184): p = F.at(u, s * 9.4); [k.box(*F.at(u + e, s * 9.4), FLOOR, .08, .08, 2.5, 'steel', F.turn) for e in (-1.3, 1.3)]; k.box(*p, FLOOR + 1.65, 2.6, .1, .8, 'pearl', F.turn); k.box(*p, FLOOR + 1.72, 2.6, .12, .14, 'sky-roof', F.turn); [letters(k, '죽전역', *F.at(u, s * 9.4 + e * .06), FLOOR + 2.0, .34, 'letters', F.turn + e * math.pi / 2, .008) for e in (-1, 1)]
        for u in STAIRS: way_down(k, u, s)
