"""꾸익 백화점: the maroon pair either side of the station, its two glass bridges, and the big store across the overpass."""
from random import Random
import numpy as np
import fronts
from gates import dress
from shapely.geometry import Point, Polygon, box
from blocks import bridge_tube, canopy, edges, garden, mass, outer, pad, poster, ring_of
from facade import Edge, band, crown
from mass import Frame, panel, plant
from shapes import Kit
from skins import beam, letters
from town import CITY


def glazing(k, f, u0, u1, z0, z1, mat='glass-dark', pitch=2.6, row=4.0):
    """Tall recessed glass with mullions, framed by reveals so it reads as a cut in the stone."""
    d = .9; p = lambda u, z, v=0: (*f.at(u, v - .04), z)
    frame = lambda a, b, q, r: k.box(*f.at((a + b) / 2, -.2), q, b - a, .5, r - q, 'maroon-dark', f.turn)
    panel(k, f, u0, u1, z0, z1, mat, .06)
    for u in np.arange(u0 + pitch, u1 - .5, pitch): k.box(*f.at(u, -.12), z0, .09, .16, z1 - z0, 'frame', f.turn)
    for z in np.arange(z0 + row, z1 - .5, row): k.box(*f.at((u0 + u1) / 2, -.12), z, u1 - u0, .16, .3, 'frame', f.turn)
    frame(u0 - .5, u0, z0, z1 + .5); frame(u1, u1 + .5, z0, z1 + .5); frame(u0, u1, z1, z1 + .5)


def roof_garden(k, z):
    """Terrace furniture among the planting: a timber pergola with vines, seats at 0.45 m, lamps."""
    f = Frame((24, 53), (84, 53))
    for u in (4, 24, 44):
        for i in range(7): k.box(*f.at(u + i * 1.3, 8), z + 2.86, .12, 5.4, .2, 'timber', f.turn)
        for v in (5.6, 10.4):
            k.box(*f.at(u + 3.9, v), z + 2.66, 8.6, .16, .2, 'timber', f.turn); [k.box(*f.at(u + e, v), z, .2, .2, 2.7, 'timber', f.turn) for e in (.1, 3.9, 7.7)]
            for i in range(4): k.drum(*f.at(u + .9 + i * 2, v), z + 2.95, .55, .3, .35, 'wall-ivy', 7)
        for v in (6.6, 9.4): k.box(*f.at(u + 3.9, v), z + .4, 5.6, .5, .06, 'timber', f.turn); [k.box(*f.at(u + e, v), z, .1, .44, .4, 'frame', f.turn) for e in (1.5, 3.9, 6.3)]
        k.drum(*f.at(u + 10, 8), z, .06, .05, 3, 'frame', 8); k.drum(*f.at(u + 10, 8), z + 3, .16, .22, .3, 'glow-warm', 10)


def store(b):
    """East block, 57 m: two north towers with a glass cut between, garden terrace, stepped south end."""
    k, o = Kit(), Polygon(b['ring']); z = CITY + .17; x0, y0, x1, y1 = o.bounds
    def part(piece, floors, tall, low=None, top=1): return mass(k, o, piece, z, ['shop'] + ['blank'] * (floors - 1 - top) + ['narrow'] * top, 'maroon', tall, low=low)
    a, ring = part(box(x0, 79, 46, y1 + 1), 12, 4.72, z + 40); c, r_c = part(box(63, 79, x1 + 1, y1 + 1), 12, 4.72, z + 40)
    mid, r_mid = part(box(46, 79, 63, y1 + 1), 10, 4.72, top=0); r = r_mid; front = max((f for f in edges(r) if outer(f, o)), key=lambda f: f.a[1])
    if front.long > 9: glazing(k, front, 1.2, front.long - 1.2, z + 5.2, z + 42)
    t, r = part(box(x0, 46, x1, 79), 9, 4.5, top=0); garden(k, r, t, 3); south, r2 = part(box(x0, 27.5, x1, 46), 11, 4.72, z + 40)
    end, r3 = part(box(x0, y0, x1, 27.5), 12, 4.72, z + 51)
    parts = [(ring, 4.72, a), (r_c, 4.72, c), (r_mid, 4.72, mid), (r, 4.5, t), (r2, 4.72, south), (r3, 4.72, end)]
    dress(k, o, z, parts, Random(34), [((55.8, -.9), 13, 8.8, 4, '꾸익 백화점'), ((54.5, 110), 12, 8.8, 3, '꾸익 백화점'), ((91.3, 63), 12, 8.2, 3, '꾸익 백화점')])
    roof_garden(k, t)
    for x in (30, 46, 62, 78): k.box(x, 36, south + .1, 9, 6, 2.4, 'grey-panel'); [k.drum(x + d, 36, south + 2.5, 1.7, 1.7, .5, 'frame', 14) for d in (-2.2, 2.2)]
    plant(k, Frame((38, 12), (60, 12)), 11, 4, end, 16, 9, 4, 'maroon-dark')
    pad(k, 55, 100, mid + .1, 6.0)
    for f in edges(ring_of(o)):
        if f.long < 9: continue
        n = f.t[1]                                    # -1 west … +1 east side, 0 = north or south
        if f.t[0] < -.9 and f.a[1] > 100 and not 44 < f.at(f.long / 2, 0)[0] < 65: poster(k, f, f.long * .5, z + 17, 9, 15, int(f.a[0]))
        if n > .9 and f.long > 40:                    # main road front: tall glass, picture, entrance
            for u in (f.long * .28, f.long * .72): glazing(k, f, u - 6, u + 6, z + 5.2, z + 33)
        if f.t[0] > .9 and f.a[1] < 8 and f.long > 15: glazing(k, f, f.long / 2 - 5, f.long / 2 + 5, z + 5.2, z + 40); poster(k, f, 5, z + 18, 7, 13, int(f.a[0] / 9))
        k.box(*f.at(f.long / 2, -1.2), z + 4.55, f.long - .6, 2.4, .32, 'pearl', f.turn); k.box(*f.at(f.long / 2, -2.36), z + 4.5, f.long - 1, .08, .1, 'glow-warm', f.turn)
    west = Frame((18, 114), (18, 27.5)); letters(k, '꾸익 백화점', 91.6, 97, z + 46, 4.6, 'pearl', 0, .15); n = max((f for f in edges(ring_of(o)) if f.t[0] < -.9 and f.at(f.long / 2, 0)[0] < 47), key=lambda f: f.long); letters(k, '꾸익 백화점', *n.at(n.long / 2, -.1), z + 46, 3.0, 'pearl', np.pi / 2, .15)
    k.bake('bldg-034-꾸익 백화점')


def parking(b):
    """West block, 39 m: white louvred car decks to the west, stone corners, solar roof over the top deck."""
    k, o = Kit(), Polygon(b['ring']); z = CITY + .17; x0, y0, x1, y1 = o.bounds
    def side(f): return ['shop'] + ['louvre'] * 9 if f.t[1] < -.9 else ['shop'] + ['blank'] * 8 + ['narrow'] if abs(f.t[0]) > .9 else None
    roof, r = mass(k, o, box(x0, y0, x1, 80), z, ['shop'] + ['blank'] * 9, 'maroon', 3.55, plan=side)
    high, r_high = mass(k, o, box(x0, 80, x1, y1), z, ['shop'] + ['blank'] * 9 + ['narrow'], 'maroon', 3.62, low=roof)
    dress(k, o, z, [(r, 3.55, roof), (r_high, 3.62, high)], Random(29), [((-52, -31.6), 12, 7.6, 3, '꾸익 백화점 서관')]); car_front(k, max((f for f in edges(ring_of(o)) if f.t[1] < -.9), key=lambda f: f.long), z)
    front = Frame((x0, y0), (x1, y0)); glazing(k, front, 17, 27, z + 10, z + 30); poster(k, front, 8.5, z + 13, 8, 14, 1); poster(k, front, 35, z + 13, 8, 14, 3)
    south = Frame((x0, y0), (x1, y0)); band(k, [(x0 + .02, y0 + .02), (x1 - .02, y0 + .02), (x1 - .02, 79.9), (x0 + .02, 79.9)], roof - .1, .4, .35, 'pearl')
    f = Frame((x0 + 2, y0 + 3), (x0 + 2, 78))
    for i, u in enumerate(np.arange(2, 104, 13.5)):
        for v in (-14, -34): canopy(k, f, u, u + 11.5, v, v + 9, roof + .1)
        for j in range(4): k.cap(f.rect(u + 1 + j * 2.6, u + 1.12 + j * 2.6, -14, -9.2), roof + .1, 'mark-white')
    plant(k, south, 34, 22, roof, 14, 16, 5.5, 'maroon'); pad(k, -52, 88, high + .1, 5)
    for ff in edges(ring_of(o)):
        if ff.t[1] > .9 and ff.long > 40:
            for u in (30, 60, 90): glazing(k, ff, u, u + 5, z + 16, z + 31)
    k.bake('bldg-029-꾸익 백화점 서관과 주차장')


def car_front(k, f, z):
    """Western long side: planted car decks between white fins, a car gate with a barrier and the P sign, a light over each deck."""
    rng = Random(5); n = int(f.long / 9 + .45); w = f.long / n
    for i in range(n + 1): u = min(f.long - .2, max(.2, i * w)); fronts.block(k, f, u - .17, u + .17, z + 3.9, z + 35.6, 0, .75, 'pearl')
    for d in range(1, 10):
        y = z + d * 3.55
        for i in range(n):
            fronts.block(k, f, i * w + .5, (i + 1) * w - .5, y + .55, y + 1.0, .02, .5, 'granite')
            for c in range(int(w / 1.5) - 1):
                if rng.random() < .8: k.drum(*f.at(i * w + 1.2 + c * 1.5, -.28), y + .95, .42, .28, rng.uniform(.3, .6), rng.choice(('hedge', 'hedge', 'wall-ivy')), 6)
            if rng.random() < .35: fronts.block(k, f, i * w + 1, i * w + 3.4, y - .25, y + .7, .5, .56, 'wall-ivy')
    u = f.long * .42; fronts.block(k, f, u - 4.6, u + 4.6, z + 2.95, z + 3.75, 0, .9, 'deep-roof'); fronts.word(k, f, u + .8, z + 3.12, .5, '꾸익 백화점 주차장', 'glow-white', .92)
    for e in (-4.4, 0, 4.4): fronts.block(k, f, u + e - .2, u + e + .2, z - .3, z + 2.95, 0, .9, 'pearl'); fronts.block(k, f, u + e - .21, u + e + .21, z + .2, z + .9, .9, .92, 'mark-yellow')
    for e in (-2.2, 2.2): fronts.pane(k, f, u + e - 2, u + e + 2, z, z + 2.95, .04, 'void'); fronts.block(k, f, u + e - 1.9, u + e + 1.6, z + .95, z + 1.05, 1.0, 1.08, 'awning-red'); fronts.block(k, f, u + e + 1.6, u + e + 1.95, z - .2, z + 1.15, .9, 1.25, 'mark-yellow')
    k.box(*f.at(u - 5.4, -1.2), z - .3, .16, .16, 5.2, 'steel', f.turn); fronts.block(k, f, u - 6.1, u - 4.7, z + 3.6, z + 5.0, 1.1, 1.3, 'letters'); fronts.word(k, f, u - 5.4, z + 3.92, 1.0, 'P', 'glow-white', 1.32)
    k.prism(f.rect(u - 4.4, u + 4.4, -3.2, 0), CITY - .3, z + .01, 'kerb', 'asphalt')


def walkways(town):
    k = Kit(); bridge_tube(k, (-30.4, 88.5), (18.2, 95), CITY + 22.5); bridge_tube(k, (-30.4, 21.5), (18.2, 33), CITY + 22.5); k.bake('bldg-902-하늘다리')


def market(b):
    """Low wide store east of the overpass: pale panels, brown base, folded glass roof lights, roof garden."""
    k, o = Kit(), Polygon(b['ring']); z = CITY + .17; ring = ring_of(o); x0, y0, x1, y1 = o.bounds
    roof, r = mass(k, o, None, z, ['shop', 'ribbon', 'blank', 'office', 'blank'], 'grey-panel', 4.8, top='pearl')
    band(k, ring, z + 4.7, .7, .5, 'maroon'); band(k, ring, z + 18.4, .5, .3, 'glass-mint')
    inside = o.buffer(-7)
    for i in range(3):                               # the triangular glass ridges seen from the air
        a, c = (x0 + 22 + i * 26, y0 + 22), (x0 + 38 + i * 26, y1 - 28); w = 9 - i
        base = [(a[0] - w, a[1]), (a[0] + w, a[1]), (c[0], c[1])]; top = (a[0], a[1] + 14, roof + 5.5)
        if all(inside.contains(Point(p)) for p in base): k.walls(base, roof, roof + .8, 'pearl'); [k.face([(*p, roof + .8), (*q, roof + .8), top], 'glass-sky') for p, q in zip(base, base[1:] + base[:1])]
    garden(k, [(x0 + 12, y1 - 24), (x0 + 60, y1 - 24), (x0 + 60, y1 - 9), (x0 + 12, y1 - 9)], roof + .1, 9)
    f = Frame((x0 + 14, y0 + 6), (x1 - 34, y0 + 6))
    for u in np.arange(0, f.long - 12, 13): canopy(k, f, u, u + 11.5, 1, 9, roof + .1)
    dress(k, o, z, [(ring, 4.8, roof)], Random(38), [((205, 28.6), 14, 8.6, 4, '미래 장터'), ((170.3, 107), 12, 8.2, 3, '미래 장터'), ((215, 143.6), 12, 8.2, 3, '미래 장터')], 'pearl', None, stone='awning-green')
    west = next(f for f in edges(ring) if f.long > 30 and f.t[1] < -.9); letters(k, '미래 장터', west.at(0, 0)[0] - .5, (y0 + y1) / 2, z + 11.4, 4.2, 'pearl', np.pi, .15)
    k.bake('bldg-038-미래 장터')


def footbridge(town, land):
    """Covered green arch bridge along the railway, over the eight-lane road into the west block."""
    import math
    k = Kit(); a, b = (-25.5, 160), (-36, 100.4); f = Frame(a, b); z = CITY + 5.6; w = 1.75
    k.prism(f.rect(-4, f.long, -w, w), z - .9, z, 'concrete', 'paving-warm'); k.cap(f.rect(-4, f.long, -w, w), z - .9, 'concrete', False)
    for u in np.arange(0, f.long + .1, 2.0):
        pts = [(w, 1.2)] + [(w * math.cos(t), 1.9 + w * .62 * math.sin(t)) for t in np.linspace(0, math.pi, 9)] + [(-w, 1.2)]
        for p, q in zip(pts, pts[1:]): beam(k, (*f.at(u, p[0]), z + p[1]), (*f.at(u, q[0]), z + q[1]), .1, .1, 'rail-green')
        for s in (-w, w): k.box(*f.at(u, s), z, .1, .1, 1.25, 'rail-green', f.turn)
    arc = [(w * .99 * math.cos(t), 1.92 + w * .61 * math.sin(t)) for t in np.linspace(0, math.pi, 9)]
    for p, q in zip(arc, arc[1:]):
        g = [(*f.at(0, p[0]), z + p[1]), (*f.at(f.long, p[0]), z + p[1]), (*f.at(f.long, q[0]), z + q[1]), (*f.at(0, q[0]), z + q[1])]; k.face(g, 'glass-mint'); k.face(g[::-1], 'glass-mint')
    for s in (-w, w):
        for h, m, t in ((.55, 'rail-green', .9), (1.2, 'rail-green', .1)): beam(k, (*f.at(-4, s), z + h), (*f.at(f.long, s), z + h), .05 if t > .5 else .12, t, m)
        beam(k, (*f.at(0, s * 1.03), z - .3), (*f.at(f.long, s * 1.03), z - .3), .06, .12, 'glow-mint')
    for u in (3, f.long - 6, 24.5):
        x, y = f.at(u, 0)
        if not town.road.buffer(.6).contains(Point(x, y)): k.box(x, y, land.at(x, y) - 1.5, 1.2, 2.2, z - .9 - land.at(x, y) + 1.5, 'concrete', f.turn)
    n = 34; run = .31; g = Frame(f.at(-4, 0), (f.at(-4, 0)[0] + 4, f.at(-4, 0)[1] + 30))      # stair down to the park
    for i in range(n): h = z - (i + 1) * (5.45 / n); k.prism(g.rect(i * run, (i + 1) * run + .02, -w, w), h - .35, h, 'granite')
    for s in (-w, w): beam(k, (*g.at(0, s), z + 1.1), (*g.at(n * run, s), z - 5.45 + 1.1), .08, .08, 'rail-green'); beam(k, (*g.at(0, s), z - .1), (*g.at(n * run, s), z - 5.5), .16, .5, 'concrete')
    k.bake('road-footbridge')
