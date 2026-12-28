"""Street furniture of the café lane, after the real 보정동 street: cup monument, log signpost, timber arches, painted boards, turf strips, flower pots."""
import math
from random import Random
import fronts
from mass import Frame
from shapely.geometry import Point, box
from shapes import Kit
from lettering import letters
from skins import beam, slab
from town import CITY

Z = CITY + .17


def disc(k, f, u, z, r, out, mat, n=16, tall=1):
    """Flat painted circle on a wall line."""
    ring = [(*f.at(u + r * math.cos(t), -out), z + r * tall * math.sin(t)) for t in (i * math.tau / n for i in range(n))]; k.face(ring, mat)


def cup(k, x, y):
    """Monument at the way in: a cage of stones on a plinth, a pot spout and a coffee cup standing half out of it, facing the main road."""
    f, rng = Frame((x + 2.4, y), (x - 2.4, y)), Random(7); k.box(x, y - .5, CITY - .4, 6.4, 2.6, .92, 'granite'); base = CITY + .52; k.box(x, y - .55, base, 4.7, .8, 4.7, 'granite-dark')
    for face in (f, Frame((x - 2.4, y - 1.1), (x + 2.4, y - 1.1))):
        for j in range(13):
            u = .1
            while u < 4.5: w = min(4.72 - u, rng.uniform(.26, .5)); fronts.block(k, face, u, u + w - .03, base + .06 + j * .35, base + .37 + j * .35, 0, rng.uniform(.05, .14), rng.choice(('rock', 'granite-dark', 'stone', 'granite', 'stone-dark'))); u += w
    for a, b, z0, z1 in ((-.02, .16, 0, 4.8), (4.64, 4.82, 0, 4.8), (0, 4.8, 4.66, 4.84), (0, 4.8, 0, .12)): fronts.block(k, f, a, b, base + z0, base + z1, 0, .2, 'timber')
    c = (x, y + .25); k.drum(*c, base, .22, .22, .62, 'granite', 12); k.drum(*c, base + .62, .7, 1.05, .1, 'pearl', 24); k.drum(*c, base + .72, .42, .95, .85, 'white', 24); k.drum(*c, base + 1.5, .84, .84, .09, 'tile-brown', 24)
    ring = [(c[0] - .8 - .42 * math.sin(t), c[1] + .1, base + 1.14 + .3 * math.cos(t)) for t in (math.pi * i / 8 for i in range(9))]; [beam(k, a, b, .12, .12, 'white') for a, b in zip(ring, ring[1:])]
    k.drum(*c, base + 1.55, .07, .05, 1.6, 'tile-brown', 8); neck = [(c[0] + 1.35 - 1.35 * math.sin(t), c[1] - .02, base + 2.3 + .98 * math.sin(t) + .5 * (1 - math.cos(t))) for t in (math.pi / 2 * i / 8 for i in range(9))]
    for i, (a, b) in enumerate(zip(neck, neck[1:])): beam(k, a, b, .42 - i * .03, .42 - i * .03, 'steel')
    fronts.word(k, f, 2.4, CITY + .1, .34, '카페거리', 'maroon-dark', 1.02, .02)


def signpost(k, x, y, names):
    """Log post bound with rope: cross log with the street's name on it, a hanging lantern and a ladder of name boards."""
    k.drum(x, y, CITY - .4, .2, .16, 4.3, 'timber', 12); [k.drum(x, y, CITY + h, .22, .22, .16, 'sand', 12) for h in (.5, 2.0, 3.0, 3.42)]; k.drum(x, y, CITY + 3.9, .3, .1, .24, 'timber', 12)
    beam(k, (x - 1.7, y, CITY + 3.3), (x + 1.7, y, CITY + 3.3), .16, .16, 'timber'); [letters(k, '카페거리', x + .95, y + s * .02, CITY + 3.4, .34, 'awning-red', s * math.pi / 2, .03) for s in (-1, 1)]
    k.box(x - 1.45, y, CITY + 2.98, .03, .03, .26, 'frame'); k.drum(x - 1.45, y, CITY + 2.88, .26, .05, .14, 'frame', 6); k.drum(x - 1.45, y, CITY + 2.5, .13, .2, .38, 'glow-warm', 6); k.drum(x - 1.45, y, CITY + 2.44, .1, .15, .06, 'frame', 6)
    for e in (.4, 1.5): k.box(x + e, y, CITY + 1.92, .025, .025, 1.34, 'frame')
    for i, name in enumerate(names):
        z = CITY + 2.74 - i * .38; k.box(x + .95, y, z, 1.4, .08, .3, ('awning-cream', 'cloth-c', 'art-c')[i % 3]); [letters(k, name, x + .95, y + s * .045, z + .06, .18, 'maroon-dark', s * math.pi / 2, .01) for s in (-1, 1)]


def painting(k, x, y, kind):
    """Standing board with a hand-painted animal among flowers, on two feet and with pots beside it."""
    coat, inner, cloth = (('tile-pink', 'awning-cream', 'pearl'), ('tile-orange', 'cream', 'art-a'), ('awning-cream', 'tile-pink', 'awning-green'))[kind % 3]; k.box(x, y, CITY + .12, 1.5, .1, 2.0, 'solar'); [k.box(x + e, y, CITY - .1, .12, .7, .26, 'timber') for e in (-.55, .55)]
    for f in (Frame((x + .75, y + .05), (x - .75, y + .05)), Frame((x - .75, y - .05), (x + .75, y - .05))):
        z = CITY + .12; disc(k, f, .75, z + .5, .36, .012, cloth, tall=1.1); disc(k, f, .75, z + 1.2, .4, .02, coat)
        for s in (-1, 1): u = .75 + s * .26; k.face([(*f.at(u + e, -.016), z + h) for e, h in ((-.14, 1.46), (.14, 1.46), (s * .1, 1.84))], coat); disc(k, f, .75 + s * .15, z + 1.28, .045, .028, 'letters', 10); disc(k, f, .75 + s * .25, z + 1.13, .07, .026, 'awning-red', 10)
        disc(k, f, .75, z + 1.1, .16, .024, inner, tall=.75); disc(k, f, .75, z + 1.14, .05, .032, 'maroon-dark', 10, .7)
        for i, (u, h) in enumerate(((.2, .3), (1.3, .42), (.16, 1.7), (1.33, 1.66), (.3, .9), (1.22, .95))):
            for t in range(5): disc(k, f, u + .07 * math.cos(t * 1.257), z + h + .07 * math.sin(t * 1.257), .05, .012, ('cloth-c', 'pearl', 'tile-pink')[i % 3], 8)
            disc(k, f, u, z + h, .04, .018, 'glow-warm', 8)
    for s in (-1, 1): pot(k, x + s * 1.1, y, CITY + .1, i=kind)


def stall(k, x, y):
    """Winter stall for fish-shaped buns: a cart on two wheels, a striped roof on four posts, a griddle, a lit counter and a banner."""
    f = Frame((x + 1.3, y + .7), (x - 1.3, y + .7)); z = CITY + .1; k.box(x, y, z + .38, 2.6, 1.4, .6, 'cloth-c'); k.box(x, y, z + .98, 2.8, 1.6, .07, 'timber')
    for s in (-1, 1): k.drum(x + s * .8, y + .72, z + .02, .06, .06, .4, 'frame', 8); [k.box(x + s * .8, y + e, z, .12, .5, .4, 'frame') for e in (-.45, .45)]; [k.box(x + s * 1.24, y + e * .64, z + 1.04, .06, .06, 1.34 - e * .13, 'pearl') for e in (-1, 1)]
    for i in range(6): u = x - 1.6 + i * 3.2 / 6; k.face([(u, y + 1.15, z + 2.2), (u, y - .95, z + 2.62), (u + 3.2 / 6, y - .95, z + 2.62), (u + 3.2 / 6, y + 1.15, z + 2.2)], ('awning-red', 'awning-cream')[i % 2]); k.face([(u, y + 1.15, z + 1.94), (u, y + 1.15, z + 2.2), (u + 3.2 / 6, y + 1.15, z + 2.2), (u + 3.2 / 6, y + 1.15, z + 1.94)], ('awning-red', 'awning-cream')[i % 2])
    k.face([(x - 1.6, y - .95, z + 2.6), (x + 1.6, y - .95, z + 2.6), (x + 1.6, y + 1.15, z + 2.18), (x - 1.6, y + 1.15, z + 2.18)][::-1], 'timber'); [beam(k, (x + s * 1.24, y - .7, z + 2.4), (x + s * 1.24, y + 1.1, z + 2.16), .06, .1, 'pearl') for s in (-1, 1)]; k.box(x, y - .1, z + 2.24, 1.8, .08, .05, 'glow-warm')
    fronts.block(k, f, .1, 2.5, z + .42, z + .92, 0, .05, 'awning-red'); fronts.word(k, f, 1.3, z + .53, .32, '붕어빵', 'glow-white', .06, .01); k.box(x - .5, y, z + 1.05, 1.2, .8, .16, 'frame')
    for i in range(3):
        for j in range(2): bun(k, x + .35 + i * .3, y + .15 + j * .3, z + 1.05); bun(k, x - .9 + i * .4, y - .2 + j * .36, z + 1.21)


def bun(k, x, y, z):
    """One bun: a round belly and a tail."""
    k.drum(x, y, z, .09, .06, .06, 'tile-orange', 8); k.box(x + .11, y, z, .07, .12, .045, 'tile-orange')


def pot(k, x, y, z, i=0):
    """Clay pot with a dome of autumn flowers."""
    k.drum(x, y, z - .12, .16, .23, .45, 'terracotta', 10); k.drum(x, y, z + .33, .3, .18, .22, 'hedge', 9); top = ('cloth-c', 'tile-orange', 'cloth-c', 'tile-pink')[i % 4]
    for t in range(7): k.drum(x + .19 * math.cos(t * .9) * (t > 0), y + .19 * math.sin(t * .9) * (t > 0), z + .48 + (.06 if t == 0 else 0), .1, .05, .09, top, 6)


def arch(k, y):
    """Timber arch over an end of the lane: two footed posts, a bent beam, a name board on hangers and a lamp on each post."""
    arc = [(232 + 4.15 * math.cos(t), y, CITY + 3.7 + 1.1 * math.sin(t)) for t in [math.pi * i / 12 for i in range(13)]]
    for a, b in zip(arc, arc[1:]): beam(k, a, b, .2, .26, 'timber')
    for s in (-1, 1):
        x = 232 + s * 4.15; k.box(x, y, CITY - .2, .22, .22, 3.95, 'timber'); k.box(x, y, CITY - .2, .5, .5, .75, 'brick-red'); k.box(x, y, CITY + .55, .56, .56, .08, 'granite'); k.box(x - s * .28, y, CITY + 2.86, .5, .06, .06, 'frame'); k.drum(x - s * .45, y, CITY + 2.5, .12, .16, .36, 'glow-warm', 8)
        k.box(232 + s * 1.5, y, CITY + 4.2, .05, .05, .5, 'frame'); letters(k, '카페거리', 232, y + s * .08, CITY + 3.62, .46, 'glow-white', s * math.pi / 2, .015)
    k.box(232, y, CITY + 3.5, 3.6, .14, .7, 'awning-green')


def furnish(k, walk, free):
    """Everything on and round the lane; `free` is open ground with no building or carriageway on it."""
    for y in (-263.4, -396.6): arch(k, y)
    for s in (-1, 1): slab(k, walk.intersection(box(*sorted((232 + s * 2.6, 232 + s * 4.3))[:1], -398, max(232 + s * 2.6, 232 + s * 4.3), -262)), Z, Z + .045, 'turf', 'turf')
    for i, y in enumerate(range(-266, -396, -8)):
        for s in (-1, 1):
            if walk.contains(Point(232 + s * 3.35, y).buffer(.4)): pot(k, 232 + s * 3.35, y, Z + .02, i + (s > 0))
    for i, p in enumerate(((225, -274.4), (240, -300), (225, -340), (240, -386))):
        if free.contains(Point(p).buffer(1.5)): painting(k, *p, i)
    for p, names in (((241, -258), ('별 찻집', '구름 빵집', '숲 책방')), ((224, -403), ('숲 책방', '별 찻집', '구름 빵집'))):
        if free.contains(Point(p).buffer(1.8)): signpost(k, *p, names)
    for p in ((208, -255.5), (252, -255.5)):
        if free.contains(Point(p).buffer(1.9)): stall(k, *p)
    m = Kit(); cup(m, 220, -254); m.bake('bldg-905-커피잔 조형물')
