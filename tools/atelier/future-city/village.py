"""언덕마을: real-size houses on five level terraces, brick retaining walls, one lane per terrace, one road up the middle."""
import math
from random import Random
import fronts
import trades
import numpy as np
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union
from land import STEP, X0
from blocks import loose
from facade import crown, storeys
from mass import Frame
from shapes import Kit
from roofs import pitched
from skins import beam
from town import CITY, CLIMB, DEEP_STEP, RISE, UP, VILLAGE

LEVELS = 5
level = lambda i: CITY + RISE * (i + 1)                        # terrace i counts from the west
road = lambda x: CITY + float(np.interp(x, [p[0] for p in CLIMB], [p[2] for p in CLIMB]))
BANDS = ((-547, -438), (-722, -572))                            # north and south of the climbing road


def edge_of(i):
    """The grid cell in which the ground climbs from terrace i-1 to i: the wall covers exactly this cell."""
    b = 876 + DEEP_STEP * i; low = X0 + STEP * math.floor((b - X0 - 1e-6) / STEP); return low, low + STEP


def terrace(k, r, z, wall):
    """Open front strip of a storey that the next one steps back from: timber floor behind a solid parapet."""
    (x0, y0), (x1, _) = r[0], r[1]; k.cap([(x0, y0), (x1, y0), (x1, y0 + 2.6), (x0, y0 + 2.6)], z, 'timber'); k.box(0, y0 + .1, z, x1 - x0, .2, 1.05, wall); [k.box(x, y0 + 1.4, z, .2, 2.4, 1.05, wall) for x in (x0 + .1, x1 - .1)]


def shed(k, ring, z, roof, wall):
    """One long slope from the back down to the front, as on the new white houses of the hill, with a dark panel between the windows."""
    (x0, y0), (x1, y1) = ring[0], ring[2]; low, high, e = .5, 3.2, .55; tip = (high - low) / (y1 - y0) * e; f = Frame(ring[0], ring[1])
    k.face([(x0, y0, z), (x1, y0, z), (x1, y0, z + low), (x0, y0, z + low)], wall); k.face([(x1, y1, z), (x0, y1, z), (x0, y1, z + high), (x1, y1, z + high)], wall)
    k.face([(x1, y0, z), (x1, y1, z), (x1, y1, z + high), (x1, y0, z + low)], wall); k.face([(x0, y1, z), (x0, y0, z), (x0, y0, z + low), (x0, y1, z + high)], wall)
    p = [(x0 - e, y0 - e, z + low - tip), (x1 + e, y0 - e, z + low - tip), (x1 + e, y1 + e, z + high + tip), (x0 - e, y1 + e, z + high + tip)]; k.face([(x, y, h + .2) for x, y, h in p], roof); k.face(p[::-1], 'timber')
    for a, b in zip(p, p[1:] + p[:1]): k.face([a, b, (*b[:2], b[2] + .2), (*a[:2], a[2] + .2)], 'frame')
    w = fronts.openings(f, 'pane', 3.6); u = (w[0][1] + w[1][0]) / 2; half = (w[1][0] - w[0][1]) / 2 - .16; half > .2 and fronts.block(k, f, u - half, u + half, 3.9, z + low - .1, 0, .06, 'glass-dark')
    n = int((x1 - x0 - 2) / 2.2); at = lambda x, t: (x, y0 + (y1 - y0) * t, z + low + (high - low) * t + .3); [k.face([at(x0 + 1 + i * 2.2, .3), at(x0 + 3.05 + i * 2.2, .3), at(x0 + 3.05 + i * 2.2, .75), at(x0 + 1 + i * 2.2, .75)], 'solar') for i in range(n)]


def villa(kind, wide, deep, floors, wall, roof, solar):
    """One house round the origin, front to -Y."""
    k = Kit(); ring = [(-wide / 2, -deep / 2), (wide / 2, -deep / 2), (wide / 2, deep / 2), (-wide / 2, deep / 2)]; tall = 3.6; o = Polygon(ring)
    k.walls(ring, -1.5, .02, 'granite-dark')
    if kind == 'step':                                          # terrace house: each storey steps back, white walls
        z = .02
        for n in range(floors): r = [(-wide / 2, -deep / 2 + n * 2.6), (wide / 2, -deep / 2 + n * 2.6), (wide / 2, deep / 2), (-wide / 2, deep / 2)]; top = storeys(k, r, z, ['pane'], tall, wall, {1: ['small'], 2: ['small'], 3: ['small']}); terrace(k, r, top, wall) if n < floors - 1 else crown(k, r, top, wall, .4); z = top
        k.cap([(-wide / 2 + .6, deep / 2 - 4), (wide / 2 - .6, deep / 2 - 4), (wide / 2 - .6, deep / 2 - .6), (-wide / 2 + .6, deep / 2 - .6)], z + .5, 'solar'); k.walls([(-wide / 2 + .6, deep / 2 - 4), (wide / 2 - .6, deep / 2 - 4), (wide / 2 - .6, deep / 2 - .6), (-wide / 2 + .6, deep / 2 - .6)], z, z + .5, 'pearl')
    else:
        side = ['small'] * floors; z = storeys(k, ring, .02, ['pane'] + ['pane'] * (floors - 1), tall, wall, {1: side, 2: side, 3: side}); shed(k, ring, z, roof, wall) if kind == 'shed' else pitched(k, o, z, 2.1 if kind == 'hip' else 2.7, roof, .6, kind == 'hip', solar)
        if kind == 'gable':                                     # a dormer with a real window
            k.box(0, -deep / 4, z + .4, 2.2, 2.4, 1.9, wall); k.box(0, -deep / 4 - 1.22, z + .75, 1.4, .06, 1.1, 'glass'); k.box(0, -deep / 4, z + 2.3, 2.7, 2.9, .18, roof)
    x = wide / 2 - 1.6; f = Frame(ring[0], ring[1]); back = Frame(ring[2], ring[3]); u = x + wide / 2; rng = Random(floors * 10 + wide)
    k.box(x, -deep / 2 - .05, .02, 1.05, .12, 2.28, 'timber'); fronts.pane(k, f, u - .3, u + .3, 1.35, 1.95, .12, 'glass-light'); fronts.block(k, f, u + .36, u + .42, .95, 1.15, .11, .18, 'steel'); [fronts.block(k, f, *q, 0, .16, 'pearl') for q in ((u - .64, u - .53, .02, 2.42), (u + .53, u + .64, .02, 2.42), (u - .64, u + .64, 2.31, 2.42))]
    k.box(x, -deep / 2 - .7, 2.62, 2.2, 1.5, .16, 'pearl'); k.box(x, -deep / 2 - .75, -1, 1.9, 1.5, 1.02, 'granite'); fronts.lantern(k, f, u - .95, 1.85)
    for q in (x - .95, x + .95): k.box(q, -deep / 2 - 1.35, .02, .1, .1, 2.6, 'pearl')
    k.box(x - 1.35, -deep / 2 - 1.2, -.6, .09, .09, 1.75, 'timber'); k.box(x - 1.35, -deep / 2 - 1.2, 1.15, .3, .42, .26, roof or 'awning-green')          # letter box
    if kind != 'step':
        trades.balcony(k, f, .7, wide * .52, tall + .02, 1.15, 'pearl' if wall != 'pearl' else 'frame'); fronts.awning(k, f, .6, wide * .5, tall - .25, 'awning-green' if roof != 'tile-orange' else 'awning-red', 1.0)
        for n in range(1, floors): trades.window_care(k, f, n * tall, tall, rng, 'pane', None, 1); [trades.window_care(k, g, n * tall, tall, rng, 'small', 'timber' if wall != 'brick-red' else 'pearl', .4) for g in (Frame(ring[1], ring[2]), Frame(ring[3], ring[0]))]
        k.box(-wide * .28, deep * .16, z, .9, .7, 2.9, 'brick-dark'); k.box(-wide * .28, deep * .16, z + 2.9, 1.1, .9, .14, 'granite')
    else:
        for n in range(floors): g = Frame((-wide / 2, -deep / 2 + n * 2.6), (wide / 2, -deep / 2 + n * 2.6)); n and [fronts.planter(k, g, q, n * tall + .1, .5, 1.6, 'timber') for q in (2.2, 6, 9.6)]
    fronts.cooler(k, back, 2.2, .3); fronts.pipe(k, back, .3, 0, z - .2); fronts.pipe(k, f, .12, 0, tall * (floors if kind != 'step' else 1) - .2)
    return k


TYPES = (('hip', 11, 9.5, 2, 'brick-tan', 'tile-slate', True), ('shed', 12, 9, 2, 'white', 'tile-slate', True), ('hip', 11, 9.5, 2, 'cream', 'tile-orange', False), ('gable', 9, 10, 3, 'brick-red', 'tile-brown', True), ('gable', 10, 9.5, 2, 'cream', 'tile-pink', True), ('step', 12, 11, 3, 'white', None, True), ('hip', 12, 9.5, 2, 'pearl', 'tile-brown', False))


def village(town, land, put, src):
    rng = Random(31); homes = []
    with loose(): kinds = [villa(*t).bake(f'bldg-7{i}0-언덕마을 집') for i, t in enumerate(TYPES)]
    k = Kit(); lane = Kit()
    for i in range(LEVELS):
        z, low = level(i), edge_of(i + 1)[0]; west = edge_of(i)[1]; x0, x1 = low - 6.4, low - 1.2
        for n, (a, b) in enumerate(BANDS):
            near, far = (a, b) if n == 0 else (b, a); s = 1 if n == 0 else -1; y0 = UP + s * 4.6; join = UP + s * 13; xm = (x0 + x1) / 2
            p = [(x0, y0, road(x0) + .06), (x1, y0, road(x1) + .06), (x1, join, z + .06), (x0, join, z + .06)]; p = p if s > 0 else p[::-1]; lane.face(p, 'asphalt'); lane.walls([(x0, min(y0, join)), (x1, min(y0, join)), (x1, max(y0, join)), (x0, max(y0, join))], z - 2.4, min(road(x0), z) + .05, 'concrete')
            strip = [(x0, min(join, far)), (x1, min(join, far)), (x1, max(join, far)), (x0, max(join, far))]; lane.prism(strip, z - 1, z + .06, 'kerb', 'asphalt'); lane.prism([(x0 - 1.6, strip[0][1]), (x0, strip[0][1]), (x0, strip[2][1]), (x0 - 1.6, strip[2][1])], z - 1, z + .2, 'kerb', 'paving')
            kind = (i * 2 + n * 3) % 7; wide = TYPES[kind][1]; deep = TYPES[kind][2]; count = int((abs(far - near) - 6) // (wide + 3.2)); mid = (west + 1.2 + x0 - 2.6) / 2
            for j in range(count):
                y = near + s * (4 + (j + .5) * (wide + 3.2)) if n == 0 else near - (4 + (j + .5) * (wide + 3.2)); t = kind if j % 4 != 3 else (kind + 2) % 7
                x = x0 - 2.7 - TYPES[t][2] / 2 - 1.5; put(kinds[t], x, y, z, math.pi / 2); homes.append((x, y))
                if j % 2: put(src['shrub'], x0 - 2.6, y + wide / 2 + .4, z, rng.uniform(0, 6), .62)
                if j % 3 == 1: put(src['oak'], x - deep / 2 - 1.2, y + wide / 2 + 1.4, z, rng.uniform(0, 6), .62)
        if i:                                                   # retaining wall with a planted ledge between two levels
            for a, b in ((-548, -430), (-726, -570)):
                x, y = edge_of(i); k.box((x + y) / 2, (a + b) / 2, level(i - 1) - 1.2, y - x + .5, b - a, RISE + 1.26, 'brick-tan'); k.box((x + y) / 2, (a + b) / 2, level(i) + .06, y - x + .5, b - a, .16, 'lawn'); k.box(x - .05, (a + b) / 2, level(i) + .06, .45, b - a, .2, 'pearl')
                for q in np.arange(a + 3, b - 2, 7.5): put(src['shrub'], (x + y) / 2 + .3, q, level(i) + .2, rng.uniform(0, 6), rng.uniform(.55, .8))
                beam(k, (x + .1, a, level(i) + 1.3), (x + .1, b, level(i) + 1.3), .06, .06, 'pearl')
                for q in np.arange(a, b + .1, 2.4): k.box(x + .1, min(q, b), level(i) + .2, .06, .06, 1.1, 'pearl')
    spots = unary_union([Point(p).buffer(8.4) for p in homes] + [box(edge_of(i + 1)[0] - 9.5, -728, edge_of(i + 1)[1] + 1, -428) for i in range(LEVELS)] + [box(864, UP - 8, 1054, UP + 8)]); inside = VILLAGE.buffer(-3)
    for a in np.arange(878, 1042, 4.6):                       # gardens between the houses
        for b in np.arange(-738, -416, 4.6):
            x, y = a + rng.uniform(-1.6, 1.6), b + rng.uniform(-1.6, 1.6); p = Point(x, y)
            if inside.contains(p) and not spots.contains(p) and rng.random() < .62: put(src[rng.choice(('shrub', 'shrub', 'oak', 'deep', 'maple', 'pine', 'flower', 'ginkgo'))], x, y, land.at(x, y) - .05, rng.uniform(0, 6), rng.uniform(.6, .85))
    k.bake('island-village-walls'); lane.bake('island-village-lanes'); return homes
