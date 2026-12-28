"""Brick halls, each read from the owner's reference photographs."""
import math
import porch
from facade import band
from mass import Frame, block, glass_box, panel, plant, pyramid


def prow(kit, f, z, floors, long=0):
    """West end of the humanities / commerce / education wings: a blank brick prow, glass slots, a glass pyramid."""
    w, top = f.long, z + floors * 3.9 + 1.1
    ring = [f.at(0, 0), f.at(w * .22, -2.6), f.at(w / 2, -5.4), f.at(w * .78, -2.6), f.at(w, 0)]
    kit.walls(ring, z - 9, z + 3.9, 'granite'); kit.walls(ring, z + 3.9, top, 'brick-tan'); kit.cap(ring, top, 'roof')
    band(kit, ring, top - .3, .35, .2, 'granite')
    for a, b in ((1, 2), (2, 3)):
        g = Frame(ring[a], ring[b]); u = g.long / 2
        panel(kit, g, u - 1.1, u + 1.1, z + 1, top - 2.2, 'glass', .06); panel(kit, g, u - .05, u + .05, z + 1, top - 2.2, 'frame', .1)
        for i in range(int((top - z - 3) / 1.3)): panel(kit, g, u - 1.1, u + 1.1, z + 1.2 + i * 1.3, z + 1.3 + i * 1.3, 'frame', .1)
    pyramid(kit, [f.at(w * .16, 2.6), f.at(w * .3, -1.9), f.at(w / 2, -4), f.at(w * .7, -1.9), f.at(w * .84, 2.6)], top + .1, 3.2, 'glass-light', .1, 'white')


def wing(kit, ring, z, floors, west):
    """Long brick wing: prow to the west, stair blocks on the roof and at the back."""
    f, g = Frame(ring[west], ring[(west + 1) % 4]), Frame(ring[(west + 1) % 4], ring[(west + 2) % 4])
    top = block(kit, ring, z, ['small'] + ['pane'] * (floors - 1), 'brick-tan'); band(kit, ring, z + 3.75, .3, .15, 'granite'); band(kit, ring, top - .35, .35, .22, 'granite')
    prow(kit, f, z, floors)
    block(kit, g.rect(g.long - 9, g.long + .4, 3, f.long - 3), top, ['blank'], 'brick-tan', 3.6)
    plant(kit, g, g.long * .55, 5, top, 8, 7, 3.4, 'brick-tan')
    for i in range(6): kit.box(*g.at(6 + i * 2.2, 3), top, 1.5, 1.2, 1.3, 'white', g.turn)


BOX = lambda x0, x1, y0, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def courses(kit, ring, z, top):
    """Stone lines over the ground floor and under the parapet."""
    band(kit, ring, z + 3.74, .2, .13, 'stone'); band(kit, ring, top - .3, .3, .2, 'stone')


def door(kit, ring, z):
    """One lobby on each long side of a wing: both lawns lead somewhere."""
    for i in (0, 1):
        found = porch.spot([porch.edges(ring)[2 * i]], z); found and porch.lobby(kit, *found, wall='granite', pairs=2)


def humanities(kit, r, z, floors):          # 인문관 and the low arcade that joins it to 상경관
    wing(kit, BOX(43, 110, 183, 204), z, floors, 3); block(kit, BOX(82, 106, 204, 228), z, ['columns', 'small', 'small'], 'brick-tan'); door(kit, BOX(43, 82, 183, 204), z)


def education(kit, r, z, floors):           # 사범관
    wing(kit, BOX(42, 117, 309, 326), z, floors, 3); block(kit, BOX(84, 107, 286, 309), z, ['columns', 'small', 'small'], 'brick-tan'); door(kit, BOX(42, 84, 309, 326), z)


def commerce(kit, r, z, floors):            # 상경관: wing on the axis, a glazed cross bar and two rear blocks
    wing(kit, BOX(41, 82, 245, 270), z, floors, 3)
    door(kit, BOX(41, 79, 245, 270), z)
    top = block(kit, BOX(79, 101, 228, 286), z, ['whiteglass'] * floors, 'white')
    for y in (228, 265): block(kit, BOX(101, 118, y, y + 20), z, ['small'] + ['pane'] * (floors - 1), 'brick-tan'); block(kit, BOX(110, 118, y + 4, y + 16), top, ['blank'], 'brick-tan', 3.4)


def social(kit, r, z, floors):              # 사회과학관: hung green glass box, glazed corner by the stairs
    top = block(kit, r, z, ['pane'] * floors, 'brick-orange'); courses(kit, r, z, top)
    f = Frame(r[1], r[2])
    glass_box(kit, f, 30, 49, -3, 0, z + 4.4, top + .4, 'glass')
    for u in (32, 47): kit.drum(*f.at(u, -2.2), z - 6, .4, .4, 10.4, 'granite', 10)
    panel(kit, f, 25.5, 28, z, top, 'glass', .1)
    glass_box(kit, f, -.4, 3.4, -.4, 3.4, z, top + 1.6, 'glass-light', 1.9)
    plant(kit, f, 62, 8, top, 9, 7, 3.4, 'brick-orange')


def vault(kit, f, u0, u1, v0, v1, z):
    """Long pale barrel skylight on white posts."""
    kit.walls(f.rect(u0, u1, v0, v1), z, z + 1.3, 'white')
    arc = [(v0 - .3 + (v1 - v0 + .6) * i / 8, z + 1.3 + 1.2 * math.sin(math.pi * i / 8)) for i in range(9)]
    for (a, p), (b, q) in zip(arc, arc[1:]): kit.face([(*f.at(u0, a), p), (*f.at(u1, a), p), (*f.at(u1, b), q), (*f.at(u0, b), q)], 'skylight')
    for u, turn in ((u0, 1), (u1, 0)):
        pts = [(*f.at(u, v), h) for v, h in arc]; kit.face(pts[::-1] if turn else pts, 'white')


def engineering(wall):                      # 제1·2 (red) and 제3 (dark) engineering halls
    def make(kit, r, z, floors):
        top = block(kit, r, z, ['triple'] * floors, wall, foot='granite'); band(kit, r, z - .12, .26, .22, 'stone'); band(kit, r, top - .1, .3, .42, 'white')
        for i, (a, b) in enumerate(zip(r, r[1:] + r[:1])):
            f = Frame(a, b)
            if f.long < 20: continue
            for k in range(int(f.long / 5.2 + .45) + 1):          # brick pilasters between the bays
                u = min(f.long - .35, max(.35, k * f.long / int(f.long / 5.2 + .45)))
                kit.box(*f.at(u, -.12), z - 1, .7, .3, top - z + 1.9, wall, f.turn)
            if f.long < 30: glass_box(kit, f, f.long / 2 - 1.5, f.long / 2 + 1.5, -.9, 0, z + 1, top + 1.8, 'glass-light', 1.5)
        long = max((Frame(a, b) for a, b in zip(r, r[1:] + r[:1])), key=lambda f: f.long)
        plant(kit, long, long.long * .3, 8, top, 10, 7, 3.4, wall)
        vault(kit, long, long.long * .42, long.long * .92, 4.5, 10, top)
        for i in range(7): kit.box(*long.at(long.long * .06 + i * 2.1, 4), top, 1.4, 1.1, 1.5, 'white', long.turn)
    return make


def software(kit, r, z, floors):            # 소프트웨어 ICT관: white balcony bands, glazed stair at the end
    top = block(kit, r, z, ['small'] + ['pane'] * (floors - 1), 'brick-orange'); courses(kit, r, z, top)
    f = Frame(r[0], r[1])
    for i in range(1, floors):
        y = z + i * 3.9
        kit.prism(f.rect(16, 45, -1.8, 0), y - .25, y + .95, 'white')
        kit.cap(f.rect(16, 45, -1.8, 0), y - .25, 'white', False)
        panel(kit, f, 16, 45, y + .95, y + 3.3, 'glass', .06)
    kit.prism(f.rect(15.5, 45.5, -2, 0), top - .1, top + .4, 'white')
    glass_box(kit, f, f.long - 6.5, f.long + .6, -.6, 6, z, top + 1.5, 'glass', 2.2)
    for i in range(floors + 1): kit.prism(f.rect(f.long - 7, f.long + 1, -1, 6.4), z + i * 3.9 - .4, z + i * 3.9 + .5, 'white')
    plant(kit, f, 9, 9, top, 12, 9, 3.6, 'white')


def media(kit, r, z, floors):               # 미디어센터
    top = block(kit, r, z, ['pane'] * floors, 'brick-orange'); courses(kit, r, z, top)
    f = Frame(r[2], r[3]) if len(r) < 4 else Frame(r[1], r[2])
    plant(kit, f, 10, 8, top, 8, 7, 3, 'brick-orange')


def music(kit, r, z, floors):               # 난파음악관: tan brick, small square windows, blank end tower
    top = block(kit, r, z, ['small'] * floors, 'brick-tan'); courses(kit, r, z, top)
    f = Frame(r[15], r[16])
    block(kit, f.rect(f.long - 13, f.long + .4, -.5, 13), z, ['blank'] * floors + ['blank'], 'brick-tan')
    kit.prism(f.rect(8, 18, -4, 0), z + 3.3, z + 4, 'white'); kit.cap(f.rect(8, 18, -4, 0), z + 3.3, 'white', False)
    for u in (8.5, 17.5): kit.drum(*f.at(u, -3.5), z - 2, .3, .3, 5.3, 'white', 8)


def art(kit, r, z, floors):                 # 미술관
    top = block(kit, r, z, ['pane'] + ['small'] * (floors - 1), 'brick-tan'); courses(kit, r, z, top)
    f = Frame(r[0], r[1]); plant(kit, f, 30, 10, top, 8, 8, 3.6, 'brick-tan'); plant(kit, f, 45, 10, top, 10, 6, 2.4, 'steel')
    kit.drum(222, -28, z - 9, 9, 9, top + 1.3 - z + 9, 'brick-tan', 36); band(kit, [(222 + 9 * math.cos(i * math.tau / 36), -28 + 9 * math.sin(i * math.tau / 36)) for i in range(36)], top + .9, .4, .1, 'granite')


def rotc(kit, r, z, floors):                # 학군단: tan brick behind a concrete frame on two storeys
    top = block(kit, r, z, ['pane'] * floors, 'brick-tan')
    for a, b in zip(r, r[1:] + r[:1]):
        f = Frame(a, b)
        if f.long < 20: continue
        n = round(f.long / 4.4)
        for i in range(n + 1): kit.box(*f.at(f.long * i / n, -1.2), z - 3, .5, .6, 10.6, 'concrete', f.turn)
        kit.prism(f.rect(0, f.long, -1.6, 0), z + 7.5, z + 8.1, 'concrete'); kit.cap(f.rect(0, f.long, -1.6, 0), z + 7.5, 'concrete', False)
        plant(kit, f, f.long * .5, 8, top, 11, 6, 3, 'brick-tan')
        break
