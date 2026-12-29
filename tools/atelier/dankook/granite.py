"""Stone, concrete and metal buildings, read from the reference photographs."""
import math
from facade import band, crown, storeys
from fittings import doors
from mass import Frame, block, glass_box, octagon, panel, plant, pyramid
from shapes import offset

T = 3.9


def sunroof(kit, f, u0, u1, v0, v1, z):
    """The dark field of panels under a white frame seen from the air, with open white louvres over the front end."""
    n, m = round((u1 - u0) / 2.1), max(2, round((v1 - v0) / 2.2)); a, b = (u1 - u0) / n, (v1 - v0) / m
    for i in range(n):
        for j in range(m): kit.prism(f.rect(u0 + i * a + .1, u0 + (i + 1) * a - .1, v0 + j * b + .1, v0 + (j + 1) * b - .1), z, z + .16, 'steel', 'solar')
    for v in (v0 - .5, v1 + .5): kit.box(*f.at((u0 + u1) / 2, v), z, u1 - u0 + 1.2, .3, .45, 'white', f.turn)
    for u in (u0 - .5, u1 + .5): kit.box(*f.at(u, (v0 + v1) / 2), z, .3, v1 - v0 + 1.2, .45, 'white', f.turn)
    for u in (u1 + 2, u1 + 11):
        for v in (v0, v1): kit.box(*f.at(u, v), z, .22, .22, 1.7, 'white', f.turn)
    for v in (v0, v1): kit.box(*f.at(u1 + 6.5, v), z + 1.7, 9.6, .2, .22, 'white', f.turn)
    for i in range(12): kit.box(*f.at(u1 + 2 + i * .82, (v0 + v1) / 2), z + 1.88, .3, v1 - v0 + .8, .14, 'white', f.turn)


def law(kit, r, z, floors):                 # 중재관(법학동·대학원동): seven storeys on columns, green lift shaft
    f = Frame(r[0], r[1])
    d = Frame(r[1], r[2]).long
    tall = f.rect(0, f.long, 0, d)
    low = [f.at(0, Frame(r[1], r[2]).long - 34), r[2], r[3], r[4], r[5]]
    top = block(kit, tall, z + T, ['ribbon'] * (floors - 1), 'granite', foot=None)
    pilotis(kit, f, d, z)
    glass_box(kit, f, f.long / 2 - 2.4, f.long / 2 + 2.4, -4, 1, z + T + .4, top + 5.5, 'glass-light', 2.4)
    kit.prism(f.rect(-1, f.long + 1, 8, d - 6), top + 3, top + 3.5, 'white'); kit.cap(f.rect(-1, f.long + 1, 8, d - 6), top + 3, 'white', False); sunroof(kit, f, 4, f.long - 12, 9.4, d - 7.4, top + 3.5); storeys(kit, f.rect(2, f.long - 2, 10, d - 8), top, ['curtain'], 3)
    e = Frame(tall[2], tall[3])            # black slate end with the glazed stair, seen from the bear plaza
    kit.prism(e.rect(-.4, e.long + .4, -.5, 7), z - 9, top + 1.6, 'slate'); glass_box(kit, e, 3, 8.5, -1.2, 0, z + 1, top + .5, 'glass-light', 1.8)
    for i in range(36): kit.prism(f.rect(-20, 1, -12 + i * .8, 18), z - 9, z - 5.6 + i * .155, 'granite')      # broad open steps beside the pilotis
    g = Frame(r[2], r[3])
    r2 = block(kit, [g.at(f.long - 2, 0), g.at(g.long, 0), g.at(g.long, 36), g.at(f.long - 2, 36)], z, ['small'] + ['ribbon'] * 4, 'granite')
    plant(kit, g, g.long - 12, 14, r2, 9, 8, 3.4, 'granite')


def pilotis(kit, f, d, z, deep=20):
    """The open ground storey of the official photograph: round columns, a pale ceiling, and the lobby set far back."""
    w, ring = f.long, f.rect(0, f.long, 0, d); kit.walls(ring, z - 13, z, 'granite'); kit.cap(ring, z, 'stone'); kit.cap(ring, z + T, 'white', False)
    lobby = f.rect(2.4, w - 2.4, deep, d - 1); storeys(kit, lobby, z, ['small'], T, 'granite', {0: ['curtain']}); doors(kit, Frame(lobby[0], lobby[1]), (w - 4.8) / 2, z, 3, out=.24)
    for v in (1.1, 7.2, 13.3): [kit.drum(*f.at(u, v), z, .55, .55, T, 'white', 14) for u in (1.1, w / 2 - 5, w / 2 + 5, w - 1.1)]
    for i in range(int((d - deep) / 6.4)): [kit.drum(*f.at(u, deep + 5 + i * 6.4), z, .5, .5, T, 'white', 12) for u in (.9, w - .9)]
    for u in (w / 2 - 1.7, w / 2 + 1.7): kit.drum(*f.at(u, -3.2), z - 13, .5, .5, 13 + T + .4, 'white', 14)          # these carry the glass shaft, right down to the steps


def glocal(kit, r, z, floors):              # 글로컬 산학협력관: grey panels, ribbon windows, full-height glass slot
    top = block(kit, r, z, ['columns'] + ['ribbon'] * (floors - 1), 'steel')
    f = Frame(r[1], r[2])
    glass_box(kit, f, f.long * .55, f.long * .55 + 6.5, -.3, 1, z + T, top - 2.4, 'glass', 2.2)
    block(kit, f.rect(6, f.long - 4, 5, 22), top, ['blank'], 'steel', 2.6)
    e = Frame(r[2], r[3]); panel(kit, e, e.long / 2 - 2, e.long / 2 + 1, z + 5, top + .9, 'slate')


def lattice(kit, f, u0, u1, z0, z1):
    """Arabesque screen: overlapping rings and an eight-point star in every cell."""
    panel(kit, f, u0, u1, z0, z1, 'concrete', .3)
    for u in (u0 + .1, u1 - .1):                             # brackets back to the wall
        for i in range(4): kit.box(*f.at(u, -.17), z0 + .1 + (z1 - z0 - .3) * i / 3, .12, .36, .12, 'steel', f.turn)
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
