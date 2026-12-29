"""The three parts in ten that are new: green glass tunnel over the main road, harbour with pier, riverside solar decks."""
import math
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from blocks import canopy
from mass import Frame
from shapes import Kit
from skins import beam, stretch
from town import AVENUES, CITY, flat


def glass_tunnel(name, pts, w, gap):
    """Green glazed noise tunnel as in the pictures, on steel hoops every `gap` metres."""
    k = Kit(); z = CITY; q = stretch([(*p, 0) for p in pts], gap)
    arc = [(-w, 0), (-w, 4.6)] + [(-w * math.cos(t), 4.6 + 4.2 * math.sin(t)) for t in np.linspace(.22, math.pi - .22, 9)] + [(w, 4.6), (w, 0)]; at = lambda p, v, h: (p[0] - p[4] * v, p[1] + p[3] * v, z + h)
    for p in q:
        for a, b in zip(arc, arc[1:]): beam(k, at(p, *a), at(p, *b), .3, .3, 'pearl')
        for v in (-w, w): k.box(*at(p, v, 0)[:2], z - 1, .7, .7, 1.3, 'concrete', math.atan2(p[4], p[3]))
    for p, r in zip(q, q[1:]):
        for i, (a, b) in enumerate(zip(arc, arc[1:])):
            g = [at(p, *a), at(p, *b), at(r, *b), at(r, *a)]; m = 'solar' if i in (3, 4, 7, 8) else 'glass-noise'; k.face(g, m if m != 'solar' else 'pearl'); k.face(g[::-1], m)
        for v, h in ((-w, 4.6), (w, 4.6), (0, 8.75)): beam(k, at(p, v, h), at(r, v, h), .2, .2, 'pearl')
        for v in (-6, 6): beam(k, at(p, v, 8.0), at(r, v, 8.0), .3, .08, 'glow-white')
    k.bake(name)


def noise_tunnel(): glass_tunnel('road-noise-tunnel', ((420, -14.0), AVENUES['poeun'][1][-2][:2], (474, -53.4)), 17.6, 4)          # from the river bridge to the hill
def school_tunnel(): glass_tunnel('road-school-tunnel', TUBE, 16.1, 5)          # 동백죽전대로 beside the high school


TUBE = ((1297, -66), (1270, -10), (1225, 84))


def harbour(town, land):
    """Timber pier on piles from the turning circle out over the sea, two moored boats."""
    k = Kit(); a, b = (-466, -58), (-560, -92); f = Frame(a, b); top = 2.4; L = f.long
    n = 14
    for i in range(n): u0, u1 = i * 1.4, (i + 1) * 1.4 + .02; h = CITY + .1 - (CITY + .1 - top) * (i + 1) / n; k.prism(f.rect(u0, u1, -2, 2), h - .5, h, 'timber')
    k.prism(f.rect(n * 1.4, L, -2, 2), top - .4, top, 'timber'); k.prism(f.rect(L, L + 14, -9, 9), top - .4, top, 'timber'); k.cap(f.rect(L, L + 14, -9, 9), top - .4, 'timber', False); k.cap(f.rect(n * 1.4, L, -2, 2), top - .4, 'timber', False)
    for u in np.arange(4, L + 14, 7):
        for v in (-1.8, 1.8) if u < L else (-8.4, 0, 8.4):
            x, y = f.at(u, v); g = land.at(x, y) if -640 < x else -7; h = top if u > n * 1.4 else CITY + .1 - (CITY + .1 - top) * u / (n * 1.4); k.drum(x, y, g - 1, .22, .22, h - .3 - g + 1, 'bark', 8)
    rails = [[(0, s * 1.95), (L, s * 1.95)] for s in (-1, 1)] + [[(L, 2), (L, 9), (L + 14, 9), (L + 14, -9), (L, -9), (L, -2)]]; hz = lambda u: top if u >= n * 1.4 else CITY + .1 - (CITY + .1 - top) * u / (n * 1.4)
    for r in rails:
        for (u0, v0), (u1, v1) in zip(r, r[1:]):
            m = max(1, round(math.hypot(u1 - u0, v1 - v0) / 2.35))
            for i in range(m):
                p, q = [(u0 + (u1 - u0) * t / m, v0 + (v1 - v0) * t / m) for t in (i, i + 1)]
                for h in (.6, 1.1): beam(k, (*f.at(*p), hz(p[0]) + h), (*f.at(*q), hz(q[0]) + h), .07, .07, 'pearl')
                k.box(*f.at(*p), hz(p[0]) - .1, .1, .1, 1.2, 'pearl', f.turn)
    canopy(k, f, L + 3, L + 11, -5, 5, top, 3); k.bake('road-pier')
    for u, v in ((L - 14, 4.6), (L - 30, -4.6)):
        b = Kit(); rows = [[(-3.4, 1.15), (0, 1.3), (2.4, .9), (3.8, .05)], [(-3.2, .8), (0, .9), (2.0, .6), (3.0, .03)]]
        o = [(x, w) for x, w in rows[0]]; i = [(x, w) for x, w in rows[1]]; up = [(*p, .75 + max(0, p[0]) * .08) for p in o] + [(x, -w, .75 + max(0, x) * .08) for x, w in o[::-1]]; lo = [(*p, -.45) for p in i] + [(x, -w, -.45) for x, w in i[::-1]]; m = len(up)
        for j in range(m): r = (j + 1) % m; b.face([lo[j], up[j], up[r], lo[r]], 'pearl'); b.face([lo[r], up[r], up[j], lo[j]], 'pearl')
        b.cap([p[:2] for p in up], .3, 'timber'); b.box(-.6, 0, .3, 1.9, 1.5, 1.5, 'glass-sky'); b.box(-.6, 0, 1.8, 2.3, 1.8, .1, 'solar'); s = b.bake('boat'); x, y = f.at(u, v); s.location, s.rotation_euler = (x, y, 0), (0, 0, f.turn)
