"""Pirate ship under a tall A-frame on the wooded slope, its boarding decks, and the crown tower ride with the swinging hammer."""
import math
import numpy as np
from form import Kit, beam, dome, lathe, tube
from mass import Frame
from towers import at, finial, square


def hull(long=17, wide=3.6):
    """Origin at the hanging axle; hull 18 m below. Bow and stern sweep up."""
    k = Kit(); low = -18.; n = 14; ribs = []
    for i in range(n + 1):
        t = i / n * 2 - 1; x = t * long / 2; w = wide / 2 * max(.12, 1 - abs(t) ** 3); up = 3.2 * abs(t) ** 2.4; keel = low + up * 1.25 + (1.2 if abs(t) > .95 else 0); rim = low + 2.5 + up
        ribs.append([(x, 0, keel), (x, w * .72, keel + .7), (x, w, rim - .6), (x, w, rim), (x, w * .84, rim), (x, w * .84, rim - 1), (x, -w * .84, rim - 1), (x, -w * .84, rim), (x, -w, rim), (x, -w, rim - .6), (x, -w * .72, keel + .7)])
    mats = ('timber-dark', 'wine', 'gold', 'timber', 'timber', 'deck', 'timber', 'timber', 'gold', 'wine', 'timber-dark')
    for a, b in zip(ribs, ribs[1:]):
        for j in range(11): k.face([a[(j + 1) % 11], a[j], b[j], b[(j + 1) % 11]][::-1], mats[j])
    for x in np.arange(-6.4, 6.5, 1.6):
        rim = low + 2.5 + 3.2 * abs(x * 2 / long) ** 2.4; k.box(x, 0, rim - 1, .25, wide * .72, 1, 'timber-dark')
        for y in (-.8, 0, .8): lathe(k, x + .45, y, rim - .9, [(.24, 0), (.2, .6), (.12, .7), (.18, .9), (0, 1.1)], [('sky', 'red', 'yellow')[round(x + y * 3) % 3], 'skin', 'skin', 'hair'], 6)
    for y in (-1.6, 1.6):
        for x in (-5, 5): beam(k, (x, y, low + 3), (0, y, 0), .3, .3, 'steel-white')
        beam(k, (-2.6, y, low * .48), (2.6, y, low * .48), .2, .2, 'steel-white')
    tube(k, [(0, -2, 0), (0, 2, 0)], .5, 'steel-white', 10); finial(k, -8.6, 0, low + 5.3, .8); dome(k, 8.6, 0, low + 5.4, .5, .8, 'gold', 8, 3); return k


def pirate(park):
    ring, z = park.building(-237, 112); c, turn = (-237, 112), math.radians(28); f = Frame(at(c, 30, turn + math.pi), at(c, 30, turn)); H = 24; k = Kit(); g = lambda u, v: park.land.at(*f.at(u, v))
    for v in (-5, 5):
        for u in (17, 21, 39, 43): beam(k, (*f.at(u, v * 1.5), g(u, v * 1.5) - 1.5), (*f.at(30, v * .55), z + H + .5), .55, .55, 'steel-white')
        for t in (.3, .6): beam(k, (*f.at(17 + 13 * t, v * (1.5 - .95 * t)), z + H * t), (*f.at(43 - 13 * t, v * (1.5 - .95 * t)), z + H * t), .3, .3, 'steel-white')
    beam(k, (*f.at(30, -4.6), z + H), (*f.at(30, 4.6), z + H), 1, 1, 'red', True); k.bake('ride-pirate-frame'); k = Kit()
    k.prism(f.rect(14, 46, -8.5, 8.5), z - 4, z + .3, 'granite', 'deck')
    for v0, v1 in ((-8.5, -4.6), (4.6, 8.5)):
        k.prism(f.rect(20, 40, v0, v1), z + .3, z + 3, 'timber', 'deck'); e = v0 if v0 < 0 else v1
        for u in np.arange(20, 40.1, 2): x, y = f.at(u, e); k.box(x, y, z + 3, .1, .1, 1.1, 'ivory', f.turn)
        beam(k, (*f.at(20, e), z + 4.1), (*f.at(40, e), z + 4.1), .1, .1, 'ivory')
        for i in range(15): k.prism(f.rect(40 + i * .3, 40.3 + i * .3, v0, v1), z + .3, z + 3 - (i + 1) * .169, 'timber', 'deck')
    k.bake('campus-pirate-deck'); o = hull().bake('swing-ship'); o.location, o.rotation_euler = (*f.at(30, 0), z + H), (0, 0, f.turn); park.rides.append({'name': 'swing', 'object': 'swing-ship', 'at': [*f.at(30, 0), z + H], 'turn': f.turn, 'angle': 1.25, 'speed': .72})


def crown(park):
    """Pink tiered ride that lifts and turns, and an orange double arm beside it."""
    c = (12, -62); z = max(park.land.at(*at(c, 8, a)) for a in np.arange(8) / 8 * math.tau); k = Kit(); lathe(k, *c, z - 3, [(9.4, 0), (9.4, 3.2), (0, 3.21)], ['granite', 'paving-red'], 36); lathe(k, *c, z + .2, [(2, 0), (1.7, 2)], 'rose', 16)
    for i in range(18): p = at(c, 9, i / 18 * math.tau); k.box(*p, z + .2, .1, .1, 1.1, 'ivory')
    tube(k, [(*at(c, 9, i / 18 * math.tau), z + 1.3) for i in range(18)], .06, 'ivory', 5, True); k.bake('campus-crown-base')
    k = Kit(); lathe(k, 0, 0, 0, [(5.4, 0), (6.6, .5), (6.6, .8), (4.2, 1.1), (3.6, 2.4), (4.4, 2.8), (4.4, 3.1), (2.6, 3.4), (2, 5), (2.7, 5.4), (2.7, 5.7), (1.2, 6), (.7, 7.6), (0, 8)], ['rose', 'gold', 'ivory', 'rose', 'gold', 'gold', 'ivory', 'rose', 'gold', 'gold', 'ivory', 'rose', 'gold'], 28); finial(k, 0, 0, 7.8, .8)
    for i in range(14):
        a = i / 14 * math.tau; p = at((0, 0), 5.7, a); lathe(k, *p, .8, [(.62, 0), (.72, .5), (.55, .6), (.5, .2)], ('rose-pink', 'cyan', 'yellow')[i % 3], 8); lathe(k, *p, 1, [(.24, 0), (.2, .55), (.12, .65), (.18, .85), (0, 1.05)], ['ivory', 'skin', 'skin', 'hair'], 6); [lathe(k, *at((0, 0), r, a), h, [(0, -.14), (.16, 0), (0, .14)], 'bulb', 6) for r, h in ((4.45, 3), (2.75, 5.6))]
    o = k.bake('spin-crown'); o.location = (*c, z + 2); park.rides.append({'name': 'spin', 'object': 'spin-crown', 'at': [*c, z + 2], 'speed': .7})
    c, turn = (28, -84), .75; f = Frame(at(c, 8, turn + math.pi), at(c, 8, turn)); z = max(park.land.at(*f.at(u, v)) for u in (0, 8, 16) for v in (-4, 0, 4)); k = Kit(); k.prism(f.rect(0, 16, -4.6, 4.6), z - 3, z + .2, 'granite', 'paving-red')
    for v in (-3.4, 3.4):
        for u in (4.6, 11.4): beam(k, (*f.at(u, v), z), (*f.at(8, v), z + 12.4), .7, .7, 'orange', True)
    k.bake('ride-hammer-frame'); k = Kit(); tube(k, [(0, -3.8, 0), (0, 3.8, 0)], .55, 'yellow', 12)
    for y in (-2.5, 2.5): beam(k, (0, y, 6), (0, y, -9.6), .6, .5, 'red', True); k.box(0, y, 5.4, 1.6, .9, 2, 'orange')
    k.box(0, 0, -10.6, 1.6, 6, .5, 'royal'); k.box(0, 0, -10.1, .3, 6, 1.6, 'cyan')
    for y in np.arange(-2.4, 2.5, .8):
        for x in (-.5, .5): lathe(k, x, y, -10.1, [(.26, 0), (.2, .8), (.12, .92), (.19, 1.1), (0, 1.35)], ['yellow', 'skin', 'skin', 'hair'], 6)
    o = k.bake('swing-hammer'); o.location, o.rotation_euler = (*c, z + 12.4), (0, 0, f.turn); park.rides.append({'name': 'swing', 'object': 'swing-hammer', 'at': [*c, z + 12.4], 'turn': f.turn, 'angle': 1.3, 'speed': 1.3})
