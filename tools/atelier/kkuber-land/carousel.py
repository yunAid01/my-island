"""The big double-row carousel beside the garden and its smaller round neighbours in the magic zone."""
import math
import numpy as np
from form import Kit, beam, dome, lathe, tube


def horse(coat, saddle):
    """Galloping horse on a brass pole; nose towards +x, origin at the pole foot."""
    k = Kit(); tube(k, [(0, 0, 0), (0, 0, 3.3)], .045, 'gold', 6)
    tube(k, [(-.62, 0, 1.22), (-.35, 0, 1.28), (.15, 0, 1.24), (.5, 0, 1.32)], .24, coat, 8); lathe(k, -.62, 0, 1.0, [(0, 0), (.2, .06), (.24, .24), (.16, .42), (0, .46)], coat, 8)
    tube(k, [(.42, 0, 1.3), (.66, 0, 1.68), (.78, 0, 1.92)], .15, coat, 7); beam(k, (.72, 0, 1.95), (1.12, 0, 1.76), .17, .2, coat, True)
    for y in (-.06, .06): beam(k, (.74, y, 2.0), (.74, y, 2.18), .05, .06, coat, True)
    for x, dx in ((.42, .42), (-.6, -.34)):
        for y in (-.13, .13): b = dx * (1 if y > 0 else .55); beam(k, (x, y, 1.15), (x + b * .6, y, .8), .11, .11, coat); beam(k, (x + b * .6, y, .82), (x + b * .3, y, .48), .08, .08, coat, True)
    beam(k, (.5, 0, 1.62), (.7, 0, 2.05), .05, .2, 'gold'); tube(k, [(-.82, 0, 1.35), (-1.05, 0, 1.2), (-1.08, 0, .85)], .07, 'gold', 5)
    k.box(-.05, 0, 1.42, .5, .5, .1, saddle); k.box(-.25, 0, 1.5, .1, .36, .18, saddle)
    return k


def platform(r, bulbs=36):
    """Everything that turns except the horses: floor, mirrored drum, canopy with scalloped rim."""
    k = Kit(); n = 24
    lathe(k, 0, 0, .35, [(r, 0), (r, .25)], 'ivory', n * 2); k.cap([(r * math.cos(a), r * math.sin(a)) for a in np.arange(n * 2) / n / 2 * math.tau], .6, 'deck')
    lathe(k, 0, 0, .6, [(1.8, 0), (1.8, .5), (1.6, .7), (1.6, 3.3), (2.4, 4.4)], ['gold', 'gold', 'sky', 'ivory'], 12)
    q = [math.tau * i / n for i in range(n)]
    for i, a in enumerate(q):
        b = a + math.tau / n; P = lambda t, d, h: (d * math.cos(t), d * math.sin(t), h); m = 'ivory' if i % 2 else 'cyan'
        k.face([P(a, r + .5, 5.1), P(b, r + .5, 5.1), P(b, r * .5, 6.6), P(a, r * .5, 6.6)], m); k.face([P(a, r * .5, 6.6), P(b, r * .5, 6.6), P(b, 1.1, 7.8), P(a, 1.1, 7.8)], m)
        k.face([P(b, r + .5, 5.1), P(a, r + .5, 5.1), P(a, 2.2, 5), P(b, 2.2, 5)], 'cream')
        k.face([P(a, r + .55, 4.35), P(b, r + .55, 4.35), P(b, r + .55, 5.35), P(a, r + .55, 5.35)], 'ivory' if i % 2 else 'rose')
        c = (a + b) / 2; k.face([P(a, r + .56, 4.35), P(c, r + .56, 3.95), P(b, r + .56, 4.35)], 'gold')
        k.face([P(b, r + .5, 4.35), P(a, r + .5, 4.35), P(a, r + .5, 5.3), P(b, r + .5, 5.3)], 'cream')
    for a in np.arange(bulbs) / bulbs * math.tau: k.box((r + .62) * math.cos(a), (r + .62) * math.sin(a), 5.05, .13, .13, .13, 'bulb', a)
    lathe(k, 0, 0, 7.75, [(1.2, 0), (1.35, .3), (1, .5), (1, 1.3)], ['gold', 'gold', 'rose'], 12); z = dome(k, 0, 0, 9.05, 1.25, 1.1, 'cyan', 12, 4, .1); lathe(k, 0, 0, z, [(.1, 0), (.16, .25), (0, .9)], 'gold', 6)
    return k


def grand(park):
    x, y = -214.6, -195.6; z = park.land.at(x, y); r = 11.6; k = Kit()
    for d, h in ((r + 2.6, .12), (r + 1.4, .3)): lathe(k, x, y, z - 1.5, [(d, 0), (d, 1.5 + h)], 'granite', 40); k.cap([(x + d * math.cos(a), y + d * math.sin(a)) for a in np.arange(40) / 40 * math.tau], z + h, 'paving-red')
    for a in np.arange(-.2, 2.5, .12):                     # striped queue roof curling round one side, as in the film
        b = a + .12; P = lambda t, d, h: (x + d * math.cos(t - 1.9), y + d * math.sin(t - 1.9), z + h); q = [P(a, r + 3.2, 3.2), P(a, r + 6.4, 3), P(b, r + 6.4, 3), P(b, r + 3.2, 3.2)]
        k.face(q, 'orange' if round(a / .12) % 2 else 'yellow'); k.face([(u, v, w - .06) for u, v, w in q[::-1]], 'cream')
        if round(a / .12) % 4 == 0:
            for d in (r + 3.4, r + 6.2): c = P(a, d, 0); beam(k, c, (c[0], c[1], z + 3), .1, .1, 'ivory')
    park.building(x, y); k.bake('campus-carousel-base')      # the survey's roof outline is this ride
    p = platform(r).bake('spin-carousel'); p.location = x, y, z
    looks = [horse(*c).bake('horse-' + str(i)) for i, c in enumerate((('ivory', 'rose'), ('cream', 'royal'), ('giraffe-spot', 'gold'), ('grey-hide', 'wine')))]
    for d, n in ((10.2, 20), (8, 16), (5.8, 12)):
        for i in range(n):
            a = i / n * math.tau + d; o = park.put(looks[(i + int(d)) % 4], x + d * math.cos(a), y + d * math.sin(a), z + .6 + .25 * math.sin(a * 3), a - math.pi / 2, 1.05); o['round'] = 'carousel'
    park.rides.append({'name': 'carousel', 'at': [x, y, z], 'speed': -.32})
