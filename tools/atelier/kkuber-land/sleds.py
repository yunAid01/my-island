"""Two mat slopes on the hillside behind the village, as in the film: white lanes, side walls, start sheds."""
import math
import numpy as np
from shapely.geometry import Polygon
from form import Kit, gable, tube
from mass import Frame

SLOPES = (((250, -384), (372, -417), 32, 8), ((233, -423), (318, -452), 20, 5))


def sleds(park):
    land, k = park.land, Kit(); park.taken += [i for i, r in enumerate(park.data['buildings']) if 222 < Polygon(r).centroid.x < 345 and -450 < Polygon(r).centroid.y < -384]
    for a, b, wide, lanes in SLOPES:
        f = Frame(a, b); n = 26; high = land.at(*b) + 1.5
        ground = [max(land.at(*f.at(f.long * i / n, v)) for v in np.linspace(-wide / 2, wide / 2, 7)) + .3 for i in range(n + 1)]; low = ground[0]
        rise = [max(g, low + max(0, high - low) * t ** 1.25) for g, t in zip(ground, np.linspace(0, 1, n + 1))]
        for _ in range(4): rise = [rise[0]] + [max(ground[i], (rise[i - 1] + rise[i] * 2 + rise[i + 1]) / 4) for i in range(1, n)] + [rise[-1]]
        P = lambda i, v, up=0.: (*f.at(f.long * i / n, v), rise[i] + up)
        for i in range(n):
            for j in range(lanes):
                v0, v1 = -wide / 2 + wide * j / lanes, -wide / 2 + wide * (j + 1) / lanes; q = [P(i, v1 - .28, .3), P(i + 1, v1 - .28, .3), P(i + 1, v1, .3), P(i, v1, .3)]
                k.face([P(i, v0), P(i + 1, v0), P(i + 1, v1), P(i, v1)], 'mat'); k.face(q, 'snow-lane'); k.face([P(i, v1 - .28), P(i + 1, v1 - .28), q[1], q[0]], 'snow-lane')
            for s in (-1, 1):
                q = [P(i, s * wide / 2, -9), P(i + 1, s * wide / 2, -9), P(i + 1, s * wide / 2, .9), P(i, s * wide / 2, .9)]; k.face(q if s < 0 else q[::-1], 'plaster')
                v = s * (wide / 2 - .2); q = [P(i, v, -.1), P(i + 1, v, -.1), P(i + 1, v, .9), P(i, v, .9)]; k.face(q[::-1] if s < 0 else q, 'plaster'); q = [P(i, v, .9), P(i + 1, v, .9), P(i + 1, s * wide / 2, .9), P(i, s * wide / 2, .9)]; k.face(q if s > 0 else q[::-1], 'plaster')
        k.face([P(0, wide / 2, -4), P(0, wide / 2), P(0, -wide / 2), P(0, -wide / 2, -4)], 'plaster')
        x, y = f.at(f.long + 3, 0); k.box(x, y, rise[-1] - 9, 6, wide, 9.1, 'timber', f.turn)
        for u in (1.2, 4.8):
            for v in (-wide * .38, 0, wide * .38): x, y = f.at(f.long + u, v); k.box(x, y, rise[-1], .25, .25, 3.1, 'timber', f.turn)
        gable(k, f, f.long, f.long + 6, -wide * .4, wide * .4, rise[-1] + 3, 2.4, 'mint-roof', 'timber', .4)
        for j in range(lanes):
            i = int((.15 + (j * 37 % 100) / 130) * n); x, y, h = P(i, -wide / 2 + wide * (j + .5) / lanes - .14, .32); tube(k, [(x + .75 * math.cos(c), y + .75 * math.sin(c), h) for c in np.arange(10) / 10 * math.tau], .3, ('red', 'royal', 'yellow')[j % 3], 6, True)
    k.bake('campus-sled-hill')
