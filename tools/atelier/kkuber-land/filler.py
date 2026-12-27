"""Everything the survey shows that no signature part built: plain service halls, the hill pavilions, bamboo hut, harbour."""
import math
import numpy as np
from shapely.geometry import Polygon
from form import Kit, beam, ccw, gable, lathe, offset
from facade import crown, storeys
from mass import Frame, pyramid
from towers import arch, at, faces, finial, square


def rest(park):
    data, k = park.data, Kit(); taken = set(park.taken)
    for i, ring in enumerate(data['buildings']):
        if i in taken: continue
        s = Polygon(ring).buffer(0); z = park.land.bz[i]; r = ccw([tuple(p) for p in ring]); area = s.area; c = s.centroid
        if area < 90 and c.x < 60:                                # small hut under a hipped roof
            r = ccw([tuple(p) for p in s.minimum_rotated_rectangle.exterior.coords[:-1]]); k.walls(r, z - 5, z, 'granite'); storeys(k, r, z, ['sash'], 3, 'cream'); pyramid(k, r, z + 3, 2.4, ('terracotta', 'shingle', 'mint-roof')[i % 3], .7); continue
        n = 2 if area > 700 else 1; wall = ('cream', 'plaster', 'ivory', 'butter', 'blush')[i % 5]
        k.walls(r, z - 9, z, 'granite'); storeys(k, r, z, ['shop' if n > 1 or c.x < 100 else 'sash'] + ['tall'] * (n - 1), 4.2, wall); crown(k, r, z + n * 4.2, ('ivory', 'terracotta', 'cream')[i % 3], .9); park.taken.append(i)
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


def harbour(park):
    """Ferry pier at the coast below the main gate, where the drive meets the shore."""
    land = park.land; c = land.campus.centroid; best = None
    for a in np.linspace(-.5, 1.2, 60):
        x, y = 300 + 0 * a, 160 + 0 * a
        for d in range(0, 260, 4):
            p = (x + d * math.cos(a), y + d * math.sin(a))
            if land.at(*p) < land.sea - .4: best = min(best or (1e9,), (d, a, p)); break
    d, a, p = best; f = Frame(at(p, -26, a), at(p, 34, a)); z = land.sea + 1.5; k = Kit(); k.prism(f.rect(0, 60, -3.6, 3.6), z - .5, z, 'timber', 'deck'); k.prism(f.rect(42, 60, -15, 3.6), z - .5, z, 'timber', 'deck'); k.cap(f.rect(0, 60, -15, 3.6)[:3], z - .52, 'timber-dark', False)
    for u in np.arange(2, 60, 5):
        for v in (-3.4, 3.4): x, y = f.at(u, v); lathe(k, x, y, land.sea - 6, [(.3, 0), (.26, 8.4)], 'timber-dark', 7)
    s = f.rect(47, 56, -13, -6); k.walls(s, z, z + 3.4, 'cream'); pyramid(k, s, z + 3.4, 3.4, 'mint-roof', 1); [arch(k, g, g.long / 2, 2, z, 2.6, 'glass-light', .05, 'royal') for g in faces(s)]; park.pier = [f.at(0, 0), f.at(60, 0)]; k.bake('campus-harbour')


def filler(park): rest(park); hill(park); harbour(park)
