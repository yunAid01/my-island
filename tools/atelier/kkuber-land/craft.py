"""What a builder adds to a wall: doors, shopfronts, shutters, awnings, cornices, columns, lanterns, hanging signs. All in metres.

Every piece hangs on a Frame: u runs along the wall, `out` is how far it stands proud, z is height.
Doors follow the shared island rule: 2.3 m high, at least 0.95 m a leaf.
"""
import math
import numpy as np
import facade
from form import lathe, tube
from mass import Frame

DOOR, LEAF = 2.3, .98
DOORS = []                                         # every door made: wall, place along it, half its width; finish.py keeps these clear


def shift(f, out): return Frame(f.at(0, -out), f.at(f.long, -out))


def soil(f, u0, u1, out=.7):
    """Lowest and highest ground in front of a stretch of wall."""
    h = [facade.GROUND(*f.at(u, -out)) for u in np.linspace(u0, u1, 5)] if facade.GROUND else [0]; return min(h), max(h)


def slab(k, f, u0, u1, z0, z1, out, mat, back=0., under=True, top=None):
    """Block standing proud of the wall; the face against the wall is left out."""
    p = lambda u, d, z: (*f.at(u, -d), z)
    k.face([p(u0, out, z0), p(u1, out, z0), p(u1, out, z1), p(u0, out, z1)], mat)
    k.face([p(u0, back, z0), p(u0, out, z0), p(u0, out, z1), p(u0, back, z1)], mat); k.face([p(u1, out, z0), p(u1, back, z0), p(u1, back, z1), p(u1, out, z1)], mat)
    k.face([p(u0, out, z1), p(u1, out, z1), p(u1, back, z1), p(u0, back, z1)], top or mat)
    if under: k.face([p(u0, back, z0), p(u1, back, z0), p(u1, out, z0), p(u0, out, z0)], mat)


def pane(k, f, u0, u1, z0, z1, mat, out=.02):
    k.face([(*f.at(u, -out), z) for u, z in ((u0, z0), (u1, z0), (u1, z1), (u0, z1))], mat)


def cornice(k, f, u0, u1, z, mat='ivory', deep=.45, teeth=.55, tooth=None):
    """Three stepped mouldings over a row of brackets."""
    for h, d in ((0, .4), (.16, .7), (.32, 1)): slab(k, f, u0, u1, z + h, z + h + .17, deep * d, mat, under=True)
    if teeth:
        n = max(2, round((u1 - u0) / teeth))
        for i in range(n): u = u0 + (u1 - u0) * (i + .5) / n; slab(k, f, u - .09, u + .09, z - .22, z, deep * .62, tooth or mat)


def pilaster(k, f, u, z0, z1, mat='ivory', wide=.42, out=.16):
    a, b = u - wide / 2, u + wide / 2
    slab(k, f, a - .07, b + .07, z0, z0 + .45, out + .07, mat); slab(k, f, a, b, z0 + .45, z1 - .35, out, mat, under=False); slab(k, f, a - .06, b + .06, z1 - .35, z1 - .22, out + .06, mat); slab(k, f, a - .12, b + .12, z1 - .22, z1, out + .12, mat)


def quoins(k, f, u, z0, z1, mat='ivory', side=1, out=.07):
    """Corner stones, long and short in turn; side says which way they reach."""
    for i in range(int((z1 - z0) / .5)): w = .62 if i % 2 else .38; slab(k, f, *sorted((u, u + side * w)), z0 + i * .5 + .02, z0 + i * .5 + .46, out, mat)


def column(k, x, y, z, h, r=.22, mat='ivory', n=12):
    lathe(k, x, y, z, [(r * 1.7, 0), (r * 1.7, r * .5), (r * 1.4, r * .6), (r * 1.45, r * .95), (r * 1.05, r * 1.2), (r * 1.05, h * .35), (r * .86, h - r * 2.1), (r * 1.1, h - r * 1.9), (r * .95, h - r * 1.7), (r * 1.6, h - r * .6), (r * 1.6, h)], mat, n)


def door(k, f, u, z, leaves=2, tone='wine', trim='ivory', light=True, steps=True, leaf=LEAF):
    """Frame, panelled leaves with glass, handles, a light above, and steps down to the soil."""
    w = leaves * leaf; DOORS.append((f, u, w / 2)); a, b, top = u - w / 2, u + w / 2, z + DOOR + (.55 if light else 0)
    for q in ((a - .16, a), (b, b + .16)): slab(k, f, *q, z, top, .2, trim)
    slab(k, f, a - .16, b + .16, top, top + .18, .24, trim); slab(k, f, a - .26, b + .26, top + .18, top + .27, .34, trim)
    if light: slab(k, f, a, b, z + DOOR, z + DOOR + .1, .14, trim); pane(k, f, a, b, z + DOOR + .1, top, 'glass-light', .05); [slab(k, f, a + w * t - .03, a + w * t + .03, z + DOOR + .1, top, .09, trim) for t in (.25, .5, .75)]
    for i in range(leaves):
        c, d = a + i * leaf, a + (i + 1) * leaf; pane(k, f, c, d, z, z + DOOR, tone, .05)
        for s0, s1, h0, h1 in ((c + .02, c + .15, .02, DOOR - .02), (d - .15, d - .02, .02, DOOR - .02), (c + .15, d - .15, .02, .26), (c + .15, d - .15, .92, 1.06), (c + .15, d - .15, DOOR - .18, DOOR - .02)): slab(k, f, s0, s1, z + h0, z + h1, .1, tone, .05)
        pane(k, f, c + .15, d - .15, z + 1.06, z + DOOR - .18, 'glass-light', .06); slab(k, f, c + .27, d - .27, z + .36, z + .82, .085, tone, .05)
        h = d - .1 if (i % 2 == 0 and leaves > 1) or leaves == 1 else c + .1; slab(k, f, h - .02, h + .02, z + .95, z + 1.25, .17, 'gold', .1)
    low = soil(f, a, b, .9)[0]
    if steps and z - low > .03:
        n = max(1, min(9, math.ceil((z - low) / .17)))
        for i in range(n): slab(k, f, a - .3 - i * .1, b + .3 + i * .1, low - .5, z - i * (z - low) / n, .55 + i * .3, 'granite', under=False)


def window(k, f, u, z, w=1.1, h=1.7, trim='ivory', glass='glass-light', shutter=None, box=None, top='flat', bars=(1, 2)):
    """Sash with a deep surround, glazing bars, sill; shutters, flower box, hood or little gable if asked."""
    a, b = u - w / 2, u + w / 2; pane(k, f, a, b, z, z + h, glass, .015)
    for q in ((a - .13, a), (b, b + .13)): slab(k, f, *q, z, z + h, .13, trim, under=False)
    slab(k, f, a - .13, b + .13, z + h, z + h + .14, .13, trim); slab(k, f, a - .2, b + .2, z - .13, z, .24, trim)
    for i in range(1, bars[0] + 1): c = a + w * i / (bars[0] + 1); slab(k, f, c - .025, c + .025, z, z + h, .06, trim, under=False)
    for i in range(1, bars[1] + 1): c = z + h * i / (bars[1] + 1); slab(k, f, a, b, c - .025, c + .025, .055, trim)
    if shutter:
        s = w * .46
        for c in (a - .15 - s, b + .15):
            slab(k, f, c, c + s, z - .02, z + h + .04, .07, shutter)
            for q0, q1 in ((.1, .46), (.54, .92)): slab(k, f, c + .07, c + s - .07, z + h * q0, z + h * q1, .095, shutter, .07)
    if top == 'hood': slab(k, f, a - .28, b + .28, z + h + .14, z + h + .26, .32, trim)
    if top == 'gable':
        slab(k, f, a - .28, b + .28, z + h + .14, z + h + .24, .3, trim); P = lambda c, d, e: (*f.at(c, -d), e); z1, z2 = z + h + .24, z + h + .24 + w * .3; lo, hi = a - .28, b + .28
        k.face([P(lo, .24, z1), P(hi, .24, z1), P(u, .24, z2)], trim); k.face([P(hi, .3, z1), P(hi, 0, z1), P(u, 0, z2 + .06), P(u, .3, z2 + .06)], trim); k.face([P(lo, 0, z1), P(lo, .3, z1), P(u, .3, z2 + .06), P(u, 0, z2 + .06)], trim)
    if box: flowers(k, f, a - .05, b + .05, z - .38, box)


def flowers(k, f, u0, u1, z, tone='rose-red', wood='timber-dark'):
    """Trough on brackets, leaves spilling over, blossom in bunches."""
    slab(k, f, u0, u1, z, z + .26, .36, wood, .08); n = max(2, round((u1 - u0) / .3))
    for i in range(n):
        x, y = f.at(u0 + (u1 - u0) * (i + .5) / n, -.24); r = .16 + .03 * math.sin(i * 2.4)
        lathe(k, x, y, z + .2, [(r, 0), (r * 1.15, .1), (0, .24)], 'hedge-light' if i % 3 else 'hedge', 5); lathe(k, *f.at(u0 + (u1 - u0) * (i + .3 + .4 * (i % 2)) / n, -.31), z + .27 + .04 * (i % 2), [(0, 0), (.1, .07), (0, .16)], tone if i % 4 else 'rose-white', 5)


def tracery(k, f, u, w, z, h, out, mat='ivory'):
    """Glazing bars inside a round-headed opening, a rail at the springing and a fan above it."""
    r = w / 2; spring = h - r; bar = min(.05, w * .03); n = 3 if w > 1.7 else 1; p = lambda a, b, o=0.: (*f.at(u + a, -out - o), z + b)
    for i in range(1, n + 1): c = -r + w * i / (n + 1); k.face([p(c - bar, 0), p(c + bar, 0), p(c + bar, spring), p(c - bar, spring)], mat)
    for b in ([spring] if spring < 2.6 else [spring * .5, spring]): k.face([p(-r, b - bar, .02), p(r, b - bar, .02), p(r, b + bar, .02), p(-r, b + bar, .02)], mat)
    for t in ((math.pi / 4, math.pi / 2, math.pi * .75) if w > 1.1 else (math.pi / 2,)): c, s = math.cos(t), math.sin(t); k.face([p(s * bar, spring - c * bar, t * .003), p(c * r * .97 + s * bar, spring + s * r * .97 - c * bar, t * .003), p(c * r * .97 - s * bar, spring + s * r * .97 + c * bar, t * .003), p(-s * bar, spring + c * bar, t * .003)], mat)


def ribs(k, x, y, z, r, h, mat='gold', n=12, onion=0., thick=.09):
    """Raised seams that follow a form.dome of the same measures."""
    pts = [(r * (math.cos(t) + onion * math.sin(2 * t)) + .01, h * (math.sin(t) + onion * .5 * t * t)) for t in np.linspace(0, 1.5, 8)]
    for i in range(n): a = i / n * math.tau; tube(k, [(x + q * math.cos(a), y + q * math.sin(a), z + e) for q, e in pts], thick, mat, 4)


def skylights(k, f, u0, u1, v0, v1, z, size=(2.6, 1.7), gap=(7, 7)):
    """Raised roof lights in rows, so a big flat roof reads as a real one from the air."""
    for u in np.arange(u0, u1 - size[0], gap[0]):
        for v in np.arange(v0, v1 - size[1], gap[1]):
            r = f.rect(u, u + size[0], v, v + size[1]); k.walls(r, z, z + .45, 'ivory'); m0, m1 = (*f.at(u + .5, v + size[1] / 2), z + 1.05), (*f.at(u + size[0] - .5, v + size[1] / 2), z + 1.05); q = [(*p, z + .45) for p in r]
            k.face([q[0], q[1], m1, m0], 'glass-light'); k.face([q[2], q[3], m0, m1], 'glass-light'); k.face([q[1], q[2], m1], 'glass-light'); k.face([q[3], q[0], m0], 'glass-light')
