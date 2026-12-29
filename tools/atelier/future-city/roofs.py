"""Tiled roofs over rectangles, and the rectangle that fits a mapped outline."""
import math
from skins import beam


def rect(shape):
    """Centre, length, depth and angle of the long side; the living rooms look to the south or east."""
    c = list(shape.minimum_rotated_rectangle.exterior.coords); a, b = c[1], c[2]
    if math.dist(c[0], c[1]) > math.dist(c[1], c[2]): a, b = c[0], c[1]
    t = math.atan2(b[1] - a[1], b[0] - a[0]); t = t % math.pi
    if t > math.pi * .75: t -= math.pi
    m = shape.minimum_rotated_rectangle; long = math.dist(a, b); return m.centroid.x, m.centroid.y, long, m.area / long, t


def pitched(k, shape, z, high, mat, eave=.6, hip=True, solar=False):
    """Hipped or gabled roof over the rectangle round an outline, with a closed underside."""
    x, y, long, deep, t = rect(shape); c, s = math.cos(t), math.sin(t); at = lambda u, v, h: (x + u * c - v * s, y + u * s + v * c, h)
    L, D = long / 2 + eave, deep / 2 + eave; r = max(.4, L - D) if hip else L; low = z - .12
    a, b, d, e = at(-L, -D, low), at(L, -D, low), at(L, D, low), at(-L, D, low); p, q = at(-r, 0, z + high), at(r, 0, z + high)
    k.face([a, b, q, p], mat); k.face([d, e, p, q], mat); k.face([e, d, b, a], 'timber')
    for tri in ([b, d, q], [e, a, p]): k.face(tri, mat if hip else 'pearl')
    beam(k, p, q, .25, .16, 'tile-brown' if hip else mat)
    if solar:                                         # panels lie on the slope that looks south
        n = max(1, int(2 * r * .8 / 2.4)); f = lambda u, w: at(u, -D * (1 - w), low + (z + high - low) * w + .09)
        for i in range(n): u = -r * .8 + i * 2.4; k.face([f(u, .22), f(u + 2.25, .22), f(u + 2.25, .8), f(u, .8)], 'solar')
