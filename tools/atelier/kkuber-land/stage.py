"""Grand stage with its barrel hall and curved colonnades, and the buildings that frame the two gardens."""
import math
import numpy as np
from form import Kit, beam, ccw, dome, gable, lathe, offset
from mass import Frame, panel
from entries import entrances
from facade import band, crown, storeys
from season import AXIS

at = lambda c, r, a: (c[0] + r * math.cos(a), c[1] + r * math.sin(a))


def column(k, x, y, z, r, h, mat='ivory', n=12):
    lathe(k, x, y, z, [(r * 1.5, 0), (r * 1.5, .3), (r * 1.2, .5), (r, .8), (r * .86, h - .9), (r * 1.25, h - .5), (r * 1.6, h - .3), (r * 1.6, h)], mat, n)


def stage(park):
    z = park.land.base['garden'] - 1.08; k = Kit(); w = 15.5
    park.building(-55, -283)
    # barrel hall: x runs east, axis on the garden centre line
    n = 18; arc = [(AXIS + 17.5 * math.cos(t), z + 5 + 12.5 * math.sin(t)) for t in np.linspace(0, math.pi, n + 1)]; x0, x1 = -84, -34
    for (y0, h0), (y1, h1) in zip(arc, arc[1:]):
        for i in range(10): a, b = x0 + (x1 - x0) * i / 10, x0 + (x1 - x0) * (i + 1) / 10; k.face([(a, y0, h0), (b, y0, h0), (b, y1, h1), (a, y1, h1)], 'vault' if i % 2 else 'vault-light')
    for x, s in ((x0, 1), (x1, -1)):
        q = [(x, y, h) for y, h in arc]; k.face(q if s < 0 else q[::-1], 'cream')
    f = Frame((-86, AXIS - 24), (-30, AXIS - 24)); k.walls(f.rect(0, 56, 6.5, 41.5), z - 2, z + 5.1, 'cream')
    for v0, v1 in ((-1, 6.5), (41.5, 49)): r = f.rect(6, 56, v0, v1); k.walls(r, z - 2, z + 5.4, 'plaster'); crown(k, r, z + 5.4, 'mint', .8)
    # portal
    for s in (-1, 1): k.box(-88.5, AXIS + s * 13.6, z, 5, 3.4, 12.6, 'ivory'); k.box(-91.2, AXIS + s * 13.6, z, .5, 2.2, 11.4, 'cream'); column(k, -92, AXIS + s * 16.6, z, .62, 11.6); column(k, -92, AXIS + s * 10.4, z, .5, 11.6)
    k.box(-88.8, AXIS, z + 11.6, 6.2, 36, 1.2, 'ivory'); k.box(-89, AXIS, z + 12.8, 6.8, 37, .5, 'gold')
    P = Frame((-92.2, AXIS + 11), (-92.2, AXIS - 11)); gable(k, P, 0, 22, 0, 6, z + 13.3, 3.6, 'ivory', 'ivory', .3, 'v')
    k.box(-92.3, AXIS, z + 7.3, .5, 20.5, 4.2, 'gold'); k.box(-92.6, AXIS, z + 7.5, .3, 19.7, 3.8, 'screen')
    k.box(-87, AXIS, z + 1.6, .4, 24, 6, 'wine'); k.box(-92, AXIS, z - .5, 11, 25, 1.9, 'cream')
    for i in range(5): k.box(-98.2 - i * .45, AXIS, z - .5, .9, 14, 1.9 - i * .34, 'ivory')
    for s in (-1, 1):                                        # quarter-circle colonnades with a flat entablature
        posts = [(-104 + 12 * math.sin(t), AXIS + s * (17.5 + 14 * (1 - math.sin(t) ** 2))) for t in np.linspace(0, math.pi / 2, 6)]
        for x, y in posts: column(k, x, y, z, .55, 9.4)
        for p, q in zip(posts, posts[1:]): beam(k, (*p, z + 10), (*q, z + 10), 1.6, 1.2, 'ivory', True); beam(k, (*p, z + 10.8), (*q, z + 10.8), 2, .35, 'cream', True)
        x, y = -112, AXIS + s * 29; lathe(k, x, y, z, [(2, 0), (2, 1.4), (1.5, 1.7), (1.35, 9), (1.9, 9.6), (2.1, 10), (2.1, 10.6), (1.2, 10.9), (1.2, 12), (0, 13)], 'ivory', 16)
    k.bake('place-grand-stage')
    k = Kit(); ring, h = park.building(-62, -330); f = Frame((-86, -346.5), (-19, -346.5))
    for u0, u1, v0, v1, t, roof in ((0, 18, 0, 33, 7, 'butter'), (18.6, 44, 12, 33, 6, 'cream'), (44.6, 66, 21, 33, 5, 'shingle-wine')):
        r = f.rect(u0, u1, v0, v1); k.walls(r, h - 3, h + t, 'cream'); gable(k, f, u0, u1, v0, v1, h + t, 2.6, roof, 'cream', .5)
    k.bake('place-stage-wing')


def curved(park, x, y, caps, face):
    """White flat-roofed crescent with two small domes and an arcade towards the fountain."""
    ring, z = park.building(x, y); ring = ccw([tuple(p) for p in ring]); k = Kit()
    storeys(k, ring, z, ['arcade'], 4.6, 'ivory'); k.walls(ring, z - 2, z, 'granite'); band(k, ring, z + 4.6, .5, .35, 'gold'); crown(k, ring, z + 4.6, 'ivory', 1); k.cap(offset(ring, -.6), z + 5.1, 'ivory'); [entrances(k, Frame(a, b), z, 4.5, 3.6, 'copper', 'ivory', None, True, True, 'gold') for a, b in zip(ring, ring[1:] + ring[:1])]
    for p in face: lathe(k, *p, z + 4.4, [(2.6, 0), (2.6, 1.5), (2.9, 1.7)], 'ivory', 18); t = dome(k, *p, z + 6.1, 2.8, 1.9, caps, 18, 4); lathe(k, *p, t - .1, [(.12, 0), (.3, .4), (0, 1)], 'gold', 8)
    k.bake('place-garden-crescent')


def gardenside(park):
    from houses import cottage, row
    curved(park, -237, -258, 'cyan', ((-247.5, -254), (-233.4, -270.5))); curved(park, -238, -307, 'rose', ((-249, -306), (-233.5, -291.5)))
    row(park); cottage(park)
    k = Kit(); ring, z = park.building(-344, -361); ring = ccw([tuple(p) for p in ring]); f = Frame((-393, -366), (-294, -365.4))
    k.walls(f.rect(0, 98, 0, 9), z - 3, z + 4, 'cream'); gable(k, f, 0, 98, 0, 9, z + 4, 2.4, 'mint-roof', 'cream', .6)
    for u in np.arange(3, 96, 6.5): panel(k, Frame(f.at(98, 9), f.at(0, 9)), u, u + 4.4, z + .4, z + 3.1, 'glass' if int(u) % 3 else 'wine', .06)
    k.bake('place-rose-hall')
