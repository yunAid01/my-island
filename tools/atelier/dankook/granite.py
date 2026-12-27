"""Stone, concrete and metal buildings, read from the reference photographs."""
import math
from facade import band, crown, storeys
from mass import Frame, block, glass_box, octagon, panel, plant, pyramid
from shapes import offset

T = 3.9


def main_hall(kit, r, z, floors):           # 범정관: open double-height colonnade, octagon ends, lantern with clock
    f = Frame(r[7], r[8])
    w, lift = f.long, 6.2
    for a, b, v in ((0, math.dist(r[5], r[6]), math.dist(r[6], r[7])), (w - math.dist(r[0], r[1]), w, math.dist(r[8], r[0]))): block(kit, f.rect(a, b, 24.8, v), z, ['small'] * 3, 'granite')
    body = f.rect(0, w, 0, 25)
    for u0, u1 in ((0, w / 2 - 7), (w / 2 + 7, w)): storeys(kit, f.rect(u0, u1, 4.5, 24), z, ['curtain'], lift)   # passage stays open in the middle
    kit.cap(body, z + .05, 'granite'); kit.walls(body, z - 9, z + .05, 'granite-dark'); kit.cap(body, z + lift, 'granite', False)
    for i in range(12):
        for v in (.7, 24.3): kit.box(*f.at(16 + i * (w - 32) / 11, v), z, 1.1, 1.1, lift, 'granite', f.turn)
    crown(kit, body, storeys(kit, f.rect(20, w - 20, 0, 25), z + lift, ['small'] * 3, 3.7, 'granite'), 'granite')
    for u in (8.5, w - 8.5):
        ring = octagon(*f.at(u, 12.5), 14.4, f.turn)
        block(kit, ring, z, ['blank'] + ['slits'] * floors, 'granite', 3.7)
        for i in range(1, floors + 1): band(kit, ring, z + i * 3.7, .5, .03, 'granite-dark')
    core = octagon(*f.at(w / 2, 12.5), 13.2, f.turn)
    top = block(kit, core, z + lift, foot=None, looks=['blank', 'blank', 'small', 'slot'], wall='granite', tall=3.9)
    pyramid(kit, offset(core, -1.2), top + 1.1, 6.2, 'roof-dark', .6, 'frame')
    kit.drum(*f.at(w / 2, 12.5), top + 7.2, .5, .05, 3, 'roof-dark', 8)
    clock(kit, f, w / 2, top - 1.6)


def clock(kit, f, u, z, r=1.7):
    x, y = f.at(u, -.75)
    for rad, mat, out in ((r, 'roof-dark', 0), (r * .86, 'white', .06)):
        pts = [(x + f.t[0] * rad * math.cos(a) + f.t[1] * out, y + f.t[1] * rad * math.cos(a) - f.t[0] * out, z + rad * math.sin(a)) for a in (i * math.tau / 28 for i in range(28))]
        kit.face(pts, mat)
    for a, long in ((1.05, .8), (2.6, 1.25)):
        c, s = math.cos(a), math.sin(a)
        p = lambda d, w: (x + f.t[0] * (c * d - s * w) + f.t[1] * .1, y + f.t[1] * (c * d - s * w) - f.t[0] * .1, z + s * d + c * w)
        kit.face([p(0, -.07), p(long, -.05), p(long, .05), p(0, .07)], 'roof-dark')


def library(kit, r, z, floors):             # 퇴계기념중앙도서관: four granite cubes round a blue skylight
    par = lambda a, b, c: [a, b, c, (a[0] + c[0] - b[0], a[1] + c[1] - b[1])]
    cubes = [par(r[3], r[4], r[5]), par(r[8], r[9], r[10]), par(r[14], r[15], r[16]), par(r[19], r[20], r[0])]
    core = [cubes[0][3], cubes[1][3], cubes[2][3], cubes[3][3]]
    for i, ring in enumerate(cubes):
        kit.walls(ring, z - 9, z, 'granite-dark')
        storeys(kit, offset(ring, -1.2), z, ['curtain'], T)
        for a, b in zip(ring, ring[1:] + ring[:1]):
            f = Frame(a, b)
            for k in range(5): kit.box(*f.at(.6 + (f.long - 1.2) * k / 4, .6), z - 1, 1, 1, T + 1, 'granite', f.turn)
        kit.cap(ring, z + T, 'granite', False)
        top = storeys(kit, ring, z + T, ['small'] * (floors - 1), T, 'granite')
        crown(kit, ring, top, 'granite')
        if i != 2: plant(kit, Frame(ring[0], ring[1]), 13, 16, top, 9, 7, 4, 'granite')
    top = block(kit, offset(core, 1.5), z, ['curtain'] * floors, 'granite')
    pyramid(kit, offset(core, -1), top + 1, 2.4, 'glass-light', .4, 'frame')
    # tall glass atrium between the two front cubes, sloped canopy below
    a, b = r[0], r[3]; e = Frame(a, b) if (b[0] - a[0]) * (core[0][1] - a[1]) - (b[1] - a[1]) * (core[0][0] - a[0]) > 0 else Frame(b, a)
    glass_box(kit, e, .5, e.long - .5, 3, 14, z, top - 2, 'glass-light', 2.2)
    kit.face([(*e.at(.5, -3), z + 5), (*e.at(e.long - .5, -3), z + 5), (*e.at(e.long - .5, 3), z + 10), (*e.at(.5, 3), z + 10)], 'glass-light')


def law(kit, r, z, floors):                 # 중재관(법학동·대학원동): seven storeys on columns, green lift shaft
    f = Frame(r[0], r[1])
    d = Frame(r[1], r[2]).long
    tall = f.rect(0, f.long, 0, d)
    low = [f.at(0, Frame(r[1], r[2]).long - 34), r[2], r[3], r[4], r[5]]
    top = block(kit, tall, z, ['columns'] + ['ribbon'] * (floors - 1), 'granite')
    glass_box(kit, f, f.long / 2 - 2.4, f.long / 2 + 2.4, -4, 1, z + 3, top + 5.5, 'glass-light', 2.4)
    kit.prism(f.rect(-1, f.long + 1, 8, d - 6), top + 3, top + 3.5, 'steel'); storeys(kit, f.rect(2, f.long - 2, 10, d - 8), top, ['curtain'], 3)
    e = Frame(tall[2], tall[3])            # black slate end with the glazed stair, seen from the bear plaza
    kit.prism(e.rect(-.4, e.long + .4, -.5, 7), z - 9, top + 1.6, 'slate'); glass_box(kit, e, 3, 8.5, -1.2, 0, z + 1, top + .5, 'glass-light', 1.8)
    for i in range(36): kit.prism(f.rect(-20, 1, -12 + i * .8, 18), z - 9, z - 5.6 + i * .155, 'granite')      # broad open steps beside the pilotis
    g = Frame(r[2], r[3])
    r2 = block(kit, [g.at(f.long - 2, 0), g.at(g.long, 0), g.at(g.long, 36), g.at(f.long - 2, 36)], z, ['small'] + ['ribbon'] * 4, 'granite')
    plant(kit, g, g.long - 12, 14, r2, 9, 8, 3.4, 'granite')


def glocal(kit, r, z, floors):              # 글로컬 산학협력관: grey panels, ribbon windows, full-height glass slot
    top = block(kit, r, z, ['columns'] + ['ribbon'] * (floors - 1), 'steel')
    f = Frame(r[1], r[2])
    glass_box(kit, f, f.long * .55, f.long * .55 + 6.5, -.3, 1, z + T, top - 2.4, 'glass', 2.2)
    block(kit, f.rect(6, f.long - 4, 5, 22), top, ['blank'], 'steel', 2.6)
    e = Frame(r[2], r[3]); panel(kit, e, e.long / 2 - 2, e.long / 2 + 1, z + 5, top + .9, 'slate')


def lattice(kit, f, u0, u1, z0, z1):
    """Arabesque screen: overlapping rings and an eight-point star in every cell."""
    panel(kit, f, u0, u1, z0, z1, 'granite-dark', .3)
    n, m = round((u1 - u0) / 1.25), round((z1 - z0) / 1.25)
    a, b = (u1 - u0) / n, (z1 - z0) / m
    p = lambda u, z: (*f.at(u, -.42), z)
    def bar(ua, za, ub, zb, w=.07):
        long = math.hypot(ub - ua, zb - za); s, c = (zb - za) / long * w, (ub - ua) / long * w
        kit.face([p(ua + s, za - c), p(ub + s, zb - c), p(ub - s, zb + c), p(ua - s, za + c)], 'white')
    for i in range(n):
        for j in range(m):
            u, y = u0 + (i + .5) * a, z0 + (j + .5) * b
            pts = [(u + .62 * a * math.cos(k * math.pi / 4), y + .62 * b * math.sin(k * math.pi / 4)) for k in range(8)]
            for k in range(8): bar(*pts[k], *pts[(k + 1) % 8])
    for q in ((u0, z0, u1, z0), (u1, z0, u1, z1), (u1, z1, u0, z1), (u0, z1, u0, z0)): bar(*q, .16)


def international(kit, r, z, floors):       # 국제관: glazed heart, arabesque screens on the west wing
    glass = ['curtain'] * floors
    top = block(kit, r, z, ['columns'] + ['small'] * (floors - 1), 'granite', faces={7: glass, 8: glass, 0: ['curtain', 'blank', 'blank', 'blank', 'blank', 'blank']})
    band(kit, r, z + T - .3, .5, .2, 'beige')
    f = Frame(r[0], r[1])
    for u0, u1 in ((.6, f.long / 2 - .7), (f.long / 2 + .7, f.long - .6)):
        lattice(kit, f, u0, u1, z + 7.6, top - 1.5)
    kit.box(*f.at(f.long / 2, -.1), z + T, .8, .5, top - z - T + 1, 'glass-dark', f.turn)
    g = Frame(r[4], r[5]); plant(kit, g, 16, 9, top, 16, 9, 3.4, 'granite')
