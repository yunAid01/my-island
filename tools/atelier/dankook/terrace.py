"""Paved squares and ball courts are true planes: a gentle even fall for rain, never the lumps of the survey."""
import numpy as np
from shapely.geometry import Point, Polygon
from mass import Frame
from shapes import ccw


def terraces(land, data, step, fade=9):
    for a in data['areas']:
        if a['kind'] not in ('pedestrian', 'pitch') or a['name']: continue
        shape = Polygon(a['ring']).buffer(1.5); limit = .035 if a['kind'] == 'pedestrian' else .012; x0, y0, x1, y1 = shape.bounds
        near = [(j, i, land.x0 + i * step, land.y0 + j * step) for j in range(int((y0 - fade - land.y0) / step), int((y1 + fade - land.y0) / step) + 2) for i in range(int((x0 - fade - land.x0) / step), int((x1 + fade - land.x0) / step) + 2)]
        far = [shape.distance(Point(x, y)) for *_, x, y in near]; inside = np.array([(x, y, land.h[j, i]) for (j, i, x, y), d in zip(near, far) if d == 0])
        if len(inside) < 4: continue
        c = inside[:, :2].mean(0); fit = np.linalg.lstsq(np.c_[inside[:, :2] - c, np.ones(len(inside))], inside[:, 2], rcond=None)[0]
        fall = float(np.hypot(*fit[:2])); fit[:2] *= min(1, limit / max(fall, 1e-6))
        for (j, i, x, y), d in zip(near, far):
            t = max(0, 1 - max(0, d - step * .7) / fade); want = fit[0] * (x - c[0]) + fit[1] * (y - c[1]) + fit[2]
            land.h[j, i] += (want - land.h[j, i]) * t * t * (3 - 2 * t)


def passage(land, ring, z, step):
    """범정관 stands over an open walk: the soil beneath it is one level floor, easing back to the hill behind."""
    ring = ccw([tuple(p) for p in ring]); f = Frame(ring[7], ring[8])
    for j in range(land.h.shape[0]):
        for i in range(land.h.shape[1]):
            x, y = land.x0 + i * step - f.a[0], land.y0 + j * step - f.a[1]; u, v = x * f.t[0] + y * f.t[1], y * f.t[0] - x * f.t[1]
            if not (6 < u < f.long - 6 and -6 < v < 36): continue
            t = 1 if v < 23 else (36 - v) / 13; t *= min(1, (v + 6) / 3); land.h[j, i] += (z - .12 - land.h[j, i]) * t


def forehall(land, ring, z, step, foot=52.6):
    """The court between the library's front cubes: level at the doors, then falling under the stair to the brick yard."""
    ring = ccw([tuple(p) for p in ring]); f = Frame(ring[0], ring[3])
    for j in range(land.h.shape[0]):
        for i in range(land.h.shape[1]):
            x, y = land.x0 + i * step - f.a[0], land.y0 + j * step - f.a[1]; u, v = x * f.t[0] + y * f.t[1] - f.long / 2, y * f.t[0] - x * f.t[1]
            if abs(u) > 14 or not -14 < v < 28: continue
            t = min(1, (14 - abs(u)) / 4); want = z - .15 if v > 3 else max(foot - .15, z - (z - foot) * (3 - v) / 11 - 1.2) if v > -13 else foot - .1; land.h[j, i] += (want - land.h[j, i]) * t
