"""Museums, halls, sheds and the stadium stand."""
import math
from facade import band, crown, storeys
from fittings import handrail, rail
from mass import Frame, block, glass_box, panel, plant, pyramid
from shapes import offset

T = 3.9


def stripes(kit, ring, z, h, mat='granite-dark', gap=1.5):
    for i in range(1, int(h / gap)): band(kit, ring, z + i * gap, .14, .05, mat)


def costume(kit, r, z, floors):             # 석주선기념박물관: two banded stone wings either side of a glazed entrance
    f = Frame(r[0], r[1])
    w, d = f.long, Frame(r[1], r[2]).long
    for u0, u1, v0, v1, n in ((0, w * .43, 14, d, 2), (w * .57, w, 14, d, 2), (3, w * .36, 0, 14, 1), (w * .64, w - 3, 0, 14, 1), (w * .33, w * .44, 10, 24, 3), (w * .56, w * .67, 10, 24, 3)):
        ring = f.rect(u0, u1, v0, v1)
        block(kit, ring, z, ['blank'] + ['slits'] * (n - 1), 'granite', 5)
        stripes(kit, ring, z, n * 5)
    glass_box(kit, f, w * .43, w * .57, 17, d - 12, z, z + 11.5, 'glass-light')


def yeonmin(kit, r, z, floors):             # 연민기념관
    top = block(kit, r, z, ['blank'] * floors, 'granite'); stripes(kit, r, z, floors * T)
    f = Frame(r[2], r[3]); glass_box(kit, f, 5, 14, -.6, 6, z, top + 1.4, 'glass-dark')


def history(kit, r, z, floors):             # 단국역사관: pale stone cube, fins above, columns and a dark portal below
    f, t = Frame(r[0], r[1]), 4.2
    w, d = f.long, Frame(r[1], r[2]).long
    low = f.rect(0, w, 18, d)               # rear annex: slanted stone fins, black upper band, green roof
    top = block(kit, low, z, ['blank', 'fins', 'blank'], 'slate', t); band(kit, low, z + t - .3, .5, .5, 'granite'); kit.cap(offset(low, -5), top + .14, 'deck-lawn')
    r, d = f.rect(0, w, 0, 18), 18
    kit.walls(r, z - 9, z, 'stone-dark')
    storeys(kit, f.rect(w * .4, w, 0, d), z, ['blank'] * 2, t, 'granite', {0: ['blank', 'blank']})
    storeys(kit, f.rect(5, w * .4, 6, d), z, ['curtain'] * 2, t)
    for u in range(5): kit.box(*f.at(.9 + u * w * .39 / 4.6, .9), z - 1, 1.3, 1.3, 2 * t + 1, 'slate', f.turn)
    for v in range(1, 4): kit.box(*f.at(.9, .9 + v * 5), z - 1, 1.3, 1.3, 2 * t + 1, 'slate', f.turn)
    kit.cap(r, z + 2 * t, 'granite', False)
    top = storeys(kit, r, z + 2 * t, ['blank', 'fins', 'fins', 'fins'][:floors - 2], t, 'granite')
    crown(kit, r, top, 'granite')
    panel(kit, f, w * .82, w, z + 3 * t, top + 1.1, 'granite', .1)
    panel(kit, f, w * .42, w * .66, z, z + 2.9 * t, 'slate', .1); panel(kit, f, w * .45, w * .64, z, z + 2.7 * t, 'glass', .16)
    for i in range(5): panel(kit, f, w * .45, w * .64, z + i * 2.6, z + .12 + i * 2.6, 'frame', .2)
    panel(kit, f, w * .04, w * .2, z + 2.55 * t, z + 2.75 * t, 'glass-dark')
    for i in range(9): panel(kit, f, w * .74 + i * 1.0, w * .74 + i * 1.0 + .5, z + 1.1 * t, z + 1.6 * t, 'glass-dark')


def concert(kit, r, z, floors):             # 콘서트홀: deep flat canopy on wide stone piers
    f = Frame(r[0], r[1])
    top = block(kit, f.rect(3, f.long - 3, 8, 44), z, ['blank'] * 3, 'granite')
    panel(kit, Frame(f.at(3, 8), f.at(f.long - 3, 8)), 8, f.long - 14, z, z + 3.6, 'glass')
    panel(kit, Frame(f.at(3, 8), f.at(f.long - 3, 8)), 8, f.long - 14, z + 6.4, z + 8, 'glass')
    for i in range(7): kit.box(*f.at(3.8 + i * (f.long - 7.6) / 6, 4.2), z - 3, 1.1, 5, top - z + 3, 'granite', f.turn)
    wall = Frame(f.at(3, 8), f.at(f.long - 3, 8))                  # concert banners between the piers, on a rail
    for i, mat in enumerate(('mat-red', 'teal', 'flag-navy')):
        u = wall.long * (.5 + i * .165); panel(kit, wall, u - .9, u + .9, z + 3.9, z + 6.2, mat, .12); panel(kit, wall, u - .55, u + .55, z + 4.2, z + 4.32, 'line-yellow', .14); panel(kit, wall, u - .55, u + .1, z + 4.5, z + 4.6, 'white', .14); kit.box(*wall.at(u, -.09), z + 6.2, 2.1, .14, .07, 'steel', wall.turn)
    slab = f.rect(-1, f.long + 1, -2, 12)
    kit.prism(slab, top, top + .8, 'white', 'roof'); kit.cap(slab, top, 'white', False)


def gym(kit, r, z, floors):                 # 체육관: steel-clad vault, glazed entrance to the west
    f = Frame(r[0], r[1])
    w, d, n, side, rise = f.long, Frame(r[1], r[2]).long, 24, 9.5, 6
    arc = [(w * i / n, z + side + rise * math.sin(math.pi * i / n)) for i in range(n + 1)]
    kit.walls(r, z - 9, z + side, 'steel')
    for (u0, a), (u1, b) in zip(arc, arc[1:]):
        for v, flip in ((0, 0), (d, 1)):
            q = [(*f.at(u0, v), z + side), (*f.at(u1, v), z + side), (*f.at(u1, v), b), (*f.at(u0, v), a)]
            kit.face(q[::-1] if flip else q, 'steel')
        p = [(*f.at(u0, -.8), a + .3), (*f.at(u1, -.8), b + .3), (*f.at(u1, d + .8), b + .3), (*f.at(u0, d + .8), a + .3)]
        kit.face(p, 'roof-metal')
        kit.face([(x, y, h - .35) for x, y, h in p[::-1]], 'steel')
        kit.face([(*f.at(u0, -.8), a - .05), (*f.at(u1, -.8), b - .05), (*f.at(u1, -.8), b + .3), (*f.at(u0, -.8), a + .3)], 'white')
    glass_box(kit, f, 9, w - 14, -.6, 0, z, z + 4.6, 'glass')
    for a, b in ((r[1], r[2]), (r[3], r[0])):
        g = Frame(a, b); m = int(g.long / 6.6)
        for i in range(m + 1): kit.box(*g.at(min(g.long - .3, 1.7 + i * 6.6), -.16), z - 5, .45, .34, side + 5, 'louvre', g.turn)      # steel ribs carry the vault
        for i in range(9): panel(kit, g, 3 + i * 6.6, 7 + i * 6.6, z + 5.6, z + 7.4, 'glass'); panel(kit, g, 3 + i * 6.6, 7 + i * 6.6, z + 1.2, z + 3, 'glass')


def bearpit(kit, r, z, floors):             # 베어토피아: bent dark-stone reading room above a reflecting pool
    a, b, c = (184, 41), (217, 28), (247, 49)
    pool = [(188, 48), (217, 38), (239, 52), (240, 72), (186, 63)]
    kit.walls(pool, z - 4, z + 1.1, 'slate'); kit.cap(pool, z + .9, 'pool')
    edge = offset(pool, -.5)
    for i in range(5):
        j = (i + 1) % 5
        kit.face([(*pool[i], z + 1.1), (*pool[j], z + 1.1), (*edge[j], z + 1.1), (*edge[i], z + 1.1)], 'granite-dark')
        kit.face([(*edge[j], z + .8), (*edge[i], z + .8), (*edge[i], z + 1.1), (*edge[j], z + 1.1)], 'slate')
    for p, q in ((a, b), (b, c)):
        f = Frame(p, q)
        ring = f.rect(-.6, f.long + .6, 0, 8.5)
        kit.walls(ring, z - 6, z + 1.2, 'slate'); storeys(kit, offset(ring, -.35), z + 1.2, ['curtain'], 3.6)
        kit.walls(ring[:2] + [f.at(f.long + .6, .5), f.at(-.6, .5)], z + 1.2, z + 4.8, 'slate')
        kit.cap(ring, z + 4.8, 'slate', False); kit.walls(ring, z + 4.8, z + 6.4, 'slate'); crown(kit, ring, z + 6.4, 'slate', .4); kit.cap(offset(ring, -.6), z + 6.6, 'cobble')
        if p == b: kit.prism(f.rect(1, f.long - 2, -2, 0), z + 4.6, z + 4.75, 'blue')
        for i in range(3): kit.drum(*f.at(8 + i * 7, 4), z + 6.6, .06, .06, 2.62, 'frame', 6); kit.drum(*f.at(8 + i * 7, 4), z + 8.6, 1.7, 0, .6, 'white', 8, False); kit.box(*f.at(10 + i * 7, 5.5), z + 6.6, 1.3, .8, .7, 'brick-red', f.turn)
    plant(kit, Frame(a, b), 26, 4.5, z + 6.4, 5, 4, 2, 'white')


def labs(kit, r, z, floors):                # 종합실험동: white frame, rough brown brick
    kit.walls(r, z - 9, z, 'granite')
    f = Frame(r[1], r[2])
    for ring, n in ((r, floors), (f.rect(0, f.long, 26, Frame(r[2], r[3]).long), floors + 1)):
        top = block(kit, ring, z, ['rough'] * n, 'white', 4.6)
        for a, b in zip(ring, ring[1:] + ring[:1]):
            g = Frame(a, b); k = max(1, round(g.long / 6.4))
            for i in range(k):
                for s in range(n): panel(kit, g, g.long * i / k + .6, g.long * (i + 1) / k - .6, z + s * 4.6 + .3, z + s * 4.6 + 2.2, 'brick-rough', .04)


def seat(kit, f, u, v, z, mat):
    """One moulded seat: pan, back and a foot, few enough faces for a thousand of them."""
    p = lambda a, b, h: (*f.at(u + a, v + b), z + h)
    for q, m in (([p(-.22, -.2, .45), p(.22, -.2, .45), p(.22, .2, .43), p(-.22, .2, .43)], mat), ([p(-.22, .2, .43), p(.22, .2, .43), p(.22, .3, .82), p(-.22, .3, .82)], mat), ([p(-.22, -.2, 0), p(.22, -.2, 0), p(.22, -.2, .45), p(-.22, -.2, .45)], 'louvre')): kit.face(q, m)
    kit.face([p(.22, .3, 0), p(-.22, .3, 0), p(-.22, .3, .82), p(.22, .3, .82)], mat)


def stand(kit, r, z, floors):               # 대운동장 stand: concrete terraces, thin rising steel roof
    k = max(range(4), key=lambda i: (round(math.dist(r[i], r[(i + 1) % 4]), -1), r[i][0] - r[i][1]))
    f, d = Frame(r[k], r[(k + 1) % 4]), 26
    for i in range(15): kit.prism(f.rect(0, f.long, i * 1.35, d), z - 3, z + 1.2 + i * .52, 'concrete')
    top = z + 8.5
    for i in range(1, 14, 2):                                   # rows of seats, three aisles left free
        v, h = i * 1.35 + .75, z + 1.2 + i * .52
        for j in range(int(f.long / .62)):
            u = .5 + j * .62
            if min(abs(u - f.long * k / 4) for k in (1, 2, 3)) < .9 or u > f.long - .4: continue
            seat(kit, f, u, v, h, 'letters' if (j // 12 + i // 2) % 3 else 'flag-red')
    for u in (.1, f.long - .1): rail(kit, [f.at(u, 1), f.at(u, 1.3)], z + 1.2, False); handrail(kit, f, u, [(.4 + i * 1.35, z + 1.2 + i * .52) for i in range(15)])
    p = lambda u, v, h: (*f.at(u, v), h)
    lo, hi = top + 4.2, top + 7.5
    kit.face([p(-3, d + 1, lo), p(f.long + 3, d + 1, lo), p(f.long + 3, 3, hi), p(-3, 3, hi)], 'steel')
    kit.face([p(-3, 3, hi + .4), p(f.long + 3, 3, hi + .4), p(f.long + 3, d + 1, lo + .4), p(-3, d + 1, lo + .4)], 'white')
    kit.face([p(-3, 3, hi), p(f.long + 3, 3, hi), p(f.long + 3, 3, hi + .4), p(-3, 3, hi + .4)], 'brick-dark')
    for i in range(10):
        u = 1 + i * (f.long - 2) / 9
        kit.drum(*f.at(u, d - 2), z, .3, .25, lo - z + .3, 'brick-dark', 8)
        kit.drum(*f.at(u, 12), z, .22, .2, hi - z - 1.2, 'brick-dark', 8)
