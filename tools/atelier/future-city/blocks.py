"""Shared building pieces: masses cut from a mapped outline, planted roofs, solar canopies, drone pads."""
import math
from contextlib import contextmanager
import numpy as np
from shapely.geometry import LineString, Point, Polygon
import facade
from facade import crown, storeys
from mass import Frame
from shapes import Kit, ccw, offset
from lettering import letters
from skins import beam
from town import CITY, parts


@contextmanager
def loose():
    """Models drawn round the origin and placed later must not ask the ground at the origin."""
    keep, facade.GROUND = facade.GROUND, None
    try: yield
    finally: facade.GROUND = keep


def ring_of(shape):
    g = max(parts(shape), key=lambda p: p.area).simplify(.15)
    return ccw([p[:2] for p in g.exterior.coords][:-1])


def edges(ring): return [Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1])]


def outer(f, outline):
    """Does this wall belong to the outside of the whole building?"""
    m = f.at(f.long / 2, 0); return outline.exterior.distance(Point(m)) < .4


def mass(k, outline, piece, z0, looks, wall, tall=4.0, top=None, low=None, roof=True, plan=None, foot='granite-dark', parapet=1.1):
    """One volume: storeys on the outside, plain wall where another volume leans against it below height `low`."""
    ring = ring_of(outline.intersection(piece) if piece else outline); faces = {}
    for i, f in enumerate(edges(ring)):
        if not outer(f, outline): faces[i] = ['blank' if low is None or z0 + (n + 1) * tall <= low + .1 else l for n, l in enumerate(looks)]
        elif plan and (p := plan(f)): faces[i] = p
    if foot: k.walls(ring, z0 - 2.2, z0, foot)
    z = storeys(k, ring, z0, looks, tall, wall, faces)
    if roof: crown(k, ring, z, top or wall, parapet)
    return z, ring


def garden(k, ring, z, seed=1, path='timber'):
    """Roof terrace: soil bed with hedges and grass inside a timber walk."""
    rng = np.random.default_rng(seed); inner = offset(ring, -2.4); g = Polygon(inner)
    if not g.is_valid or g.area < 20: return
    k.cap(offset(ring, -.5), z + .08, path); k.prism(inner, z + .08, z + .5, 'kerb', 'lawn')
    x0, y0, x1, y1 = g.bounds
    for _ in range(int(min(60, g.area / 22))):
        x, y, r = rng.uniform(x0, x1), rng.uniform(y0, y1), rng.uniform(.6, 1.5)
        if g.buffer(-r).contains(Point(x, y)): k.drum(x, y, z + .45, r, r * .72, rng.uniform(.5, 1.3), 'hedge' if rng.random() < .7 else 'wall-ivy', 7)


def canopy(k, f, u0, u1, v0, v1, z, high=3.2):
    """Solar roof on slim posts, tipped to the south."""
    p = lambda u, v, h: (*f.at(u, v), z + h)
    pts = [p(u0, v0, high), p(u1, v0, high), p(u1, v1, high), p(u0, v1, high)]; south = min(range(4), key=lambda i: pts[i][1])
    pts = [(x, y, h + (.9 if abs(y - pts[south][1]) > 1 else 0)) for x, y, h in pts]
    a, b, c = pts[:3]; up = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0
    k.face(pts if up else pts[::-1], 'solar'); k.face([(x, y, h - .12) for x, y, h in (pts[::-1] if up else pts)], 'pearl')
    for a, b in zip(pts, pts[1:] + pts[:1]): beam(k, (a[0], a[1], a[2] - .06), (b[0], b[1], b[2] - .06), .12, .2, 'pearl')
    for u, v, q in ((u0 + .3, v0 + .3, 0), (u1 - .3, v0 + .3, 1), (u1 - .3, v1 - .3, 2), (u0 + .3, v1 - .3, 3)): k.box(*f.at(u, v), z, .2, .2, pts[q][2] - z - .1, 'pearl', f.turn)


PADS = []


def pad(k, x, y, z, r=5.5):
    """Drone landing disc with a light ring."""
    if (x, y) != (0, 0): PADS.append((x, y, z + .42))
    k.drum(x, y, z, r, r, .35, 'teal-roof', 28); ring = lambda q, h, m: k.drum(x, y, h, q, q, .02, m, 28)
    ring(r * .86, z + .35, 'glow-mint'); ring(r * .78, z + .37, 'teal-roof'); ring(r * .5, z + .39, 'mark-white'); ring(r * .42, z + .41, 'teal-roof')


def poster(k, f, u, z, w, h, seed=0, out=.62):
    """Framed season picture on a wall: sun, hills, flowers and one line of words where the real one shows advertising."""
    c = f.at(u, -out / 2); k.box(*c, z, w + .5, out, h + .5, 'frame', f.turn); q = lambda a, b, o: (*f.at(u + a * w / 2, -out - o), z + .25 + b * h)
    sky, sun, near, far, line = (('art-a', 'glow-warm', 'art-c', 'hedge', '봄 산책'), ('awning-cream', 'art-b', 'awning-red', 'maroon', '노을 장터'), ('art-c', 'cream', 'awning-green', 'hedge', '숲 소풍'), ('cloth-c', 'pearl', 'art-a', 'letters', '여름 바다'))[seed % 4]
    k.face([q(-1, 0, .01), q(1, 0, .01), q(1, 1, .01), q(-1, 1, .01)], sky); r = w / h

    def disc(a, b, s, o, mat, lo=0, hi=math.tau, n=18):
        pts = [q(a + s * math.cos(t), b + s * r / 2 * math.sin(t), o) for t in np.linspace(lo, hi, n)]; m = q(a, b, o); [k.face([m, x, y], mat) for x, y in zip(pts, pts[1:])]
    hill = lambda f0, o, mat: [k.face([q(x, 0, o), q(x + .1, 0, o), q(x + .1, f0(x + .1), o), q(x, f0(x), o)], mat) for x in np.arange(-1, .99, .1)]
    disc(.35 if seed % 2 else -.3, .72, .34, .03, sun); hill(lambda x: .36 + .09 * math.sin(x * 3 + seed), .05, near); hill(lambda x: .2 + .07 * math.cos(x * 4 + seed), .07, far)
    for i in range(5):
        a, b = -.8 + i * .4, .1 + .05 * (i * 7 % 3)
        for t in range(5): disc(a + .07 * math.cos(t * 1.257), b + .035 * r * math.sin(t * 1.257), .055, .09, ('cream', 'awning-red', 'cloth-c')[(i + seed) % 3], n=7)
        disc(a, b, .04, .11, 'glow-warm', n=7)
    letters(k, line, *q(0, .88, .04)[:2], z + .25 + .86 * h, h * .075, 'pearl' if seed % 4 != 1 else 'maroon', f.turn - math.pi / 2, .02)


def bridge_tube(k, a, b, z, wide=5.2, high=4.4):
    """Glazed walkway between two buildings, planted on top."""
    f = Frame(a, b); L, h = f.long, wide / 2; ring = f.rect(0, L, -h, h); k.prism(ring, z - .9, z, 'maroon-dark'); k.cap(ring, z - .9, 'maroon-dark', False)
    k.cap(ring, z + .02, 'paving-grid'); k.prism(ring, z + high, z + high + .45, 'maroon-dark', 'lawn'); k.cap(ring, z + high, 'pearl', False)
    for s in (-h, h):
        pts = [(*f.at(0, s), z), (*f.at(L, s), z), (*f.at(L, s), z + high), (*f.at(0, s), z + high)]; k.face(pts, 'glass-sky'); k.face(pts[::-1], 'glass-sky')
        for i in range(round(L / 3) + 1): k.box(*f.at(L * i / round(L / 3), s), z, .16, .22, high, 'frame', f.turn)
        for q in (1.1, 3.0): beam(k, (*f.at(0, s), z + q), (*f.at(L, s), z + q), .14, .1, 'frame')
        beam(k, (*f.at(0, s * 1.03), z - .1), (*f.at(L, s * 1.03), z - .1), .1, .14, 'glow-warm')
    rng = np.random.default_rng(int(L))
    for _ in range(int(L / 1.3)): r = rng.uniform(.4, .8); k.drum(*f.at(rng.uniform(1, L - 1), rng.uniform(-h + 1, h - 1)), z + high + .4, r, r * .7, rng.uniform(.4, .9), 'hedge', 7)
