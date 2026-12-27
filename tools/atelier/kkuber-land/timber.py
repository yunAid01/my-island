"""The great wooden coaster: the surveyed plan, a drop-and-hill profile, banked track and a braced timber trestle."""
import numpy as np
from form import Kit, beam, lathe, unit
from mass import Frame
from shapely.geometry import LineString, Point
from track import Track, heights

STEP = 2.
# x, y, metres above the coaster yard. Plan is survey data; heights are ours, fitted to the film and to the 56 m lift.
MARKS = [(100, -399, 4.5), (80, -403, 5.5), (70, -407, 9), (-50, -457, 55), (-56, -459, 56), (-66, -454.5, 55), (-70, -446, 54), (-66, -437, 52), (-60.5, -432, 45), (-50, -425, 6), (-43, -421.5, 2.6),
         (-15, -407, 17), (12, -395, 28), (30, -386, 31), (46, -381, 31.5), (54, -388, 30.5), (55, -399, 27), (52, -406, 22), (30, -418, 5), (12, -426, 3.2), (-7, -428, 13), (-20, -422, 18), (-26, -407, 19), (-19, -394, 15),
         (-2, -386, 4.5), (22, -380, 11), (40, -376.5, 14), (68, -378, 3), (95, -380, 9), (122, -384, 18), (140, -383, 21), (147, -373, 22), (144, -364, 21), (134, -357, 15.5), (117, -362, 2.6), (91, -378, 14), (82, -383, 13),
         (68, -390, 6), (53, -397, 17), (42, -401, 21), (36, -401, 21.5), (29, -398, 20.5), (25, -387, 17), (30, -381, 13), (44, -379, 6), (55, -382, 4), (66, -383, 9), (76, -381, 11), (88, -376, 9), (104, -368, 13), (123, -362, 13.5),
         (135, -361, 12.5), (142, -368, 12), (140, -377, 10), (120, -387, 2.8), (98, -392.5, 7), (72, -398, 2.4), (52, -402, 5.5), (43.5, -408, 6), (46, -414, 5), (68, -418, 4), (105, -420, 4), (129, -418, 4.2), (136, -413, 4.4), (136, -406, 4.5), (129, -397, 4.5)]


def plan(data):
    """Chain the five surveyed pieces into one circuit, starting at the station."""
    way = {tuple(round(c) for c in r['line'][0]) + tuple(round(c) for c in r['line'][-1]): r['line'] for r in data['rides'] if r['line'][0][1] < -355}
    get = lambda a, b: next(l for (x0, y0, x1, y1), l in way.items() if (x0, y0) == a and (x1, y1) == b)
    back = get((100, -399), (100, -399))[:-1][::-1]
    out = get((100, -399), (54, -388)) + get((54, -388), (144, -364))[1:] + get((144, -364), (29, -398))[1:] + get((29, -398), (45, -414))[1:] + back[:-1]
    return [tuple(p) for p in out]


def track(data, base):
    pts = plan(data); line = LineString(pts + pts[:1]); s, last = [], 0.
    for x, y, h in MARKS:                          # the plan crosses itself: search only just ahead of the last mark
        at = np.linspace(last, min(last + 175, line.length), 700); d = [line.interpolate(a).distance(Point(x, y)) for a in at]
        near = next(i for i, v in enumerate(d) if v < 7 and v <= min(d[i:i + 24])) if min(d) < 7 else int(np.argmin(d))
        last = at[near]; s.append((last, h))
    s.append((line.length, 4.5))
    along = np.arange(0, line.length, 1.); z = heights(along, s) + base
    p = [(*line.interpolate(a).coords[0], h) for a, h in zip(along, z)]
    return Track(p, STEP, 1.6, bank=.72, lift=((0, .12), (.9, 1)))


def rails(k, t):
    for side in (-.62, .62):
        t.bar(k, side, 0, .16, .12, 'rail-red'); t.bar(k, side, -.3, .34, .45, 'timber')
    for a, b in ((-1.75, -.85), (.85, 1.75)): t.strip(k, a, b, -.5, 'deck')
    for side in (-1.72, 1.72):
        t.bar(k, side, .55, .07, .09, 'timber')
        for i in range(0, len(t.p), 2): beam(k, t.at(i, side, -.5), t.at(i, side, .55), .09, .09, 'timber')
    t.ties(k, 1.5, 1.75, -.58, .16, .16, 'timber-dark', STEP)


def trestle(k, land, t):
    """A bent every second station. Legs lean out; braces stop where another track passes through."""
    p, tall, old = t.p, 5.2, None
    for i in range(0, len(p), 2):
        side = unit((t.r[i][0], t.r[i][1], 0)); c = p[i]
        ground = land.at(c[0], c[1]) - .4; h = c[2] - .7 - ground
        if h < .8: old = None; continue
        d = np.hypot(*(p[:, :2] - c[:2]).T); low = p[(d < 3.4) & (p[:, 2] < c[2] - 3), 2]
        busy = lambda z0, z1: any(z0 - .8 < q + 3.4 and z1 > q - 1.2 for q in low)
        n = max(1, round(h / tall)); z = np.linspace(ground, c[2] - .7, n + 1)
        spread = lambda q: 1.35 + (c[2] - q) * .085
        at = lambda j, s: np.array((*(c[:2] + side[:2] * s * spread(z[j])), z[j] if j < n else c[2] - .65 + t.r[i][2] * s * 1.35))
        row = [(at(j, -1), at(j, 1)) for j in range(n + 1)]
        for j in range(n):
            (a, b), (e, f) = row[j], row[j + 1]
            beam(k, a, e, .24, .24, 'timber'); beam(k, b, f, .24, .24, 'timber')
            if busy(z[j], z[j + 1]): continue
            beam(k, e, f, .16, .24, 'timber')
            for q in ((a, f), (b, e)) if n - j < 4 or (i // 2 + j) % 2 else ((a, f),): beam(k, *q, .11, .17, 'timber-dark')
        if old:
            m = min(n, len(old) - 1)
            for q in range(1, m + 1):                # count from the top so both bents share levels
                for s in (0, 1):
                    a, b = old[-1 - q][s], row[-1 - q][s]; e = row[-q][s]
                    if not busy(a[2], e[2]): beam(k, a, b, .13, .2, 'timber'); beam(k, a, e, .1, .15, 'timber-dark') if (q + s) % 2 else None
        old = row


def station(k, base, land):
    """Two gabled sheds over the platform, as in the film: green and pink metal roofs."""
    from form import gable
    f = Frame((100, -423), (131, -419.8))
    ring = f.rect(0, 31, 0, 23)
    k.prism(ring, base - 1, base + 3.6, 'timber-dark', 'deck')
    for u in range(0, 32, 5):
        for v in (0, 11.5, 23): x, y = f.at(u if u < 31 else 30.8, v); k.box(x, y, base + 3.6, .35, .35, 4.2, 'timber', f.turn)
    gable(k, f, 0, 31, 0, 12, base + 7.8, 4, 'mint-roof', 'timber', .8); gable(k, f, 4, 31, 12.2, 23, base + 7.8, 3.4, 'rose', 'timber', .8)
    for j in range(5):                              # queue under white parasols on the park side
        x, y = 62 + j * 9, -372 + j * 3.1 - 14
        if land.at(x, y) < base + 3: lathe(k, x, y, land.at(x, y) + 2.6, [(2.6, 0), (0, 1.1)], 'ivory', 4, .4); lathe(k, x, y, land.at(x, y), [(.06, 0), (.06, 2.7)], 'frame', 5)


def car():
    """One open car, three rows of two, 3.3 m long, wheels at z = 0, nose towards -y."""
    k = Kit()
    k.box(0, 0, .28, 1.35, 3.3, .22, 'rail-red'); k.box(0, 0, .5, 1.45, 3.2, .5, 'wine')
    for y in (-1.05, -.05, .95):
        k.box(0, y + .35, .95, 1.3, .16, .75, 'black')
        for x in (-.33, .33): person(k, x, y, .8, ('yellow', 'sky', 'rose-red', 'mint')[int(x > 0) * 2 + int(y > -.5)])
    for x in (-.6, .6):
        for y in (-1.2, 1.2): lathe(k, x, y, 0, [(.16, 0), (.16, .24)], 'steel', 6)
    k.box(0, -1.68, .55, 1.2, .1, .3, 'gold')
    return k


def person(k, x, y, z, shirt):
    lathe(k, x, y, z, [(.2, 0), (.17, .5), (.06, .58)], shirt, 6); lathe(k, x, y, z + .56, [(.1, 0), (.15, .12), (.1, .27), (0, .3)], 'skin', 6)
    lathe(k, x, y + .02, z + .7, [(.165, 0), (.12, .16), (0, .2)], 'hair', 6)
