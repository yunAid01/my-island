"""Towers and domes of the entrance street: minaret, campanile, onion pagoda, castle turrets, clock tower, light tree."""
import math
from random import Random
import numpy as np
from craft import slab, tracery
from shops import flag
from form import Kit, beam, dome, lathe, tube
from mass import Frame, panel, pyramid
from props import blob

at = lambda c, r, a: (c[0] + r * math.cos(a), c[1] + r * math.sin(a))
square = lambda x, y, a, turn=0.: [at((x, y), a * math.sqrt(2), turn + math.pi / 4 + i * math.pi / 2) for i in range(4)]
faces = lambda r: [Frame(a, b) for a, b in zip(r, r[1:] + r[:1])]


def finial(k, x, y, z, s=1.):
    lathe(k, x, y, z, [(.12 * s, 0), (.32 * s, .35 * s), (.12 * s, .7 * s), (.2 * s, .95 * s), (0, 2.2 * s)], 'gold', 8)


def merlons(k, ring, z, w=.7, h=.7, mat='ivory', d=.35):
    for f in faces(ring):
        n = max(1, int(f.long / (w * 2)))
        for i in range(n): x, y = f.at(f.long * (i + .5) / n, d / 2); k.box(x, y, z, w, d, h, mat, f.turn)


def arch(k, f, u, w, z, h, mat, out=.06, frame=None, n=7):
    """Round-headed opening laid on a wall."""
    r = w / 2; pts = [(u - r, z), (u + r, z)] + [(u + r * math.cos(t), z + h - r + r * math.sin(t)) for t in np.linspace(0, math.pi, n + 1)]
    if frame:                                          # raised ring with a real inner edge; the opening lies behind it
        big = [(u + (a - u) * 1.22, z + (b - z) * 1.08) for a, b in pts]; o = out + .1; P = lambda q, d: (*f.at(q[0], -d), q[1]); m = len(pts)
        for i in range(1, m):
            j = (i + 1) % m; k.face([P(big[i], o), P(big[j], o), P(pts[j], o), P(pts[i], o)], frame); k.face([P(pts[i], o), P(pts[j], o), P(pts[j], out), P(pts[i], out)], frame); k.face([P(big[i], -.6), P(big[j], -.6), P(big[j], o), P(big[i], o)], frame)
    k.face([(*f.at(a, -out), b) for a, b in pts], mat)
    if mat.startswith('glass') and w > .85: tracery(k, f, u, w, z, h, out + .03, frame or 'ivory')
    if frame and w > 1.4: slab(k, f, u - .14, u + .14, z + h - .04, z + h + .42, o + .08, frame)          # keystone


def minaret(k, x, y, z):
    s = square(x, y, 1.7); k.prism(s, z - 1, z + 8, 'ivory')
    for f in faces(s): arch(k, f, f.long / 2, 1.5, z + 3, 3.6, 'glass-dark', .06, 'cream')
    lathe(k, x, y, z + 8, [(1.9, 0), (1.9, .4), (1.25, .8), (1.15, 8.5), (1.9, 9.4), (2, 9.6), (2, 10.4), (1.75, 10.4), (1.75, 9.8), (0, 9.81)], 'ivory', 16)
    for a in np.arange(6) / 6 * math.tau: lathe(k, *at((x, y), .95, a), z + 17.7, [(.13, 0), (.13, 2.2)], 'ivory', 5)
    lathe(k, x, y, z + 17.6, [(.6, 0), (.6, 2.3)], 'glass-dark', 8); lathe(k, x, y, z + 19.9, [(1.35, 0), (1.35, .35), (1, .4)], 'ivory', 16); t = dome(k, x, y, z + 20.2, 1.05, 1.5, 'slate-roof', 14, 5, .12); finial(k, x, y, t - .1, .6)


def campanile(k, x, y, z, turn):
    """Brick shaft, white bell stage, pointed grey roof."""
    s = square(x, y, 2.6, turn); k.prism(s, z - 1, z + 2, 'granite'); s = square(x, y, 2.4, turn); k.prism(s, z + 2, z + 13.5, 'brick-red')
    for f in faces(s):
        for u in (.35, 1.75, 3.05, 4.45): panel(k, f, u - .2, u + .2, z + 2.4, z + 12.8, 'terracotta', .1)
    w = square(x, y, 2.75, turn); k.prism(w, z + 13.5, z + 14.2, 'ivory'); s = square(x, y, 2.4, turn); k.prism(s, z + 14.2, z + 18.6, 'ivory')
    for f in faces(s): [arch(k, f, f.long * u, .95, z + 14.8, 3.2, 'glass-dark', .05) for u in (.22, .5, .78)]
    k.prism(w, z + 18.6, z + 19.2, 'ivory'); s = square(x, y, 1.9, turn); k.prism(s, z + 19.2, z + 22.4, 'ivory'); [clock(k, f, f.long / 2, z + 20.9, .95) for f in faces(s)]
    merlons(k, w, z + 19.2, .5, .6); pyramid(k, s, z + 22.4, 5.6, 'slate-roof', .35); finial(k, x, y, z + 27.8, .6)


def clock(k, f, u, z, r):
    p = lambda a, b, o: (*f.at(u + a, -o), z + b)
    k.face([p(1.16 * r * math.cos(t), 1.16 * r * math.sin(t), .05) for t in np.arange(16) / 16 * math.tau], 'gold'); k.face([p(r * math.cos(t), r * math.sin(t), .08) for t in np.arange(16) / 16 * math.tau], 'ivory')
    k.face([p(-.06, 0, .1), p(.06, 0, .1), p(.06, r * .8, .1), p(-.06, r * .8, .1)], 'black'); k.face([p(0, -.06, .1), p(r * .55, -.06, .1), p(r * .55, .06, .1), p(0, .06, .1)], 'black')


def pagoda(k, x, y, z):
    """Our own fairy-tale tower: arcaded drum, ribbed gold and white onion, four small onions."""
    lathe(k, x, y, z - 1, [(5.4, 0), (5.4, 1.4), (0, 1.52)], 'granite', 24); lathe(k, x, y, z, [(3.9, 0), (3.9, 6.4), (4.7, 7), (4.7, 7.6), (3.4, 7.9), (3.2, 12.2), (3.9, 12.8), (3.9, 13.3), (2.4, 13.6)], ['cream', 'gold', 'ivory', 'ivory', 'butter', 'gold', 'ivory', 'ivory'], 24)
    for i in range(12):
        a = i / 12 * math.tau; lathe(k, *at((x, y), 4.35, a), z + .5, [(.26, 0), (.2, 5.9)], 'ivory', 6)
        lathe(k, *at((x, y), 3.5, a), z + 8, [(.2, 0), (.16, 4.4)], 'wine' if i % 2 else 'ivory', 6)
    pts = [(2.5, 0), (3.1, 1), (3.15, 2), (2.6, 3.2), (1.6, 4.3), (.7, 5.2), (.28, 6.2), (0, 7)]
    n = 24
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau; m = 'gold' if i % 2 else 'ivory'
        for (r0, h0), (r1, h1) in zip(pts, pts[1:]):
            q = [(*at((x, y), r0, a), z + 13.5 + h0), (*at((x, y), r0, b), z + 13.5 + h0), (*at((x, y), r1, b), z + 13.5 + h1), (*at((x, y), r1, a), z + 13.5 + h1)]; k.face(q[:3] if r1 == 0 else q, m)
    finial(k, x, y, z + 20.2, 1.1)
    for i, m in enumerate(('cyan', 'rose', 'royal', 'green-rail')):
        c = at((x, y), 7.2, i * math.pi / 2 + math.pi / 4); lathe(k, *c, z - .5, [(1.25, 0), (1.1, 6), (1.5, 6.5), (1.5, 6.9), (1.1, 7.1), (1.1, 8.2)], 'cream', 12); t = dome(k, *c, z + 7.7, 1.15, 1.9, m, 14, 6, .2); finial(k, *c, t - .1, .5)
        beam(k, (*c, z + 5.6), (x, y, z + 5.6), .8, 1, 'cream')


def turret(k, x, y, z, r, h, roof=5.5, n=16, wall='stone', cap='slate-roof'):
    """Round tower: battered foot, string courses, corbelled head, slate cone in three tiers, lit slits, a pennant."""
    lathe(k, x, y, z, [(r * 1.18, -.6), (r * 1.18, .5), (r * 1.02, 1.1), (r, h * .5), (r * 1.07, h * .5 + .05), (r * 1.07, h * .5 + .3), (r, h * .5 + .35), (r, h), (r * 1.3, h + .8), (r * 1.3, h + 1.8)], ['stone-dark', 'stone-dark'] + [wall] * 7, n)
    for i in range(n): a = i / n * math.tau; p, q = at((x, y), r * .98, a), at((x, y), r * 1.27, a); beam(k, (*p, z + h - .3), (*q, z + h + .72), .2, .26, 'stone-dark')
    for (r0, h0), (r1, h1) in (((1.46, 0), (1.0, .3)), ((1.06, .28), (.56, .62)), ((.62, .6), (0, 1))): lathe(k, x, y, z + h + 1.6, [(r * r0, roof * h0), (r * r1, roof * h1)], cap, n); lathe(k, x, y, z + h + 1.6, [(r * r0 * .8, roof * h0 + .02), (r * r0, roof * h0)][::-1], 'timber-dark', n)
    finial(k, x, y, z + h + 1.4 + roof, .5); flag(k, x, y, z + h + 1.8 + roof, ('royal', 'red', 'yellow')[int(h) % 3], 1.5, .6)
    for i in range(0, n, 4):
        a = (i + .5) / n * math.tau; p = at((x, y), r * 1.01, a)
        for level, w in ((.3, .5), (.7, .7)): f = Frame(at(p, w / 2, a - math.pi / 2), at(p, w / 2, a + math.pi / 2)); arch(k, f, w / 2, w, z + h * level, 1.5, 'glass-dark', .05, 'stone-dark')
        p = at((x, y), r * 1.31, a); f = Frame(at(p, .25, a - math.pi / 2), at(p, .25, a + math.pi / 2)); arch(k, f, .25, .42, z + h + .95, .7, 'glass-dark', .03)


def light_tree(k, x, y, z):
    """Big round tree full of lamps on a braided trunk; the film shows it in the middle of the street."""
    rng = Random(8); lathe(k, x, y, z - .5, [(7.2, -3), (7.2, .8), (6.8, .95)], 'granite', 32); k.cap([at((x, y), 6.85, i / 32 * math.tau) for i in range(32)], z + .42, 'turf')
    for i in range(9):
        a = i / 9 * math.tau; pts = [(*at((x, y), r, a + w), z + h) for r, w, h in ((3.3, 0, .2), (2.2, .15, 1), (1.35, .5, 2.8), (1.2, 1, 5), (2.2, 1.3, 7), (4.4, 1.4, 9))]; tube(k, pts, .52 if i % 3 else .7, 'bark', 6)
    for i in range(34):
        t = (i + .5) / 34; q = i * 2.39996; up = 1 - 1.55 * t; r = math.sqrt(max(0, 1 - up * up)); c = (x + 5.1 * r * math.cos(q), y + 5.1 * r * math.sin(q), z + 11 + 4.1 * up)
        ball = rng.uniform(2, 2.5); blob(k, c, ball, 'leaf' if i % 3 else 'hedge-light', rng, 12, 8, .86, .035)
        for j in range(5):
            b, e = q + rng.uniform(-.5, .5), rng.uniform(-.2, .9); d = ball * .95; p = (c[0] + d * math.cos(b) * math.cos(e), c[1] + d * math.sin(b) * math.cos(e), c[2] + d * math.sin(e) * .82); m = ('bulb', 'yellow', 'rose-white', 'bloom-orange', 'rose-pink')[(i + j) % 5]
            lathe(k, *p, [(0, -.26), (.21, -.16), (.27, 0), (.21, .16), (0, .26)], m, 7)
