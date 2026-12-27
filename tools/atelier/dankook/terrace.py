"""Paved squares and ball courts are true planes: a gentle even fall for rain, never the lumps of the survey."""
import numpy as np
from shapely.geometry import Point, Polygon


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
