"""초록타워, 문화홀 and the brick civic row round the grid-paved plaza."""
import math
from random import Random
import numpy as np
import fronts
import gates
from shapely.geometry import Point, Polygon, box
from blocks import canopy, edges, garden, mass, outer, poster, ring_of
from mall import glazing
from mass import Frame, panel, plant
from shapes import Kit, ccw
from lettering import letters
from skins import beam
from town import CITY

Z = CITY + .17
# Plan of the slab at four heights; the corners drift, so each side breaks into folded glass triangles.
TOWER = [(0, [(-253, 167.5), (-230.5, 166.5), (-229.5, 186), (-252.5, 188)]), (38, [(-251.2, 169), (-231.6, 165.2), (-230.6, 187.4), (-253.6, 186.4)]),
         (74, [(-253, 167), (-229.8, 167.4), (-231.8, 185.6), (-251.6, 188)]), (100, [(-251.6, 168), (-231, 166), (-230.4, 187), (-252.6, 186.6)]), (106, [(-251.6, 168), (-231, 166), (-230.4, 187), (-252.6, 186.6)])]


def on_tower(side, u, z, out=0):
    """Point on a folded side: u 0..1 along it, z above the street."""
    i = max(j for j in range(len(TOWER) - 1) if TOWER[j][0] <= z + 1e-6); (z0, a), (z1, b) = TOWER[i], TOWER[i + 1]; v = (z - z0) / (z1 - z0); s = (side + 1) % 4
    p, q, r, t = a[side], a[s], b[s], b[side]                      # split along p-r, like the faces
    if u >= v: x = [p[n] + (q[n] - p[n]) * u + (r[n] - q[n]) * v for n in (0, 1)]
    else: x = [p[n] + (t[n] - p[n]) * v + (r[n] - t[n]) * u for n in (0, 1)]
    dx, dy = q[0] - p[0], q[1] - p[1]; long = math.hypot(dx, dy); return x[0] + dy / long * out, x[1] - dx / long * out, Z + z


def crown_and_foot(k):
    """Lookout boxes that hang out of the glass, a lit rim and rail round the sky garden, and the way in from the park."""
    for z in (100.1, 105.9):
        for s in range(4): beam(k, on_tower(s, 0, z, .34), on_tower(s, 1, z, .34), .2, .3, 'glow-white' if z > 105 else 'pearl')
    for s, u, z in ((1, .5, 84), (2, .3, 60), (3, .6, 84), (0, .5, 92)):
        a, b = on_tower(s, u - .17, z, .1), on_tower(s, u + .17, z, .1); f = Frame(a[:2], b[:2]); L = f.long; k.prism(f.rect(0, L, -2.6, 1.6), Z + z - .35, Z + z, 'pearl', 'timber'); k.cap(f.rect(0, L, -2.6, 1.6), Z + z - .35, 'pearl', False); k.prism(f.rect(-.1, L + .1, -2.7, 1.6), Z + z + 3.3, Z + z + 3.6, 'pearl', 'lawn'); k.cap(f.rect(-.1, L + .1, -2.7, 1.6), Z + z + 3.3, 'pearl', False)
        k.walls(f.rect(.05, L - .05, -2.55, 1.6), Z + z, Z + z + 3.3, 'glass-sky'); fronts.block(k, f, .1, L - .1, Z + z - .4, Z + z - .34, 2.3, 2.6, 'glow-mint')
        for i in range(5): fronts.block(k, f, L * i / 4 - .05, L * i / 4 + .05, Z + z, Z + z + 3.3, 2.52, 2.64, 'pearl')
        fronts.block(k, f, 0, L, Z + z + 1.05, Z + z + 1.12, 2.55, 2.66, 'steel')
        for e in (-.13, 0, .13): beam(k, (*f.at(L * (.5 + e / .34), -2.3), Z + z - .3), on_tower(s, u + e, z - 3.6, -.05), .26, .34, 'pearl')     # struts that carry the box back into the frame
    f = Frame(TOWER[0][1][2], TOWER[0][1][3]); gates.portal(k, f, f.long / 2, Z, '초록타워 전망대', 13, 8.4, 3.0, 3, 'deep-roof')
    for s in range(4): p = [on_tower(s, u, 8.8, .3) for u in (0, 1)]; beam(k, *p, .5, .5, 'pearl'); q = [on_tower(s, u, 8.45, .5) for u in (0, 1)]; beam(k, *q, .08, .08, 'glow-warm')


def slats(k, f, u0, u1, z0, z1, rng, mat='timber', gap=.55):
    """Vertical battens of uneven length that break up a windowless wall."""
    for u in np.arange(u0, u1, gap): a, b = z0 + rng.uniform(0, .22) * (z1 - z0), z1 - rng.uniform(0, .3) * (z1 - z0); fronts.block(k, f, u, u + .16, a, b, 0, .24, mat)


def tower():
    k = Kit(); k.walls(TOWER[0][1], Z - 2.5, Z, 'granite-dark')
    for (z0, a), (z1, b) in zip(TOWER, TOWER[1:]):
        for i in range(4):
            j = (i + 1) % 4; m = 'glass-green' if z1 < 106 else 'glass-mint'
            k.face([(*a[i], Z + z0), (*a[j], Z + z0), (*b[j], Z + z1)], m); k.face([(*a[i], Z + z0), (*b[j], Z + z1), (*b[i], Z + z1)], m)
    k.cap(TOWER[3][1], Z + 100.2, 'timber'); k.cap([(x * .9 - 24.1, y * .9 + 17.7) for x, y in TOWER[3][1]], Z + 100.6, 'lawn')
    cuts = lambda s, z: sorted({0, .25, .5, .75, 1} | {min(1, max(0, (z - a) / (b - a))) for (a, _), (b, _) in zip(TOWER, TOWER[1:]) if a <= z < b})
    for s in range(4):
        for z in np.arange(4, 105.9, 4):
            c = cuts(s, z)
            for u, v in zip(c, c[1:]): beam(k, on_tower(s, u, z, .04), on_tower(s, v, z, .04), .2, .34, 'frame')
        for u in np.arange(0, 1.01, 1 / 7):
            zs = sorted({t for t, _ in TOWER} | {a + (b - a) * u for (a, _), (b, _) in zip(TOWER, TOWER[1:])})
            for a, b in zip(zs, zs[1:]): beam(k, on_tower(s, u, a, .1), on_tower(s, u, b, .1), .16 if 0 < u < .99 else .4, .2, 'steel')
    for s, (u0, z0), (u1, z1) in ((0, (0, 44), (1, 78)), (1, (0, 78), (1, 98)), (2, (0, 36), (1, 70)), (3, (0, 70), (1, 92))):        # the white diagonal band
        for i in range(12):
            t, v = i / 12, (i + 1) / 12; p = lambda q, d, o: on_tower(s, u0 + (u1 - u0) * q, z0 + (z1 - z0) * q + d, o)
            k.face([p(t, -1.7, .42), p(v, -1.7, .42), p(v, 1.7, .42), p(t, 1.7, .42)], 'pearl')
            for d in (-1.75, 1.75): beam(k, p(t, d, .36), p(v, d, .36), .18, .16, 'glow-white')
    for i in range(9): a = i * 2.4; k.drum(-241.5 + 6 * math.cos(a), 177 + 5.5 * math.sin(a), Z + 100.5, 1.3, .8, 1.8, 'hedge', 8)
    for x, h in ((-246, 13), (-239, 9)): k.drum(x, 180, Z + 100.4, .18, .06, h, 'steel', 6); k.drum(x, 180, Z + 100.4 + h, .16, .16, .3, 'glow-warm', 6)
    crown_and_foot(k)
    letters(k, '초록타워', *on_tower(1, .5, 14.5, -.35)[:2], Z + 13.4, 2.4, 'glow-white', 0, .5)
    o = Polygon([(-274.9, 165), (-253.8, 167.2), (-253.4, 188), (-274.9, 188.5)]); mass(k, o, None, Z, ['deep-green'] * 3, 'grey-panel', 4.2, top='pearl')
    o = Polygon([(-229, 168.5), (-200, 174.5), (-200, 179.5), (-228.6, 185.5)]); z, r = mass(k, o, None, Z, ['deep-green'] * 3, 'grey-panel', 4.0, top='pearl')
    k.bake('bldg-021-초록타워 전망대')


def screen(k, f, u, z, w, h, text='꾸익 음악회'):
    """Big lit screen on the hall wall facing the plaza: tonight's concert as notes over a row of dancing bars."""
    a = u - w / 2; fronts.block(k, f, a - .3, a + w + .3, z - .3, z + h + .3, 0, .5, 'frame'); fronts.pane(k, f, a, a + w, z, z + h, .52, 'solar'); fronts.block(k, f, a - .3, a + w + .3, z - .42, z - .3, 0, .7, 'steel'); n = 26
    for i in range(n): x = a + .4 + (w - .8) * i / n; t = .5 + 1.9 * abs(math.sin(i * .55) * math.cos(i * .21 + .4)); fronts.pane(k, f, x, x + .3, z + .4, z + .4 + t, .54, ('glow-mint', 'glow-warm', 'glow-white')[i // 3 % 3])
    fronts.word(k, f, u, z + h * .62, 1.25, text, 'glow-warm', .55)
    for x, y in ((a + 1.6, .52), (a + w - 1.9, .5), (a + 3.2, .43), (a + w - 3.6, .42)): c = z + h * y; fronts.pane(k, f, x + .2, x + .28, c, c + .75, .55, 'glow-white'); fronts.pane(k, f, x - .12, x + .28, c - .12, c + .14, .56, 'glow-white'); fronts.pane(k, f, x + .28, x + .5, c + .55, c + .75, .55, 'glow-white')


def wave(k, f):
    """Media wall: slim light bars fixed to the glass, their length running in a wave along the plaza."""
    for i in range(int(f.long / .7)): t = math.sin(i * .33) + .6 * math.sin(i * .14 + 1); fronts.block(k, f, .35 + i * .7, .47 + i * .7, Z + 6.6 + t * .9, Z + 9.2 + t * 1.3, 0, .22, ('glow-mint', 'glow-white', 'glow-warm')[(i // 5) % 3])


def hall(rows):
    """Concert hall: pale stone box, stepped roof, mint glass link and a fin-shaped glass canopy to the plaza."""
    k, o = Kit(), Polygon(rows[20]['ring']); x0, y0, x1, y1 = o.bounds
    low, r = mass(k, o, None, Z, ['shop', 'blank', 'blank', 'ribbon'], 'cream', 4.5, top='pearl')
    stage = Polygon([(x0 + 6, y1 - 34), (x0 + 40, y1 - 34), (x0 + 40, y1 - 5), (x0 + 6, y1 - 5)]); mass(k, stage, None, low, ['blank'] * 2, 'grey-panel', 4.4, top='pearl', foot=None); garden(k, [(x0 + 4, y0 + 4), (x1 - 4, y0 + 4), (x1 - 4, y0 + 34), (x0 + 4, y0 + 34)], low + .05, 5)
    for f in edges(r):
        if f.long > 40 and f.t[0] > .9: glazing(k, f, 5, f.long - 5, Z + .3, Z + 13.6, 'glass-mint', 2.4, 4.4)
    rng = Random(20); gates.dress(k, o, Z, [(r, 4.5, low)], rng, [((-230.2, 100), 13, 7.6, 4, '문화홀'), ((-259, 85.2), 12, 7.6, 3, '문화홀 공연장')], 'pearl', None, lambda f: not (f.long > 40 and f.t[0] > .9), 'timber')
    for f in edges(r):
        if f.long < 25 or f.t[0] > .9: continue
        for u in np.arange(3, f.long - 8, 13):
            if f.t[1] < .9 or not 30 < u + 7 < 45: slats(k, f, u, u + 7.5, Z + 5.4, Z + 13.2, rng)
        if f.t[1] > .9: screen(k, f, 31, Z + 5.5, 13, 7.3)
        if f.t[1] > .9: [poster(k, f, u, Z + 5.6, 3.4, 6.2, i, .4) for i, u in enumerate((49, 62))]
    f = Frame((x0 + 40, y1 - 34), (x0 + 40, y1 - 5)); screen(k, f, f.long / 2, low + .9, 15, 6.4, '오늘의 공연')
    link = Polygon(rows[22]['ring']).difference(o.buffer(.02)); mass(k, link, None, Z, ['mint-wall'] * 3, 'grey-panel', 4.2, top='pearl'); [wave(k, f) for f in edges(ring_of(link)) if f.long > 9 and o.exterior.distance(Point(f.at(f.long / 2, 0))) > .5]
    k.bake('bldg-020-문화홀')
    k = Kit(); fin = [(-232, 99.5), (-216, 90), (-196.5, 82.5), (-193.8, 86.2), (-200, 91), (-216, 108), (-232, 112)]; top = lambda i: Z + (13, 12, 9, 9, 11, 13.6, 14.5)[i]
    c = (sum(p[0] for p in fin) / 7, sum(p[1] for p in fin) / 7, Z + 13.6)
    for i in range(7):
        p, q = fin[i], fin[(i + 1) % 7]; t = [(*p, top(i)), (*q, top((i + 1) % 7)), c]; k.face(t, 'glass-mint'); k.face(t[::-1], 'glass-mint'); beam(k, t[0], t[1], .3, .5, 'pearl'); beam(k, t[0], (c[0], c[1], c[2] - .1), .14, .3, 'pearl')
    for i in (1, 2, 4, 5): k.drum(fin[i][0] * .94 + c[0] * .06, fin[i][1] * .94 + c[1] * .06, CITY - .5, .3, .22, top(i) - CITY + .4, 'pearl', 10)
    k.bake('road-canopy')


def civic(rows):
    """Brick gallery and pool hall, glass links, and the long civic centre whose south side is mint glass."""
    k = Kit(); left = Polygon(rows[26]['ring']); right = Polygon(rows[27]['ring']); room = lambda f: ['blank'] * 4 if not outer(f, left) else None
    z, r = mass(k, left, None, Z, ['shop', 'pane', 'pane', 'blank'], 'terracotta', 4.1, top='cream'); garden(k, r, z, 8)
    z, r = mass(k, right, None, Z, ['shop', 'pane', 'blank', 'pane'], 'terracotta', 4.1, top='cream'); f = Frame(r[0], r[1])
    canopy(k, Frame((right.bounds[0] + 3, right.bounds[1] + 4), (right.bounds[2] - 3, right.bounds[1] + 4)), 0, right.bounds[2] - right.bounds[0] - 6, 0, 9, z + .1, 2.4)
    gates.dress(k, left, Z, [(ring_of(left), 4.1, Z + 16.4)], Random(26), [((-158, 129.4), 9, 6.4, 2, '갤러리')], 'cream', 'granite-dark', stone='cream'); gates.dress(k, right, Z, [(r, 4.1, z)], Random(27), [((-117, 129), 11, 7.4, 3, '아르피아 수영장')], 'cream', 'granite-dark', stone='cream')
    gap = box(left.bounds[2] - 5, 133.5, right.bounds[0] + 5, 156).difference(left.buffer(.02)).difference(right.buffer(.02)); mass(k, gap, None, Z, ['mint-wall'] * 3, 'grey-panel', 4.1, top='pearl')
    k.bake('bldg-026-아르피아 갤러리와 수영장')
    k, o = Kit(), Polygon(rows[28]['ring']); side = lambda f: ['mint-wall'] * 4 if f.t[0] > .9 and f.long > 20 else None
    z, r = mass(k, o, None, Z, ['pane'] * 4, 'terracotta', 4.0, top='cream', plan=side); x0, y0, x1, y1 = o.bounds
    canopy(k, Frame((x0 + 4, y0 + 4), (x1 - 9, y0 + 4)), 0, x1 - x0 - 13, 0, 12, z + .1, 2.2); gates.dress(k, o, Z, [(r, 4.0, z)], Random(28), [((-72, 139.4), 11, 7.4, 3, '주민 센터'), ((-60, 161.2), 9, 6.6, 2, '주민 센터')], 'cream', 'granite-dark', lambda f: False, 'cream'); letters(k, '주민 센터', x1 - 9, y0 - .1, Z + 16.4, 2.2, 'pearl', -math.pi / 2, .1)
    k.bake('bldg-028-주민 센터')


def culture(town):
    rows = {i: b for i, b in enumerate(town.buildings)}; tower(); hall(rows); civic(rows)
