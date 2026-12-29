"""퇴계기념중앙도서관, measured from the drone film (0:08, 0:39, 0:58, 1:10): four granite cubes of 12 x 4 windows round a teal glass hall."""
import math
from shapely.geometry import Point, Polygon
import facade
from facade import Edge, band, buried, crown
from entrance import lattice
from mass import Frame, panel
from shapes import ccw

FLOOR, LIFT, T = 56.4, 3.8, 5.2            # entrance level, underside of the cubes, storey height
SILL, TALL, WIDE = 2.3, 2.9, 1.35


def notch(ring, by=.9):
    """Square rebate down every corner."""
    out, n = [], len(ring)
    for i, p in enumerate(ring):
        a, b = Frame(p, ring[i - 1]), Frame(p, ring[(i + 1) % n]); q = a.at(by, 0); w = b.at(by, 0)
        out += [q, (q[0] + w[0] - p[0], q[1] + w[1] - p[1]), w]
    return out


def face(kit, a, b, z, spots, skip):
    """One granite wall with four rows of windows; each has a dark lower light and a thin ledge."""
    e = Edge(kit, a, b); low = z; spots = [u for u in spots(e.long) if not skip(*e.at(u, 0, -.9)[:2])]
    for row in range(4):
        z0, z1 = z + SILL + row * T, z + SILL + row * T + TALL; e.pane(0, e.long, low, z0, 'granite'); low = z1; at = 0
        for u in spots:
            u0, u1 = u - WIDE / 2, u + WIDE / 2
            if buried(e, u0, u1, z0): continue
            e.pane(at, u0, z0, z1, 'granite'); at = u1; e.hole(u0, u1, z0, z1, .42, 'granite', 'glass', 0)
            p = e.at; g = z0 + TALL * .2; e.pane(u0 + .07, u1 - .07, z0 + .07, g - .03, 'slate', .4); kit.holes[-1] = (kit.holes[-1][0], len(kit.faces), *kit.holes[-1][2:])
            kit.face([p(u0 - .08, z0 - .3, -.09), p(u1 + .08, z0 - .3, -.09), p(u1 + .08, z0 - .14, -.09), p(u0 - .08, z0 - .14, -.09)], 'stone'); kit.face([p(u0 - .08, z0 - .14, -.09), p(u1 + .08, z0 - .14, -.09), p(u1 + .08, z0 - .14), p(u0 - .08, z0 - .14)], 'stone')
        e.pane(at, e.long, z0, z1, 'granite')
    e.pane(0, e.long, low, z + 23.3, 'granite')


def sheet(kit, a, b, c, d, n, m, mat='glass-blue', bar='teal', w=.07):
    """Sloped glazing a-b (low) to d-c (high) under a raised grid."""
    kit.face([a, b, c, d], mat); kit.face([d, c, b, a], mat)
    mix = lambda p, q, t: tuple(p[i] + (q[i] - p[i]) * t for i in range(3)); lift = lambda p, h: (p[0], p[1], p[2] + h)
    def strip(p, q, side):
        s = math.dist(p, q); k = tuple(side[i] * w for i in range(3)); kit.face([lift(tuple(p[i] - k[i] for i in range(3)), .06), lift(tuple(p[i] + k[i] for i in range(3)), .06), lift(tuple(q[i] + k[i] for i in range(3)), .06), lift(tuple(q[i] - k[i] for i in range(3)), .06)], bar)
    unit = lambda p, q: tuple((q[i] - p[i]) / math.dist(p, q) for i in range(3))
    for i in range(n + 1): strip(mix(a, b, i / n), mix(d, c, i / n), unit(a, b))
    for j in range(m + 1): strip(mix(b, c, j / m), mix(a, d, j / m), unit(b, c))


def cube(kit, ring, z, hub, front, roomy):
    box = notch(ring); base = z + LIFT; roof = base + 23.3; inner = Polygon(hub).buffer(.6)
    skip = lambda x, y: inner.contains(Point(x, y))
    even = lambda long: [1.75 + (long - 3.5) * i / max(1, round((long - 3.5) / 2.6)) for i in range(max(1, round((long - 3.5) / 2.6)) + 1)] if long > 3 else []
    for i, (a, b) in enumerate(zip(box, box[1:] + box[:1])):
        long = math.dist(a, b)
        if long < 3: kit.face([(*a, base), (*b, base), (*b, roof), (*a, roof)], 'granite'); continue
        near = min((a, b), key=lambda p: math.dist(p, front)); hall = math.dist(near, front) < 1.5 and math.dist(a if near is b else b, front) < 27 and Polygon(hub).distance(Point(a if near is b else b)) < 2
        face(kit, a, b, base, (lambda L, first=near is a: [2.6, 4.5] if first else [L - 4.5, L - 2.6]) if hall else even, skip)
    crown(kit, box, roof, 'granite', 1.0); kit.cap(box, base, 'granite', False)
    f = [Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1])]
    foot = [f[0].at(1.5, 1.5), f[1].at(1.5, 1.5), f[2].at(1.5, 1.5), f[3].at(1.5, 1.5)]
    kit.walls(foot, z - 9, z + 1.4, 'granite'); kit.walls(foot, z + 1.4, base, 'frame'); band(kit, foot, z + 1.3, .14, .1, 'stone')
    for g in (Frame(a, b) for a, b in zip(foot, foot[1:] + foot[:1])):
        n = round(g.long / 1.6)
        for i in range(n): panel(kit, g, g.long * i / n + .06, g.long * (i + 1) / n - .06, z + 1.6, base - .35, 'glass-dark', .06)
    for g in f:
        n = max(2, round(g.long / 7.4))
        for i in range(n): kit.box(*g.at(.75 + (g.long - 1.5) * i / n, .75), z - 9, .95, .95, LIFT + 9, 'slate', g.turn)
    g = max(f, key=lambda e: e.long); u, v = roomy; deck = roof + .05     # the plant room with its door, ladder and cooling units
    ring2 = g.rect(u - 6.6, u + 6.6, v - 4.4, v + 4.4); kit.walls(ring2, deck, deck + 4.2, 'granite'); crown(kit, ring2, deck + 4.2, 'granite', .4)
    p = Frame(ring2[0], ring2[1]); panel(kit, p, 6, 8, deck, deck + 2.2, 'steel', .04)
    for x in (9.6, 10.1): kit.box(*p.at(x, -.18), deck, .05, .05, 5, 'steel', p.turn)
    for i in range(12): kit.box(*p.at(9.85, -.18), deck + .35 + i * .38, .5, .04, .04, 'steel', p.turn)
    for i in range(5): kit.box(*p.at(.9 + i * 1.02, -1.3), deck + .15, .9, .75, 1.15, 'white', p.turn); panel(kit, Frame(p.at(.55 + i * 1.02, -1.69), p.at(1.25 + i * 1.02, -1.69)), 0, .7, deck + .3, deck + 1.15, 'frame', 0)
    return roof


def aerials(kit, x, y, z, turn):
    for i in range(9):
        a, b = x + math.cos(turn) * (i - 4) * .85, y + math.sin(turn) * (i - 4) * .85; kit.drum(a, b, z, .05, .05, 2.6, 'steel', 6); kit.box(a, b, z + 1.0, .28, .16, 1.5 - i % 3 * .3, 'white' if i % 2 else 'louvre', turn + i)


def library(kit, r, z, floors):
    par = lambda a, b, c: [a, b, c, (a[0] + c[0] - b[0], a[1] + c[1] - b[1])]
    A, B, C, D = par(r[3], r[4], r[5]), par(r[8], r[9], r[10]), par(r[14], r[15], r[16]), par(r[19], r[20], r[0])
    hub = ccw([A[3], r[6], r[7], B[3], r[11], r[12], r[13], C[3], r[17], r[18], D[3]]); g = Frame(r[0], r[3]); mid, wide = g.long / 2, g.long
    for ring, room in ((A, (19, 16)), (B, (13, 12)), (C, (19, 14)), (D, (13, 16))): roof = cube(kit, ring, z, hub, r[3] if ring is A else r[0] if ring is D else (1e6, 0), room)
    aerials(kit, *Frame(D[0], D[1]).at(Frame(D[0], D[1]).long - 1.6, 5), roof + .05, g.turn); aerials(kit, *Frame(B[0], B[1]).at(4.5, 1.6), roof + .05, Frame(B[0], B[1]).turn)
    kit.walls(hub, z - 9, roof - .4, 'granite'); kit.cap(hub, roof - .4, 'roof')
    up = Frame(D[3], A[3]); band(kit, [up.at(0, 0), up.at(up.long, 0), up.at(up.long, 1), up.at(0, 1)], roof - .4, 1.3, .12, 'granite'); lattice(kit, up, 0, up.long, roof - 12.6, roof - .6, 1.55, 2)
    low = Frame(r[1], r[2]); eave, foot = roof - 16.6, roof - 19.4                                                            # sloped hall roof, its fascia and the shaded doors below
    at = lambda f, u, h: (*f.at(u, 0), h); sheet(kit, at(low, 0, eave), at(low, low.long, eave), at(up, up.long, roof - 12.4), at(up, 0, roof - 12.4), 12, 7)
    panel(kit, low, 0, low.long, foot, eave, 'glass-blue', 0)
    for i in range(13): kit.box(*low.at(min(low.long - .05, max(.05, low.long * i / 12)), -.04), foot, .09, .1, eave - foot, 'teal', low.turn)
    for h in (foot, eave - .12): kit.box(*low.at(low.long / 2, -.04), h, low.long, .12, .12, 'teal', low.turn)
    hall = Frame(low.at(0, 3), low.at(low.long, 3)); kit.cap(low.rect(0, low.long, 0, 3.1), foot, 'frame', False); lattice(kit, hall, 0, low.long, z, foot, 1.3, 1.55)
    kit.walls(low.rect(0, low.long, 3.05, 6), foot, eave, 'frame')
    for u in (low.long / 2 - 2, low.long / 2 + 2): panel(kit, hall, u - 1.7, u + 1.7, z + .05, z + 2.5, 'glass-light', .14); kit.box(*hall.at(u, -.17), z, .08, .08, 2.5, 'steel', hall.turn); kit.box(*hall.at(u, -.17), z + 2.45, 3.5, .12, .14, 'steel', hall.turn)
    kit.prism(g.rect(.05, wide - .05, 2.9, 20.4), z - 3, z, 'granite')
    arc = [(mid - 4.3 + 8.6 * i / 14, z + 3.1 + 1.35 * math.sin(math.pi * i / 14)) for i in range(15)]                          # barrel canopy between the cubes
    for (u0, h0), (u1, h1) in zip(arc, arc[1:]):
        q = [(*g.at(u0, 8), h0), (*g.at(u1, 8), h1), (*g.at(u1, 12.6), h1), (*g.at(u0, 12.6), h0)]; kit.face(q, 'glass-blue'); kit.face(q[::-1], 'glass-blue')
        for v in (8, 10.3, 12.6): c = ((u0 + u1) / 2, (h0 + h1) / 2); kit.face([(*g.at(u0, v), h0 - .16), (*g.at(u1, v), h1 - .16), (*g.at(u1, v), h1 + .16), (*g.at(u0, v), h0 + .16)], 'white'); kit.face([(*g.at(u1, v), h1 - .16), (*g.at(u0, v), h0 - .16), (*g.at(u0, v), h0 + .16), (*g.at(u1, v), h1 + .16)], 'white')
        kit.face([(*g.at(u0, 8), h0 + .16), (*g.at(u1, 8), h1 + .16), (*g.at(u1, 8.25), h1 + .16), (*g.at(u0, 8.25), h0 + .16)], 'white')
    for u in (mid - 4.2, mid + 4.2):
        for v in (8.2, 12.4): kit.drum(*g.at(u, v), z, .13, .13, 3.1, 'white', 10)
    c = Frame(up.at(.6, 3), up.at(up.long - .6, 3)); s = lambda u, v, h: (*c.at(u, v), roof - .4 + h)       # hipped skylight over the hall
    eaves, ridge = [s(0, 0, 1.6), s(c.long, 0, 1.6), s(c.long, 13, 1.6), s(0, 13, 1.6)], [s(1.6, 8.5, 5.6), s(c.long - 1.6, 8.5, 5.6)]
    kit.walls([p[:2] for p in eaves], roof - .4, roof + 1.2, 'teal')
    sheet(kit, eaves[0], eaves[1], ridge[1], ridge[0], 12, 6); sheet(kit, eaves[2], eaves[3], ridge[0], ridge[1], 12, 3)
    for tri in ((eaves[1], eaves[2], ridge[1]), (eaves[3], eaves[0], ridge[0])): kit.face(tri, 'glass-blue')
    for a, b in ((r[5], r[8]), (r[16], r[19])):                                       # blue doors in the side gaps
        d = Frame(a, b); soil = max(facade.GROUND(*d.at(d.long * k, 1.5)) for k in (.2, .5, .8)); kit.prism(d.rect(.1, d.long - .1, -1.2, 3), soil + 3.1, soil + 4.1, 'blue'); kit.cap(d.rect(.1, d.long - .1, -1.2, 3), soil + 3.1, 'white', False)
        kit.drum(*d.at(1, -.4), soil - 2, .4, .4, 5.1, 'blue', 14); lattice(kit, Frame(d.at(0, 3), d.at(d.long, 3)), .1, d.long - .1, soil + .1, soil + 3.1, 1.4, 1.5); kit.walls(d.rect(.1, d.long - .1, 3.02, 3.4), soil - 3, soil + 4.1, 'granite')


def stair(kit, r, z, foot):
    """Three flights from the brick court up to the doors. The hall axis lines up with the walk under 범정관."""
    r = ccw([tuple(p) for p in r]); g = Frame(r[0], r[3]); n = max(9, 3 * round((z - foot) / .48)); h, v, y = (z - foot) / n, 3.0, z; u0, u1 = 1.0, g.long - 1.0
    for i in range(n):
        y -= h; v -= .36; kit.prism(g.rect(u0, u1, v, v + .37), y - 4, y, 'granite'); kit.face([(*g.at(u0, v - .004), y - .02), (*g.at(u1, v - .004), y - .02), (*g.at(u1, v - .004), y - .04), (*g.at(u0, v - .004), y - .04)], 'granite-dark')
        kit.face([(*g.at(u0, v + .366), y), (*g.at(u1, v + .366), y), (*g.at(u1, v + .366), y + h - .03), (*g.at(u0, v + .366), y + h - .03)], 'granite-dark')
        if i % (n // 3) == n // 3 - 1 and i < n - 1: v -= 2.4; kit.prism(g.rect(u0, u1, v, v + 2.41), y - 4, y, 'granite')
    top, run = 3.0, 3.0 - v
    for a, b in ((.2, 1.0), (g.long - 1.0, g.long - .2)):
        for i in range(5): kit.prism(g.rect(a, b, top - run * (i + 1) / 5, top - run * i / 5), foot - 4, z - (z - foot) * i / 5 + .45, 'granite')
    for u in (g.long / 3, g.long * 2 / 3):
        for i in range(12): k = i / 11; kit.box(*g.at(u, top - .3 - (run - .6) * k), z - (z - foot) * k - .4, .05, .05, 1.35, 'steel', g.turn)
        a, b = (*g.at(u - .03, top - .3), z + .93), (*g.at(u - .03, top - run + .3), foot + .93); c, d = (*g.at(u + .03, top - run + .3), foot + .93), (*g.at(u + .03, top - .3), z + .93); kit.face([a, b, c, d], 'steel'); kit.face([d, c, b, a], 'steel')
    return v
