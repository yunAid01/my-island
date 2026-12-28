"""대지고등학교 and 독정초등학교: long classroom wings, a stair tower with a clock, a porch, and the sand field with its track."""
import math
import numpy as np
from random import Random
from shapely.geometry import Polygon, box
import fronts
import trades
from blocks import edges, mass
from mass import Frame
from shapes import Kit, offset
from skins import beam
from town import CITY

Z, TALL = CITY + .17, 3.7
FIELD = box(728, -702, 812, -658)                                    # sand field south of the primary school


def clock(k, f, u, z, r=1.3):
    c = f.at(u, -.12); n = 20; p = lambda t, q, o: (*f.at(u + q * math.cos(t), -o), z + q * math.sin(t))
    for a, b in zip(np.linspace(0, math.tau, n + 1), np.linspace(0, math.tau, n + 1)[1:]): k.face([(*f.at(u, -.2), z), p(a, r, .2), p(b, r, .2)], 'glow-white'); k.face([p(a, r * 1.12, 0), p(b, r * 1.12, 0), p(b, r * 1.12, .2), p(a, r * 1.12, .2)][::-1], 'frame'); k.face([p(a, r, .2), p(a, r * 1.12, .2), p(b, r * 1.12, .2), p(b, r, .2)], 'frame')
    for t, q in ((2.2, .62), (.5, .9)): beam(k, (*f.at(u, -.24), z), p(t, r * q, .24), .1, .03, 'frame')


def porch(k, f, u, title, tone):
    """Open porch on four posts, wide steps, double doors."""
    a, b = u - 5, u + 5; fronts.block(k, f, a, b, Z + 3.3, Z + 3.75, 0, 4.4, 'pearl'); fronts.block(k, f, a, b, Z + 3.75, Z + 4.75, 4.0, 4.4, tone); fronts.word(k, f, u, Z + 3.95, .62, title, 'glow-white', 4.42); fronts.block(k, f, a + .3, b - .3, Z + 3.24, Z + 3.3, .3, 4.1, 'glow-warm')
    for v in (a + .4, b - .4): fronts.block(k, f, v - .2, v + .2, Z - .4, Z + 3.3, 3.8, 4.2, 'stone')
    fronts.block(k, f, a, b, Z - .4, Z + .012, 0, 4.6, 'granite'); [fronts.door(k, f, u + e, Z + .02, 2, .1, 'frame', deep=0) for e in (-2.3, 2.3)]


def building(town, spot, title, tone, wall, colours, seed):
    i, b = town.find(*spot); b['done'] = True; o = Polygon(b['ring']).simplify(1.2); k, rng = Kit(), Random(seed); z, r = mass(k, o, None, Z, ['pane'] * 4, wall, TALL, top='cream'); walls = sorted(edges(r), key=lambda f: -f.long)
    for f in walls:
        if f.long < 12: continue
        n = round(f.long / 4.3)
        for n0 in range(1, 4): fronts.block(k, f, 0, f.long, Z + n0 * TALL - .1, Z + n0 * TALL + .12, 0, .12, 'cream')
        for j in range(0, n, 2): u = f.long * (j + .5) / n; [fronts.block(k, f, u - 1.35, u + 1.35, Z + n0 * TALL + .32, Z + n0 * TALL + .84, .02, .08, colours[(j // 2 + n0) % len(colours)]) for n0 in range(4) if n0 or j]      # coloured panels under every other window
    main = next(f for f in walls if town.road.distance(Polygon(f.rect(f.long / 2 - 1, f.long / 2 + 1, -9, -1))) < 400 and town.solid.intersection(Polygon(f.rect(f.long / 2 - 5, f.long / 2 + 5, -9, -.5))).area < .1); u = main.long / 2
    ring = main.rect(u - 3, u + 3, -.9, 3.4); k.walls(ring, Z + 4.8, z + 4.6, tone); k.cap(ring, z + 4.6, 'pearl'); k.cap(ring, Z + 4.8, 'pearl', False); g = Frame(main.at(u - 3, -.9), main.at(u + 3, -.9)); clock(k, g, 3, z + 2.3); [fronts.pane(k, g, 1.2, 4.8, Z + 5.4 + j * TALL, Z + 7.7 + j * TALL, .03, 'glass-light') for j in range(2)]; porch(k, main, u, title, tone)
    k.cap(offset(r, -.7), z + .08, 'teal-roof'); trades.back_yard(k, r, [main], Z, 4, TALL, rng); k.bake(f'bldg-{i:03d}-{title}')


def field():
    """Sand field: a red two-lane oval round a pitch, goals, a climbing frame and a row of trees left to the planter."""
    k = Kit(); x0, y0, x1, y1 = FIELD.bounds; z = CITY + .06; k.cap([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z, 'sand'); cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, 16
    oval = lambda q: [(cx + s * (x1 - x0 - 44) / 2 + q * math.cos(t), cy + q * math.sin(t)) for s, a in ((1, -math.pi / 2), (-1, math.pi / 2)) for t in np.linspace(a, a + math.pi, 13)]
    for q0, q1, m, h in ((r, r + 3.6, 'track-red', .02), (r + 1.75, r + 1.85, 'mark-white', .04), (r - .1, r, 'mark-white', .04), (r + 3.6, r + 3.7, 'mark-white', .04)):
        a, b = oval(q0), oval(q1)
        for i in range(len(a)): j = (i + 1) % len(a); k.face([(*a[i], z + h), (*b[i], z + h), (*b[j], z + h), (*a[j], z + h)], m)
    k.cap(oval(r - .1), z + .015, 'turf')
    for s in (-1, 1):
        x = cx + s * 25; [k.box(x, cy + e, z, .12, .12, 2.1, 'pearl') for e in (-2.5, 2.5)]; k.box(x, cy, z + 2.1, .12, 5.12, .12, 'pearl'); [beam(k, (x, cy + e, z + 2.1), (x + s * 1.5, cy + e, z + .05), .07, .07, 'pearl') for e in (-2.5, 2.5)]; k.box(x + s * 1.5, cy, z, .07, 5, .07, 'pearl')
    for i in range(6): k.box(x0 + 3 + i * 1.6, y1 - 2, z, .1, .1, 1.5 + .22 * i, 'steel'); i and k.box(x0 + 2.2 + i * 1.6, y1 - 2, z + 1.3 + .22 * i, 1.6, .06, .06, 'awning-red')          # chin-up bars, low to high
    k.bake('sport-school-field')


def schools(town):
    building(town, (1340, 40), '대지고등학교', 'brick-red', 'cream', ('art-a', 'pearl', 'awning-green'), 5); building(town, (770, -630), '독정초등학교', 'art-b', 'pearl', ('awning-red', 'cloth-c', 'awning-green', 'art-a'), 6); field()
