"""Raised roads and tracks: a deck on piers, with solid walls where it is still low."""
import math
from shapely.geometry import Point
from shapes import Kit
from skins import stretch
from town import AVENUES, CITY, CLIMB


def deck(name, r, w, town, land, thick=1.1, opens=(), rail='rail-green', solid=3.0, gap=26, light='glow-white', top='asphalt', wall='concrete', base=CITY, skip=None, step=7):
    """r: points with heights above `base`. `opens` are boxes that must stay clear below."""
    k, q, h = Kit(), stretch(r, step), w / 2
    at = lambda p, off, z: (p[0] - p[4] * off, p[1] + p[3] * off, base + p[2] + z)
    near = lambda p: any(b[0] < p[0] < b[2] and b[1] < p[1] < b[3] for b in opens)
    deep = lambda p, s: land.at(*at(p, s * h, 0)[:2]) - 1 - base - p[2]
    for a, b in zip(q, q[1:]):
        low = min(a[2], b[2]) < solid and not near(a) and not near(b)
        k.face([at(a, -h, .05), at(b, -h, .05), at(b, h, .05), at(a, h, .05)], top)
        for s in (-1, 1):
            def f(o0, z0, o1, z1, m, inner=False):
                pts = [at(a, s * o0, z0), at(b, s * o0, z0), at(b, s * o1, z1), at(a, s * o1, z1)]
                k.face(pts if (s < 0) != inner else pts[::-1], m)
            foot = .05 - (.6 if low else thick)
            f(h, foot, h, .95, rail or 'concrete'); f(h - .28, .05, h - .28, .95, 'concrete', True); f(h, .95, h - .28, .95, 'concrete')
            if light: f(h - .285, .2, h - .285, .28, light, True)
            if low:
                pts = [at(a, s * (h - .1), deep(a, s)), at(b, s * (h - .1), deep(b, s)), at(b, s * (h - .1), -.5), at(a, s * (h - .1), -.5)]; k.face(pts if s < 0 else pts[::-1], wall)
            else: f(h - 2.4, -thick - .7, h, .05 - thick, 'concrete')
        if not low: k.face([at(a, h - 2.4, -thick - .7), at(b, h - 2.4, -thick - .7), at(b, -h + 2.4, -thick - .7), at(a, -h + 2.4, -thick - .7)], 'concrete')
    last = -99
    for p in q[1:-1]:
        if p[2] < solid + .3 and not near(p) or p[5] - last < gap or town.road.buffer(1.3).contains(Point(p[:2])) or skip and skip(p): continue
        last = p[5]; foot = land.at(p[0], p[1]) - 2.5; turn = math.atan2(p[4], p[3]); hi = base + p[2] - thick - .6
        for o in ((0,) if w < 20 else (-w * .28, w * .28)):
            c = at(p, o, 0)
            if town.road.buffer(1.0).contains(Point(c[:2])): continue
            k.box(c[0], c[1], foot, 1.7, 3.4, hi - 1.3 - foot, 'concrete', turn); k.box(c[0], c[1], hi - 1.3, 2, (w - 4) if w < 20 else w * .4, 1.35, 'concrete', turn)
    return k.bake(name)


def raised(town, land):
    for n in ('motorway', 'ramp', 'flyover'):
        for r in town.decks[n]:
            opens = [(-400, -78, -300, 42), (-400, -206, -300, -112)] if n == 'motorway' else []
            if n == 'motorway': r = [(-353, 569, 6.5), (-353, -569, 6.5)]
            deck(f'deck-{n}', r, AVENUES[n][0], town, land, opens=opens, solid=99 if n == 'motorway' else 3.2)
    deck('deck-climb', CLIMB, 9, town, land, solid=99, wall='brick-red', rail=None, light=None, top='asphalt-red', step=4)
