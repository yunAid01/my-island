"""독정초등학교 with its clock tower and track, and 대지고등학교 as seen from the air: tan brick wings, the big gym in front, a sand field to the north."""
import math
import numpy as np
from random import Random
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union
import fronts
import trades
from blocks import edges, mass, ring_of
from mass import Frame
from shapes import Kit, offset
from skins import beam
from town import CITY

Z, TALL = CITY + .17, 3.7
FIELD = box(728, -702, 812, -658)                                    # sand field south of the primary school
NORTH = Frame((1333.6, 63.6), (1333.6 + .9018, 63.6 + .4321))          # u along the wings of the high school, v towards its field
GYM, YARD = (-41, 8.5, -38.7, -8.0), (-30, 50, 10, 60)                   # u0, u1, v0, v1
GROUND = Polygon(NORTH.rect(-33, 53, -6, 63))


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
    k = Kit(); x0, y0, x1, y1 = FIELD.bounds; z = CITY + .06; k.cap([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z, 'dirt'); cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, 16
    oval = lambda q: [(cx + s * (x1 - x0 - 44) / 2 + q * math.cos(t), cy + q * math.sin(t)) for s, a in ((1, -math.pi / 2), (-1, math.pi / 2)) for t in np.linspace(a, a + math.pi, 13)]
    for q0, q1, m, h in ((r, r + 3.6, 'track-red', .02), (r + 1.75, r + 1.85, 'mark-white', .04), (r - .1, r, 'mark-white', .04), (r + 3.6, r + 3.7, 'mark-white', .04)):
        a, b = oval(q0), oval(q1)
        for i in range(len(a)): j = (i + 1) % len(a); k.face([(*a[i], z + h), (*b[i], z + h), (*b[j], z + h), (*a[j], z + h)], m)
    k.cap(oval(r - .1), z + .015, 'turf')
    for s in (-1, 1):
        x = cx + s * 25; [k.box(x, cy + e, z, .12, .12, 2.1, 'pearl') for e in (-2.5, 2.5)]; k.box(x, cy, z + 2.1, .12, 5.12, .12, 'pearl'); [beam(k, (x, cy + e, z + 2.1), (x + s * 1.5, cy + e, z + .05), .07, .07, 'pearl') for e in (-2.5, 2.5)]; k.box(x + s * 1.5, cy, z, .07, 5, .07, 'pearl')
    for i in range(6): k.box(x0 + 3 + i * 1.6, y1 - 2, z, .1, .1, 1.5 + .22 * i, 'steel'); i and k.box(x0 + 2.2 + i * 1.6, y1 - 2, z + 1.3 + .22 * i, 1.6, .06, .06, 'awning-red')          # chin-up bars, low to high
    k.bake('sport-school-field')


def bands(k, f, z, tone='brick-orange'):
    """Orange brick at both ends of a wall and along its top, as on the real wings."""
    fronts.block(k, f, 0, f.long, z + .2, z + 1.15, 0, .16, tone)
    if f.long > 9: [fronts.block(k, f, a, a + .7, Z, z + .2, 0, .22, tone) for a in (0, f.long - .7)]


def high(town):
    i, b = town.find(1340, 40); b['done'] = True; o = Polygon(b['ring']).buffer(0); k = Kit(); u0, u1, v0, v1 = GYM; gym = Polygon(NORTH.rect(u0, u1, v0, v1)); rest = [p for p in o.difference(gym).buffer(-.3).buffer(.3, join_style='mitre').geoms if p.area > 40]
    z, r = mass(k, o, gym, Z, ['pane', 'blank', 'ribbon'], 'brick-tan', 4.4, top='brick-orange'); k.cap(offset(r, -.7), z + .08, 'teal-roof'); face = max(edges(r), key=lambda f: f.t[0] * -NORTH.t[0] + f.t[1] * -NORTH.t[1] if f.long > 20 else -9)
    for f in edges(r): o.exterior.distance(Point(f.at(f.long / 2, 0))) < .4 and bands(k, f, z)
    porch(k, face, face.long * .3, '대지고등학교', 'brick-orange'); fronts.word(k, face, face.long * .62, Z + 5.6, 1.9, '대지고등학교', 'deep-roof', .03, .15)
    for u in (8, 20, 32): p = Frame(face.at(u, 14), face.at(u + 1, 14)); k.box(*face.at(u, 14), z, 3, 14, .7, 'glass-light', face.turn)          # roof lights of the gym
    for p in rest:
        stair = p.area < 220; t, q = mass(k, o, p, Z, ['blank'] * 6 if stair else ['pane'] * 5, 'brick-orange' if stair else 'brick-tan', TALL, top='brick-orange', plan=(lambda f: ['curtain'] * 6 if f.long > 8 and f.t[0] < -.5 else None) if stair else None); k.cap(offset(q, -.7), t + .08, 'teal-roof')
        for f in edges(q): not stair and o.exterior.distance(Point(f.at(f.long / 2, 0))) < .4 and bands(k, f, t)
    south = max((f for p in rest for f in edges(ring_of(p)) if f.t[0] > .5), key=lambda f: f.long); porch(k, south, south.long / 2, '대지고등학교', 'brick-orange'); k.bake(f'bldg-{i:03d}-대지고등학교')


def yard():
    """The high school's sand field: chalk lines, goals, a long stand with a white roof towards the building."""
    k = Kit(); u0, u1, v0, v1 = YARD; z = CITY + .06; cx, cy = (u0 + u1) / 2, (v0 + v1) / 2; k.cap(NORTH.rect(u0, u1, v0, v1), z, 'dirt'); lines = lambda a, b, c, d: k.cap(NORTH.rect(a, b, c, d), z + .02, 'mark-white')
    for v in (v0 + 3, v1 - 3.1): lines(u0 + 4, u1 - 4, v, v + .1)
    for u in (u0 + 4, cx, u1 - 4.1): lines(u, u + .1, v0 + 3, v1 - 3)
    for s in (-1, 1):
        u = cx + s * (u1 - u0) / 2 - s * 4; [k.box(*NORTH.at(u, cy + e), z, .12, .12, 2.2, 'pearl', NORTH.turn) for e in (-3, 3)]; k.box(*NORTH.at(u, cy), z + 2.2, .12, 6.12, .12, 'pearl', NORTH.turn); [beam(k, (*NORTH.at(u, cy + e), z + 2.2), (*NORTH.at(u + s * 1.6, cy + e), z + .05), .07, .07, 'pearl') for e in (-3, 3)]; k.box(*NORTH.at(u + s * 1.6, cy), z, .07, 6, .07, 'pearl', NORTH.turn)
    for n in range(3): k.box(*NORTH.at(cx + 8, v0 - 1.1 - n * .8), z, 40, .8, .42 * (n + 1), 'granite', NORTH.turn)
    for j in range(6): k.box(*NORTH.at(cx - 11 + j * 7.6, v0 - 3.8), z, .16, .16, 4.2, 'white', NORTH.turn); beam(k, (*NORTH.at(cx - 11 + j * 7.6, v0 - 3.9), z + 4.1), (*NORTH.at(cx - 11 + j * 7.6, v0 - .3), z + 4.4), .14, .2, 'white')
    p = [(*NORTH.at(u, v), z + h) for u, v, h in ((cx - 12, v0 - 4.1, 4.2), (cx + 28, v0 - 4.1, 4.2), (cx + 28, v0 - .1, 4.52), (cx - 12, v0 - .1, 4.52))]; k.face(p, 'white'); k.face(p[::-1], 'white'); k.bake('sport-high-school-field')


def grounds(town, put, plants):
    """Tall trees close in on the field and the wings from three sides."""
    rng = Random(31); free = town.isle.buffer(-14).difference(unary_union([town.road.buffer(3), town.solid.buffer(4), Polygon(NORTH.rect(-31, 51, 5, 61))]))
    for u, v in [(u + rng.uniform(-1, 1), v) for u in range(-32, 56, 7) for v in (65, 71)] + [(u, v + rng.uniform(-1, 1)) for v in range(6, 66, 7) for u in (-36, 55, 61)]:
        x, y = NORTH.at(u, v)
        if free.contains(Point(x, y)): put(plants[rng.choice(('oak', 'deep', 'oak', 'ginkgo'))], x, y, CITY - .02, rng.uniform(0, 6), rng.uniform(.95, 1.2))


def schools(town):
    high(town); yard(); building(town, (770, -630), '독정초등학교', 'art-b', 'pearl', ('awning-red', 'cloth-c', 'awning-green', 'art-a'), 6); field()
