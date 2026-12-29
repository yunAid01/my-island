"""The brick hall behind the court of 혜당관: white bands, brick piers, five tall windows, glazed entrance under a steel canopy."""
import facade
from entrance import lattice
from facade import band, crown
from fittings import doors
from mass import Frame, panel

T, TALL = 3.9, 15.6


def bays(kit, f, z0, z1, pitch, skip=lambda u: False):
    """Brick piers with a darker sunk field between them, so a long wall has depth."""
    n = max(2, round(f.long / pitch))
    for i in range(n + 1): u = min(f.long - .35, max(.35, f.long * i / n)); skip(u) or kit.box(*f.at(u, -.12), z0, .7, .3, z1 - z0, 'brick-red', f.turn)
    return [((i + .5) * f.long / n, f.long / n) for i in range(n)]


def front(kit, wall, z):
    f = Frame(wall.at(0, -.03), wall.at(wall.long, -.03)); mid = f.long / 2                          # glass hangs just clear of the brick
    for i in range(10):                                                              # white piers and glass along the court
        u0, u1 = f.long * i / 10, f.long * (i + 1) / 10
        if abs((u0 + u1) / 2 - mid) > 6.2: lattice(kit, f, u0 + .4, u1 - .4, z + .06, z + T - .75, 1.1, 1.05)
        if abs(u0 - mid) > 4.4: kit.box(*f.at(u0 if i else .3, -.1), z, .6, .34, T - .1, 'white', f.turn)
    kit.box(*f.at(f.long - .3, -.1), z, .6, .34, T - .1, 'white', f.turn)
    doors(kit, f, mid, z + .03, 4, 2.35, .08); kit.box(*f.at(mid, -.1), z + 2.95, 8.6, .3, .25, 'white', f.turn)
    for s in (mid - 5.7, mid + 4.3): lattice(kit, f, s, s + 1.4, z + .06, z + T - .75, .7, 1.05)
    # canopy: steel posts, white fascia, slatted soffit with lamps
    kit.prism(f.rect(mid - 6.4, mid + 6.4, -3.2, -.05), z + 3.05, z + 3.35, 'white', 'slate'); kit.cap(f.rect(mid - 6.4, mid + 6.4, -3.2, -.05), z + 3.05, 'wood', False)
    for u in (-5.8, -1.95, 1.95, 5.8): kit.drum(*f.at(mid + u, -2.9), z, .1, .1, 3.05, 'steel', 10); kit.drum(*f.at(mid + u, -2.9), z, .2, .2, .08, 'frame', 10)
    for u in (-4, 0, 4): kit.box(*f.at(mid + u, -1.6), z + 3.0, .8, .16, .06, 'lamp', f.turn)
    kit.box(*f.at(mid, -.75), z, 8.6, 1.2, .025, 'frame', f.turn)
    for i in range(5):                                                               # five tall windows in white surrounds
        u = mid - 4.6 + i * 2.3; a, b = z + T + 1, z + 2 * T + 1.9
        panel(kit, f, u - .72, u + .72, a + .25, b - .25, 'glass', .02)
        for s in (-.83, .83): kit.box(*f.at(u + s, -.12), a, .24, .36, b - a, 'white', f.turn)
        for h, d in ((a, .5), (b - .22, .36)): kit.box(*f.at(u, -d / 2 + .06), h, 1.9, d, .22, 'white', f.turn)
        kit.box(*f.at(u, -.05), a, .06, .08, b - a, 'frame', f.turn)
        for k in (.3, .62): kit.box(*f.at(u, -.05), a + (b - a) * k, 1.44, .08, .06, 'frame', f.turn)
    bays(kit, f, z + T + .1, z + TALL, 5, lambda u: abs(u - mid) < 6.6)


def side(kit, f, z, back=False):
    """Plain in the film; piers, high slit windows and downpipes are ours."""
    for u, wide in bays(kit, f, z - 4, z + TALL, 5.2):
        if facade.GROUND(*f.at(u, -1)) < z + 2 * T: panel(kit, f, u - wide / 2 + .7, u + wide / 2 - .7, z + T + .7, z + 2 * T + .4, 'brick-dark', .015)
        a, b = z + 3 * T + .3, z + 3 * T + 1.9
        for s in (-.85, 0, .85): panel(kit, f, u + s - .3, u + s + .3, a, b, 'glass', .02); kit.box(*f.at(u + s, -.04), a - .12, .76, .16, .1, 'white', f.turn); kit.box(*f.at(u + s, -.03), b + .02, .76, .12, .08, 'white', f.turn)
    for u in (1.4, f.long - 1.4): kit.drum(*f.at(u, -.12), z - 1, .08, .08, TALL + .6, 'steel', 6)
    if not back: return
    mid = f.long / 2; soil = max(facade.GROUND(*f.at(mid + k, -1)) for k in (-2, 0, 2)) + .04                 # back entrance from the road
    panel(kit, f, mid - 3.4, mid + 3.4, soil, soil + 3.3, 'white', .3)
    for s in (-3.55, 3.55): kit.box(*f.at(mid + s, -.8), soil - 1, .3, 1.7, 4.5, 'white', f.turn)
    kit.prism(f.rect(mid - 3.8, mid + 3.8, -2, .02), soil + 3.3, soil + 3.6, 'white', 'slate'); kit.cap(f.rect(mid - 3.8, mid + 3.8, -2, .02), soil + 3.3, 'wood', False); doors(kit, f, mid, soil + .03, 2, 2.3, .34)
    for s in (-1.4, 1.4): kit.box(*f.at(mid + s, -1.1), soil + 3.25, .6, .16, .06, 'lamp', f.turn)


def roof(kit, f, ring, z):
    """Stepped top: a second box, a glazed ridge, vents and the lift house."""
    deep = Frame(ring[1], ring[2]).long; up = f.rect(3.5, f.long - 3.5, 6, deep - 11); kit.walls(up, z, z + 2.6, 'brick-red'); crown(kit, up, z + 2.6, 'brick-red'); band(kit, up, z + 2.2, .3, .1, 'white')
    a = f.rect(8, f.long - 8, 9, 13); kit.walls(a, z + 2.6, z + 3.4, 'white'); lo, hi = z + 3.4, z + 5; p, q, r, s = a; m0, m1 = f.at(9, 11), f.at(f.long - 9, 11)
    kit.face([(*p, lo), (*q, lo), (*m1, hi), (*m0, hi)], 'glass-blue'); kit.face([(*r, lo), (*s, lo), (*m0, hi), (*m1, hi)], 'glass-blue'); kit.face([(*q, lo), (*r, lo), (*m1, hi)], 'glass-blue'); kit.face([(*s, lo), (*p, lo), (*m0, hi)], 'glass-blue')
    for i in range(1, 7):
        t = i / 7; mix = lambda a, b: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
        for low, high in ((mix(p, q), mix(m0, m1)), (mix(s, r), mix(m0, m1))):
            g = Frame(low, high); k = [(*g.at(0, -.05), lo + .05), (*g.at(0, .05), lo + .05), (*g.at(g.long, .05), hi + .05), (*g.at(g.long, -.05), hi + .05)]; kit.face(k, 'teal'); kit.face(k[::-1], 'teal')
    for i in range(4): x = 7 + i * 4.4; kit.box(*f.at(x, deep - 5), z + .05, 2.6, 1.6, 1.5, 'white', f.turn); kit.box(*f.at(x, deep - 5.83), z + .3, 2.1, .06, 1.0, 'louvre', f.turn); kit.drum(*f.at(x, deep - 5), z + 1.55, .55, .55, .12, 'frame', 12)
    for i in range(3): kit.drum(*f.at(f.long - 5 - i * 1.6, 3), z + .05, .22, .22, 1.2, 'steel', 8); kit.drum(*f.at(f.long - 5 - i * 1.6, 3), z + 1.25, .36, .3, .22, 'steel', 8)


def hall(kit, f, ring, court, z):
    kit.walls(ring, z - 13, court + TALL, 'brick-red'); crown(kit, ring, court + TALL, 'brick-red')
    for h, tall, out in ((T - .1, .34, .24), (TALL - 1.05, .4, .34)): band(kit, ring, court + h, tall, out, 'white')
    front(kit, Frame(ring[0], ring[1]), court)
    for i in (1, 2, 3): side(kit, Frame(ring[i], ring[(i + 1) % 4]), court, i == 2)
    roof(kit, Frame(ring[0], ring[1]), ring, court + TALL)
