"""Half-timbered and stepped-gable houses: the garden row, the brown inn, and the alpine village."""
from random import Random
from craft import flowers, quoins, slab
from shops import shopfront
from entries import corners, ground
from form import Kit, beam, gable, lathe
from mass import Frame, panel


def timbering(k, f, u0, u1, z0, z1, mat='half-timber', bay=1.9, cross=True):
    """Posts, rails and braces laid on a wall."""
    n = max(1, round((u1 - u0) / bay)); w = (u1 - u0) / n; p = lambda u, z: (*f.at(u, -.05), z)
    for z in (z0 + .12, z1 - .12): beam(k, p(u0, z), p(u1, z), .1, .24, mat)
    for i in range(n + 1): beam(k, p(u0 + i * w, z0), p(u0 + i * w, z1), .2, .1, mat)
    if cross:
        for i in range(n + 1): [beam(k, p(u0 + i * w, z1 - .85), p(u0 + i * w + s * w * .22, z1 - .15), .1, .14, mat) for s in (-1, 1) if 0 <= i + s * .5 <= n]      # knee braces, clear of the windows


def casing(k, f, a, b, z0, z1, mat, wide=.12, out=.13):
    """Surround standing proud of the wall, so the glass sits in real shade. The sill reaches a little further."""
    p = lambda u, d, z: (*f.at(u, -d), z); A, B, C, D = a - wide, b + wide, z0 - wide, z1 + wide
    for q in ((A, a, C, D), (b, B, C, D), (a, b, z1, D), (a, b, C, z0)): k.face([p(q[0], out, q[2]), p(q[1], out, q[2]), p(q[1], out, q[3]), p(q[0], out, q[3])], mat)
    for q in ([p(A, 0, D), p(A, 0, C), p(A, out, C), p(A, out, D)], [p(B, out, D), p(B, out, C), p(B, 0, C), p(B, 0, D)], [p(A, out, D), p(B, out, D), p(B, 0, D), p(A, 0, D)],
              [p(a, out, z0), p(a, 0, z0), p(a, 0, z1), p(a, out, z1)], [p(b, 0, z0), p(b, out, z0), p(b, out, z1), p(b, 0, z1)], [p(a, 0, z1), p(b, 0, z1), p(b, out, z1), p(a, out, z1)], [p(a, out, z0), p(b, out, z0), p(b, 0, z0), p(a, 0, z0)]): k.face(q, mat)


def windows(k, f, u0, u1, z, h, share=.5, bay=2.4, glass='glass', trim='ivory', box=None):
    n = max(1, round((u1 - u0) / bay)); w = (u1 - u0) / n
    for i in range(n):
        a = u0 + (i + .5 - share / 2) * w; b = a + w * share
        panel(k, f, a, b, z, z + h, glass, .015); casing(k, f, a, b, z, z + h, trim); panel(k, f, (a + b) / 2 - .04, (a + b) / 2 + .04, z, z + h, trim, .05)
        slab(k, f, a - .2, b + .2, z - .2, z - .1, .24, trim)
        for t in ((.36, .68) if h > 1.7 else (.5,)): slab(k, f, a, b, z + h * t - .025, z + h * t + .025, .055, trim)
        if b - a > 1.5: [slab(k, f, a + (b - a) * t - .025, a + (b - a) * t + .025, z, z + h, .055, trim, under=False) for t in (.25, .75)]
        if box: flowers(k, f, a - .1, b + .1, z - .46, box)


def house(k, f, u0, u1, v0, v1, z, floors, wall, roof, pitch=1.1, tall=3.1, shape='gable', wood=True, shop='royal'):
    """One party-wall house. Gable faces the street (v = v0)."""
    r = f.rect(u0, u1, v0, v1); h = z + floors * tall; k.walls(r, z - 3, h, wall)
    g = Frame(f.at(0, v0), f.at(f.long, v0)); wares = ('cone', 'bread', 'flower', 'cup', 'star', 'hat')[int(u0) % 6]; shopfront(k, g, u0 + .12, u1 - .12, z, shop, 'ivory', None, wares, (.5, .3, .7)[int(u0) % 3], 3.05); not wood and [quoins(k, g, u, z + 3.3, h - .1, 'ivory', s) for u, s in ((u0 + .02, 1), (u1 - .02, -1))]
    for i in range(1, floors):
        windows(k, f, u0, u1, z + i * tall + .85, 1.45, .44, 2.3, box='bloom-violet' if i % 2 else 'rose-red')
        if wood: timbering(k, f, u0, u1, z + i * tall, z + (i + 1) * tall, 'half-timber', 2.3, False)
    if shape == 'gable':
        t = (u1 - u0) / 2 * pitch; gable(k, f, u0, u1, v0, v1, h, t, roof, wall, .45, 'v')
        if wood: P = lambda u, zz: (*f.at(u, v0 - .05), zz); m = (u0 + u1) / 2; beam(k, P(m, h), P(m, h + t * .92), .2, .1, 'half-timber'); beam(k, P(u0 + (m - u0) * .45, h + t * .45), P(u1 - (u1 - m) * .45, h + t * .45), .1, .2, 'half-timber')
        windows(k, f, (u0 + u1) / 2 - .7, (u0 + u1) / 2 + .7, h + .35, 1.1, .8, 1.4)
    else:                                                    # stepped canal-house gable, roof behind
        n, w = 4, (u1 - u0); t = w * .52; gable(k, f, u0 + .1, u1 - .1, v0 + .4, v1, h, t * .92, roof, wall, .2, 'v')
        for i in range(n): a = u0 + w / 2 * i / n; k.prism(f.rect(a, u1 - (a - u0), v0 - .05, v0 + .4), h + t * i / n, h + t * (i + 1) / n + .12, wall, 'ivory')
        windows(k, f, (u0 + u1) / 2 - .7, (u0 + u1) / 2 + .7, h + .5, 1.2, .8, 1.4)
    return h


def row(park):
    """Lane of narrow painted houses along the south side of the seasons garden."""
    ring, z = park.building(-200, -357); rng, k = Random(11), Kit(); f = Frame((-137, -347.6), (-246.5, -345.6)); u = 0; i = 0
    walls = ('cream', 'blush', 'sky', 'butter', 'mint', 'brick-red', 'ivory', 'rose', 'terracotta', 'lilac'); roofs = ('shingle', 'shingle-wine', 'slate-roof', 'red-roof', 'mint-roof')
    while u < f.long - 4:
        w = min(rng.uniform(5.2, 7.4), f.long - u); w = f.long - u if f.long - u - w < 4 else w
        house(k, f, u, u + w - .08, rng.uniform(0, .5), 10 if u < 60 else 13, z, rng.choice((2, 2, 3)), walls[i % 10], roofs[(i * 3) % 5], rng.uniform(.95, 1.3), 2.9, 'step' if i % 3 == 1 else 'gable', i % 3 != 1, ('royal', 'red', 'green-rail', 'orange')[i % 4]); u += w; i += 1
    k.bake('place-gable-row')


def cottage(park):
    """Dark-roofed inn by the stage and the long restaurant north of the garden."""
    ring, z = park.building(-112, -345); k = Kit(); f = Frame((-93, -335.5), (-126, -337)); L = f.long
    k.walls(f.rect(0, L, 0, 15.6), z - 3, z + 6.4, 'cream'); timbering(k, f, 0, L, z + 3.2, z + 6.4, 'half-timber', 2.6); ground(k, f, .4, L - .4, z, 'wine', 'ivory', 'cast-rock', 3, 1.6, .85, 'glass-light', 'rose-red', 'green-rail'); corners(k, f, 0, L, z - .3, z + 3.3); windows(k, f, 0, L, z + 4.05, 1.45, .4, 2.6, box='bloom-violet')
    gable(k, f, 0, L, 0, 15.6, z + 6.4, 6.4, 'shingle', 'cream', .7)
    for u in (6, 16, 26): gable(k, f, u - 2.4, u + 2.4, 1.4, 8, z + 8, 2.6, 'shingle', 'butter', .3, 'v'); k.walls(f.rect(u - 2.4, u + 2.4, 1.4, 8), z + 6.4, z + 8, 'butter'); windows(k, Frame(f.at(u - 2.4, 1.4), f.at(u + 2.4, 1.4)), .5, 4.3, z + 7, 1.6, .5, 1.9)
    k.bake('place-brown-inn')
    ring, z = park.building(-160, -216); k = Kit()
    for a, b, d, h, roof in (((-189.5, -238.5), (-172, -238.5), 19, 4.6, 'shingle'), ((-171, -231), (-124, -231.5), 22, 4.8, 'shingle'), ((-123, -228), (-100, -231), 14, 4.4, 'shingle'), ((-209, -232), (-191, -232), 12, 4.6, 'shingle-wine')):
        f = Frame(a, b); L = f.long; k.walls(f.rect(0, L, 0, d), z - 3, z + h, 'cream'); ground(k, f, .4, L - .4, z, 'red', 'ivory', 'cast-rock', 3.2, 2.1, .65, 'glass-light', 'rose-red', None, 'cloth'); corners(k, f, 0, L, z - .3, z + h); gable(k, f, 0, L, 0, d, z + h, d * .3, roof, 'cream', .9)
    for x, y in ((-172, -237), (-121, -226)): lathe(k, x, y, z - 1, [(2.6, 0), (2.6, 6.6), (2.9, 6.8)], 'ivory', 12); lathe(k, x, y, z + 5.8, [(3.3, 0), (1.6, 1.8), (0, 4.6)], 'shingle', 12)
    k.bake('place-garden-grill')
