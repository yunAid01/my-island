"""Entrance street: palace with the turquoise dome, domed bazaar, castle and its painted halls, campanile hall."""
import math
import numpy as np
from craft import column, cornice, door, flowers, pilaster, quoins, ribs, shift, skylights, slab, window
from facade import band, crown, storeys
from form import ccw, dome, gable, Kit, lathe
from fronts import back, moorish, onto_street, row, shop
from gate import gate
from mass import Frame, panel
from toys import horse
from stamp import stamp
from shops import balcony, lantern
from station import lower_street
from towers import arch, at, campanile, faces, finial, light_tree, merlons, minaret, pagoda, turret


def hall(k, ring, z, h, wall, looks=('plain',), tall=4., top=None):
    """Plain large hall with a parapet; the detail hangs in front."""
    ring = ccw([tuple(p) for p in ring]); k.walls(ring, z - 8, z, 'granite-dark'); t = storeys(k, ring, z, list(looks), tall, wall)
    if t < z + h: k.walls(ring, t, z + h, wall)
    band(k, ring, z + h - .5, .4, .3, top or 'ivory'); crown(k, ring, z + h, wall, .9); return z + h


def palace(k, park):
    """North tip of the east side: cream and pale blue panels, crenellations, one large and four small turquoise domes."""
    ring, z = park.building(150, 90); hall(k, ring, z, 7, 'ivory', ('plain',), 4.2)
    for f in faces(ccw([tuple(p) for p in ring])):
        x, y = f.at(f.long / 2, 0)
        if f.long < 4: continue
        if y > 108 and onto_street(f): moorish(k, f, z, 7.6)
        elif onto_street(f) and x > 139: row(k, f, z, 7, 3)
        elif not onto_street(f): back(k, f, z, 7)
    skylights(k, Frame((150, 60), (176, 92)), 2, 38, 3, 14, z + 7.05)
    box = ccw([(151, 126), (151, 146), (172, 156), (183, 150), (185, 137), (172, 124)]); k.prism(box, z, z + 10.5, 'cream', 'ivory'); merlons(k, box, z + 10.5, .8, .9, 'cream')
    for f in faces(box):
        n = max(1, round(f.long / 4.2)); w = f.long / n
        for i in range(n): u = (i + .5) * w; panel(k, f, u - w * .38, u + w * .38, z + .6, z + 9.8, 'sky', .05); arch(k, f, u, w * .56, z + .2, 5.2, 'glass-dark', .1, 'ivory'); arch(k, f, u, w * .34, z + 6.3, 2.6, 'glass-light', .1, 'gold')
        band(k, box, z + 5.8, .35, .18, 'gold')
    lathe(k, 167, 140, z + 10.5, [(6.6, 0), (6.6, 2.4), (7, 2.7), (6.4, 3)], ['cream', 'gold', 'gold'], 28)
    for i in range(14): a = i / 14 * math.tau; p = at((167, 140), 6.64, a); f = Frame(at(p, .5, a - math.pi / 2), at(p, .5, a + math.pi / 2)); arch(k, f, .5, .9, z + 10.9, 1.7, 'glass-dark', .03)
    finial(k, 167, 140, dome(k, 167, 140, z + 13.4, 6.4, 6.6, 'cyan', 32, 9, .06) - .2, 1.4); ribs(k, 167, 140, z + 13.4, 6.4, 6.6, 'gold', 16, .06, .07); lathe(k, 167, 140, z + 19.9, [(.9, 0), (1.1, .2), (.7, .5), (.4, .8)], 'gold', 12)
    for i in range(28): lathe(k, *at((167, 140), 6.75, i / 28 * math.tau), z + 13, [(.2, 0), (.26, .3), (0, .8)], 'ivory', 6)
    for x, y in ((153, 144), (153, 128), (173, 153), (182, 140)): lathe(k, x, y, z, [(2, 0), (2, 11.5), (2.4, 12), (2.4, 12.5), (1.9, 12.7), (1.9, 14.2)], ['cream', 'gold', 'ivory', 'ivory', 'cream'], 14); finial(k, x, y, dome(k, x, y, z + 14, 2.05, 2.4, 'cyan', 16, 6, .1) - .1, .7); ribs(k, x, y, z + 14, 2.05, 2.4, 'gold', 8, .1, .05); [arch(k, Frame(at(at((x, y), 1.92, a), .4, a - math.pi / 2), at(at((x, y), 1.92, a), .4, a + math.pi / 2)), .4, .7, z + 12.7, 1.3, 'glass-dark', .03) for a in np.arange(6) / 6 * math.tau]
    court = ccw([(152, 100), (152, 122), (190, 122), (196, 100), (176, 92)]); k.prism(court, z + 7, z + 7.95, 'ivory', 'roof'); merlons(k, court, z + 7.9, .8, .8)


def bazaar(k, park):
    """Grey-green domed hall with its minaret, then the pavilion with four slate domes on columns."""
    _, z = park.building(150, 90); minaret(k, 137, 94, z)
    q = [at((131, 78), 10.5, math.pi / 8 + i * math.pi / 4) for i in range(8)]; k.prism(q, z, z + 8.4, 'ivory'); merlons(k, q, z + 8.4, .6, .7)
    for f in faces(q): [arch(k, f, f.long * u, 1.9, z + .2, 5, 'glass-dark', .08, 'butter') for u in (.27, .73)]
    lathe(k, 131, 78, z + 8.4, [(8.6, 0), (8.6, 1.5)], 'ivory', 28); finial(k, 131, 78, dome(k, 131, 78, z + 9.9, 8.6, 5.6, 'copper', 28, 7) - .1, 1.2); ribs(k, 131, 78, z + 9.9, 8.6, 5.6, 'mint-roof', 14, 0, .08)
    for i in range(14): a = (i + .5) / 14 * math.tau; p = at((131, 78), 8.45, a); g = Frame(at(p, .6, a - math.pi / 2), at(p, .6, a + math.pi / 2)); slab(k, g, .1, 1.1, z + 9.9, z + 11, .15, 'ivory', -.9); arch(k, g, .6, .7, z + 9.95, .95, 'glass-dark', .17, 'gold')
    for f in faces(q):
        slab(k, f, 0, f.long, z + 5.7, z + 5.95, .22, 'butter'); cornice(k, f, 0, f.long, z + 7.9, 'ivory', .5, .5, 'copper'); [pilaster(k, f, u, z, z + 7.8, 'butter', .4, .2) for u in (.25, f.long / 2, f.long - .25)]
        if f.long > 6 and onto_street(f): door(k, shift(f, .08), f.long * .27, z + .1, 2, 'copper', 'gold', False); lantern(k, shift(f, .2), f.long / 2, z + 3.2)
    k.box(118, 74, z, 6, 5, 6.6, 'ivory', .5); arch(k, Frame((116.4, 77.4), (113.7, 73)), 2.6, 3, z, 5.6, 'gold', .1, 'butter')
    for x, y, r in ((104, 50, 6.4), (90, 41, 5.4), (108, 38, 4.4), (118, 58, 4.6)):
        lathe(k, x, y, z, [(r + .8, 0), (r + .8, .5), (0, .51)], 'granite', 20); lathe(k, x, y, z, [(r - 1, 0), (r - 1, 7.6)], 'butter', 16)
        for i in range(10): a = i / 10 * math.tau; lathe(k, *at((x, y), r, a), z + .4, [(.38, 0), (.3, .4), (.26, 6), (.42, 6.4)], 'ivory', 8)
        lathe(k, x, y, z + 6.9, [(r + .7, 0), (r + .9, .5), (r + .9, 1), (r * .8, 1.3), (r * .78, 2.4)], 'ivory', 20); t = dome(k, x, y, z + 9.2, r * .8, r * .62, 'slate-roof', 20, 6); lathe(k, x, y, t - .2, [(.8, 0), (.8, 1), (1, 1.2)], 'ivory', 10); finial(k, x, y, dome(k, x, y, t + .9, .85, .7, 'slate-roof', 10, 3) - .1, .5); ribs(k, x, y, z + 9.2, r * .8, r * .62, 'copper', 10, 0, .06)
        for i in range(10):
            a = (i + .5) / 10 * math.tau; p = at((x, y), r - .98, a); g = Frame(at(p, 1, a - math.pi / 2), at(p, 1, a + math.pi / 2))
            if i % 3 == 0: door(k, g, 1, z + .52, 1, 'wine', 'ivory', True, False)
            else: window(k, g, 1, z + 1.5, .95, 2.4, 'ivory', 'glass-light', None, None, 'flat', (1, 3))
            p = at((x, y), r, i / 10 * math.tau); lathe(k, *p, z + 6.3, [(.3, 0), (.52, .25), (.52, .6)], 'gold', 8)


def castle(k, park):
    """Grey fairy castle standing in front of the hall whose wall carries a painted hill town."""
    ring, z = park.building(80, 130); hall(k, ring, z, 11, 'blush', ('plain',))
    for g in faces(ccw([tuple(p) for p in ring])):
        x, y = g.at(g.long / 2, 0)
        if not onto_street(g): back(k, g, z, 11); continue
        if g.long < 5: continue
        if y < 98: row(k, g, z, 4, 5, ((g.long * .565, g.long),), 0, shop); town(k, g, z + 5, 5.8, g.long * .53, 4); [arch(k, g, g.long * .56, 1.2, z + e, 2, 'glass-light', .06, 'ivory') for e in (4.8, 7.8)]
        elif x > 100: row(k, g, z, 11, int(x), (), int(y) % 5)
    skylights(k, Frame((66, 72), (98, 88)), 2, 30, 3, 20, z + 11.05); skylights(k, Frame((68, 152), (102, 152)), 1, 34, 4, 46, z + 11.05, (3, 2), (8, 9))
    f = Frame((52, 69), (124, 104))
    tall = ccw([(66, 108), (100, 108), (106, 150), (66, 150)]); hall(k, tall, z, 25, 'cream'); merlons(k, tall, z + 25.9, 1.6, 1.5, 'cream')
    town(k, Frame((66, 107.99), (100, 107.99)), z + 11.2, 13, 34, 5); town(k, Frame((100.01, 108), (106.01, 150)), z + 11.2, 13, 42, 6)
    for u, v, r, h in ((40, -4, 2.2, 13), (52, -7.5, 1.9, 11), (65, -3.2, 2.4, 15), (75, -1, 1.8, 12), (46, -1, 1.7, 15), (60, 0, 2.2, 18)): turret(k, *f.at(u, v), z, r, h)
    for u0, u1, h in ((40, 52, 8.4), (52, 66, 9.4), (66, 76, 8.4)):
        r = f.rect(u0, u1, {40: -5.4, 52: -6.4, 66: -3.2}[u0], 1); k.prism(r, z - 1, z + h, 'stone'); merlons(k, r, z + h, .7, .8, 'stone'); g = Frame(r[0], r[1]); gable(k, f, u0 + 2, u1 - 2, -4, 1, z + h, 4.4, 'slate-roof', 'stone', .2); quoins(k, g, 0, z, z + h, 'stone-dark', 1); quoins(k, g, g.long, z, z + h, 'stone-dark', -1); cornice(k, g, 0, g.long, z + h - .3, 'stone', .35, .7, 'stone-dark'); slab(k, g, 0, g.long, z + 5.1, z + 5.35, .16, 'stone-dark')
        door(k, shift(g, .08), g.long / 2, z + .1, 2, 'royal', 'gold', False); [lantern(k, g, g.long / 2 + s * 1.7, z + 3.3) for s in (-1, 1)]
        if u0 == 52: balcony(k, g, g.long / 2 - 2, g.long / 2 + 2, z + 5.7, 1, 'gold', 'stone', 'rose-red')
        for i in range(3): arch(k, g, g.long * (i + .5) / 3, 2.3, z, 4.6, 'glass-dark' if i != 1 else 'royal', .1, 'sky'); arch(k, g, g.long * (i + .5) / 3, 1, z + 5.8, 2, 'glass-light', .1, 'ivory')
    c = Frame((122, 118), (126.5, 138)); r = c.rect(0, 20.5, -.5, 9); k.prism(r, z - 1, z + 5.6, 'wine', 'roof-dark'); [panel(k, Frame(r[0], r[1]), a, b, z + .3, z + 4.4, 'glass-dark', .1) for a, b in ((1, 9), (11.5, 19.5))]; panel(k, Frame(r[0], r[1]), 9, 11.5, z + 3.2, z + 4.4, 'glass-dark', .1); k.box(*c.at(10, -1.4), z + 4.6, 21, 2.4, .35, 'timber-dark', c.turn)      # modern dark-red cafe
    g = Frame(r[0], r[1]); door(k, shift(g, .1), g.long / 2, z + .3, 2, 'timber-dark', 'frame', True); [slab(k, g, u - .05, u + .05, z + .3, z + 4.4, .22, 'frame', under=False) for u in np.arange(1, 20, 1.55) if abs(u - g.long / 2) > 1.3]; slab(k, g, 1, 19.5, z + 3.1, z + 3.2, .22, 'frame')
    for u in (1.2, 7, 13.2, 19.2): column(k, *g.at(u, -2.3), z - .3, 4.95, .11, 'timber-dark', 8)
    for u in (4, 16.5): flowers(k, shift(g, .15), u - 2.2, u + 2.2, z + .35, 'bloom-orange')


def town(k, f, z, h, wide, rows):
    """Painted mural as thin relief: green hill, little red-roofed houses, a fort on top."""
    from random import Random
    rng = Random(5); p = lambda u, w, o=.06: (*f.at(u, -o), z + w); n = 10
    for i in range(n): a, b = wide * i / n, wide * (i + 1) / n; g = lambda u: h * (.45 + .2 * math.sin(u * .21 + 1)); k.face([p(a, 0), p(b, 0), p(b, g(b)), p(a, g(a))], 'hedge-light')
    for r in range(rows):
        u = rng.uniform(0, 1.5)
        while u < wide - 3.4:
            w, t, y = rng.uniform(2, 3.4), rng.uniform(1, 1.9), h * r / rows * .82 + rng.uniform(0, .5); o = .13 - r * .01
            k.face([p(u, y, o), p(u + w, y, o), p(u + w, y + t, o), p(u, y + t, o)], rng.choice(('cream', 'blush', 'butter'))); k.face([p(u - .2, y + t, o), p(u + w + .2, y + t, o), p(u + w - .5, y + t + .8, o), p(u + .5, y + t + .8, o)], 'terracotta')
            k.face([p(u + w * .4, y + .4, o + .03), p(u + w * .6, y + .4, o + .03), p(u + w * .6, y + .95, o + .03), p(u + w * .4, y + .95, o + .03)], 'glass-dark'); u += w + rng.uniform(.2, 1.6)


def campanile_hall(k, park):
    ring, z = park.building(140, 190); hall(k, ring, z, 7.6, 'cream', ('plain',), 4.4)
    for g in faces(ccw([tuple(p) for p in ring])):
        if g.long < 5: continue
        if onto_street(g) and g.at(g.long / 2, 0)[1] < 192: row(k, g, z, 7, int(g.a[0]), (), 2)
        else: back(k, g, z, 7.6)
    skylights(k, Frame((122, 168), (150, 178)), 2, 28, 3, 34, z + 7.65); campanile(k, 154, 175, z, .32)
    c = (166, 200); q = [at(c, 8.4, math.pi / 8 + i * math.pi / 4) for i in range(8)]; k.walls(q, z - 1, z, 'granite'); storeys(k, q, z, ['brickarch', 'sash'], 4, 'brick-red'); band(k, q, z + 3.9, .4, .25, 'ivory'); band(k, q, z + 8, .6, .5, 'butter')
    lathe(k, *c, z + 8.5, [(8.9, 0), (7.6, 2), (5, 3.7), (2, 4.6), (2, 5.6), (0, 6.6)], ['slate-roof'] * 3 + ['ivory', 'slate-roof'], 8, math.pi / 8)
    for a, b in (((158.5, 189), (156, 179)), ((166, 218), (172, 210))): f = Frame(a, b); w = f.long; k.walls(f.rect(0, w, 0, 9), z - 1, z + 6, 'brick-red'); gable(k, f, 0, w, 0, 9, z + 6, 3.2, 'slate-roof', 'butter', .5, 'v'); [arch(k, f, w * u, 1.8, z + .3, 4.2, 'sky', .08, 'ivory') for u in (.27, .73)]; k.box(*f.at(w / 2, .5), z + 5.6, 1.6, 1.3, 3.75, 'ivory', f.turn); stamp(k, horse, *f.at(w / 2, .5), z + 9.33, f.turn, 1.1)          # bronze horses over the arcaded restaurant


def street(park):
    for name, draw in (('gate', gate), ('palace', palace), ('bazaar', bazaar), ('castle', castle), ('campanile', campanile_hall), ('station', lower_street)): k = Kit(); draw(k, park); k.bake('place-street-' + name)
    k = Kit(); light_tree(k, 0, 0, 0); park.put(k.bake('place-light-tree'), 104, 77, None, 0, .76); k = Kit(); pagoda(k, 143.5, 122, park.land.at(143, 122)); k.bake('place-onion-tower')
