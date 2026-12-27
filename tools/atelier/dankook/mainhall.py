"""범정관, measured from the drone film: 84.2 m front, 4.3 m storeys, a 6.6 m portico and three octagons."""
import math
import facade
from facade import band, crown, storeys
from entrance import details, flag
from mass import Frame, block, glass_box, octagon, panel, pyramid
from shapes import offset

LIFT, FLOOR, T = 6.6, 7.35, 4.3            # underside of the first office floor, its floor line, storey height


def rail(kit, ring, z, closed=True):
    for a, b in list(zip(ring, ring[1:] + ring[:1]))[:None if closed else -1]:
        f = Frame(a, b)
        for h in (.45, 1.0): kit.box(*f.at(f.long / 2, .25), z + h, f.long, .05, .05, 'steel', f.turn)
        for i in range(int(f.long / 2) + 1): kit.box(*f.at(i * f.long / max(1, int(f.long / 2)), .25), z, .05, .05, 1.0, 'steel', f.turn)


def clock(kit, f, u, z, r=1.5):
    """Twelve dark marks and two hands straight on the granite."""
    x, y = f.at(u, -.06)
    p = lambda a, d, w: (x + f.t[0] * (math.cos(a) * d - math.sin(a) * w), y + f.t[1] * (math.cos(a) * d - math.sin(a) * w), z + math.sin(a) * d + math.cos(a) * w)
    bars = [(i * math.pi / 6, r - (.42 if i % 3 == 0 else .3), r, .15 if i % 3 == 0 else .1) for i in range(12)] + [(1.05, 0, .75, .06), (2.6, 0, 1.15, .045)]
    for a, d0, d1, w in bars: kit.face([p(a, d0, -w), p(a, d1, -w), p(a, d1, w), p(a, d0, w)], 'roof-dark')


def main_hall(kit, r, z, floors):
    f = Frame(r[7], r[8]); w, d, mid = f.long, 17.3, f.long / 2
    in0, in1 = 13.65, w - 13.65
    body = f.rect(in0, in1, 0, d)
    kit.cap(body, z + .05, 'granite'); kit.walls(body, z - 9, z + .05, 'granite-dark'); kit.cap(body, z + LIFT, 'granite', False); kit.walls(body, z + LIFT, z + FLOOR, 'granite')
    details(kit, f, z, mid, LIFT)            # glass lobbies either side of the passage
    for u, face in ((23.2, None), (26.1, 'korea'), (29.0, 'navy')): x, y = f.at(u, -20.3); flag(kit, x, y, facade.GROUND(x, y), f.turn, face)
    for i, low in enumerate((z + FLOOR, z + FLOOR + T)): band(kit, body, low + .92, .5, .012, 'granite-dark')
    for s in (4.3, 12.9, 17.3, 21.5, 25.9):
        for u in (mid - s, mid + s):
            kit.box(*f.at(u, .75), z, 1.25, 1.25, LIFT, 'granite', f.turn)
            if s < 5: kit.box(*f.at(u, d - .75), z, 1.25, 1.25, LIFT, 'granite', f.turn)
    two = storeys(kit, body, z + FLOOR, ['office'] * 2, T, 'granite')
    step = 12.5                             # the third floor stands back in the middle behind a terrace
    high = two + T + 1.65
    for u0, u1, v in ((in0, mid - step, 0), (mid + step, in1, 0)):
        part = f.rect(u0, u1, v, d); storeys(kit, part, two, ['office'], T, 'granite'); kit.walls(part, two + T, high, 'granite'); crown(kit, part, high, 'granite', .4); rail(kit, part, high + .5)
    kit.cap(body, two + .04, 'roof'); terrace = f.rect(mid - step, mid + step, 0, 5); rail(kit, terrace[:2], two + .1, False)
    kit.walls(f.rect(mid - step, mid + step, d - .4, d), two, high, 'granite')
    core = octagon(*f.at(mid, 9.6), 10.39, f.turn)
    top = storeys(kit, core, two + .04, ['tall'], 11.4, 'granite'); crown(kit, core, top, 'granite', .6)
    clock(kit, Frame(f.at(mid - 4, 0), f.at(mid + 4, 0)), 4, top - 2.4)
    drum = octagon(*f.at(mid, 9.6), 7.9, f.turn); kit.walls(drum, top, top + 3.3, 'roof-dark')
    pyramid(kit, drum, top + 3.3, 5.8, 'roof-dark', .35, 'frame'); kit.drum(*f.at(mid, 9.6), top + 8.5, .75, .6, 1.2, 'roof-dark', 8); kit.drum(*f.at(mid, 9.6), top + 9.7, .75, .02, .7, 'roof-dark', 8)
    for u, slot in ((9.65, 12.0), (w - 9.65, w - 12.0)):
        ring = octagon(*f.at(u, 9.66), 10.44, f.turn)
        up = block(kit, ring, z, ['slit'] * 5, 'granite', T, top='granite'); storeys(kit, ring, up, ['peep'], 3.6, 'granite'); crown(kit, ring, up + 3.6, 'granite', .9)
        for i in range(5): band(kit, ring, z + 1.3 + i * T, .95, .02, 'granite-dark')
        panel(kit, f, slot - .75, slot + .75, z + .6, z + 21.6, 'frame', .05); panel(kit, f, slot - .62, slot + .62, z + .7, z + 21.5, 'glass-dark', .09)
        for i in range(10): panel(kit, f, slot - .62, slot + .62, z + 2.6 + i * 2.15, z + 2.72 + i * 2.15, 'frame', .12)
    back = Frame(f.at(in1, d), f.at(in0, d)); glass_box(kit, back, back.long / 2 - 4.3, back.long / 2 + 4.3, -.25, 0, z + LIFT + .3, two + 1.2, 'glass-dark', 2.1)
    for u0, u1 in ((0, 20.6), (w - 20.6, w)): block(kit, f.rect(u0, u1, 19.4, 43.2), z, ['small'] * 3, 'granite', 3.9)
    for u0, u1 in ((.6, 20), (w - 20, w - .6)): kit.walls(f.rect(u0, u1, 15, 19.6), z - 6, z + 11, 'granite'); kit.cap(f.rect(u0, u1, 15, 19.6), z + 11, 'roof')
