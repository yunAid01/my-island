"""One small helper: set a figure down inside a larger model."""
import math
from form import Kit


def stamp(k, draw, x, y, z, turn=0., size=1.):
    """Copy a small model into a larger one."""
    s = Kit(); draw(s); c, d = math.cos(turn) * size, math.sin(turn) * size; v = [(x + a * c - b * d, y + a * d + b * c, z + h * size) for a, b, h in s.verts]
    for f, m in zip(s.faces, s.mats): k.face([v[i] for i in f], s.slots[m])
