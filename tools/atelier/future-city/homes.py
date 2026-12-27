"""Apartments at their mapped size and storey count, the twin octagon towers, and the four towers on one podium."""
import math
from shapely.geometry import Polygon
from blocks import PADS, canopy, edges, garden, loose, mass, pad
from facade import band, crown, storeys
from mass import Frame, octagon, plant
from shapes import Kit, offset
from town import CITY

Z = CITY + .17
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
        k.box(x, deep / 2 + 2.3, 2.6, 4.4, 1.9, .22, 'pearl'); k.box(x, deep / 2 + 1.54, 0, 1.8, .1, 2.2, 'glass-light')
        free = min(x + step - 5, long / 2 - 1) - (x + 4.8)
        if free > 3: canopy(k, Frame((x + 4.8, -deep / 2 + 1), (x + 4.8 + free, -deep / 2 + 1)), 0, free, 0, deep - 3, top + .1, 1.6)
    n = max(2, round(long / 8.6))                       # full-height fins between the flats and a pale line every storey, as on the real blocks
    for i in range(n + 1): k.box(-long / 2 + .22 + (long - .44) * i / n, -deep / 2 - .16, 0, .44, .34, top + 1.1, accent if i % 3 == 0 else skin)
    for z0 in range(2, floors, 3): k.box(0, -deep / 2 - .05, z0 * tall - .1, long, .12, .16, 'stone')
    for s in (-1, 1):
        for z0 in (tall, top - 3 * tall): k.box(s * (long / 2 + .02), 0, z0, .06, deep * .62, .5 if z0 == tall else 2.6 * tall, accent)
    return k


def rect(shape):
    """Centre, length, depth and angle of the long side; the living rooms look to the south or east."""
    c = list(shape.minimum_rotated_rectangle.exterior.coords); a, b = c[1], c[2]
    if math.dist(c[0], c[1]) > math.dist(c[1], c[2]): a, b = c[0], c[1]
    t = math.atan2(b[1] - a[1], b[0] - a[0]); t = t % math.pi
    if t > math.pi * .75: t -= math.pi
    m = shape.minimum_rotated_rectangle; long = math.dist(a, b); return m.centroid.x, m.centroid.y, long, m.area / long, t


def apartments(town, put):
    made, floors_of = {}, lambda b: b['floors'] or 5
    for b in town.buildings:
        s = Polygon(b['ring'])
        if not (b['home'] or (b['floors'] or 0) in (10, 17, 18, 22) and s.area < 900) or len(b['ring']) > 20: continue
        x, y, long, deep, t = rect(s); n = floors_of(b); high = b['high'] or n * 2.8
        if n < 8: n, high = 4, 12.8
        for key, (l0, d0) in made.items():
            if key[0] == n and abs(key[1] - high) < .1 and abs(long / l0 - 1) < .08 and abs(deep / d0 - 1) < .14: break
        else:
            key = (n, high, len(made)); skin, accent = SKINS[len(made) % 4]; made[key] = long, deep
            with loose(): SOURCE[key] = slab(long, deep, n, high, skin, accent).bake(f'bldg-home-{len(SOURCE)}-아파트')
        l0, d0 = made[key]; b['done'] = True; put(SOURCE[key], x, y, Z, t, (long / l0, deep / d0, 1))


SOURCE = {}


def stepped(town, put):
    """Older blocks with notched outlines (mapped with many corners), built straight on their outline."""
    for i, b in enumerate(town.buildings):
        o = Polygon(b['ring'])
        if b.get('done') or not (b['floors'] in (15, 17) and len(b['ring']) > 20): continue
        k = Kit(); o = o.simplify(1.6); n = b['floors']; high = b['high'] or n * 2.8
        z, r = mass(k, o, None, Z, ['small'] + ['flat-back'] * (n - 1), 'cream', high / n, top='grey-panel'); c = o.representative_point()
        plant(k, Frame((c.x - 4, c.y), (c.x + 4, c.y)), 4, 0, z, 8, 7, 4, 'art-a'); b['done'] = True; k.bake(f'bldg-{i:03d}-아파트')


def twins(town, put):
    """Two 74 m octagon towers: brick corners, white bays, brick crown, teal landing disc."""
    k = Kit(); r = 12.6; o = octagon(0, 0, r); base = octagon(0, 0, r + 1.6)
    with loose(): k.walls(base, -2.2, 0, 'granite-dark'); storeys(k, base, 0, ['shop', 'pane', 'pane'], 4.2, 'brick-red'); crown(k, base, 12.6, 'brick-red')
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
    z, r = mass(k, o, None, Z, ['shop', 'office', 'office'], 'grey-panel', 4.4, top='maroon'); garden(k, offset(r, -10), z, 21); k.bake('bldg-105-주상복합 상가')
    t = Kit(); q = [(-13, -9), (13, -9), (13, 9), (-13, 9)]; tall = 53.6 / 18
    with loose(): top = storeys(t, q, 0, ['flat-back'] * 18, tall, 'pearl', {0: ['flat-front'] * 18, 2: ['flat-front'] * 18}); crown(t, q, top, 'pearl', 1.3); plant(t, Frame((-6, -4), (6, -4)), 6, 4, top, 12, 8, 4.4, 'art-a')
    for x in (-13.02, 13.02): t.box(x, 0, 0, .1, 4.4, top + 1.2, 'art-a')
    src = t.bake('bldg-106-주상복합 타워')
    for x, y, a in ((x0 + 20, y1 - 16, 0), (x1 - 20, y1 - 16, 0), (x0 + 20, y0 + 16, 0), (x1 - 20, y0 + 16, 0)): put(src, x, y, z, a)
