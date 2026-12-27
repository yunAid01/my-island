"""Ferris wheel (turning group plus hanging cabins) and the round carousels."""
import math
import numpy as np
from form import Kit, beam, dome, lathe, tube
from mass import Frame

RADIUS, CABINS = 20.5, 32
FACE = Frame((-206.5, -72.5), (-162.5, -85.5))          # the survey shows the wheel edge-on as a long thin box


def ring(k, r, y, thick, mat, n=64, sides=5):
    tube(k, [(r * math.cos(a), y, r * math.sin(a)) for a in np.arange(n) / n * math.tau], thick, mat, sides, True)


def rotor():
    """Built round the axle at the origin; the wheel plane is x-z."""
    k = Kit(); R = RADIUS
    for y in (-1.3, 1.3):
        ring(k, R, y, .2, 'steel-white'); ring(k, R - 1.7, y, .11, 'steel-white')
        for i in range(CABINS):
            a, b = i / CABINS * math.tau, (i + .5) / CABINS * math.tau; c, s = math.cos(a), math.sin(a)
            beam(k, (c * 1.1, y * .75, s * 1.1), (c * R, y, s * R), .13, .13, 'steel-white')
            for m, e in ((a, b), (b, a + math.tau / CABINS)): beam(k, (math.cos(m) * (R - 1.7 if m == a else R), y, math.sin(m) * (R - 1.7 if m == a else R)), (math.cos(e) * (R if m == a else R - 1.7), y, math.sin(e) * (R if m == a else R - 1.7)), .08, .08, 'steel-white')
    for i in range(CABINS):
        a = i / CABINS * math.tau; c, s = math.cos(a), math.sin(a)
        beam(k, (c * R, -1.3, s * R), (c * R, 1.3, s * R), .12, .12, 'steel-white'); beam(k, (c * R * .55, -1.05, s * R * .55), (c * R * .55, 1.05, s * R * .55), .08, .08, 'steel-white')
        dome(k, c * (R + .28), -1.35, s * (R + .28) - .12, .16, .26, 'bulb', 6, 2)
    for y0, y1 in ((-1.7, -1.1), (1.1, 1.7)): tube(k, [(0, y0, 0), (0, y1, 0)], 1.5, 'cyan', 16)
    for y, s in ((-1.7, -1), (1.7, 1)):                     # hub plate
        q = [(1.5 * math.cos(a), y, 1.5 * math.sin(a)) for a in np.arange(16) / 16 * math.tau]; k.face(q if s < 0 else q[::-1], 'gold')
    return k


def frame():
    """Two A-frames and the axle; origin at the axle too, feet 23 m below."""
    k = Kit(); low = -(RADIUS + 2.6)
    tube(k, [(0, -3.4, 0), (0, 3.4, 0)], .7, 'steel-white', 12)
    for y in (-2.6, 2.6):
        for x in (-6.4, 6.4): beam(k, (x, y * 1.55, low - 1), (x * .06, y, .4), .75, .75, 'cyan')
        for h in (.3, .62): beam(k, (-6.4 * (1 - h), y * (1.55 - .55 * h), low * (1 - h)), (6.4 * (1 - h), y * (1.55 - .55 * h), low * (1 - h)), .4, .4, 'cyan')
    for x in (-3.6, 3.6): beam(k, (x, -3.2, low * .56), (x, 3.2, low * .56), .3, .3, 'cyan')
    return k


def cabin(colour):
    """Hangs from the origin."""
    k = Kit(); tube(k, [(0, -.75, 0), (0, .75, 0)], .07, 'steel', 6); beam(k, (0, 0, 0), (0, 0, -.45), .12, .12, 'steel')
    lathe(k, 0, 0, -2.35, [(0, 0), (.6, 0), (.92, .3), (.95, .8)], colour, 10); lathe(k, 0, 0, -1.55, [(.9, 0), (.86, .6)], 'glass-light', 10)
    lathe(k, 0, 0, -.95, [(.98, 0), (.7, .36), (0, .55)], colour, 10)
    for i in range(5): a = i / 5 * math.tau; beam(k, (.93 * math.cos(a), .93 * math.sin(a), -1.55), (.9 * math.cos(a), .9 * math.sin(a), -.95), .08, .08, 'ivory')
    return k


def ferris(park):
    c = FACE.at(FACE.long / 2, 0); g = min(park.land.at(*c), park.land.at(*FACE.at(8, 0))); z = g + RADIUS + 3.4
    k = Kit(); k.prism(FACE.rect(6, FACE.long - 6, -5, 5), g - 4, g + .8, 'granite', 'paving-red')
    for v in (-4.6, 4.6):
        for u in np.arange(6.5, FACE.long - 6, 2.6): x, y = FACE.at(u, v); k.box(x, y, g + .8, .1, .1, 1.1, 'ivory', FACE.turn)
        p, q = FACE.at(6.5, v), FACE.at(FACE.long - 6.5, v); beam(k, (*p, g + 1.9), (*q, g + 1.9), .1, .1, 'ivory')
    k.bake('campus-wheel-deck')
    f = frame().bake('ride-wheel-frame'); f.location, f.rotation_euler.z = (*c, z), FACE.turn
    r = rotor().bake('wheel-rotor'); r.location, r.rotation_euler.z = (*c, z), FACE.turn
    colours = [cabin(m).bake('wheel-cabin-' + m) for m in ('rose', 'cyan', 'yellow', 'steel-white')]
    for i in range(CABINS):
        a = i / CABINS * math.tau; x, y = FACE.at(FACE.long / 2 + math.cos(a) * RADIUS, 0)
        o = park.put(colours[i % 4], x, y, z + math.sin(a) * RADIUS, FACE.turn); o['spin'] = a
    park.rides.append({'name': 'wheel', 'at': [*c, z], 'turn': FACE.turn, 'radius': RADIUS})
