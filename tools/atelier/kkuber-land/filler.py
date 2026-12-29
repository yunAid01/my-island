"""Everything the survey shows that no signature part built: plain service halls, the hill pavilions, bamboo hut, harbour."""
import math
import numpy as np
from shapely.geometry import Polygon
from form import Kit, beam, ccw, gable, lathe, offset
from craft import skylights
from entries import corners, entrances, ground
from facade import crown, storeys
from mass import Frame, pyramid
from towers import arch, at, faces, finial, square


def rest(park):
    data, k = park.data, Kit(); taken = set(park.taken)
    for i, ring in enumerate(data['buildings']):
        if i in taken: continue
        s = Polygon(ring).buffer(0); z = park.land.bz[i]; r = ccw([tuple(p) for p in ring]); area = s.area; c = s.centroid
        if area < 90 and c.x < 60:                                # small hut under a hipped roof
            r = ccw([tuple(p) for p in s.minimum_rotated_rectangle.exterior.coords[:-1]]); k.walls(r, z - 5, z, 'granite'); k.walls(r, z, z + 3, 'cream'); [(ground(k, g, .25, g.long - .25, z, ('wine', 'green-rail', 'royal')[i % 3], 'ivory', 'granite', 2.6, 1.2, .95, 'glass-light', None, None, None, 9 if n else 3, first=8 if n else None), corners(k, g, 0, g.long, z - .2, z + 3, 'half-timber')) for n, g in enumerate(sorted(faces(r), key=lambda g: -g.long))]; pyramid(k, r, z + 3, 2.4, ('terracotta', 'shingle', 'mint-roof')[i % 3], .7); continue
        n = 2 if area > 700 else 1; wall = ('cream', 'plaster', 'ivory', 'butter', 'blush')[i % 5]
        k.walls(r, z - 9, z, 'granite'); storeys(k, r, z, ['shop' if n > 1 or c.x < 100 else 'sash'] + ['tall'] * (n - 1), 4.2, wall); crown(k, r, z + n * 4.2, ('ivory', 'terracotta', 'cream')[i % 3], .9); park.taken.append(i)
        for g in faces(r): entrances(k, g, z, 4.2, 3.4 if n > 1 or c.x < 100 else 3, ('green-rail', 'wine', 'royal', 'copper')[i % 4], 'ivory', (None, 'red', 'cyan')[i % 3], False, g.long > 5, ('ivory', 'terracotta')[i % 2], 0, .5)
        if area > 900 and len(r) < 9: f = max(faces(r), key=lambda f: f.long); d = area / f.long; skylights(k, f, 3, f.long - 3, 3, d - 3, z + n * 4.2 + .05, (2.6, 1.7), (8, 8))
        if len(r) == 4 and area < 900:
            f = max(faces(r), key=lambda f: f.long); d = area / f.long; gable(k, f, .3, f.long - .3, .3, d - .3, z + n * 4.2 + .9, d * .16, ('shingle', 'mint-roof', 'terracotta', 'slate-roof')[i % 4], wall, .7)
    k.bake('place-service-halls')


def hill(park):
    """Pavilions and viewing decks along the garden trail."""
    k = Kit(); land = park.land
    for x, y, r in ((-28, 136, 3.4), (-150, 226, 3), (-96, 250, 3), (-122, 172, 2.8), (-184, 190, 2.8), (-90, 140, 2.6)):
        z = max(land.at(*at((x, y), r, a)) for a in np.arange(6) / 6 * math.tau); s = [at((x, y), r, i / 6 * math.tau) for i in range(6)]; k.prism(offset(s, .4), z - 3, z + .2, 'granite', 'deck')
        for p in s: lathe(k, *p, z, [(.17, 0), (.15, 3)], 'red', 7)
        k.prism(offset(s, .1), z + 2.8, z + 3.1, 'timber'); pyramid(k, s, z + 3.1, 2.4, 'slate-roof', 1.1); finial(k, x, y, z + 5.3, .6)
    k.bake('place-hill-pavilions')


def filler(park): rest(park); hill(park)
