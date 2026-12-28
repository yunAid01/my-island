"""Apartments at their mapped size and storey count, the twin octagon towers, and the four towers on one podium."""
import math
from random import Random
import fronts
import trades
import gates
from shapely.geometry import Polygon
from blocks import PADS, canopy, edges, garden, loose, mass, pad, ring_of
from facade import band, crown, storeys
from mass import Frame, octagon, plant
from roofs import pitched, rect
from shapes import Kit, offset
from town import CITY

Z = CITY + .17
ROOF = {'art-a': 'tile-orange', 'grey-panel': 'roof-red', 'roof-blue': 'tile-orange', 'maroon': 'tile-brown'}
SKINS = (('cream', 'art-a'), ('pearl', 'grey-panel'), ('white', 'roof-blue'), ('beige', 'maroon'))


def slab(long, deep, floors, high, skin, accent, seed=0):
    """Korean slab block round the origin: living rooms to -Y, stair cores to +Y, rooms on the roof above each core."""
    k = Kit(); tall = high / floors; ring = [(-long / 2, -deep / 2), (long / 2, -deep / 2), (long / 2, deep / 2), (-long / 2, deep / 2)]
    f = lambda look: [look] * (floors - 1); k.walls(ring, -2.2, .02, 'granite-dark')
    top = storeys(k, ring, .02, ['blank'] * floors, tall, skin, {0: ['small'] + f('flat-front'), 2: ['small'] + f('flat-back')}); crown(k, ring, top, skin, 1.2)
    cores = max(1, round(long / 21)); step = long / cores
    for i in range(cores):
        x = -long / 2 + step * (i + .5); core = [(x - 1.7, deep / 2 - .2), (x + 1.7, deep / 2 - .2), (x + 1.7, deep / 2 + 1.5), (x - 1.7, deep / 2 + 1.5)]
        k.walls(core, -2, top + 3.4, accent); k.cap(core, top + 3.4, 'pearl')
        for n in range(1, floors): k.box(x, deep / 2 + 1.52, n * tall + 1.5, 1.5, .08, 1.0, 'glass')
        plant(k, Frame((x - 4, 0), (x + 4, 0)), 4, deep / 2 - 3.2, top, 8.5, 6, 3.1, skin)
        way = Frame((x + 1.7, deep / 2 + 1.5), (x - 1.7, deep / 2 + 1.5)); fronts.door(k, way, 1.7, .03, 2, .1, 'frame', deep=0); k.box(x, deep / 2 + 2.5, 2.72, 4.4, 2.2, .24, 'pearl'); fronts.block(k, way, -.3, 3.7, 2.98, 3.6, 1.7, 1.86, accent); fronts.word(k, way, 1.7, 3.1, .36, '꾸익마을', 'pearl', 1.88); [k.box(x + e, deep / 2 + 3.4, -.4, .16, .16, 3.12, 'steel') for e in (-1.9, 1.9)]; k.box(x, deep / 2 + 2.5, 2.68, 3.4, .16, .04, 'glow-warm'); k.prism([(x - 2, deep / 2 + 1.5), (x + 2, deep / 2 + 1.5), (x + 2, deep / 2 + 3.9), (x - 2, deep / 2 + 3.9)], -.5, .02, 'granite', 'paving-warm'); [fronts.planter(k, way, e, .02, .1, 1.1) for e in (-.9, 4.3)]
    ends = [-long / 2 - 4.2] + [-long / 2 + step * (i + .5) for i in range(cores)] + [long / 2 + 4.2]
    for a, b in zip(ends, ends[1:]):                       # tiled roofs between the lift houses, standing on the parapet walls
        if b - a > 13: bay = Polygon([(a + 4.6, -deep / 2 + .3), (b - 4.6, -deep / 2 + .3), (b - 4.6, deep / 2 - .3), (a + 4.6, deep / 2 - .3)]); k.walls(ring_of(bay), top, top + 1.5, skin); pitched(k, bay, top + 1.5, 2.3, ROOF[accent], .35, False, True)
    n = max(2, round(long / 8.6))                       # full-height fins between the flats and a pale line every storey, as on the real blocks
    for i in range(n + 1): k.box(-long / 2 + .22 + (long - .44) * i / n, -deep / 2 - .16, 0, .44, .34, top + 1.1, accent if i % 3 == 0 else skin)
    for z0 in range(2, floors, 3): k.box(0, -deep / 2 - .05, z0 * tall - .1, long, .12, .16, 'stone')
    front = Frame((-long / 2, -deep / 2), (long / 2, -deep / 2)); rear = Frame((long / 2, deep / 2), (-long / 2, deep / 2)); rng = Random(int(long * 10 + floors))
    for i in range(1, floors): fronts.block(k, front, .5, long - .5, i * tall + 1.02, i * tall + 1.07, .02, .07, 'steel')
    for i in range(n): u = .22 + (long - .44) * (i + .5) / n; fronts.block(k, front, u - 2.6, u + 2.6, -.4, .5, .5, 1.1, 'granite'); [k.drum(*front.at(u + e, -.8), .45, .4, .28, .5, 'hedge', 6) for e in (-1.9, -.95, 0, .95, 1.9)]
    for i in range(1, floors, 2 if floors > 9 else 1): fronts.cooler(k, rear, long * rng.uniform(.03, .97) if cores < 2 else min(long - 1, max(1, step * rng.randrange(cores) + rng.uniform(.8, step * .28))), i * tall + .1)
    fronts.block(k, front, 0, long, top + .3, top + .42, .36, .42, 'glow-warm')
    for g in (Frame((long / 2, -deep / 2), (long / 2, deep / 2)), Frame((-long / 2, deep / 2), (-long / 2, -deep / 2))): fronts.word(k, g, deep / 2, max(tall * 2 + .4, top - 3 * tall + 1), min(1.7, deep / 5.6), '꾸익마을', 'pearl' if accent != 'grey-panel' else 'letters', .05, .01); fronts.pipe(k, g, .5, 0, top)
    for s in (-1, 1):
        for z0 in (tall, top - 3 * tall): k.box(s * (long / 2 + .02), 0, z0, .06, deep * .62, .5 if z0 == tall else 2.6 * tall, accent)
    return k


def apartments(town, put):
    made, floors_of = {}, lambda b: b['floors'] or 5
    for b in town.buildings:
        s = Polygon(b['ring'])
        if not (b['home'] or (b['floors'] or 0) in (10, 17, 18, 22) and s.area < 900 or b.get('east') and (b['floors'] or 0) > 12) or len(b['ring']) > 20 and not b.get('east'): continue
        x, y, long, deep, t = rect(s); n = floors_of(b); high = b['high'] or n * 2.8
        if n < 8: n, high = 4, 12.8
        if len(b['ring']) > 20: deep -= 2.2                # the mapped outline already counts the stair cores
        near = (lambda key, l0, d0: .95 < high / key[1] < 1.05 and .95 < long / l0 < 1.25 and .7 < deep / d0 < 1.35) if b.get('east') else lambda key, l0, d0: key[0] == n and abs(key[1] - high) < .1 and abs(long / l0 - 1) < .08 and abs(deep / d0 - 1) < .14
        for key, (l0, d0) in made.items():                 # blocks of nearly one size share a model, which keeps the download small
            if near(key, l0, d0): break
        else:
            key = (n, high, len(made)); skin, accent = SKINS[len(made) % 4]; made[key] = long, deep
            with loose(): SOURCE[key] = slab(long, deep, n, high, skin, accent).bake(f'bldg-home-{len(SOURCE)}-아파트')
        if b.get('east') and any(w['line'].buffer(2.7).intersects(Polygon(Frame((x + math.cos(t) * long / 2 - math.sin(t) * deep / 2, y + math.sin(t) * long / 2 + math.cos(t) * deep / 2), (x - math.cos(t) * long / 2 - math.sin(t) * deep / 2, y - math.sin(t) * long / 2 + math.cos(t) * deep / 2)).rect(0, long, -4.2, 0))) for w in town.lanes): x, y = x + math.sin(t) * 2.6, y - math.cos(t) * 2.6          # a lane runs close behind: step forward so that the porches clear it
        l0, d0 = made[key]; b['done'] = True; put(SOURCE[key], x, y, Z, t, (long / l0, deep / d0, high / key[1] if b.get('east') else 1))


SOURCE = {}


def stepped(town, put):
    """Older blocks with notched outlines (mapped with many corners), built straight on their outline."""
    for i, b in enumerate(town.buildings):
        o = Polygon(b['ring'])
        if b.get('done') or not ((b['floors'] or 0) in (15, 17) and len(b['ring']) > 20): continue
        k = Kit(); o = o.simplify(1.6); n = b['floors']; high = b['high'] or n * 2.8
        z, r = mass(k, o, None, Z, ['small'] + ['flat-back'] * (n - 1), 'cream', high / n, top='grey-panel'); c = o.representative_point()
        plant(k, Frame((c.x - 4, c.y), (c.x + 4, c.y)), 4, 0, z, 8, 7, 4, 'art-a'); band(k, r, z - .4, .3, .25, 'art-a'); band(k, r, Z + high / n * 2, .22, .18, 'art-a'); long = sorted(edges(r), key=lambda f: -f.long)[:3]
        for f in long: fronts.door(k, f, f.long / 2, Z + .03, 2, .08, 'frame', deep=0); fronts.block(k, f, f.long / 2 - 1.9, f.long / 2 + 1.9, Z + 2.62, Z + 2.84, 0, 1.6, 'pearl'); [fronts.block(k, f, f.long / 2 + e - .07, f.long / 2 + e + .07, Z - .3, Z + 2.62, 1.4, 1.54, 'steel') for e in (-1.7, 1.7)]; fronts.sign(k, f, f.long / 2, Z + 2.95, '꾸익마을', 'art-a', 'pearl', .6)
        b['done'] = True; k.bake(f'bldg-{i:03d}-아파트')


def twins(town, put):
    """Two 74 m octagon towers: brick corners, white bays, brick crown, teal landing disc."""
    k = Kit(); r = 12.6; o = octagon(0, 0, r); base = octagon(0, 0, r + 1.6)
    with loose(): k.walls(base, -2.2, 0, 'granite-dark'); storeys(k, base, 0, ['shop', 'pane', 'pane'], 4.2, 'brick-red'); crown(k, base, 12.6, 'brick-red'); [trades.shopfront(k, f, 0, 4.2, Random(i), 1.4) for i, f in enumerate(edges(base))]; band(k, base, 12.3, .5, .3, 'cream')
    odd = {i: ['small'] * 19 for i in range(0, 8, 2)}
    with loose(): top = storeys(k, o, 12.6, ['flat-front'] * 19, 3.02, 'pearl', odd)
    for i, f in enumerate(edges(o)):
        if i % 2 == 0:
            for u in (.35, f.long - .35): k.box(*f.at(u, -.1), 12.6, .7, .5, top - 12.6, 'brick-red', f.turn)
    crown(k, o, top, 'brick-red', 1.4); inner = octagon(0, 0, r - 3.4); k.prism(inner, top, top + 2.4, 'brick-red', 'roof'); pad(k, 0, 0, top + 2.4, 7)
    src = k.bake('bldg-032-쌍둥이 팔각 타워')
    for i in (32, 33): b = town.buildings[i]; x, y, l, d, t = rect(Polygon(b['ring'])); b['done'] = True; put(src, x, y, Z, t); PADS.append((x, y, Z + top + 2.82))


def quartet(town, put):
    """Mapped podium with shops and a roof garden, four 67 m towers on it."""
    b = town.buildings[105]; o = Polygon(b['ring']); x0, y0, x1, y1 = o.bounds; k = Kit(); b['done'] = True
    z, r = mass(k, o, None, Z, ['shop', 'office', 'office'], 'grey-panel', 4.4, top='maroon'); garden(k, offset(r, -10), z, 21); gates.dress(k, o, Z, [(r, 4.4, z)], Random(105), [(((x0 + x1) / 2, y1), 13, 8.2, 4, '꾸익 주상복합'), ((x0, (y0 + y1) / 2), 12, 8.2, 3, '꾸익 주상복합')], 'pearl', 'maroon', stone='maroon'); k.bake('bldg-105-주상복합 상가')
    t = Kit(); q = [(-13, -9), (13, -9), (13, 9), (-13, 9)]; tall = 53.6 / 18
    with loose(): top = storeys(t, q, 0, ['flat-back'] * 18, tall, 'pearl', {0: ['flat-front'] * 18, 2: ['flat-front'] * 18}); crown(t, q, top, 'pearl', 1.3); plant(t, Frame((-6, -4), (6, -4)), 6, 4, top, 12, 8, 4.4, 'art-a')
    for x in (-13.02, 13.02): t.box(x, 0, 0, .1, 4.4, top + 1.2, 'art-a')
    src = t.bake('bldg-106-주상복합 타워')
    for x, y, a in ((x0 + 20, y1 - 16, 0), (x1 - 20, y1 - 16, 0), (x0 + 20, y0 + 16, 0), (x1 - 20, y0 + 16, 0)): put(src, x, y, z, a)
