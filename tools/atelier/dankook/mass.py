"""Shared massing: local frames, plain blocks, roofs, brick towers."""
import math
import facade
from facade import crown, storeys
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
    if foot: kit.walls(ring, z - 13, z, foot)
    roof = storeys(kit, ring, z, looks, tall, wall, faces)
    crown(kit, ring, roof, top or wall); kit.blocks.append((ring, z, roof))
    f = max((Frame(a, b) for a, b in zip(ccw(ring), ccw(ring)[1:] + ccw(ring)[:1])), key=lambda f: f.long)
    if f.long > 24 and len(ring) < 13:      # outdoor units, a vent pipe and a hatch along the longest side
        for i in range(int(f.long / 7)): kit.box(*f.at(5 + i * 2.1, 2.6), roof, 1.5, 1.0, 1.35, 'white', f.turn); kit.box(*f.at(5 + i * 2.1, 2.08), roof + .3, 1.0, .06, .8, 'frame', f.turn)
        kit.box(*f.at(f.long - 5, 3), roof, 1.6, 1.6, .9, 'concrete', f.turn); kit.drum(*f.at(f.long - 8, 2.5), roof, .18, .18, 1.6, 'steel', 8)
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
    if facade.GROUND and mat.startswith('glass'):          # glazing starts above the soil in front of it
        z0 = max(z0, max(facade.GROUND(*frame.at(u, -1)) for u in (u0, u1)) + .12)
        if z1 - z0 < .4: return
    p = lambda u, z: (*frame.at(u, -out), z)
    kit.face([p(u0, z0), p(u1, z0), p(u1, z1), p(u0, z1)], mat)


def glass_box(kit, frame, u0, u1, v0, v1, z0, z1, mat='glass-light', pitch=2.6):
    """Projecting glazed volume with floor and post lines."""
    ring = frame.rect(u0, u1, v0, v1)
    if facade.GROUND:
        soil = max(facade.GROUND(*p) for p in ring) + .1
        if soil > z0: kit.walls(ring, z0 - 4, min(soil, z1), 'granite-dark'); z0 = soil
        if z1 - z0 < 1: return
    kit.prism(ring, z0, z1, mat, 'frame')
    kit.cap(ring, z0, 'frame', False)
    for a, b in zip(ring, ring[1:] + ring[:1]):
        f = Frame(a, b)
        n = max(1, round(f.long / pitch))
        for i in range(n + 1): panel(kit, f, max(0, f.long * i / n - .05), min(f.long, f.long * i / n + .05), z0, z1, 'frame', .04)
        m = max(1, round((z1 - z0) / 1.95))
        for i in range(m + 1): panel(kit, f, 0, f.long, min(z1 - .1, z0 + (z1 - z0) * i / m), min(z1, z0 + (z1 - z0) * i / m + .1), 'frame', .05)
