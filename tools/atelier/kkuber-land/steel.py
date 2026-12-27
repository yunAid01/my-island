"""White steel coaster (two loops, corkscrew, closing helix) and the little green one in the fable village."""
import math
import numpy as np
from form import Kit, beam, gable, tube, unit
from mass import Frame
from track import Track

STEP = 1.6


def looped(p, d, r, lean=4.2, n=26):
    """Teardrop loop starting and ending on the line through p with heading d; drifts sideways so the legs pass."""
    side = np.array((d[1], -d[0])); out = []
    for i in range(1, n):
        a = i / n * math.tau; w = r * (1.18 - .3 * (1 - math.cos(a)) / 2)
        x, z = w * math.sin(a), w * 1.12 * (1 - math.cos(a)); q = np.array(p[:2]) + d * x + side * lean * (i / n - .5)
        out.append((q[0], q[1], p[2] + z))
    return out


def corkscrew(a, b, r, n=26):
    """One barrel turn round the axis from a to b."""
    a, b = np.array(a, float), np.array(b, float); t = unit(b - a); s = np.array((t[1], -t[0], 0)); out = []
    for i in range(n + 1):
        w = i / n * math.tau; c = a + (b - a) * i / n
        out.append(tuple(c + s * r * math.sin(w) + np.array((0, 0, r * (1 - math.cos(w))))))
    return out


def circuit(z):
    """Plan follows the survey; loops sit on the straight return leg, the corkscrew where the map line wriggles."""
    d = unit(np.array((-35., -19.)))
    p = [(-54, -55, 3), (-74, -64, 3), (-89, -71, 3), (-99, -74, 3.4), (-104.5, -70, 3.8), (-103, -63, 4.2), (-94, -59, 5), (-85, -55, 7), (-60, -40.5, 17), (-38, -28, 26.5), (-22, -20.5, 30), (-15, -17, 30.4), (-11.3, -12.5, 30),
         (-14, -7.4, 29), (-19, -8, 27.5), (-26, -11.6, 22), (-34, -16, 11), (-41, -20, 4.5), (-47, -23.8, 3)]
    one, two = np.array((-54., -27.6)), np.array((-72., -37.4))
    p += [(*one, 2.4)] + looped((*one, 2.4), d, 8.6) + [(*(one + d * 4), 2.4), (*(two - d * 6), 2.6)] + looped((*two, 2.6), d, 7.6) + [(*(two + d * 5), 2.8)]
    p += [(-89, -47, 6), (-98, -51, 13), (-108, -55, 17.5), (-117, -56, 18), (-124, -52.5, 16.5), (-127.5, -45, 14), (-125.5, -37.5, 10), (-121, -30, 6)]
    p += corkscrew((-115, -28.5, 4), (-92, -20, 4), 4.6)
    p += [(-86, -19, 5), (-79, -19.5, 7), (-73, -16, 8.5), (-68, -8, 8), (-62, 0, 8.6), (-53, 6, 9), (-44, 7.5, 8.8), (-34, 4, 7.8), (-29.5, -4, 6.4), (-33, -12.5, 5), (-41, -14.6, 5), (-47, -8.5, 5), (-47.5, 1, 4.6), (-43, 7, 4.6),
          (-34, 10, 4.8), (-23, 7, 4.8), (-16.5, -1, 5), (-16, -14, 4.4), (-18, -28, 3.8), (-24, -39, 3.3), (-36, -46.5, 3)]
    return [(x, y, h + z) for x, y, h in p]


def rails(k, t, mat, gauge=.55, spine=.3, thin=.08):
    for side in (-gauge, gauge): tube(k, [t.at(i, side) for i in range(len(t.p))], thin, mat, 5, True)
    tube(k, [t.at(i, 0, -.5) for i in range(len(t.p))], spine / 2, mat, 6, True)
    for i in range(len(t.p)):
        for side in (-gauge, gauge): beam(k, t.at(i, 0, -.5), t.at(i, side), .1, .12, mat)


def supports(k, land, t, mat, every=5, wide=.3, start=0):
    """Columns under the spine, splayed pairs where it is high; nothing through a loop."""
    xy = t.p[:, :2]
    for i in range(start, len(t.p), every):
        c = t.at(i, 0, -.6); g = land.at(c[0], c[1]) - .3
        if t.u[i][2] < .35 or c[2] - g < .7: continue
        d = np.hypot(*(xy - c[:2]).T); low = (d < 1.8) & (t.p[:, 2] < c[2] - 2)
        side = unit((t.r[i][0], t.r[i][1], 0)); h = c[2] - g
        if low.any(): c = c + side * 0; feet = [c + side * s * (2.6 + h * .1) for s in (-1, 1)]
        else: feet = [c + side * s * h * .17 for s in (-1, 1)] if h > 8 else [c + side * .01]
        for f in feet: tube(k, [(f[0], f[1], land.at(f[0], f[1]) - .3), c], wide / 2, mat, 6)
        if len(feet) == 2 and h > 8:
            for q in (.35, .7): beam(k, feet[0] * (1 - q) + c * q - (0, 0, h * (1 - q)), feet[1] * (1 - q) + c * q - (0, 0, h * (1 - q)), .14, .14, mat)


def scaffold(k, land, t, i0, i1, every, mat):
    """Braced frames under the chain lift and its high turn, joined into one white cage."""
    old = None
    for i in range(i0, i1, every):
        c = t.at(i, 0, -.65); side = unit((t.r[i][0], t.r[i][1], 0)); top = c[2]; a = [c + side * s * 1.5 for s in (-1, 1)]
        g = [land.at(q[0], q[1]) - .3 for q in a]; n = max(1, round((top - min(g)) / 4.4)); at = lambda s, j: np.array((*a[s][:2], g[s] + (top - g[s]) * j / n))
        for s in (0, 1): tube(k, [at(s, 0), at(s, n)], .13, mat, 5)
        row = [(at(0, j), at(1, j)) for j in range(n + 1)]
        for j in range(n): beam(k, *row[j + 1], .1, .1, mat); beam(k, row[j][j % 2], row[j + 1][1 - j % 2], .08, .08, mat)
        for q in range(min(n, len(old) - 1) + 1) if old else ():
            for s in (0, 1): beam(k, old[-1 - q][s], row[-1 - q][s], .09, .09, mat); q and beam(k, old[-1 - q][s], row[-q][s], .07, .07, mat)
        old = row


def big(park):
    land = park.land; z = land.at(-60, -30)
    t = Track(circuit(z), STEP, .55, flips=True, floor=6.5, bank=1.0, lift=((0, .14), (.93, 1)))
    k = Kit(); rails(k, t, 'steel-white'); k.bake('ride-steel-track')
    high = [i for i in range(90) if t.p[i][2] - z > 6]
    k = Kit(); supports(k, land, t, 'steel-white', start=high[-1])
    scaffold(k, land, t, high[0], high[-1], 3, 'steel-white')
    for side in (-1, 1): t.strip(k, side * .9 if side > 0 else -1.6, 1.6 if side > 0 else -.9, -.25, 'steel', lambda i: i < 62 and t.t[i][2] > .2)
    k.bake('ride-steel-frame')
    park.building(-56, -52); k, f = Kit(), Frame((-78, -72), (-40, -53)); w = f.long
    k.prism(f.rect(0, w, 0, 13), z - 2, z + 2.2, 'granite', 'paving-red')
    for u in np.linspace(1, w - 1, 8):
        for v in (.6, 12.4): x, y = f.at(u, v); k.box(x, y, z + 2.2, .35, .35, 4.6, 'cream', f.turn)
    gable(k, f, 0, w, 0, 13, z + 6.8, 5, 'shingle-wine', 'cream', 1)
    k.bake('place-steel-station')
    return t


def small(park):
    """Junior coaster: single green tube, two round ends seen from above in the film."""
    land = park.land; at = lambda x, y, h: (x, y, land.at(-140, 34) + h)
    p = [at(*q) for q in ((-137, 26, 2.2), (-137, 40, 2.4), (-138, 52, 5), (-143, 61, 8), (-152, 63, 8), (-157, 57, 6), (-155, 49, 3.6), (-147, 46, 3), (-143, 40, 4), (-146, 32, 5.4), (-153, 29, 5),
                             (-157, 22, 3.6), (-154, 13, 2.8), (-146, 9, 3), (-139, 13, 2.6))]
    t = Track(p, 1.5, 1.4, floor=4, bank=.8)
    k = Kit(); rails(k, t, 'green-rail', .45, .3, .07); supports(k, land, t, 'green-rail', 4, .22); k.bake('ride-junior-track')
    return t


def car(body, trim):
    from timber import person
    k = Kit(); k.box(0, 0, .12, 1.15, 2.1, .35, trim)
    k.prism([(-.62, 1), (-.62, -.85), (-.3, -1.25), (.3, -1.25), (.62, -.85), (.62, 1)][::-1], .4, .95, body)
    k.box(0, .7, .95, 1.1, .18, .8, trim)
    for x in (-.28, .28): person(k, x, .35, .75, 'yellow' if x > 0 else 'sky')
    return k


def dragon():
    """Front car of the junior train: our own long-necked river dragon."""
    k = car('mint', 'green-rail')
    tube(k, [(0, -1.1, .7), (0, -1.5, 1.2), (0, -1.6, 1.8), (0, -1.9, 2.1)], .2, 'mint', 7); k.box(0, -2.1, 1.98, .42, .6, .34, 'mint')
    for x in (-.14, .14): k.box(x, -1.85, 2.3, .08, .08, .25, 'gold'); k.box(x * 1.4, -2.2, 2.2, .07, .1, .1, 'black')
    return k
