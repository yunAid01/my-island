"""석주선기념박물관, after the photo on the university site: two banded towers, a roofed passage with a glass bridge, a garden behind."""
import math
from facade import band
from fittings import bench, doors
from mass import Frame, block, glass_box, panel

RISE, STEPS, HALF, WIDE, FRONT, BACK, TALL = 1.19, 7, 7, 12, 12, 26, 14.4       # raised floor, its steps, half the passage, a tower's width, its front and back, its height


def courses(kit, ring, z, h):
    """Darker stone every other course; the lowest one is rough and stands out."""
    band(kit, ring, z - .2, 1.3, .12, 'granite-dark')
    for i in range(1, int((h - .6) / 1.7)): band(kit, ring, z + .5 + i * 1.7, .5, .03, 'granite-dark')


def peeps(kit, f, z, every=2.6):
    """A row of small square openings high in the wall."""
    n = max(2, int(f.long / every))
    for i in range(n): u = f.long * (i + .5) / n; panel(kit, f, u - .36, u + .36, z - .06, z + .66, 'stone', .05); panel(kit, f, u - .28, u + .28, z, z + .6, 'glass-dark', .07)


def poster(kit, f, u, z):
    """Exhibition banner: a hanbok, jacket over a full skirt."""
    p = lambda pts, mat, out: kit.face([(*f.at(u + a, -out), z + b) for a, b in pts], mat)
    kit.box(*f.at(u, -.12), z + 9.5, 6.4, .2, .14, 'steel', f.turn); panel(kit, f, u - 3, u + 3, z, z + 9.5, 'lilac', .1)
    p([(-2.1, 1.6), (2.1, 1.6), (.75, 5.4), (-.75, 5.4)], 'rose', .13)
    for s in (-1, 1): p([(s * .8, 7.1), (s * .8, 6.2), (s * 2.5, 4.9), (s * 2.7, 5.7)][::s], 'white', .14)
    p([(-.95, 5.2), (.95, 5.2), (.85, 7.2), (-.85, 7.2)], 'white', .15); p([(-.1, 3.6), (.12, 3.6), (.12, 6.5), (-.1, 6.5)], 'mat-red', .17)


def costume(kit, r, z, floors):
    f, d = Frame(r[0], r[1]), Frame(r[1], r[2]).long; w = f.long; c = w / 2
    for s in (-1, 1):
        span = lambda a, b, v0, v1: f.rect(*sorted((c + s * a, c + s * b)), v0, v1)
        tower = span(HALF, HALF + WIDE, FRONT, BACK)
        ring = [f.at(c + s * a, v) for a, v in ((c, 14), (HALF + WIDE, 14), (HALF + WIDE, BACK), (HALF, BACK), (HALF, d), (c, d))]; ring = ring if s < 0 else ring[::-1]
        block(kit, ring, z, ['blank', 'slits'], 'granite', 5); courses(kit, ring, z, 10)
        block(kit, tower, z, ['blank'] * 3, 'granite', TALL / 3); courses(kit, tower, z, TALL)
        wing = span(HALF + WIDE, c - 1, 3, 14); block(kit, wing, z, ['blank'], 'granite', 6.2); courses(kit, wing, z, 6.2)
        for g in (Frame(tower[0], tower[1]), Frame(tower[2], tower[3])): peeps(kit, g, z + TALL - 1.4)
        g = Frame(wing[0], wing[1]); peeps(kit, g, z + 4.9)
        for a in (-2.5, 2.5): kit.box(*g.at(g.long / 2 + a, -.3), z - .3, .8, .7, 4.7, 'white', g.turn)          # stone portal round a plain niche
        kit.box(*g.at(g.long / 2, -.3), z + 4.0, 5.8, .7, .75, 'white', g.turn); panel(kit, g, g.long / 2 - 2.1, g.long / 2 + 2.1, z, z + 4, 'white', .16); bench(kit, *g.at(g.long / 2, -.75), z + .03, g.turn, 2.6)
        side = Frame(tower[1], tower[2]) if s < 0 else Frame(tower[3], tower[0])
        near = lambda a, b: (a, b) if s < 0 else (side.long - b, side.long - a)                                    # measured from the front corner
        for a, b, lo, hi in ((.8, 2.2, RISE + .1, TALL - 1), (9.8, 13, RISE + 5.2, RISE + 7.8)):
            u0, u1 = near(a, b); panel(kit, side, u0, u1, z + lo, z + hi, 'frame', .13); n = round((hi - lo) / 1.7)
            for i in range(n): h = (hi - lo) / n; panel(kit, side, u0 + .07, u1 - .07, z + lo + i * h + .04, z + lo + (i + 1) * h - .04, 'glass', .16)
        doors(kit, side, near(5, 7)[0] + 1, z + RISE, 2, out=.14)
    poster(kit, f_front(f), c - HALF - WIDE / 2 - 1.6, z + 4)
    roof(kit, f, c, z)


def f_front(f): return Frame(f.at(0, FRONT), f.at(f.long, FRONT))


def roof(kit, f, c, z):
    """The passage roof lies on steel beams that run from tower to tower; the bridge hangs between the same walls."""
    ring, v = f.rect(c - HALF, c + HALF, FRONT + .8, BACK + 7), FRONT + 1.2
    kit.prism(ring, z + 10.05, z + 10.4, 'white'); kit.cap(ring, z + 10.05, 'white', False)
    while v < BACK + 7: kit.box(*f.at(c, v), z + 9.45, 2 * HALF, .22, .6, 'steel', f.turn); v += 2.6
    for u in (-4.6, 0, 4.6): kit.box(*f.at(c + u, (FRONT + BACK + 7.6) / 2), z + 9.7, .2, BACK - FRONT + 6, .35, 'steel', f.turn)
    deck = f.rect(c - HALF, c + HALF, 20, 23); kit.prism(deck, z + 5.5, z + 6.1, 'white'); kit.cap(deck, z + 5.5, 'white', False)
    glass_box(kit, f, c - HALF, c + HALF, 20.15, 22.85, z + 6.1, z + 8.6); lid = f.rect(c - HALF, c + HALF, 19.9, 23.1); kit.prism(lid, z + 8.6, z + 8.85, 'white'); kit.cap(lid, z + 8.6, 'white', False)


def lion(kit, x, y, z, turn):
    """Seated stone guardian on a plinth, looking out along -v."""
    c, s = math.cos(turn), math.sin(turn); at = lambda u, v: (x + u * c - v * s, y + u * s + v * c)
    kit.box(*at(0, 0), z - .4, 1.7, 2.3, .9, 'granite', turn); z += .5
    kit.drum(*at(0, .45), z, .72, .5, .85, 'stone-dark', 10); kit.drum(*at(0, .1), z + .5, .58, .46, .75, 'stone-dark', 10)
    for u in (-.34, .34): kit.drum(*at(u, -.42), z, .19, .16, .95, 'stone-dark', 8); kit.box(*at(u, -.58), z, .36, .5, .18, 'stone-dark', turn); kit.drum(*at(u * 1.1, -.12), z + 1.95, .16, .06, .24, 'stone-dark', 6)
    kit.drum(*at(0, -.2), z + 1.15, .5, .62, .4, 'stone-dark', 10); kit.drum(*at(0, -.2), z + 1.55, .62, .36, .5, 'stone-dark', 10); kit.box(*at(0, -.75), z + 1.3, .56, .4, .36, 'stone-dark', turn)
    for u in (-.2, .2): kit.box(*at(u, -.8), z + 1.72, .13, .1, .13, 'frame', turn)
    kit.box(*at(0, -.96), z + 1.56, .2, .06, .1, 'frame', turn)


def lantern(kit, x, y, z, turn):
    kit.box(x, y, z, .8, .8, .25, 'granite-dark', turn); kit.drum(x, y, z + .25, .17, .15, .95, 'granite', 8); kit.box(x, y, z + 1.2, .66, .66, .14, 'granite', turn)
    kit.box(x, y, z + 1.34, .4, .4, .42, 'lamp', turn); kit.box(x, y, z + 1.76, .95, .95, .12, 'granite-dark', turn); kit.drum(x, y, z + 1.88, .42, .08, .28, 'granite-dark', 8)


def yard(kit, r, z):
    """What feet touch: forecourt, both flights of steps, the passage floor and the garden behind it."""
    f, d = Frame(r[0], r[1]), Frame(r[1], r[2]).long; c = f.long / 2; tread, top = .34, z + RISE; run = tread * STEPS
    kit.prism(f.rect(c - HALF - WIDE, c + HALF + WIDE, -.6, FRONT), z - 1.5, z + .05, 'stone')
    for i in range(1, 7): v = i * 2; kit.cap(f.rect(c - 19, c + 19, v - .04, v + .04), z + .062, 'stone-dark')
    for i in range(-4, 5): kit.cap(f.rect(c + i * 4 - .04, c + i * 4 + .04, -.6, FRONT), z + .064, 'stone-dark')
    kit.prism(f.rect(c - HALF, c + HALF, FRONT, d), z - 1.5, top, 'granite')
    for i in range(1, STEPS):
        e = (STEPS - i) * tread; h = z + RISE * i / STEPS
        kit.prism(f.rect(c - HALF, c + HALF, FRONT - e, FRONT), z - .3, h, 'granite'); kit.prism(f.rect(c - HALF, c + HALF, d, d + e), z - 1.5, h, 'granite')
    for v0, v1 in ((FRONT - run - .2, FRONT), (d, d + run + .2)):
        for s in (-1, 1): kit.prism(f.rect(*sorted((c + s * HALF, c + s * (HALF - .5))), v0, v1), z - 1.5, top + .1, 'granite-dark')
    for s in (-1, 1):
        kit.cap(f.rect(*sorted((c + s * 2, c + s * 6.4)), 35, d - 2), top + .02, 'deck-lawn'); lion(kit, *f.at(c + s * 15.5, 1), z + .05, f.turn)
        for v in (39, 47, 55): lantern(kit, *f.at(c + s * 4.2, v), top, f.turn)
    for i in range(-2, 3): kit.box(*f.at(c + i * 4.6, .2), z, 2.6, .6, .5, 'granite', f.turn)
