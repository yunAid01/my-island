"""Simple original animals: smooth bodies from tubes and lathes. Nose towards +x, feet on z = 0."""
import math
from form import Kit, beam, dome, lathe, tube


def body(k, long, high, r, coat, belly=None):
    """Barrel body with round ends."""
    pts = [(-long / 2 + long * t, 0, high + .06 * math.sin(t * 6)) for t in (0, .18, .5, .82, 1)]
    for (a, b), w in zip(zip(pts, pts[1:]), (.9, 1.06, 1.06, .95)): tube(k, [a, b], r * w, belly if belly and w > 1 else coat, 9)
    ball(k, -long / 2, 0, high, r * .92, coat); ball(k, long / 2, 0, high, r * .96, coat)


def ball(k, x, y, z, r, m, flat=1., n=9):
    lathe(k, x, y, z, [(r * math.sin(t), -r * flat * math.cos(t)) for t in (0, .55, 1.1, 1.57, 2.04, 2.6, math.pi)], m, n)


def legs(k, xs, y, top, r, coat, foot=None):
    for x in xs:
        for s in (-y, y): lathe(k, x, s, 0, [(r * 1.15, 0), (r, .12 * top), (r * .85, top * .5), (r * 1.25, top)], [foot or coat, coat, coat], 7)


def face(k, x, z, gap, r=.05, m='black'):
    for s in (-gap, gap): ball(k, x, s, z, r, m, 1, 6)


def elephant():
    k = Kit(); g = 'grey-hide'; body(k, 2.5, 2.05, .95, g); legs(k, (-1.15, 1.1), .52, 1.6, .3, g, 'ivory-hide'); ball(k, 1.95, 0, 2.6, .72, g, 1.05)
    tube(k, [(2.4, 0, 2.6), (2.85, 0, 2.2), (2.95, 0, 1.4), (2.85, 0, .7), (3.1, 0, .4)], .2, g, 7); face(k, 2.5, 2.8, .4, .06)
    for s in (-1, 1): lathe(k, 1.7, s * .75, 2.05, [(.05, 0), (.5, .3), (.62, .8), (.3, 1.15), (0, 1.2)], g, 8); beam(k, (2.4, s * .3, 2.2), (2.95, s * .36, 1.85), .11, .11, 'ivory', True)
    tube(k, [(-1.95, 0, 2.3), (-2.2, 0, 1.6), (-2.2, 0, 1.1)], .05, g, 5); return k


def giraffe():
    k = Kit(); g = 'giraffe'; body(k, 1.5, 2.35, .52, g, 'giraffe-spot'); legs(k, (-.7, .7), .3, 2.05, .14, g, 'giraffe-spot'); pts = [(.75, 0, 2.6), (1.05, 0, 3.3), (1.3, 0, 4.1), (1.5, 0, 4.8)]
    for i, (p, q) in enumerate(zip(pts, pts[1:])): tube(k, [p, q], .27 - i * .05, 'giraffe-spot' if i == 1 else g, 8)
    tube(k, [(1.4, 0, 4.85), (1.95, 0, 4.7)], .17, g, 8); ball(k, 1.45, 0, 4.85, .24, g); ball(k, 1.98, 0, 4.68, .16, 'cream'); face(k, 1.62, 4.98, .19)
    for s in (-.1, .1): beam(k, (1.38, s, 5), (1.33, s, 5.3), .06, .06, 'giraffe-spot', True); beam(k, (1.35, s * 2, 4.95), (1.3, s * 4.4, 5.02), .12, .06, g, True)
    for x, y, z in ((-.5, .5, 2.6), (0, .52, 2.3), (.45, .5, 2.65), (-.5, -.5, 2.3), (.1, -.52, 2.6), (.5, -.5, 2.3)): ball(k, x, y, z, .17, 'giraffe-spot', 1, 6)
    return k


def horsey(coat, dark, stripes=False):
    k = Kit(); body(k, 1.1, 1.15, .38, coat); legs(k, (-.5, .5), .2, .95, .1, coat, dark); tube(k, [(.55, 0, 1.3), (.95, 0, 1.75)], .2, coat, 8); tube(k, [(.9, 0, 1.78), (1.35, 0, 1.6)], .14, coat, 8); ball(k, .92, 0, 1.78, .19, coat); ball(k, 1.37, 0, 1.58, .13, dark); face(k, 1.1, 1.82, .13, .035)
    beam(k, (.45, 0, 1.55), (.85, 0, 2.02), .07, .22, dark); tube(k, [(-.9, 0, 1.3), (-1.1, 0, .8)], .05, dark, 5)
    for s in (-.09, .09): beam(k, (.88, s, 1.9), (.86, s, 2.1), .07, .05, coat, True)
    for i in range(6 if stripes else 0): x = -.55 + i * .22; tube(k, [(x, .39 * math.cos(a), 1.16 + .39 * math.sin(a)) for a in (-.5, .3, 1.2, 1.94, 2.84, 3.64)], .035, dark, 4)
    return k


def zebra(): return horsey('ivory-hide', 'black', True)


def deer(): return horsey('giraffe-spot', 'mane')


def cat(coat, mane=None, stripes=None):
    k = Kit(); body(k, 1.2, .72, .33, coat); legs(k, (-.55, .55), .2, .6, .12, coat); ball(k, 1, 0, 1.05, .32, coat); ball(k, 1.28, 0, .97, .16, 'cream'); ball(k, 1.42, 0, 1.02, .05, 'black'); face(k, 1.24, 1.15, .13, .04)
    if mane: ball(k, .84, 0, 1.02, .47, mane, 1, 11)
    for s in (-.2, .2): dome(k, .92, s, 1.28, .1, .13, coat, 6, 2)
    tube(k, [(-.9, 0, .85), (-1.3, 0, .6), (-1.6, 0, .85)], .05, coat, 5); ball(k, -1.6, 0, .87, .09, mane or stripes or coat)
    for i in range(5 if stripes else 0): x = -.55 + i * .26; tube(k, [(x, .345 * math.cos(a), .73 + .345 * math.sin(a)) for a in (.1, .8, 1.57, 2.34, 3.04)], .035, stripes, 4)
    return k


def lion(): return cat('lion', 'mane')


def tiger(): return cat('orange', None, 'black')


def bear(coat='brown-bear', muzzle='giraffe-spot'):
    """Sitting up and waving."""
    k = Kit(); lathe(k, 0, 0, 0, [(.55, 0), (.72, .35), (.66, .9), (.42, 1.35), (0, 1.5)], coat, 10); ball(k, .06, 0, 1.68, .42, coat); ball(k, .42, 0, 1.58, .19, muzzle); ball(k, .6, 0, 1.63, .06, 'black'); face(k, .4, 1.8, .16, .045)
    for s in (-1, 1): ball(k, 0, s * .3, 2.02, .13, coat); tube(k, [(.35, s * .42, .3), (.85, s * .5, .22)], .19, coat, 7); ball(k, .88, s * .5, .22, .2, muzzle)
    tube(k, [(.1, .45, 1.15), (.35, .75, 1.35), (.4, .85, 1.75)], .14, coat, 7); tube(k, [(.1, -.45, 1.15), (.45, -.55, .8)], .14, coat, 7); ball(k, .4, .85, 1.78, .16, coat); return k


def panda():
    k = Kit(); lathe(k, 0, 0, 0, [(.5, 0), (.66, .3), (.6, .85)], 'ivory-hide', 10); lathe(k, 0, 0, .85, [(.6, 0), (.42, .4), (0, .55)], 'black', 10); ball(k, .05, 0, 1.6, .42, 'ivory-hide'); ball(k, .4, 0, 1.5, .17, 'ivory-hide'); ball(k, .56, 0, 1.55, .055, 'black')
    for s in (-1, 1): ball(k, 0, s * .32, 1.95, .14, 'black'); ball(k, .36, s * .18, 1.68, .1, 'black'); tube(k, [(.35, s * .4, .25), (.8, s * .48, .2)], .19, 'black', 7); ball(k, .84, s * .48, .2, .2, 'black'); tube(k, [(.1, s * .5, 1.05), (.5, s * .3, .85), (.62, s * .08, 1.05)], .13, 'black', 7)
    beam(k, (.66, -.3, .8), (.66, .35, 1.5), .05, .05, 'bamboo', True); return k


def flamingo():
    k = Kit(); m = 'flamingo'
    for s in (-.07, .07): lathe(k, 0, s, 0, [(.025, 0), (.025, .75)], 'rose', 5)
    tube(k, [(-.28, 0, .9), (0, 0, .92), (.18, 0, .95)], .17, m, 8); ball(k, -.28, 0, .9, .15, m); ball(k, .2, 0, .96, .16, m); tube(k, [(.28, 0, 1), (.42, 0, 1.2), (.3, 0, 1.42), (.38, 0, 1.6)], .05, m, 6); ball(k, .42, 0, 1.62, .085, m); beam(k, (.47, 0, 1.62), (.6, 0, 1.52), .05, .06, 'black', True); return k


def rhino():
    k = Kit(); g = 'grey-hide'; body(k, 1.9, 1.05, .6, g); legs(k, (-.85, .85), .36, .8, .2, g); tube(k, [(1.4, 0, 1.15), (2.05, 0, .85)], .36, g, 8); ball(k, 2.08, 0, .83, .32, g); lathe(k, 2.15, 0, 1.05, [(.14, 0), (.07, .3), (0, .55)], 'ivory', 7); lathe(k, 1.8, 0, 1.25, [(.09, 0), (0, .25)], 'ivory', 6); face(k, 1.7, 1.2, .32, .04)
    for s in (-.22, .22): dome(k, 1.4, s, 1.45, .1, .2, g, 6, 2)
    return k


def seal():
    k = Kit(); tube(k, [(-.9, 0, .2), (-.4, 0, .32), (.1, 0, .5), (.35, 0, .9), (.55, 0, 1.15)], .26, 'slate-roof', 9); ball(k, .6, 0, 1.2, .25, 'slate-roof'); ball(k, .82, 0, 1.15, .12, 'grey-hide'); ball(k, .93, 0, 1.18, .035, 'black'); face(k, .74, 1.3, .13, .035); ball(k, .98, 0, 1.55, .22, 'red')
    for s in (-1, 1): beam(k, (.1, s * .2, .4), (.2, s * .7, .1), .28, .06, 'slate-roof', True); beam(k, (-.95, s * .05, .2), (-1.35, s * .28, .12), .2, .06, 'slate-roof', True)
    return k
