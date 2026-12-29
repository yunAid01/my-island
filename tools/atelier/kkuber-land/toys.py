"""The other half of the roof figures: toys, animals, seaside and workshop things. Same rules as charm.py."""
import math
import numpy as np
from animals import ball
from charm import arc, bloom, eyes, hoop, plate
from form import beam, dome, lathe, tube

points = lambda r, inner, n=5, x=0., z=0.: [(x + q * math.sin(-i * math.pi / n), z + q * math.cos(i * math.pi / n)) for i in range(n * 2) for q in ((r, r * inner)[i % 2],)]
RING = np.arange(12) / 12 * math.tau


def star(k): plate(k, points(.95, .5, 5, 0, 1.02), 'yellow', .34, 0, 'orange'); eyes(k, .16, -.18, 1.08, .06); k.box(0, 0, 0, .5, .34, .42, 'gold')


def crown(k):
    lathe(k, 0, 0, 0, [(.72, 0), (.74, .3), (.68, .3)], 'gold', 15); dome(k, 0, 0, .1, .66, .75, 'red', 14, 4)
    for i in range(5):
        a = i / 5 * math.tau; q = [(.74 * math.cos(t), .74 * math.sin(t), z) for t, z in ((a - .5, .28), (a + .5, .28), (a, 1.05))]; k.face(q, 'gold'); k.face([(x * .95, y * .95, z) for x, y, z in q[::-1]], 'gold'); ball(k, *q[2], .09, 'gold', 1, 6); ball(k, .75 * math.cos(a), .75 * math.sin(a), .16, .08, 'cyan', 1, 6)


def tophat(k): lathe(k, 0, 0, 0, [(.98, .02), (.98, .12), (.56, .15), (.52, .5), (.62, 1.15), (0, 1.2)], 'royal', 16); lathe(k, 0, 0, .15, [(.59, 0), (.56, .24)], 'gold', 16); lathe(k, 0, 0, 0, [(.6, 0), (.6, .06)], 'royal', 12); bloom(k, .3, -.56, .3, 'red')


def gift(k): k.box(0, 0, 0, 1.25, 1.25, .95, 'cyan'); k.box(0, 0, .95, 1.38, 1.38, .24, 'aqua'); [k.box(0, 0, 0, a, b, 1.21, 'red') for a, b in ((.24, 1.41), (1.41, .24))]; [hoop(k, .22, .08, 'red', 1.4, .5 * s, 6, s * .24) for s in (1, -1)]; ball(k, 0, 0, 1.3, .13, 'rose')


def drum(k):
    lathe(k, 0, 0, 0, [(.72, 0), (.72, .14), (.66, .14), (.66, .76), (.72, .76), (.72, .9), (0, .92)], ['gold', 'gold', 'red', 'gold', 'gold', 'ivory'], 16); [tube(k, [(.68 * math.cos(a + d), .68 * math.sin(a + d), z) for d, z in ((0, .14), (.2, .76), (.4, .14))], .025, 'ivory', 4) for a in np.arange(8) / 8 * math.tau]
    [tube(k, [(-.5 * s, .1 * s, .96), (.42 * s, -.05 * s, .96 + .06 * (s > 0))], .04, 'timber', 6) for s in (1, -1)]


def blocks(k): [k.box(x, 0, z, .7, .7, .7, m, t) for x, z, m, t in ((-.37, 0, 'red', .05), (.38, 0, 'yellow', -.08), (0, .7, 'cyan', .2))]; [ball(k, x, -.35, .35, .16, 'ivory', 1, 8) for x in (-.37, .38)]; plate(k, points(.24, .5, 5, .06, 1.05), 'ivory', .1, -.35)


def pinwheel(k):
    lathe(k, 0, 0, 0, [(.36, 0), (.36, .14), (.07, .16), (.06, 1.3)], 'ivory', 8); tube(k, [(0, .1, 1.3), (0, -.2, 1.3)], .06, 'gold', 6)
    for i in range(4): a = i * math.pi / 2 + .3; c, s = math.cos(a), math.sin(a); plate(k, [(0, 1.3), (.75 * c, 1.3 + .75 * s), (.42 * c - .42 * s, 1.3 + .42 * s + .42 * c)], ('red', 'yellow', 'cyan', 'green-rail')[i], .06, -.13)
    ball(k, 0, -.2, 1.3, .1, 'gold')


def head(k, coat, muzzle='cream', ear='round', nose='black'):
    """Animal head on a bow collar."""
    lathe(k, 0, 0, 0, [(.42, 0), (.5, .16), (.3, .3)], 'red', 12); ball(k, 0, 0, .86, .66, coat, .92, 12); ball(k, 0, -.5, .7, .27, muzzle, .8, 9); ball(k, 0, -.74, .8, .08, nose, .8, 7); eyes(k, .27, -.6, 1, .065); [ball(k, s * .42, -.48, .74, .09, 'rose-pink', .7, 7) for s in (-1, 1)]
    for s in (-1, 1):
        if ear == 'round': ball(k, s * .46, 0, 1.4, .22, coat); ball(k, s * .46, -.14, 1.4, .13, muzzle)
        elif ear == 'long': tube(k, [(s * .22, 0, 1.3), (s * .3, 0, 1.75), (s * .36, 0, 2.1)], .15, coat, 8); ball(k, s * .36, 0, 2.1, .15, coat); tube(k, [(s * .24, -.1, 1.4), (s * .34, -.1, 2.05)], .08, 'rose-pink', 6)
        else: plate(k, [(s * .18, 1.32), (s * .56, 1.12), (s * .54, 1.74)][::s], coat, .22)


def bear(k): head(k, 'brown-bear')


def rabbit(k): head(k, 'ivory-hide', 'ivory', 'long', 'rose')


def fox(k): head(k, 'orange', 'ivory', 'point')


def panda(k): head(k, 'ivory', 'cream', 'round'); [ball(k, s * .46, -.02, 1.42, .24, 'black') for s in (-1, 1)]; [ball(k, s * .26, -.5, .98, .15, 'black', 1.1) for s in (-1, 1)]; [ball(k, s * .26, -.65, 1, .04, 'ivory', 1, 5) for s in (-1, 1)]


def lion(k): head(k, 'lion', 'cream', 'round'); [ball(k, .7 * math.cos(a), .12, .86 + .7 * math.sin(a), .25, 'mane', 1, 7) for a in RING]


def pig(k): head(k, 'rose-pink', 'rose', 'point', 'rose'); [ball(k, s * .1, -.72, .7, .045, 'wine', 1, 6) for s in (-1, 1)]


def duck(k): ball(k, 0, .1, .5, .62, 'yellow', .8, 12); ball(k, 0, -.3, 1.2, .42, 'yellow', 1, 11); lathe(k, 0, 0, 0, [(.45, 0), (.52, .2)], 'cyan', 12); ball(k, 0, -.74, 1.12, .16, 'orange', .5, 8); eyes(k, .2, -.65, 1.3, .055); [ball(k, s * .52, .15, .6, .26, 'butter', .7, 8) for s in (-1, 1)]; plate(k, [(-.2, .7), (.2, .7), (0, 1)], 'yellow', .3, .72)


def fish(k):
    lathe(k, 0, 0, 0, [(.4, 0), (.4, .1), (.12, .14), (.1, .5)], 'gold', 10); [ball(k, x, 0, .95, r, 'orange', .95, 11) for x, r in ((-.25, .5), (.15, .44))]; plate(k, [(.4, .95), (1.05, .55), (.9, .95), (1.05, 1.35)], 'red', .14); plate(k, [(-.3, 1.36), (.3, 1.3), (.15, 1.68), (-.1, 1.74)], 'red', .12); [ball(k, -.5, s * .36, 1.08, .11, 'ivory', 1, 7) for s in (-1, 1)]; [ball(k, -.56, s * .44, 1.09, .055, 'black', 1, 6) for s in (-1, 1)]; [hoop(k, .3, .03, 'ivory', .95, 1.2, 4, x) for x in (.1,)]


def beachball(k):
    for i in range(6): a, b = i / 6 * math.tau, (i + 1) / 6 * math.tau; [k.face([(.8 * math.sin(p) * math.cos(t), .8 * math.sin(p) * math.sin(t), .78 - .8 * math.cos(p)) for p, t in ((p0, a), (p0, m), (p0, b), (p1, b), (p1, m), (p1, a))], ('red', 'ivory', 'cyan', 'ivory', 'yellow', 'ivory')[i]) for p0, p1 in zip(np.linspace(.02, 3.12, 9), np.linspace(.02, 3.12, 9)[1:]) for m in ((a + b) / 2,)]


def swimring(k): tube(k, [(.62 * math.cos(a), 0, .88 + .62 * math.sin(a)) for a in RING], .24, ['red', 'red', 'ivory'], 9, True); k.box(0, 0, 0, .7, .4, .16, 'timber')


def shell(k): [plate(k, [(0, .1), (.98 * math.sin(a), .25 + .98 * math.cos(a)), (1.05 * math.sin(a + .16), .25 + 1.05 * math.cos(a + .16)), (.98 * math.sin(a + .32), .25 + .98 * math.cos(a + .32))][::-1], ('rose-pink', 'ivory')[i % 2], .3 + .06 * (i % 2)) for i, a in enumerate(np.arange(8) * .32 - 1.28)]; k.box(0, 0, 0, .6, .5, .24, 'rose')


def starfish(k): plate(k, points(.9, .52, 5, 0, .84), 'orange', .3); [ball(k, .45 * math.sin(a), -.16, .84 + .45 * math.cos(a), .07, 'butter', 1, 6) for a in np.arange(5) / 5 * math.tau]; eyes(k, .13, -.17, .9, .05); k.box(0, 0, 0, .9, .4, .2, 'sand')


def book(k): [plate(k, [(0, 0), (s * .95, .1), (s * .95, 1.25), (0, 1.12)][::s], 'royal', .14, .05) for s in (1, -1)]; [plate(k, [(0, .1), (s * .84, .19), (s * .84, 1.14), (0, 1.04)][::s], 'ivory', .2, -.05) for s in (1, -1)]; plate(k, points(.2, .5, 5, -.44, .72), 'yellow', .05, -.16); [plate(k, [(.18, z), (.7, z + .05), (.7, z + .1), (.18, z + .05)], 'timber', .05, -.16) for z in (.4, .58, .76, .94)]


def key(k): k.box(0, 0, 0, .5, .4, .16, 'gold'); hoop(k, .3, .1, 'gold', 1.42); tube(k, [(0, 0, .1), (0, 0, 1.14)], .1, 'gold', 8); [k.box(.2, 0, z, .34, .14, .14, 'gold') for z in (.3, .55)]


def vane(k):
    """Weathercock with its compass arms."""
    lathe(k, 0, 0, 0, [(.24, 0), (.24, .12), (.05, .16), (.04, 1.3)], 'frame', 8); [beam(k, (-.45 * c, -.45 * s, .75), (.45 * c, .45 * s, .75), .04, .04, 'frame', True) for c, s in ((1, 0), (0, 1))]; [ball(k, .47 * c, .47 * s, .75, .07, 'gold', 1, 6) for c, s in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    plate(k, [(-.5, 1.6), (-.3, 1.3), (.2, 1.28), (.62, 1.7), (.42, 1.95), (.22, 1.6), (-.12, 1.62), (-.2, 1.98), (-.42, 1.98)], 'gold', .07); plate(k, [(-.42, 1.98), (-.2, 1.98), (-.24, 2.12), (-.38, 2.12)], 'red', .06)


def camera(k): k.box(0, 0, 0, 1.4, .6, .95, 'cyan'); k.box(0, 0, .62, 1.42, .62, .35, 'ivory'); k.box(0, 0, .95, .5, .5, .2, 'ivory'); tube(k, [(0, -.28, .46), (0, -.55, .46)], .34, 'frame', 14); k.face([(x, -.56, z) for x, z in arc(.34, 0, 5.83, 14, 0, .46)], 'royal'); k.box(.5, 0, .95, .22, .22, .12, 'red')


def palette(k): plate(k, [(.85 * math.cos(a) * (1 if a < 5 else .7), .85 + .66 * math.sin(a)) for a in np.arange(14) / 14 * math.tau], 'timber', .14); [ball(k, .55 * math.cos(a), -.08, .85 + .42 * math.sin(a), .13, m, 1, 8) for a, m in ((.3, 'red'), (1.1, 'yellow'), (1.9, 'cyan'), (2.8, 'green-rail'), (3.7, 'rose'))]; k.box(0, 0, 0, .7, .4, .24, 'timber-dark')


def boat(k): plate(k, [(-.55, .1), (.6, .1), (.95, .5), (-.85, .5)], 'red', .5); k.box(0, 0, 0, .8, .4, .12, 'timber'); tube(k, [(0, 0, .48), (0, 0, 1.95)], .04, 'timber', 6); plate(k, [(.08, .6), (.82, .6), (.08, 1.8)], 'ivory', .04); plate(k, [(-.08, .6), (-.08, 1.6), (-.62, .6)], 'yellow', .04)


def burger(k):
    lathe(k, 0, 0, 0, [(.7, 0), (.78, .16), (.76, .34)], 'orange', 16); lathe(k, 0, 0, .3, [(.84, 0), (.86, .08), (.76, .14)], 'hedge-light', 11); lathe(k, 0, 0, .42, [(.76, 0), (.82, .1), (.76, .2)], 'timber-dark', 16); k.box(0, 0, .6, 1.24, 1.24, .05, 'yellow', .4); lathe(k, 0, 0, .64, [(.78, 0), (.78, .1)], 'red', 14); dome(k, 0, 0, .72, .82, .52, 'orange', 16, 5)
    [ball(k, r * math.cos(i * 2.4), r * math.sin(i * 2.4), .72 + .52 * math.sqrt(1 - (r / .82) ** 2), .045, 'cream', .8, 5) for i in range(11) for r in (.2 + .045 * i,)]


def guitar(k): k.box(0, 0, 0, .7, .5, .16, 'gold'); [tube(k, [(0, -.14, z), (0, .14, z)], r, 'red', 14) for z, r in ((.55, .5), (1.08, .37))]; [k.face([(x, y, zz) for x, zz in arc(r, 0, 5.83, 14, 0, z)][::s], 'red') for z, r in ((.55, .5), (1.08, .37)) for y, s in ((-.14, 1), (.14, -1))]; k.face([(x, -.15, z) for x, z in arc(.15, 0, 5.8, 12, 0, .86)], 'timber-dark'); k.box(0, -.1, .9, .15, .12, 1.15, 'timber'); k.box(0, -.1, 2.05, .26, .12, .28, 'timber-dark'); k.box(0, -.17, .4, .34, .06, .07, 'gold')


def jukebox(k): plate(k, [(-.6, 0), (.6, 0)] + arc(.6, 0, math.pi, 9, 0, 1.1), 'red', .6); [tube(k, [(-.5 + d, -.32, .1), *((x, -.32, z) for x, z in arc(.5 - d, math.pi, 0, 9, 0, 1.1)), (.5 - d, -.32, .1)], .05, m, 6) for d, m in ((0, 'yellow'), (.13, 'cyan'))]; plate(k, [(-.28, .75), (.28, .75), (.28, 1.15), (-.28, 1.15)], 'sky', .06, -.31); [k.box(-.18 + .18 * i, -.32, .5, .1, .08, .1, 'ivory') for i in range(3)]


def tortoise(k): dome(k, 0, 0, .28, .72, .62, 'green-rail', 12, 4); lathe(k, 0, 0, .2, [(.6, 0), (.8, .06), (.74, .16)], 'butter', 14); ball(k, 0, -.86, .62, .28, 'hedge-light', 1, 9); [tube(k, [(0, -.6, .34), (0, -.82, .5)], .15, 'hedge-light', 7)]; eyes(k, .13, -1.08, .7, .045); [lathe(k, s * .46, y, 0, [(.18, 0), (.16, .3)], 'hedge-light', 8) for s in (-1, 1) for y in (-.4, .4)]; [ball(k, .4 * math.cos(a), .4 * math.sin(a), .74, .12, 'hedge-light', .6, 6) for a in np.arange(5) / 5 * math.tau]


def windmill(k):
    lathe(k, 0, 0, 0, [(.62, 0), (.56, .16), (.4, 1.3), (.46, 1.32), (.42, 1.42)], ['cast-rock', 'ivory', 'timber', 'timber'], 10); lathe(k, 0, 0, 1.4, [(.46, 0), (.3, .3), (0, .52)], 'red-roof', 10); tube(k, [(0, -.2, 1.45), (0, -.62, 1.45)], .06, 'timber-dark', 6); plate(k, [(-.13, .02), (.13, .02), (.13, .36), (0, .46), (-.13, .36)], 'green-rail', .1, -.58)
    for i in range(4):
        a = i * math.pi / 2 + .5; c, s = math.cos(a), math.sin(a); at = lambda r, d: (r * c - d * s, 1.45 + r * s + d * c); beam(k, (0, -.56, 1.45), (.98 * c, -.56, 1.45 + .98 * s), .05, .05, 'timber-dark', True); plate(k, [at(.24, 0), at(.96, 0), at(.96, .22), at(.24, .22)], 'cream', .03, -.56); [beam(k, (at(r, 0)[0], -.58, at(r, 0)[1]), (at(r, .22)[0], -.58, at(r, .22)[1]), .03, .03, 'timber') for r in (.4, .6, .8)]
    ball(k, 0, -.6, 1.45, .08, 'gold', 1, 6)


def horse(k):
    """Bronze horse with one foreleg raised, as on the square's column and over the arcaded restaurant."""
    m = 'gold'; k.box(0, 0, 0, 1.5, .6, .14, 'ivory'); [tube(k, [(x, 0, .95), (x + .16, 0, .95)], r, m, 9) for x, r in ((-.5, .27), (-.34, .29), (-.18, .28), (-.02, .28), (.14, .3), (.3, .28))]; ball(k, -.5, 0, .95, .27, m); ball(k, .46, 0, .95, .28, m)
    [tube(k, [(x, s * .15, .85), (x + d, s * .15, .5), (x + e, s * .15, h)], .075, m, 6) for x, s, d, e, h in ((-.5, 1, -.06, 0, .12), (-.5, -1, .1, .04, .12), (.42, 1, 0, .02, .12), (.42, -1, .26, .16, .32))]; tube(k, [(.5, 0, 1.05), (.72, 0, 1.4), (.74, 0, 1.56)], .16, m, 8); tube(k, [(.68, 0, 1.6), (1.02, 0, 1.42)], .11, m, 7); ball(k, 1.02, 0, 1.42, .11, m); [beam(k, (.66, s * .07, 1.62), (.64, s * .08, 1.8), .07, .05, m, True) for s in (-1, 1)]; beam(k, (.4, 0, 1.24), (.62, 0, 1.68), .06, .16, m, True); tube(k, [(-.74, 0, 1.02), (-.92, 0, .8), (-.9, 0, .45)], .06, m, 6)
