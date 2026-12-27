"""The hill the park stands on: survey heights, a coast all round, level paths, building and garden terraces."""
import numpy as np
import shapely
import shapely.ops
from shapely.geometry import LineString, Point, Polygon, box
import form                                        # noqa: F401  (puts ../dankook on the path)
import terrain

STEP, SEA = 5, 160                                 # grid and the band outside the survey that becomes sea bed
terrain.STEP = STEP
ROSE, SEASON = box(-398, -368, -232, -196), box(-231, -343, -92, -236)      # the two formal gardens, one step apart
COASTER = Polygon([(-78, -440), (-60, -468), (60, -432), (150, -426), (156, -360), (136, -350), (0, -372), (-34, -396)])
SPOTS = [(-236, -66, 10), (-268, -91, 13), (-236, -99, 8), (-212, -105, 8), (-235, -165, 7), (-252, -130, 15), (12, -62, 11), (28, -84, 10), (-237, 112, 20), (-125, 330, 33), (-110, 405, 18), (-60, 400, 14), (-30, 385, 14), (-150, 470, 16), (-327, 21, 12), (-194, -5, 11), (-181, -14, 8),
         (-28, 136, 5), (-150, 226, 5), (-96, 250, 5), (-122, 172, 5), (-184, 190, 5), (-90, 140, 5), (-215, 440, 5), (-70, 455, 5), (0, 430, 5), (-214.6, -195.6, 15)]      # rides, pools and pavilions stand level
PADS = [(ROSE, 'garden', 0), (SEASON, 'garden', -1.2), (COASTER, 'coaster', 0), (box(-92, -330, -10, -250), 'garden', -1.2),
        (Point(262, -219).buffer(27), None, 0), (Point(-195, 14).buffer(48), None, 0), (Point(-255, 9).buffer(28), None, 0),
        (Polygon([(-118, -72), (-10, -26), (-6, 14), (-60, 12), (-134, -40)]), None, 0), (Polygon([(150, -345), (205, -345), (205, -262), (112, -262)]), None, 0),
        (box(232, 105, 300, 215), None, 0)] + [(Point(x, y).buffer(r), None, 0) for x, y, r in SPOTS]


class Land:
    def __init__(self, data):
        g = data['ground']; k = g['step'] // STEP
        self.x0, self.y0, raw = g['x0'], g['y0'], np.array(g['rows'])
        self.core = (self.x0, self.y0, (raw.shape[1] - 1) * g['step'], (raw.shape[0] - 1) * g['step'])
        raw = np.pad(raw, SEA // g['step'], mode='edge')
        self.x0, self.y0 = self.x0 - SEA, self.y0 - SEA
        ny, nx = raw.shape
        ys, xs = np.arange((ny - 1) * k + 1) / k, np.arange((nx - 1) * k + 1) / k
        rows = np.array([np.interp(xs, np.arange(nx), r) for r in raw])
        self.h = np.array([np.interp(ys, np.arange(ny), c) for c in rows.T]).T
        for _ in range(5):
            p = np.pad(self.h, 1, mode='edge')
            self.h = (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
        self.h -= 92
        self.campus = Polygon(data['isle'])        # the name terrain.shore expects
        terrain.shore(self)
        self.xs, self.ys = self.x0 + np.arange(self.h.shape[1]) * STEP, self.y0 + np.arange(self.h.shape[0]) * STEP
        self.points = shapely.points(*np.meshgrid(self.xs, self.ys))
        self.paths(data); self.level(data)
        self.lakes(data)

    def at(self, x, y):
        u, v = (x - self.x0) / STEP, (y - self.y0) / STEP
        i, j = min(max(int(u), 0), self.h.shape[1] - 2), min(max(int(v), 0), self.h.shape[0] - 2)
        u, v, h = u - i, v - j, self.h
        return float((h[j, i] * (1 - u) + h[j, i + 1] * u) * (1 - v) + (h[j + 1, i] * (1 - u) + h[j + 1, i + 1] * u) * v)

    def blend(self, items):
        """items: (distance grid, wanted height grid or number, reach). Nearer wins, edges ease out."""
        total, want, best = np.zeros_like(self.h), np.zeros_like(self.h), np.ones_like(self.h)
        for d, z, reach in items:
            d = np.minimum(d / reach, 1); w = np.where(d < 1, (1 - d) ** 2 / (d + .001), 0)
            total += w; want += w * z; best = np.minimum(best, d)
        t = 1 - best; t = t * t * (3 - 2 * t)
        self.h = np.where(total > 0, self.h + (want / np.maximum(total, 1e-9) - self.h) * t, self.h)

    def near(self, shape, reach):
        """Index window plus distances, so far-away nodes cost nothing."""
        x0, y0, x1, y1 = shape.buffer(reach).bounds
        i, j = np.searchsorted(self.xs, (x0, x1)), np.searchsorted(self.ys, (y0, y1))
        d = np.full(self.h.shape, 1e9)
        d[j[0]:j[1], i[0]:i[1]] = shapely.distance(self.points[j[0]:j[1], i[0]:i[1]], shape)
        return d

    def paths(self, data):
        items = []
        for w in data['ways']:
            line = LineString(w['line'])
            if line.length < 12 or w['kind'] == 'steps': continue
            n = max(3, int(line.length / 5)); s = np.linspace(0, line.length, n)
            z = np.array([self.at(*p.coords[0]) for p in (line.interpolate(v) for v in s)])
            for _ in range(6): z[1:-1] = (z[:-2] + z[1:-1] * 2 + z[2:]) / 4
            d = self.near(line, 11); hit = d < 11
            want = np.zeros_like(self.h); want[hit] = np.interp(shapely.line_locate_point(line, self.points[hit]), s, z)
            items.append((np.maximum(0, d - 4), want, 7))
        self.blend(items)

    def level(self, data):
        ped = shapely.union_all([LineString(w['line']) for w in data['ways'] if w['kind'] == 'pedestrian'])
        rim = lambda s, q: sorted(self.at(*s.exterior.interpolate(i / 40, True).coords[0]) for i in range(40))[q]
        self.base = {'garden': rim(ROSE, 14), 'coaster': rim(COASTER, 10)}
        pads = []
        for shape, key, plus in PADS: pads.append((shape, (self.base[key] if key else rim(shape, 16)) + plus))
        self.pads, self.bz = pads[:], []
        for ring in data['buildings']:
            shape = Polygon(ring); c = shape.centroid
            near = shapely.ops.nearest_points(ped, shape)
            z = self.at(*near[0].coords[0]) if near[0].distance(shape) < 14 else rim(shape, 12)
            inside = [v for s, v in pads if s.contains(c)]
            z = inside[0] if inside else z
            self.bz.append(z); pads.append((shape.buffer(4), z))
        self.blend([(self.near(s, 40), z, float(np.clip(1.6 * abs(z - self.at(*s.centroid.coords[0])), 14, 38))) for s, z in pads])

    def lakes(self, data):
        self.pools = []
        for ring in data['ponds']:
            s = Polygon(ring); z = min(self.at(*p) for p in ring) - .35
            d = self.near(s, 14)
            self.blend([(np.maximum(0, d - 3), z + .5, 11)])
            inside = shapely.distance(self.points, s.exterior) * shapely.contains(s, self.points)
            self.h -= np.clip(inside * .5, 0, 1.6)
            self.pools.append((ring, z))
