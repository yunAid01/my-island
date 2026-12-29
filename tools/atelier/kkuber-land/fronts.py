"""House fronts for the long halls of the entrance street: one shop after another, each with its own top."""
import math
from random import Random
import numpy as np
from shapely.geometry import Point
from craft import column, cornice, door, flowers, pane, pilaster, quoins, shift, slab, soil, window
from shops import awning, balcony, lantern, shopfront
from form import lathe
from groundmap import STREET
from mass import Frame
from towers import arch

TONES = ('butter', 'sky', 'blush', 'ivory', 'mint', 'terracotta', 'cream', 'lilac')
SHOPS = ('royal', 'wine', 'green-rail', 'timber-dark', 'red', 'copper')
WARES = ('cone', 'cup', 'flower', 'star', 'bread', 'hat')


def outline(k, f, pts, out, back, mat, edge=None):
    """Upright cut-out seen from both sides: a shaped gable. pts run counter-clockwise from outside."""
    k.face([(*f.at(u, -out), z) for u, z in pts], mat); k.face([(*f.at(u, back), z) for u, z in pts[::-1]], mat)
    for (a, b), (c, d) in zip(pts[1:], pts[2:] + pts[:1]): k.face([(*f.at(a, -out - .08), b), (*f.at(c, -out - .08), d), (*f.at(c, back), d), (*f.at(a, back), b)][::-1], edge or mat); k.face([(*f.at(a, -out - .08), b), (*f.at(c, -out - .08), d), (*f.at(c, -out - .08), d - .18), (*f.at(a, -out - .08), b - .18)][::-1], edge or mat)


def top(k, f, u0, u1, z, kind, tone, trim):
    """What stands on the cornice: tiled eave, stepped, curved or pointed gable, balustrade with urns."""
    w, m = u1 - u0, (u0 + u1) / 2
    if kind == 'eave':
        P = lambda u, d, h: (*f.at(u, -d), z + h); k.face([P(u0 - .1, .95, .35), P(u1 + .1, .95, .35), P(u1 + .1, -1.2, 1.45), P(u0 - .1, -1.2, 1.45)], 'terracotta'); k.face([P(u1 + .1, .95, .28), P(u0 - .1, .95, .28), P(u0 - .1, -.4, .28), P(u1 + .1, -.4, .28)], 'timber-dark'); k.face([P(u0 - .1, .95, .28), P(u1 + .1, .95, .28), P(u1 + .1, .95, .35), P(u0 - .1, .95, .35)], 'timber-dark'); k.face([P(u1 + .1, -1.2, 0), P(u0 - .1, -1.2, 0), P(u0 - .1, -1.2, 1.45), P(u1 + .1, -1.2, 1.45)], tone)
        for u, s in ((u0 - .1, 1), (u1 + .1, -1)): q = [P(u, .95, .28), P(u, .95, .35), P(u, -1.2, 1.45), P(u, -1.2, .0)]; k.face(q if s > 0 else q[::-1], tone)
        for i in range(max(3, round(w / .8))): u = u0 + .2 + (w - .4) * i / (max(3, round(w / .8)) - 1); slab(k, f, u - .06, u + .06, z + .08, z + .28, .85, 'timber-dark')
        return
    if kind == 'rail':
        n = max(4, round(w / .38)); slab(k, f, u0, u1, z, z + .2, .3, trim, -.1); slab(k, f, u0, u1, z + .85, z + 1, .32, trim, -.1)
        for i in range(n): lathe(k, *f.at(u0 + w * (i + .5) / n, -.12), z + .2, [(.07, 0), (.12, .2), (.06, .42), (.08, .65)], trim, 6)
        for u in (u0 + .22, m, u1 - .22): x, y = f.at(u, -.12); k.box(x, y, z, .44, .44, 1.1, trim, f.turn); lathe(k, x, y, z + 1.1, [(.1, 0), (.24, .3), (.26, .5), (.12, .6), (0, .85)], trim, 8)
        return
    if kind == 'step': n = 4; right = [q for i in range(n) for q in ((u1 - w * .5 * i / n, z + w * .4 * i / n), (u1 - w * .5 * i / n, z + w * .4 * (i + 1) / n))]
    elif kind == 'curve': right = [(u1, z), (u1, z + .5)] + [(m + w * .5 * (1 - t) + w * .06 * math.sin(t * math.tau), z + .5 + w * .4 * (t ** .8)) for t in np.linspace(.12, .82, 6)] + [(m + w * .12, z + .55 + w * .42), (m + w * .06, z + .7 + w * .46)]
    else: right = [(u1, z), (m, z + w * .42)]
    left = [(2 * m - u, h) for u, h in right[::-1] if u > m + .01]; outline(k, f, left[-1:] + right + left[:-1], .02, .35, tone, trim); high = max(h for _, h in right)
    lathe(k, *f.at(m, .15), high, [(.14, 0), (.2, .25), (0, .5)], trim, 8); slab(k, f, m - .3, m + .3, z + .25, z + .32, .12, trim); window(k, f, m, z + .42, .75, min(1.2, w * .19), trim, 'glass-dark', None, None, 'flat', (1, 1))


def house(k, f, u0, u1, z, h, i, rng, tone=None, kind=None):
    """One painted front, standing .35 m proud of the hall behind it."""
    tone = tone or TONES[i % 8]; trim = 'cream' if tone == 'ivory' else 'ivory'; g = shift(f, .35); low = soil(f, u0, u1)[0]; w = u1 - u0
    k.prism(f.rect(u0 + .03, u1 - .03, -.35, .7), low - 1, z + h, tone); t = shopfront(k, g, u0 + .15, u1 - .15, None, SHOPS[(i * 5 + 1) % 6], trim, ('red', 'cyan', None, 'yellow', 'green-rail', None)[(i * 7) % 6], WARES[i % 6], (.5, .28, .72)[i % 3])
    free = z + h - t - .3; n = max(0, int(free / 2.75)); step = free / max(1, n); m = max(1, round(w / 2.5))
    for floor in range(n):
        b = t + floor * step + .85; high = min(1.75, step - 1.25)
        if high < .8: continue
        if floor == 0 and i % 4 == 1: door(k, g, (u0 + u1) / 2, t + .22, 1, SHOPS[i % 6], trim, False, False) if step > 3.1 else None; step > 3.1 and balcony(k, g, u0 + w * .2, u1 - w * .2, t + .2, .95, 'frame', trim, 'rose-red')
        for j in range(m):
            u = u0 + w * (j + .5) / m
            if floor == 0 and i % 4 == 1 and step > 3.1 and abs(u - (u0 + u1) / 2) < w * .3: continue
            if i % 4 == 2: arch(k, g, u, 1.05, b, high + .1, 'glass-light', .05, trim)
            else: window(k, g, u, b, min(1.15, w / m * .46), high, trim, 'glass-light', (None, 'green-rail', None, 'royal', 'copper')[i % 5] if w / m > 2.2 else None, ('rose-red', None, 'bloom-violet')[floor % 3 if i % 2 else 1], ('flat', 'hood', 'gable')[(i + floor) % 3])
        if floor: slab(k, g, u0 + .03, u1 - .03, b - .62, b - .47, .12, trim)
    if i % 2 == 0: quoins(k, g, u0 + .04, t + .1, z + h - .2, trim, 1); quoins(k, g, u1 - .04, t + .1, z + h - .2, trim, -1)
    cornice(k, g, u0, u1, z + h - .3, trim); top(k, g, u0, u1, z + h + .19, kind or ('eave', 'curve', 'rail', 'step', 'point')[(i * 2 + i // 5) % 5], tone, trim)


def row(k, f, z, h, seed, skip=(), start=0, one=None):
    """Fill a wall with houses; skip holds (from, to) stretches where something else stands."""
    rng, u, i = Random(seed), .1, start; ends = [s[0] for s in sorted(skip)] + [f.long - .1]
    for end, again in zip(ends, [s[1] for s in sorted(skip)] + [None]):
        n = max(0, round((end - u) / 7.2)); n = max(n, 1) if end - u > 4 else 0; cuts = [rng.uniform(.82, 1.18) for _ in range(n)]; total = sum(cuts); a = u
        for c in cuts:
            b = a + (end - u) * c / total
            if one: one(k, f, a, b, z, i)
            else: house(k, f, a, b, z, h + rng.choice((1.0, 1.5, 2.1, 2.6)), i, rng)
            a = b; i += 1
        u = again
    return i


def shop(k, f, a, b, z, i):
    """Ground floor only, where a painted wall carries on above."""
    k.prism(f.rect(a, b, -.2, .1), soil(f, a, b)[0] - .8, z + 4.2, 'cream', 'terracotta'); shopfront(k, shift(f, .2), a + .1, b - .1, None, SHOPS[i % 6], 'ivory', ('red', None, 'cyan', 'yellow')[i % 4], WARES[i % 6], (.5, .3, .7)[i % 3])


def back(k, f, z, h, trim='ivory', blind='glass-dark'):
    """Service side: piers, a band, high windows and a plain door, so no wall is blank."""
    if f.long < 5: return
    n = max(1, round(f.long / 6.5)); w = f.long / n; low, up = soil(f, 0, f.long)
    slab(k, f, 0, f.long, min(low, z) - .5, max(z, up) + .5, .12, 'granite-dark', under=False)
    for i in range(n + 1): u = min(f.long - .24, max(.24, i * w)); pilaster(k, f, u, max(z, soil(f, u, u)[1]) + .1, z + h - .2, trim, .46, .14)
    for i in range(n):
        u = (i + .5) * w; g = soil(f, u - 1, u + 1)[1]
        if i % 4 == 1 and abs(g - z) < 1.5: door(k, f, u, max(z, g) + .06, 2, 'copper', trim, False); lantern(k, f, u, max(z, g) + 3.1)
        for base in np.arange(z + 4.3 if i % 4 == 1 else z + 1.4, z + h - 2.1, 3.4): base > g + .5 and window(k, f, u, base, 1.5, 1.3, trim, blind, None, None, 'flat', (2, 1))


def onto_street(f, d=4): return STREET.contains(Point(f.at(f.long / 2, -d)))


def moorish(k, f, z, h, seed=0):
    """Palace front: tiled bays between slim columns, pointed doors and lattice windows, a gold band and stepped cresting."""
    n = max(1, round(f.long / 4.4)); w = f.long / n; low, up = soil(f, 0, f.long); b = max(z, up) + .05
    slab(k, f, 0, f.long, low - .8, b + .35, .22, 'granite', under=False)
    for i in range(n):
        u = (i + .5) * w; g = shift(f, .06); high = z + h - b; pane(k, f, u - w * .4, u + w * .4, b + .35, z + h - .7, ('sky', 'cyan')[i % 2], .06)
        for a in (u - w * .4, u + w * .4): slab(k, f, a - .06, a + .06, b + .35, z + h - .7, .13, 'gold', under=False)
        if i % 3 == 1:
            gate = max(b, soil(f, u - 1.2, u + 1.2)[1] + .05); arch(k, g, u, 2.7, gate + .02, 4.1, 'glass-dark', .1, 'ivory'); door(k, shift(g, .1), u, gate + .03, 2, 'copper', 'gold', False); [column(k, *f.at(u + s * 1.8, -.75), gate - .3, 3.7, .2, 'ivory') for s in (-1, 1)]
            slab(k, f, u - 2.1, u + 2.1, gate + 3.4, gate + 3.75, 1.05, 'ivory'); awning(k, f, u - 2.1, u + 2.1, gate + 4.35, 1.3, .5, ('cyan', 'ivory'))
        else:
            arch(k, g, u, 1.9, b + 1, 2.6, 'glass-light', .1, 'ivory'); slab(k, f, u - 1.15, u + 1.15, b + .82, b + .98, .4, 'gold'); flowers(k, f, u - .95, u + .95, b + .45, ('rose-red', 'bloom-violet')[i % 2]); [arch(k, g, u + s * .62, .62, b + 4.05, 1.3, 'glass-dark', .1, 'gold') for s in (-1, 1) if high > 6.2]
    for i in range(n + 1): pilaster(k, f, min(f.long - .2, max(.2, i * w)), b + .3, z + h - .4, 'ivory', .36, .24)
    slab(k, f, 0, f.long, z + h - .75, z + h - .55, .2, 'gold'); cornice(k, f, 0, f.long, z + h - .3, 'ivory', .5, .5, 'cyan')
