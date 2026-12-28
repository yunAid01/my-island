"""Commercial blocks of eight to ten storeys, roadside shops and sheds, and other mapped buildings, each on its own outline."""
import math
from random import Random
import fronts
import trades
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
from blocks import canopy, edges, garden, mass, ring_of
from facade import band
from homes import rect
from mass import Frame, panel, plant
from shapes import Kit, offset
from skins import beam
from town import CITY

Z = CITY + .17
SPECIAL = {18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 34, 38, 41}
TONES = ('grey-panel', 'cream', 'brick-tan', 'sand', 'terracotta', 'pearl', 'beige', 'brick-orange')


def pitched(k, shape, z, high, mat, eave=.6, hip=True, solar=False):
    """Hipped or gabled roof over the rectangle round an outline, with a closed underside."""
    x, y, long, deep, t = rect(shape); c, s = math.cos(t), math.sin(t); at = lambda u, v, h: (x + u * c - v * s, y + u * s + v * c, h)
    L, D = long / 2 + eave, deep / 2 + eave; r = max(.4, L - D) if hip else L; low = z - .12
    a, b, d, e = at(-L, -D, low), at(L, -D, low), at(L, D, low), at(-L, D, low); p, q = at(-r, 0, z + high), at(r, 0, z + high)
    k.face([a, b, q, p], mat); k.face([d, e, p, q], mat); k.face([e, d, b, a], 'timber')
    for tri in ([b, d, q], [e, a, p]): k.face(tri, mat if hip else 'pearl')
    beam(k, p, q, .25, .16, 'tile-brown' if hip else mat)
    if solar:                                         # panels lie on the slope that looks south
        n = max(1, int(2 * r * .8 / 2.4)); f = lambda u, w: at(u, -D * (1 - w), low + (z + high - low) * w + .09)
        for i in range(n): u = -r * .8 + i * 2.4; k.face([f(u, .22), f(u + 2.25, .22), f(u + 2.25, .8), f(u, .8)], 'solar')


def trade(k, ring, tall, floors, town, open_ground, seed, most=2, tags=.4):
    """Shops along the streets this block touches, service gear on the other sides."""
    rng = Random(seed); sides = trades.street_sides(ring, open_ground, town.road, most); [trades.shopfront(k, f, Z, tall, rng, d, tags=tags if floors > 1 else 0) for f, d in sides]; trades.back_yard(k, ring, [f for f, _ in sides], Z, floors, tall, rng); return sides


def office(k, o, b, rng, i, town, ground):
    """Dense shop-and-clinic block behind the cafe street: glazed bays between stone piers, planted or teal roof."""
    n = b['floors']; tall = b['high'] / n; skin = TONES[i % 4]; front = lambda f: ['shop'] + ['small'] * (n - 1) if f.long < 17 else None
    z, r = mass(k, o, None, Z, ['shop'] + ['office'] * (n - 1), skin, tall, plan=front)
    for f in edges(r):
        if f.long < 17: continue
        m = round(f.long / 10.5)
        for j in range(m + 1): k.box(*f.at(min(f.long - .5, max(.5, f.long * j / m)), -.12), Z + .2, .95, .5, z - Z + 1.0, skin if j % 2 else 'granite-dark', f.turn)
    band(k, r, z - .1, .45, .4, 'granite'); sides = trade(k, r, tall, n, town, ground, i, 3, .75)
    for f, d in sides[:2]:                             # clinic and school names climb one corner of the block
        if d > 1: [fronts.blade(k, f, .5, Z + tall * (2.2 + j * 1.7), w, m) for j, (w, m) in enumerate((('배움터', 'art-a'), ('치과', 'awning-green'), ('요가', 'art-b')))]
    c = o.representative_point(); plant(k, Frame((c.x - 5, c.y), (c.x + 5, c.y)), 5, 0, z, 9, 6, 3.6, skin)
    x, y, long, deep, t = rect(o); f = Frame((x - long / 2 * math.cos(t), y - long / 2 * math.sin(t)), (x + long / 2 * math.cos(t), y + long / 2 * math.sin(t)))
    if i % 2: canopy(k, f, 3, 3 + long * .3, -deep * .3, deep * .3, z + .1, 2.4)
    else: k.cap(offset(r, -.6), z + .07, 'teal-roof')


def low(k, o, b, rng, i, town, ground):
    """One- to four-storey neighbours. Sheds on the roadside strip get coloured metal roofs as in the film."""
    x, y = o.centroid.x, o.centroid.y; strip = 5 < x < 116 and y > 285; west = x < -120 and y < -100; skin = TONES[rng.randrange(8)]; square = o.area / o.minimum_rotated_rectangle.area
    if strip or west:
        n = 1 if o.area > 700 or rng.random() < .4 else 2; z, r = mass(k, o, None, Z, ['shop'] + ['ribbon'] * (n - 1), skin if n > 1 else 'grey-panel', 4.4, roof=square < .9 or n > 1); trade(k, r, 4.4, n, town, ground, i)
        if square >= .9 and n == 1: pitched(k, o, z, min(3.2, 1.2 + rect(o)[3] * .08), rng.choice(('roof-blue', 'teal-roof', 'roof-red', 'roof-metal')), .5, False, o.area > 250)
        elif o.area > 160: k.cap(offset(r, -.6), z + .07, rng.choice(('teal-roof', 'lawn', 'solar')))
        return
    n = 2 if o.area < 160 else 3 if o.area < 700 else 4; z, r = mass(k, o, None, Z, ['shop'] + ['pane'] * (n - 1), skin, 3.7, roof=square < .92 or o.area > 320); trade(k, r, 3.7, n, town, ground, i); band(k, r, z - .25, .22, .16, 'cream')
    if square >= .92 and o.area <= 320: pitched(k, o, z, 2.4, rng.choice(('tile-brown', 'tile-slate', 'roof-metal')), .6, True, True)
    elif o.area > 200: garden(k, r, z, i)


def ribbed(k, o):
    """Low dark ribbed hall at the bend, with a white curve cut across its street side."""
    z, r = mass(k, o, None, Z, ['fins', 'fins'], 'slate', 4.6, top='pearl')
    for f in edges(r):
        if f.long < 25: continue
        for i in range(int(f.long / .9)): k.box(*f.at(.4 + i * .9, -.2), Z + .1, .22, .4, z - Z + .5, 'granite-dark', f.turn)
        n = 14; up = lambda t: Z + 1.2 + 6.4 * t ** 2.2
        for i in range(n): a, b = i / n, (i + 1) / n; beam(k, (*f.at(f.long * a, -.5), up(a)), (*f.at(f.long * b, -.5), up(b)), .35, 1.1 * (1 - a) + .35, 'pearl')


def crescent(k, o, town, ground):
    """White C-shaped building across the tracks."""
    z, r = mass(k, o, None, Z, ['shop', 'ribbon', 'ribbon', 'blank'], 'pearl', 4.0, top='pearl'); garden(k, r, z, 4); trade(k, r, 4.0, 1, town, ground, 136, 6); band(k, r, Z + 4.1, .5, .3, 'glow-warm')


def fill_in(town, cafe):
    rng = Random(7); solid = unary_union([Polygon(b['ring']) for b in town.buildings]); clear = town.isle.difference(town.road.buffer(.2)).difference(town.water)
    for i, b in enumerate(town.buildings):
        if b.get('done') or i in SPECIAL - {19, 41}: continue
        o = Polygon(b['ring']); k = Kit(); b['done'] = True
        if cafe.contains(o.centroid) and o.area < 560 and i != 41: b['done'] = False; continue
        name = '동네 가게'; near = o.buffer(6); ground = prep(clear.intersection(near).difference(solid.intersection(near).difference(o.buffer(.1)).buffer(1.0)))
        if i == 41: ribbed(k, o); name = '검은 물결집'
        elif i == 136: crescent(k, o, town, ground); name = '하얀 초승달집'
        elif i == 98: _, r = mass(k, o, None, Z, ['shop', 'ribbon', 'office', 'blank'], 'grey-panel', 4.4, top='teal-roof'); k.cap(offset(ring_of(o), -.6), Z + 17.75, 'teal-roof'); trade(k, r, 4.4, 4, town, ground, 98, 3); name = '초록지붕 상가'
        elif i == 19: mass(k, o, None, Z, ['blank', 'slits'], 'grey-panel', 5.0); name = '변전소'
        elif (b['floors'] or 0) in (9, 10): office(k, o, b, rng, i, town, ground); name = '카페거리 뒤 상가'
        else: low(k, o, b, rng, i, town, ground)
        k.bake(f'bldg-{i:03d}-{name}')
