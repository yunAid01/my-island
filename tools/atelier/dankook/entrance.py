"""범정관 up close: gridded lobby glass, revolving doors, soffit lights, flagpoles (read from the drone film, 0:30-0:39)."""
import math
from mass import Frame, panel


def lattice(kit, f, u0, u1, z0, z1, wide=1.05, high=1.0, door=False):
    """Dark curtain wall: real posts standing 9 cm proud of the glass, thinner rails between them."""
    panel(kit, f, u0, u1, z0, z1, 'glass-dark', 0)
    n, m = max(1, round((u1 - u0) / wide)), max(1, round((z1 - z0) / high))
    for i in range(n + 1): kit.box(*f.at(min(u1 - .04, max(u0 + .04, u0 + (u1 - u0) * i / n)), -.05), z0, .08, .1, z1 - z0, 'frame', f.turn)
    for j in range(m + 1): kit.box(*f.at((u0 + u1) / 2, -.03), min(z1 - .06, z0 + (z1 - z0) * j / m), u1 - u0, .06, .06, 'frame', f.turn)


def revolving(kit, f, u, v, z, r=1.5, h=2.6):
    """Glass drum with four leaves, a dark canopy ring and a red mat in front."""
    x, y = f.at(u, v); ring = [(x + r * math.cos(i * math.tau / 20), y + r * math.sin(i * math.tau / 20)) for i in range(20)]
    for i, (a, b) in enumerate(zip(ring, ring[1:] + ring[:1])):
        g = Frame(a, b); side = abs(math.sin(i * math.tau / 20 + .16 - f.turn))
        if side < .72: kit.face([(*a, z), (*b, z), (*b, z + h), (*a, z + h)], 'glass-dark'); kit.face([(*b, z), (*a, z), (*a, z + h), (*b, z + h)], 'glass-dark')
        if i % 5 == 2: kit.box(*a, z, .08, .08, h, 'frame', g.turn)
    kit.drum(x, y, z + h, r + .12, r + .12, .45, 'frame', 24); kit.cap([(x + (r + .12) * math.cos(-i * math.tau / 24), y + (r + .12) * math.sin(-i * math.tau / 24)) for i in range(24)], z + h, 'frame', False)
    for a in (.4, .4 + math.pi / 2): kit.box(x, y, z + .02, 2 * r - .15, .05, h - .02, 'glass-dark', f.turn + a); kit.box(x, y, z + 1.0, 2 * r - .15, .09, .06, 'steel', f.turn + a)
    kit.box(*f.at(u, v - r - 1.1), z, 2.2, 1.7, .03, 'mat-red', f.turn)


def flag(kit, x, y, z, turn, face, high=11, wide=2.7, tall=1.8):
    """Tapered pole on a granite foot with a cloth that waves."""
    kit.drum(x, y, z - .4, .3, .3, .65, 'granite', 12); kit.drum(x, y, z + .25, .075, .045, high, 'steel', 8); kit.drum(x, y, z + .25 + high, .09, .02, .16, 'line-yellow', 8)
    if not face: return
    c, s, n = math.cos(turn), math.sin(turn), 12; top = z + high - .1
    p = lambda u, w, out=0: (x + c * (.06 + u * wide) - s * (math.sin(u * 7 + w) * .16 * u + out), y + s * (.06 + u * wide) + c * (math.sin(u * 7 + w) * .16 * u + out), top - w * tall - .22 * u * u)
    def cloth(u0, u1, w0, w1, mat, out=0):
        a, b, c2, d = p(u0, w1, out), p(u1, w1, out), p(u1, w0, out), p(u0, w0, out); kit.face([d, c2, b, a], mat)
        a, b, c2, d = p(u0, w1, -out), p(u1, w1, -out), p(u1, w0, -out), p(u0, w0, -out); kit.face([a, b, c2, d], mat)
    for i in range(n): cloth(i / n, (i + 1) / n, 0, 1, 'line-white' if face == 'korea' else 'flag-navy')
    if face != 'korea': return
    for i in range(24):                    # the red and blue circle, split by its wave
        for j in range(8):
            u, w = (i + .5) / 24, (j + .5) / 8; dx, dy = (u - .5) * wide, (.5 - w) * tall; r = tall / 4 * 1.05
            if dx * dx + dy * dy < r * r: cloth(i / 24, (i + 1) / 24, j / 8, (j + 1) / 8, 'flag-red' if dy > .55 * r * math.sin(dx / r * 3) * -.6 else 'flag-blue', .03)
    for u, w, lean in ((.2, .24, 1), (.8, .76, 1), (.8, .24, -1), (.2, .76, -1)):
        for i in (-1, 0, 1): cloth(u + i * .032 - .012, u + i * .032 + .012, w + i * .035 * lean - .1, w + i * .035 * lean + .1, 'frame', .03)


def details(kit, f, z, mid, lift):
    for s in (-1, 1):
        for k in range(3): kit.box(*f.at(mid + s * (4.3 + k * 4.3), 8.6), z + lift - .06, .5, .5, .05, 'lamp', f.turn)        # soffit lights
        u0, u1 = sorted((mid + s * 9.6, mid + s * 25.2)); lattice(kit, f_shift(f, 4.2), u0, u1, z + .05, z + lift)
        g = Frame(f.at(mid - 9.6, 17), f.at(mid - 9.6, 4.2)) if s < 0 else Frame(f.at(mid + 9.6, 4.2), f.at(mid + 9.6, 17)); lattice(kit, g, 0, g.long, z + .05, z + lift, 1.28)
        revolving(kit, f, mid + s * 10.5, 2.55, z + .05)
    return kit


def f_shift(f, v): return Frame(f.at(0, v), f.at(f.long, v))
