"""Rolling stock: the quiet white island train and the steel commuter sets resting in the yard. Origin: rail top, middle of the car, +x forward."""
import math
from shapes import Kit

LONG = 19.6


def hoop(x, w, z0, z1, r, n=4, lean=0):
    """Rounded-top body section, counter-clockwise seen from the front."""
    pts = [(-w / 2 + .12, z0), (w / 2 - .12, z0), (w / 2, z0 + .3), (w / 2, z1 - r)]
    pts += [(w / 2 - r + r * math.cos(t), z1 - r + r * math.sin(t)) for t in [math.pi / 2 * (i + 1) / n for i in range(n)]]
    pts += [(-p[0], p[1]) for p in pts[:1:-1]]
    return [(x + lean * (z - z0), y, z) for y, z in pts]


def skin(k, hoops, mat):
    for a, b in zip(hoops, hoops[1:]):
        for i in range(len(a)): j = (i + 1) % len(a); k.face([a[i], b[i], b[j], a[j]][::-1], mat)


def end(k, hoop_, mat, front):
    c = [sum(p[i] for p in hoop_) / len(hoop_) for i in range(3)]
    for p, q in zip(hoop_, hoop_[1:] + hoop_[:1]): k.face([c, p, q] if front else [c, q, p], mat)


def side(k, x0, x1, z0, z1, mat, w, out=.02):
    for s in (-1, 1): p = [(x0, s * (w / 2 + out), z0), (x1, s * (w / 2 + out), z0), (x1, s * (w / 2 + out), z1), (x0, s * (w / 2 + out), z1)]; k.face(p if s < 0 else p[::-1], mat)


def bogies(k, mat='frame'):
    for x in (-6.8, 6.8):
        k.box(x, 0, .35, 3.2, 2.3, .5, mat)
        for dx in (-1.1, 1.1):
            for s in (-1, 1): k.box(x + dx, s * .74, 0, .82, .14, .82, 'steel')


def commuter(cab):
    """Steel car with a yellow window band and door blocks."""
    k = Kit(); h = LONG / 2; w = 3.12
    skin(k, [hoop(-h, w, .9, 3.7, .55), hoop(h, w, .9, 3.7, .55)], 'train-steel'); bogies(k)
    end(k, hoop(-h, w, .9, 3.7, .55), 'frame', False); end(k, hoop(h, w, .9, 3.7, .55), 'train-yellow' if cab else 'frame', True)
    side(k, -h, h, 1.25, 1.55, 'train-yellow', w); side(k, -h, h, 1.62, 1.72, 'frame', w)
    for x in (-7.35, -2.45, 2.45, 7.35): side(k, x - .68, x + .68, 1.05, 3.1, 'train-yellow', w, .03); side(k, x - .5, x - .06, 1.95, 2.85, 'glass-dark', w, .045); side(k, x + .06, x + .5, 1.95, 2.85, 'glass-dark', w, .045)
    for x in (-4.9, 0, 4.9): side(k, x - 1.35, x + 1.35, 1.95, 2.85, 'glass-dark', w, .03)
    for x in (-5, 5): k.box(x, 0, 3.7, 3.6, 1.7, .32, 'metal')
    if cab: k.face([(h + .03, -1.2, 2.1), (h + .03, 1.2, 2.1), (h + .03, 1.2, 3.1), (h + .03, -1.2, 3.1)], 'glass-dark'); [k.box(h + .02, s * 1.1, 1.45, .06, .3, .2, 'glow-white') for s in (-1, 1)]
    else: k.box(-2, 0, 3.7, .1, 1.5, 1.25, 'frame'); k.box(-2, 0, 4.95, .3, 1.7, .06, 'frame')
    return k


def quiet(cab):
    """White future car: one long dark window, planted-green stripe, soft light under the sill; the nose slopes."""
    k = Kit(); h = LONG / 2; w = 3.12; last = h - 3.4 if cab else h
    skin(k, [hoop(-h, w, .55, 3.75, .8, 5), hoop(last, w, .55, 3.75, .8, 5)], 'pearl'); end(k, hoop(-h, w, .55, 3.75, .8, 5), 'frame', False)
    side(k, -h + .5, last - .3, 1.85, 2.9, 'glass-dark', w); side(k, -h, last, 1.2, 1.34, 'glass-mint', w); side(k, -h, last, .75, .85, 'glow-mint', w)
    for x in (-6.5, 0, 5.5): side(k, x - .75, x + .75, 1.0, 3.0, 'pearl', w, .035); side(k, x - .5, x + .5, 1.7, 2.85, 'glass', w, .05)
    if cab:
        n = [hoop(last, w, .55, 3.75, .8, 5), hoop(h - 2, 3.02, .55, 3.45, .8, 5), hoop(h - .8, 2.75, .6, 2.6, .7, 5), hoop(h + .15, 2.2, .7, 1.7, .4, 5)]
        skin(k, n[:2], 'pearl'); skin(k, n[1:3], 'glass-dark'); skin(k, n[2:], 'pearl'); end(k, n[-1], 'pearl', True); [k.box(h + .1, s * .7, 1.15, .1, .5, .12, 'glow-white') for s in (-1, 1)]
    else: end(k, hoop(h, w, .55, 3.75, .8, 5), 'frame', True)
    k.box(0, 0, .12, 15, 2.2, .5, 'frame'); return k
