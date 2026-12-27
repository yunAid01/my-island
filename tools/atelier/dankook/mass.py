"""Shared massing: local frames, plain blocks, roofs, brick towers."""
import math
from facade import band, crown, storeys
from shapes import ccw, offset


class Frame:
    """u runs along a facade (left to right seen from outside), v goes into the building."""
    def __init__(self, a, b):
        self.a, self.long = a, math.dist(a, b)
        self.t = ((b[0] - a[0]) / self.long, (b[1] - a[1]) / self.long)
        self.turn = math.atan2(self.t[1], self.t[0])

    def at(self, u, v):
        return self.a[0] + self.t[0] * u - self.t[1] * v, self.a[1] + self.t[1] * u + self.t[0] * v

    def rect(self, u0, u1, v0, v1):          # edges: 0 front, 1 right, 2 back, 3 left
        return [self.at(u0, v0), self.at(u1, v0), self.at(u1, v1), self.at(u0, v1)]


def block(kit, ring, z, looks, wall, tall=3.9, faces=None, top=None, foot='granite-dark'):
    """Foundation, storeys, parapet. Returns roof height."""
    kit.walls(ring, z - 9, z, foot)
    roof = storeys(kit, ring, z, looks, tall, wall, faces)
    crown(kit, ring, roof, top or wall)
    return roof


def plant(kit, frame, u, v, z, w, d, h, wall):
    """Roof-top stair core with its own cap."""
    ring = frame.rect(u - w / 2, u + w / 2, v - d / 2, v + d / 2)
    kit.walls(ring, z, z + h, wall)
    crown(kit, ring, z + h, wall, .5)


def pyramid(kit, ring, z, h, mat, eave=.5, rib=None):
    """Hipped cap over any convex ring."""
    ring = offset(ring, eave)
    cx, cy = sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring)
    kit.cap(ring, z, mat, False)
    for a, b in zip(ring, ring[1:] + ring[:1]):
        kit.face([(*a, z), (*b, z), (cx, cy, z + h)], mat)
        if rib:
            for t in (.25, .5, .75):
                m = [a[i] + (b[i] - a[i]) * t for i in (0, 1)]
                n = ((b[1] - a[1]) / math.dist(a, b) * .06, (a[0] - b[0]) / math.dist(a, b) * .06)
                s = [(b[i] - a[i]) / math.dist(a, b) * .08 for i in (0, 1)]
                kit.face([(m[0] - s[0] + n[0], m[1] - s[1] + n[1], z + .05), (m[0] + s[0] + n[0], m[1] + s[1] + n[1], z + .05), (cx, cy, z + h + .06)], rib)


def octagon(x, y, r, turn=0):
    return [(x + r * math.cos(turn + (i + .5) * math.pi / 4), y + r * math.sin(turn + (i + .5) * math.pi / 4)) for i in range(8)]


def panel(kit, frame, u0, u1, z0, z1, mat, out=.08):
    """Flat cladding or glass hung on the front of a frame."""
    p = lambda u, z: (*frame.at(u, -out), z)
    kit.face([p(u0, z0), p(u1, z0), p(u1, z1), p(u0, z1)], mat)


def glass_box(kit, frame, u0, u1, v0, v1, z0, z1, mat='glass-light', pitch=2.6):
    """Projecting glazed volume with floor and post lines."""
    ring = frame.rect(u0, u1, v0, v1)
    kit.prism(ring, z0, z1, mat, 'frame')
    kit.cap(ring, z0, 'frame', False)
    for a, b in zip(ring, ring[1:] + ring[:1]):
        f = Frame(a, b)
        n = max(1, round(f.long / pitch))
        for i in range(n + 1): panel(kit, f, max(0, f.long * i / n - .05), min(f.long, f.long * i / n + .05), z0, z1, 'frame', .04)
        m = max(1, round((z1 - z0) / 1.95))
        for i in range(m + 1): panel(kit, f, 0, f.long, min(z1 - .1, z0 + (z1 - z0) * i / m), min(z1, z0 + (z1 - z0) * i / m + .1), 'frame', .05)


def lantern(kit, frame, u, v, size, z, floors, wall='brick-tan', tall=3.9):
    """The square stair tower of the humanities / commerce / education halls."""
    ring, top = frame.rect(u - size / 2, u + size / 2, v - size / 2, v + size / 2), z + floors * tall + 3.4
    kit.walls(ring, z - 9, z + tall, 'granite')
    kit.walls(ring, z + tall, top, wall)
    for a, b in zip(ring, ring[1:] + ring[:1]):
        f = Frame(a, b)
        for u0 in (.55, f.long - 2.35):
            panel(kit, f, u0, u0 + 1.8, z + .8, top - 3.2, 'glass', .05)
            for i in range(int((top - z - 4) / 1.3)): panel(kit, f, u0, u0 + 1.8, z + 1 + i * 1.3, z + 1.1 + i * 1.3, 'frame', .08)
            panel(kit, f, u0 + .87, u0 + .95, z + .8, top - 3.2, 'frame', .08)
    band(kit, ring, top - .3, .35, .25, 'granite')
    pyramid(kit, ring, top, 3.2, 'roof-metal', .35, 'frame')
