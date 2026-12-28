"""Big shop figures in the spirit of 꾸익섬 (its pumpkin and fish roofs): one readable thing that says what a house is for.

Every figure stands on z = 0, looks towards -y and is about 1.8 m tall. finish.py sets it on a real plinth on the roof.
"""
import math
import numpy as np
from animals import ball
from form import Kit, dome, lathe, tube

RING = np.arange(16) / 16 * math.tau
arc = lambda r, a, b, n=8, x=0., z=0.: [(x + r * math.cos(t), z + r * math.sin(t)) for t in np.linspace(a, b, n)]


def plate(k, pts, mat, deep=.24, y=0., edge=None):
    """Cut-out board standing upright; pts (x, z) run counter-clockwise seen from the front."""
    a, b = y - deep / 2, y + deep / 2; k.face([(u, a, v) for u, v in pts], mat); k.face([(u, b, v) for u, v in pts[::-1]], mat)
    for (u, v), (s, t) in zip(pts, pts[1:] + pts[:1]): k.face([(s, a, t), (u, a, v), (u, b, v), (s, b, t)], edge or mat)


def hoop(k, r, thick, mat, z, tilt=0., n=8, x=0., y=0.):
    """Ring standing up towards the viewer."""
    tube(k, [(x + r * math.cos(a), y + r * math.sin(a) * math.sin(tilt), z + r * math.sin(a) * math.cos(tilt)) for a in RING], thick, mat, n, True)


def eyes(k, x, y, z, r=.05): [ball(k, s * x, y, z, r, 'black', 1, 6) for s in (-1, 1)]


def cone(k):
    lathe(k, 0, 0, 0, [(.16, 0), (.52, .95), (.6, .95), (.6, 1.05)], ['timber', 'butter', 'butter'], 12); [tube(k, [(.17 * math.cos(a), .17 * math.sin(a), .02), (.53 * math.cos(a + .7), .53 * math.sin(a + .7), .95)], .022, 'timber', 4) for a in np.arange(6) / 6 * math.tau]
    ball(k, 0, 0, 1.25, .56, 'rose-pink', .9, 12); ball(k, 0, 0, 1.72, .4, 'ivory', .9, 12); ball(k, .05, 0, 2.08, .13, 'red')


def cupcake(k):
    lathe(k, 0, 0, 0, [(.5, 0), (.72, .7)], 'rose', 14); [tube(k, [(.51 * math.cos(a), .51 * math.sin(a), 0), (.73 * math.cos(a), .73 * math.sin(a), .7)], .035, 'ivory', 4) for a in np.arange(14) / 14 * math.tau]
    lathe(k, 0, 0, .66, [(.7, 0), (.82, .16), (.66, .38), (.68, .46), (.5, .68), (.5, .74), (.28, .96), (0, 1.12)], ['ivory', 'ivory', 'rose-pink', 'ivory', 'rose-pink', 'ivory', 'ivory'], 14); ball(k, 0, 0, 1.84, .15, 'red')
    for i in range(12): a = i * 2.4; ball(k, .7 * math.cos(a), .7 * math.sin(a), .93, .05, ('yellow', 'cyan', 'red')[i % 3], 1, 5)


def mug(k, tone='cyan', fill='bark'):
    lathe(k, 0, 0, 0, [(.42, 0), (.6, .14), (.62, 1.05), (.55, 1.05), (.55, .92)], tone, 16); lathe(k, 0, 0, .92, [(.55, 0), (0, .01)], fill, 16); lathe(k, 0, 0, .4, [(.625, 0), (.63, .22)], 'ivory', 16)
    tube(k, [(.58 + .3 * math.cos(a), 0, .56 + .3 * math.sin(a)) for a in np.linspace(-1.5, 1.5, 7)], .08, tone, 7); [ball(k, .24 * math.cos(a), .24 * math.sin(a), .98, .2, 'ivory', .8) for a in (.4, 2.5, 4.6)]


def teacup(k): lathe(k, 0, 0, 0, [(.95, 0), (1.02, .1), (.4, .1)], 'ivory', 18); lathe(k, 0, 0, .1, [(.32, 0), (.68, .3), (.82, .82), (.76, .82), (.74, .72)], ['rose', 'ivory', 'gold', 'ivory'], 18); lathe(k, 0, 0, .82, [(.75, 0), (0, .01)], 'timber', 18); tube(k, [(.72 + .26 * math.cos(a), 0, .55 + .24 * math.sin(a)) for a in np.linspace(-1.6, 1.6, 7)], .06, 'ivory', 6)


def loaf(k):
    pts = [(-.95 + 1.9 * t, 0, .42) for t in np.linspace(0, 1, 7)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])): tube(k, [a, b], .42 + .07 * math.sin((i + .5) / 6 * math.pi), 'orange', 10)
    [ball(k, x, 0, .42, .42, 'orange') for x in (-.95, .95)]; [tube(k, [(x - .12, .3 * math.cos(a), .42 + .49 * math.sin(a)) for a in np.linspace(.5, 2.6, 5)], .05, 'cream', 5) for x in (-.5, 0, .5)]


def doughnut(k, tone='rose-pink'):
    hoop(k, .58, .33, 'orange', .9); hoop(k, .58, .3, tone, .92, 0, 8, 0, -.07)
    for i in range(14): a = i * 2.4; r = .58 + .12 * math.sin(i * 5); ball(k, r * math.cos(a), -.36, .92 + r * math.sin(a), .05, ('yellow', 'cyan', 'ivory')[i % 3], 1, 5)


def pretzel(k):
    line = [(0, .62), (.45, .3), (.85, .62), (.78, 1.2), (.35, 1.4), (.0, 1.05), (-.3, .6), (-.52, .2)]; [tube(k, [(s * u, -.06 * s * (i in (4, 5, 6)), v) for i, (u, v) in enumerate(line)], .15, 'terracotta', 8) for s in (1, -1)]; [ball(k, s * u, -.17, v, .045, 'ivory', 1, 5) for s in (1, -1) for u, v in ((.45, .33), (.84, .7), (.72, 1.24), (.4, 1.42))]


def popcorn(k):
    for i in range(12): a, b = i / 12 * math.tau, (i + 1) / 12 * math.tau; k.face([(.46 * math.cos(a), .46 * math.sin(a), 0), (.46 * math.cos(b), .46 * math.sin(b), 0), (.64 * math.cos(b), .64 * math.sin(b), 1.2), (.64 * math.cos(a), .64 * math.sin(a), 1.2)], 'red' if i % 2 else 'ivory')
    [ball(k, r * math.cos(i * 2.4), r * math.sin(i * 2.4), 1.22 + (.55 - r) * .7, .2, 'butter' if i % 3 else 'ivory', .9, 7) for i, r in enumerate((0, .2, .24, .3, .36, .4, .44, .46, .48, .5, .5, .5))]


def candy(k): ball(k, 0, 0, .85, .5, 'red', 1, 12); hoop(k, .5, .06, 'ivory', .85); hoop(k, .36, .05, 'ivory', .85, 0, 6, 0, -.34); [plate(k, [(s * .42, .85), (s * 1.02, .5), (s * .9, .85), (s * 1.02, 1.2)][::s], 'rose-pink', .16) for s in (1, -1)]; k.box(0, 0, 0, .3, .3, .45, 'gold')


def lolly(k):
    lathe(k, 0, 0, 0, [(.09, 0), (.09, .85)], 'ivory', 8); lathe(k, 0, 0, 0, [(.35, 0), (.35, .12), (0, .13)], 'gold', 10)
    for i, r in enumerate((.62, .47, .32, .17)): k.face([(x, -.12 - i * .02, z) for x, z in arc(r, 0, math.tau * 15 / 16, 16, 0, 1.35)], ('red', 'ivory')[i % 2]); k.face([(x, .12 + i * .02, z) for x, z in arc(r, 0, math.tau * 15 / 16, 16, 0, 1.35)[::-1]], ('red', 'ivory')[i % 2])
    hoop(k, .6, .12, 'rose-pink', 1.35)


def strawberry(k): lathe(k, 0, 0, 0, [(0, 0), (.4, .35), (.66, .9), (.6, 1.2), (.3, 1.36), (0, 1.36)], 'red', 14); [ball(k, .47 * math.cos(i * 2.4) * (.8 + h * .5), .47 * math.sin(i * 2.4) * (.8 + h * .5), .3 + h * .8, .06, 'butter', 1, 5) for i in range(1, 16) for h in ((i % 5) / 5,)]; lathe(k, 0, 0, 1.3, [(.62, -.02), (.3, .12), (.08, .14), (.06, .4)], 'hedge', 8)


def pumpkin(k):
    [ball(k, .34 * math.cos(a), .34 * math.sin(a), .55, .55, 'orange', .98, 8) for a in np.arange(8) / 8 * math.tau]; tube(k, [(0, 0, .95), (.03, 0, 1.25), (.16, 0, 1.45)], .1, 'hedge', 7); [plate(k, [(s * .1, 1.15), (s * .5, 1.05), (s * .65, 1.25), (s * .3, 1.35)][::s], 'hedge-light', .06) for s in (1, -1)]


def apple(k): lathe(k, 0, 0, 0, [(.25, 0), (.62, .35), (.7, .8), (.5, 1.16), (.2, 1.2), (.06, 1.08)], 'red', 14); tube(k, [(0, 0, 1.05), (.06, 0, 1.45)], .05, 'bark', 6); plate(k, [(.06, 1.32), (.32, 1.28), (.55, 1.46), (.25, 1.52)], 'hedge-light', .06)


def melon(k): plate(k, arc(1, math.pi, math.tau, 12, 0, 1.02), 'hedge', .42); [plate(k, arc(r, math.pi, math.tau, 12, 0, 1.02 + d * .1), m, d) for r, m, d in ((.9, 'ivory', .45), (.82, 'red', .48))]; [ball(k, x, y, z, .05, 'black', 1.4, 5) for y in (-.24, .24) for x, z in ((-.45, .75), (-.15, .62), (.15, .75), (.42, .66), (0, .4))]


def cheese(k): plate(k, [(-.85, 0), (.85, 0), (.85, .42), (-.85, 1.1)], 'butter', .9, 0, 'orange'); [ball(k, x, -.44, z, r, 'orange', 1, 8) for x, z, r in ((-.5, .6, .13), (.1, .3, .1), (.5, .22, .08), (-.15, .7, .08), (-.6, .22, .09))]


def bell(k): lathe(k, 0, 0, .18, [(.7, 0), (.66, .12), (.5, .3), (.44, .8), (.26, 1.05), (0, 1.1)], 'gold', 14); lathe(k, 0, 0, .15, [(.68, .03), (0, .3)][::-1], 'timber-dark', 14); ball(k, 0, 0, .14, .16, 'timber-dark'); hoop(k, .17, .05, 'gold', 1.38, 0, 6); lathe(k, 0, 0, .55, [(.47, 0), (.47, .12)], 'red', 14); [k.box(s * .55, 0, 0, .12, .2, .24, 'timber', 0) for s in (-1, 1)]


def cask(k): lathe(k, 0, 0, 0, [(.42, 0), (.56, .35), (.6, .65), (.56, .95), (.42, 1.3), (0, 1.3)], 'timber', 14); [lathe(k, 0, 0, h, [(r, 0), (r, .09)], 'frame', 14) for h, r in ((.2, .53), (.6, .625), (1.02, .55))]; tube(k, [(0, -.56, .4), (0, -.82, .4), (0, -.82, .28)], .05, 'gold', 6)


def acorn(k): lathe(k, 0, 0, 0, [(0, 0), (.34, .22), (.52, .7), (.5, 1)], 'timber', 14); lathe(k, 0, 0, .92, [(.66, 0), (.66, .16), (.4, .42), (0, .5)], 'timber-dark', 14); tube(k, [(0, 0, 1.38), (.08, 0, 1.68)], .06, 'timber-dark', 6)


def mushroom(k): lathe(k, 0, 0, 0, [(.42, 0), (.3, .35), (.3, .9)], 'ivory', 12); lathe(k, 0, 0, .8, [(0, .04), (.9, 0), (.92, .12), (.7, .5), (.35, .74), (0, .8)], ['cream', 'red', 'red', 'red', 'red'], 16); [ball(k, .62 * math.cos(a), .62 * math.sin(a), 1.3, .13, 'ivory', .7, 7) for a in np.arange(5) / 5 * math.tau + .5]; ball(k, 0, 0, 1.58, .16, 'ivory', .6, 7)


def hive(k): lathe(k, 0, 0, 0, [(.5, 0), (.66, .14), (.6, .28), (.68, .42), (.62, .58), (.62, .72), (.52, .86), (.48, 1), (.32, 1.12), (0, 1.24)], 'butter', 14); ball(k, 0, -.6, .42, .16, 'timber-dark'); [(ball(k, x, y, z, .09, 'yellow', 1, 6), tube(k, [(x, y, z), (x * .7, y * .75, z - .1)], .02, 'black', 4)) for x, y, z in ((.62, -.42, .95), (-.72, -.2, .7))]


def pot(k, tones=('rose-red', 'bloom-yellow', 'rose-pink')):
    lathe(k, 0, 0, 0, [(.38, 0), (.55, .6), (.64, .6), (.64, .78), (.54, .78)], 'terracotta', 14); lathe(k, 0, 0, .7, [(.56, 0), (0, .02)], 'soil-dark', 12)
    for i in range(5): a = i / 5 * math.tau; x, y = .3 * math.cos(a), .3 * math.sin(a); tube(k, [(x * .5, y * .5, .7), (x, y, 1.25)], .03, 'hedge', 5); bloom(k, x * 1.15, y * 1.15, 1.3, tones[i % 3])
    ball(k, 0, 0, .95, .42, 'hedge-light', .7, 8); bloom(k, 0, 0, 1.45, tones[0])


def bloom(k, x, y, z, tone): [ball(k, x + .13 * math.cos(a), y + .13 * math.sin(a), z, .1, tone, .7, 5) for a in np.arange(5) / 5 * math.tau]; ball(k, x, y, z + .04, .09, 'yellow', 1, 5)
