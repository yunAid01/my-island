"""Deulsaem-gil: 219 steps in seven double flights; the water winds over the lower landings (read from the drone film)."""
import math
import numpy as np
from mass import Frame
from shapes import Kit

STEPS, PAIRS, TREAD, REST = 219, 7, .36, 2.2


def plan(long, rise):
    """[(from, to, level, step number or 0, landing index)] along the walk; flights sit where the hill reaches their middle."""
    h, parts, z, s, done = float(rise[-1] - rise[0]) / STEPS, [], float(rise[0]) + .14, 0, 0
    counts = [STEPS // PAIRS + (i < STEPS % PAIRS) for i in range(PAIRS)]
    for n, c in enumerate(counts):
        run = c * TREAD + REST
        mid = float(np.interp(rise[0] + (done + c / 2) * h, rise, np.linspace(0, long, len(rise))))
        last = long - (STEPS - done) * TREAD - (PAIRS - n) * (REST + 3)
        start = max(s + 8 * (n > 0) + 5, min(mid - run / 2, last))
        parts.append((s, start, z, 0, n)); at = start
        for i in range(c):
            if i == c // 2: parts.append((at, at + REST, z + i * h, 0, -1)); at += REST
            parts.append((at, at + TREAD, z + (i + 1) * h, i + 1, -1)); at += TREAD
        s, z, done = at, z + c * h, done + c
    return parts + [(s, long, z, 0, PAIRS)]


def ribbon(k, f, long, z, wave, half, mat, up):
    """A flat strip that follows v = wave(u) across a landing."""
    n = max(6, int(long / .9))
    us = [long * i / n for i in range(n + 1)]
    for a, b in zip(us, us[1:]):
        k.face([(*f.at(a, wave(a) - half), z + up), (*f.at(b, wave(b) - half), z + up), (*f.at(b, wave(b) + half), z + up), (*f.at(a, wave(a) + half), z + up)], mat)


def stream(land):
    k, line, long = Kit(), land.stair, land.stair.length
    for a, b, top, step, landing in land.parts:
        n = max(1, round((b - a) / 6)) if not step else 1        # follow the line's slight bends
        for i in range(n):
            p, q = line.interpolate(a + (b - a) * i / n), line.interpolate(min(long, a + (b - a) * (i + 1) / n))
            if p.distance(q) < .05: continue
            f = Frame((p.x, p.y), (q.x, q.y)); u = f.long + .03
            paving = 'granite' if step else 'cobble'
            for v0, v1, up, mat in ((-7, 7, 0, paving), (-7.6, -7, .75 if step else .3, 'white'), (7, 7.6, .75 if step else .3, 'white')):
                k.prism(f.rect(0, u, v0, v1), top - 2.6, top + up + i % 2 * .006, mat)       # never two faces at one height
            if step: k.face([(*f.at(-.02, 7), top - .05), (*f.at(-.02, -7), top - .05), (*f.at(-.02, -7), top), (*f.at(-.02, 7), top)], 'stone-dark')
            if step or landing < 0 or landing > 3:
                for v0, v1 in ((-1.3, -.7), (.7, 1.3)): k.prism(f.rect(0, u, v0, v1), top - 1, top + (.12 if not step else .3), 'slate')
                k.prism(f.rect(0, u, -.7, .7), top - 1, top + .04, 'fall' if step % 3 == 1 else 'pool')
        if not a: p, q = line.interpolate(0), line.interpolate(1); k.prism(Frame((p.x, p.y), (q.x, q.y)).rect(-.35, .05, -7.6, 7.6), top - 2.6, top + .02, 'granite')
        if 0 <= landing <= 3 and b - a > 6:
            p, q = line.interpolate(a), line.interpolate(b); f = Frame((p.x, p.y), (q.x, q.y)); u = f.long
            loop = lambda s: 3.1 * math.sin(math.pi * s / u * (2 if landing % 2 else 3)) * math.sin(math.pi * min(1, 3 * min(s, u - s) / u) / 2)
            for j, wave in enumerate((loop, lambda s: -loop(s)) if landing == 0 else (loop, lambda s: 0)):
                ribbon(k, f, u, top, wave, .95, 'slate', .05 + j * .012); ribbon(k, f, u, top, wave, .55, 'pool', .09 + j * .012)
            for i in range(int(u / 4)): k.box(*f.at(2 + i * 4, -6.2), top, 1.5, .5, .45, 'granite-dark', f.turn)
    return k


def grand(kit, land):
    """The wide stair from the fountain plaza up to 범정관, pines in the middle. Returns the tree spots."""
    f, z0, z1 = land.front
    n, flights, at, z, pines = 70, 5, 3.0, z0, []
    rest = (30 - n * .32) / (flights - 1)
    for i in range(n):
        h = (z1 - z0) / n
        for v0, v1 in ((-12, -2.4), (2.4, 12)): kit.prism(f.rect(at, at + .34, v0, v1), z - 1.5, z + h, 'granite'); kit.face([(*f.at(at - .004, v1), z - .02), (*f.at(at - .004, v0), z - .02), (*f.at(at - .004, v0), z + h - .035), (*f.at(at - .004, v1), z + h - .035)], 'granite-dark')
        at, z = at + .32, z + h
        if i % 14 == 13 and i < n - 1:
            for v0, v1 in ((-12, -2.4), (2.4, 12)): kit.prism(f.rect(at, at + rest + .02, v0, v1), z - 1.5, z, 'granite')
            at += rest
    for j in range(6):
        u = 4.4 + j * 5; y = z0 + (z1 - z0) * min(1, (u + 1.5) / 30)
        kit.prism(f.rect(u - 1.8, u + 3.2, -2.4, 2.4), y - 5, y + .5, 'granite', 'soil'); pines.append((*f.at(u + .7, 0), y + .4))
    for v in (-12.6, 12):
        for j in range(5): kit.prism(f.rect(3 + j * 6, 9 + j * 6, v, v + .6), z0 - 2, z0 + (z1 - z0) * (j + 1) / 5 + .5, 'granite')
    return pines


def terraces(kit, area, z):
    """노천마당: asphalt floor under fourteen curved rows of stone seating."""
    from shapely.geometry import LineString, Polygon
    ring = [tuple(p) for p in area['ring']][1:7]; field = Polygon(area['ring'])
    back = LineString(ring)
    for i in range(14):
        shape = field.intersection(back.buffer(21 - i * 1.45))
        for g in getattr(shape, 'geoms', [shape]):
            if g.geom_type == 'Polygon': kit.prism([tuple(p) for p in g.exterior.coords[:-1]], z - 1, z + .55 * (i + 1) + .3, 'stone-dark' if i % 2 else 'granite-dark')
