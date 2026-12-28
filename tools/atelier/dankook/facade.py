"""Walls with real recessed windows. Every look is one row of LOOKS."""
import math
from shapes import ccw, offset

# bay width, window share of the bay, sill, head, recess, wall, glass, mullions
LOOKS = {
    'small': (3.0, .46, .9, 2.9, .3, 'granite', 'glass', 1),        # square granite / brick windows
    'pane': (4.3, .6, .95, 2.9, .3, 'brick-red', 'glass', 2),        # brick bays, wide panes
    'triple': (5.2, .8, .95, 2.8, .35, 'brick-red', 'glass', 2),     # engineering halls between pilasters
    'ribbon': (8.5, .9, 1.1, 2.7, .3, 'granite', 'glass', 4),
    'balcony': (8, .97, 1.15, 3.7, 1.1, 'white', 'glass', 5),
    'curtain': (2.2, .95, .1, 3.8, .1, 'frame', 'glass-light', 0),
    'whitegrid': (2.7, .72, .3, 3.4, .5, 'white', 'glass', 0),
    'whiteglass': (6, .97, 1.2, 3.6, .15, 'white', 'glass-light', 3),
    'rough': (6.4, .82, 1.9, 3.0, .15, 'white', 'glass', 4),
    'blank': (1e9, 0, 0, 0, 0, 'granite', 'glass', 0),
    'slits': (7, .2, 1.4, 2.4, .3, 'granite', 'glass', 0),
    'fins': (1.5, .55, 0, 3.9, .7, 'sand', 'glass-dark', 0),
    'columns': (5.2, .86, 0, 3.6, 2.2, 'granite', 'glass-dark', 3),  # deep pilotis storey
    'parking': (8, .95, 1.5, 2.9, 1.8, 'louvre', 'frame', 0),
    'classic': (3.4, .44, .7, 3.0, .3, 'beige', 'glass-light', 1),
    'dorm': (3.3, .46, .95, 2.6, .3, 'beige', 'glass', 1),
    'slot': (1.6, .5, .1, 3.8, .3, 'white', 'glass-light', 0),
    'office': (2.25, .57, .95, 3.22, .35, 'granite', 'glass', 0),    # 범정관: 1.3 x 2.2 m windows, 2.25 m apart
    'slit': (8, .085, 1.4, 3.15, .3, 'granite', 'glass-dark', 0),
    'peep': (3, .16, 1.5, 2.3, .3, 'granite', 'glass-dark', 0),
    'tall': (1.95, .55, .95, 2.05, .4, 'granite', 'glass', 0),
    'pair': (4.2, .3, .95, 2.9, .3, 'granite', 'glass', 0),
    'skyglass': (1.7, .95, .5, 3.8, .08, 'frame', 'glass-blue', 0),
}
OWN = ('skyglass', 'curtain', 'balcony', 'whitegrid', 'whiteglass', 'rough', 'parking', 'slot')


GROUND, SILLS = None, False                  # an island that wants stone ledges under its windows turns SILLS on


def buried(edge, u0, u1, sill, out=1.2):
    """True when the soil outside stands above the window sill."""
    return GROUND and max(GROUND(*edge.at(u, 0, -out)[:2]) for u in (u0, (u0 + u1) / 2, u1)) > sill - .05


SILLED = ('small', 'pane', 'triple', 'ribbon', 'classic', 'dorm', 'rough', 'balcony')


class Edge:
    def __init__(self, kit, a, b):
        self.kit, self.a = kit, a
        self.long = math.dist(a, b)
        self.t = ((b[0] - a[0]) / self.long, (b[1] - a[1]) / self.long)

    def at(self, u, z, depth=0):      # depth goes into the building
        return self.a[0] + self.t[0] * u - self.t[1] * depth, self.a[1] + self.t[1] * u + self.t[0] * depth, z

    def pane(self, u0, u1, z0, z1, mat, depth=0):
        self.kit.face([self.at(u0, z0, depth), self.at(u1, z0, depth), self.at(u1, z1, depth), self.at(u0, z1, depth)], mat)

    def hole(self, u0, u1, z0, z1, d, wall, glass, bars, low=0):
        """Reveal, sunken stone panel of height `low`, dark frame all round, a transom over the opening light."""
        k, p = self.kit, self.at; first = len(k.faces)
        k.face([p(u0, z0), p(u1, z0), p(u1, z0, d), p(u0, z0, d)], wall)
        k.face([p(u0, z1, d), p(u1, z1, d), p(u1, z1), p(u0, z1)], wall)
        k.face([p(u0, z0), p(u0, z0, d), p(u0, z1, d), p(u0, z1)], wall)
        k.face([p(u1, z1), p(u1, z1, d), p(u1, z0, d), p(u1, z0)], wall)
        g0 = z0 + low; edge = min(.07, (u1 - u0) * .09); bar = g0 + (z1 - g0) * .2
        if low: self.pane(u0, u1, z0, g0, 'granite-dark' if wall == 'granite' else wall, d - .12); k.face([p(u0, g0, d - .12), p(u1, g0, d - .12), p(u1, g0, d), p(u0, g0, d)], 'stone')
        self.pane(u0, u1, g0, z1, glass, d)
        if z1 - g0 > .7 and wall != 'frame':
            for a, b, c, e in ((u0, u0 + edge, g0, z1), (u1 - edge, u1, g0, z1), (u0 + edge, u1 - edge, z1 - edge * 1.6, z1), (u0 + edge, u1 - edge, g0, g0 + edge), (u0 + edge, u1 - edge, bar - .03, bar + .03)): self.pane(a, b, c, e, 'frame', d - .05)
        for i in range(bars):
            u = u0 + (u1 - u0) * (i + 1) / (bars + 1)
            self.pane(u - .04, u + .04, g0, z1, 'frame', d - .055)
        fate = int(abs(p(u0, 0)[0] * 7.3 + p(u0, 0)[1] * 3.1 + z0 * 5.7) * 10) % 10
        if SILLS and glass == 'glass' and z1 - g0 > 1.2 and fate < 4: self.pane(u0 + edge, u1 - edge, z1 - (z1 - g0) * (.28, .45, .62, .8)[fate], z1 - edge, 'blind', d - .03)       # somebody has let the blind down
        k.holes.append((first, len(k.faces), [p(u0, z0), p(u1, z0), p(u1, z1), p(u0, z1)], wall))

    def ledge(self, u0, u1, z, h=.13, out=.11):
        """Stone sill: front, top and underside, thrown clear of the wall."""
        p = self.at; self.pane(u0, u1, z - h, z, 'stone', -out)
        self.kit.face([p(u0, z, -out), p(u1, z, -out), p(u1, z), p(u0, z)], 'stone'); self.kit.face([p(u0, z - h), p(u1, z - h), p(u1, z - h, -out), p(u0, z - h, -out)], 'stone')


def storeys(kit, ring, z, looks, tall=3.9, wall=None, faces=None):
    """One look per storey, bottom to top; `faces` overrides single edges."""
    ring = ccw(ring)
    for number, (a, b) in enumerate(zip(ring, ring[1:] + ring[:1])):
        e = Edge(kit, a, b)
        for i, look in enumerate((faces or {}).get(number, looks)):
            bay, share, sill, head, deep, skin, glass, bars = LOOKS[look]
            if wall and look not in OWN:
                skin = wall
            base, n = z + i * tall, int(e.long / bay + .45)
            if e.long < 2.2 or not n:
                e.pane(0, e.long, base, base + tall, skin)
                continue
            head = head * tall / 3.9
            wide = e.long / n
            gap = wide * (1 - share) / 2
            e.pane(0, e.long, base, base + sill, skin)
            e.pane(0, e.long, base + head, base + tall, skin)
            edges = [0] + [v for j in range(n) for v in (j * wide + gap, (j + 1) * wide - gap)] + [e.long]
            if look == 'tall': edges = [0] + [v + (.24 if i // 2 % 2 == 0 else -.24) for i, v in enumerate(edges[1:-1])] + [e.long]       # windows stand in pairs
            for u0, u1 in zip(edges[::2], edges[1::2]):
                e.pane(u0, u1, base + sill, base + head, skin)
            for u0, u1 in zip(edges[1:-1:2], edges[2:-1:2]):
                if buried(e, u0, u1, base + sill): e.pane(u0, u1, base + sill, base + head, skin if look not in ('curtain', 'fins', 'columns') else 'stone-dark'); continue
                e.hole(u0, u1, base + sill, base + head, deep, skin, glass, bars, .4 if look == 'office' else 0)
                if SILLS and look in SILLED: e.ledge(u0 - .1, u1 + .1, base + sill)
                if look == 'tall': m = base + sill + (head - sill) * .52; e.pane(u0, u1, m, m + .55, 'frame', deep - .06)
    return z + len(looks) * tall


def band(kit, ring, z, h, out, mat):
    """String course or cornice: a real ledge with an underside."""
    outer, inner = offset(ring, out), ccw(ring)
    kit.walls(outer, z, z + h, mat)
    n = len(inner)
    for i in range(n):
        j = (i + 1) % n
        kit.face([(*outer[i], z + h), (*outer[j], z + h), (*inner[j], z + h), (*inner[i], z + h)], mat)
        kit.face([(*inner[i], z), (*inner[j], z), (*outer[j], z), (*outer[i], z)], mat)


def crown(kit, ring, z, mat, h=1.1):
    """Parapet with an inner face, capping and roof deck."""
    inner = offset(ring, -.35)
    kit.walls(ring, z, z + h, mat)
    for a, b in zip(inner, inner[1:] + inner[:1]):
        kit.face([(*b, z), (*a, z), (*a, z + h), (*b, z + h)], mat)
    band(kit, inner, z + h, .14, .5, mat)
    kit.cap(ring, z + .05, 'roof')
