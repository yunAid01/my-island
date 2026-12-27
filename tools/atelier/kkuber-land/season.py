"""Four-seasons garden: ring walk with parterres, round fountain, the flower-wave lawn, and the little train round it all."""
import math
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from beds import Garden
from form import Kit, beam, dome, lathe, tube
from parkland import SEASON
from track import Track

AXIS, ROUND, POOL = -282.5, (-191, -282.5), (-160.5, -282.5)
at = lambda c, r, a: (c[0] + r * math.cos(a), c[1] + r * math.sin(a))
mirror = lambda s: [s, Polygon([(x, 2 * AXIS - y) for x, y in s.exterior.coords])]


def ribbon(y0, y1, w0, w1, bend, x0=-147, x1=-113):
    """Tapering wave of flowers running from the plaza to the stage."""
    t = np.linspace(0, 1, 18); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + bend * np.sin(t * math.pi * 1.6); w = (w0 + (w1 - w0) * t) / 2
    return Polygon([*zip(x, y - w), *zip(x[::-1], (y + w)[::-1])])


def season_garden(park):
    z = park.land.base['garden'] - 1.08; g, k = Garden(SEASON.bounds), Kit()
    g.fill(SEASON, '#8fb158'); BR = '#b9826c'
    g.flags(box(-231, AXIS - 6, -205, AXIS + 6), '#cdb893', None, 1.2); g.flags(Point(ROUND).buffer(24), BR, None, .8); g.fill(Point(ROUND).buffer(20.4), '#e9dcc0')
    # parterres inside the ring: four quarter gardens round a square court
    cross = unary_union([box(ROUND[0] - 30, AXIS - 1.7, ROUND[0] + 30, AXIS + 1.7), box(ROUND[0] - 1.7, AXIS - 30, ROUND[0] + 1.7, AXIS + 30), box(ROUND[0] - 6.4, AXIS - 6.4, ROUND[0] + 6.4, AXIS + 6.4)])
    lanes = unary_union([LineString([at(ROUND, 5, a), at(ROUND, 22, a)]).buffer(.6) for a in np.arange(4) * math.pi / 2 + math.pi / 4] + [Point(ROUND).buffer(13.4).difference(Point(ROUND).buffer(12.2))])
    mix = [('bloom-yellow', 'bloom-orange'), ('rose-pink', 'rose-white'), ('bloom-violet', 'rose-white'), ('rose-red', 'rose-pink')]
    pieces = sorted(Point(ROUND).buffer(19.4).difference(cross).difference(lanes).geoms, key=lambda q: math.atan2(q.centroid.y - AXIS, q.centroid.x - ROUND[0]))
    for i, q in enumerate(pieces): q.area > 4 and g.bed(q, z, mix[(i // 2 + i) % 4], 'hedge', .4, .35)
    # corner wings outside the ring
    for x0, x1, bow in ((-222, -196, 9), (-187, -172, 5)):
        for i, s in enumerate(mirror(Polygon([(x0, AXIS + 27), (x0 + 3, AXIS + 38), (x0 + bow, AXIS + 40.5), (x1 - 4, AXIS + 39), (x1, AXIS + 31), (x1 - 1, AXIS + 25)]))):
            s = s.difference(Point(ROUND).buffer(25.6)); g.bed(s.buffer(-1).buffer(1), z, mix[(i + x0) % 4], 'hedge', .4, .4)
    g.flags(Point(POOL).buffer(14.5), '#dcc9a0', None, 1.1); g.flags(box(-160, AXIS - 24, -148, AXIS + 24), '#dcc9a0', None, 1.1)
    g.fill(Point(POOL).buffer(7.5), '#c4b38c'); g.fill(Point(POOL).buffer(6.4), '#efe3c4')
    lawn = unary_union([box(-147.4, AXIS - 25, -132, AXIS + 25), box(-133, AXIS - 17.5, -112, AXIS + 17.5), Point(-112, AXIS + 10).buffer(9.2), Point(-112, AXIS - 10).buffer(9.2)]).buffer(-1.5).buffer(1.5)
    g.fill(lawn.buffer(1), '#efe3c4'); g.fill(lawn, '#7fb04a')
    waves = [ribbon(AXIS + y0, AXIS + y1, w, 2.2, b) for y0, y1, w, b in ((-11.5, -6, 4.4, 1.8), (-4, -2.2, 4.4, 1.6), (4, 1.6, 4.4, 1.4), (11.5, 5.4, 4.4, 1.2))]
    for w, m in zip(waves, ('rose-red', 'bloom-yellow', 'bloom-violet', 'bloom-orange')): g.bed(w, z, (m,), None, gap=1.02)
    for i, s in enumerate(mirror(box(-146, AXIS + 16.5, -134, AXIS + 23.5))): g.bed(s, z, ('rose-pink', 'rose-white'), 'hedge', .4)
    ornaments(k, z)
    for i in range(7): k.prism(list(box(-233.5 + i * .35, AXIS - 7, -231 + i * .35, AXIS + 7).exterior.coords)[:-1], z - 1, z + 1.2 - i * .17, 'granite')
    k.bake('campus-season-stone'); g.finish(park, 'season-garden', z); train(park, z)


def ornaments(k, z):
    """Glass kiosk, twin gold and rose garden follies, fountain, lamp posts."""
    c = ROUND; ring = [at(c, 4.4, i * math.pi / 4 + math.pi / 8) for i in range(8)]
    k.prism([at(c, 6, i * math.pi / 4 + math.pi / 8) for i in range(8)], z, z + .35, 'granite'); k.walls(ring, z + .35, z + 3.6, 'glass-light')
    for p in ring: k.box(*p, z + .35, .28, .28, 3.4, 'ivory')
    lathe(k, *c, z + 3.6, [(0, 0), (4.8, .01), (4.8, .35), (3.1, 1.5), (2.4, 2.5), (.5, 3.3)], ['ivory', 'ivory', 'gold', 'glass-light', 'gold'], 16); lathe(k, *c, z + 6.9, [(.5, 0), (.6, .4), (0, 2)], 'gold', 8)
    for y, m in ((AXIS + 32, 'orange'), (AXIS - 32, 'rose')):
        x = -190; lathe(k, x, y, z, [(2.1, 0), (2.1, .5), (1.5, .6), (1.5, 1.5)], 'ivory', 16); dome(k, x, y, z + 1.5, 2.1, 2.2, m, 16, 6, .1); lathe(k, x, y, z + 3.6, [(.25, 0), (.3, .4), (0, 1.3)], 'gold', 8)
        for a in np.arange(8) / 8 * math.tau: beam(k, (*at((x, y), 2.12, a), z + 1.6), (*at((x, y), .3, a), z + 3.95), .16, .16, 'gold')
    lathe(k, *POOL, z, [(5.4, 0), (5.4, .5), (5, .5), (5, .3)], 'ivory', 32); k.cap([at(POOL, 5.05, i / 32 * math.tau) for i in range(32)], z + .38, 'pool-blue')
    lathe(k, *POOL, z + .3, [(.9, 0), (.5, .8), (.4, 1.6), (2, 2.2), (2.1, 2.4), (.3, 2.3), (.25, 3.2), (0, 3.5)], 'ivory', 16)
    for i in range(12): a = i / 12 * math.tau; tube(k, [(*at(POOL, 4.4 - 2.4 * t, a), z + .4 + 5 * t * (1 - t)) for t in np.linspace(0, 1, 5)], .045, 'foam', 4)


def train(park, z):
    """Garden train on its own low viaduct; survey loop, 391 m."""
    line = next(r['line'] for r in park.data['rides'] if len(r['line']) == 21 or abs(LineString(r['line']).length - 391) < 3)
    t = Track([(min(x, -101.4), min(y, -242), z + .55) for x, y in line[:-1]], 2., 1.6, floor=3, bank=.2); k = Kit()
    for s in (-.45, .45): t.bar(k, s, 0, .08, .1, 'steel')
    t.bar(k, 0, -.3, 1.9, .4, 'ivory'); t.ties(k, 2, .75, -.07, .18, .08, 'timber-dark', 2.); k.bake('ride-garden-rail')
    engine, coach = Kit(), Kit()
    engine.box(0, 0, .15, 1.1, 2.4, .3, 'black'); tube(engine, [(0, -1.3, .95), (0, .4, .95)], .48, 'red', 12); engine.box(0, .8, .45, 1.2, .9, 1.6, 'red'); engine.box(0, .8, 2.05, 1.4, 1.2, .12, 'gold')
    lathe(engine, 0, -.95, 1.35, [(.13, 0), (.13, .5), (.26, .8), (.2, .85)], 'black', 10); lathe(engine, 0, -.2, 1.4, [(.18, 0), (.18, .15), (0, .3)], 'gold', 8)
    engine.box(0, -1.36, .55, .62, .1, .75, 'black')
    coach.box(0, 0, .15, 1.2, 2.2, .3, 'black'); coach.box(0, 0, .45, 1.25, 2.2, .55, 'mint')
    for x in (-.55, .55):
        for y in (-1, 1): coach.box(x, y, 1, .07, .07, 1, 'ivory')
    coach.box(0, 0, 2, 1.5, 2.5, .1, 'red')
    from parts import run
    run(park, t, coach.bake('car-garden'), 6, 2.7, 0, .05, engine.bake('car-garden-head'))
