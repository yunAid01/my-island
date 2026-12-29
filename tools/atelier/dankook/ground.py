"""Terrain: survey heights, levelled building pads, Deulsaem-gil cut."""
import numpy as np
import lakes
from mass import Frame
from stairway import plan
from terrace import forehall, passage, terraces
from terrain import shore
from shapely.geometry import LineString, Point, Polygon

STEP, SEA = 5, 200      # grid, and the band around the survey that becomes coast
PLAZA, POND, BEAR = 82.5, 90.4, 92     # levels cut after the survey: bear plaza, waterfall pond, Beartopia terrace
FLAT = {'plaza': 1, 'pitch': 1, 'pedestrian': 1}


class Ground:
    def __init__(self, data):
        g = data['ground']
        self.x0, self.y0, k = g['x0'], g['y0'], g['step'] // STEP
        raw = np.array(g['rows'])
        self.core = (self.x0, self.y0, (raw.shape[1] - 1) * g['step'], (raw.shape[0] - 1) * g['step'])
        raw = np.pad(raw, SEA // g['step'], mode='edge')
        self.x0, self.y0 = self.x0 - SEA, self.y0 - SEA
        ny, nx = raw.shape
        ys, xs = np.arange((ny - 1) * k + 1) / k, np.arange((nx - 1) * k + 1) / k
        rows = np.array([np.interp(xs, np.arange(nx), r) for r in raw])
        self.h = np.array([np.interp(ys, np.arange(ny), c) for c in rows.T]).T
        for _ in range(6):      # the survey is ~30 m: remove its stair-steps, keep the hill
            p = np.pad(self.h, 1, mode='edge')
            self.h = (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
        self.low = float(self.h.min())
        self.h -= self.low
        self.campus = Polygon(data['campus'])
        shore(self)
        self.level(data)

    def at(self, x, y):
        u, v = (x - self.x0) / STEP, (y - self.y0) / STEP
        i, j = min(max(int(u), 0), self.h.shape[1] - 2), min(max(int(v), 0), self.h.shape[0] - 2)
        u, v, h = u - i, v - j, self.h
        return float((h[j, i] * (1 - u) + h[j, i + 1] * u) * (1 - v) + (h[j + 1, i] * (1 - u) + h[j + 1, i + 1] * u) * v)

    def level(self, data):
        for b in data['buildings']:      # stand on the downhill side; the hill hides the lower floors behind, as in reality
            rim = Polygon(b['ring']).exterior
            hs = sorted(self.at(*rim.interpolate(i / 40, True).coords[0]) for i in range(40))
            b['z'] = round(max(hs[6], hs[-1] - (13 if (b['floors'] or 1) > 3 else 3.5)), 2)
        hall = next(b for b in data['buildings'] if (b['name'] or '').startswith('혜당관'))
        bear = next(b for b in data['buildings'] if b['name'] == '베어토피아')
        books = next(b for b in data['buildings'] if (b['name'] or '').endswith('중앙도서관')); books['z'] = 56.4
        hall['z'], bear['z'] = PLAZA - 11.7, BEAR
        small = [b for b in data['buildings'] if (b['floors'] or 1) < 4]
        flats = [(Polygon(b['ring']).buffer(3), b) for b in small] + [(Polygon(a['ring']).buffer(1), a) for a in data['areas'] if a['kind'] in FLAT and Polygon(a['ring']).area > 900 and a['name'] != '노천마당']
        pads = []
        for shape, owner in flats:
            rim = shape.exterior
            heights = sorted(self.at(*rim.interpolate(i / 40, True).coords[0]) for i in range(40))
            owner['z'] = owner.get('z', round(heights[16], 2))
            if owner.get('name') == '평화의 광장': owner['z'] = PLAZA
            pads.append((shape, owner['z']))
        arena = next(a for a in data['areas'] if a['name'] == '대운동장')
        for b in data['buildings']:
            if b['kind'] == 'grandstand': b['z'] = arena['z']
        pads = [(s, arena['z'] if o and o.get('kind') == 'grandstand' else z) for (s, z), (_, o) in zip(pads, flats)]
        pads += [(Polygon(r).buffer(5), POND) for r in data['ponds']]
        yard = next(a for a in data['areas'] if a['name'] == '노천마당')
        back = [self.at(*p) for p in yard['ring'][1:7]]; yard['z'] = sum(back) / 6 - 7.2
        (a, b), k = hall['ring'][:2], .707
        court = Polygon([a, b, (b[0] - 14 * k, b[1] + 14 * k), (a[0] - 14 * k, a[1] + 14 * k)])
        pads.append((court, PLAZA - 11.75))
        pads = [(s, z, max(24, 2 * abs(z - self.at(*s.centroid.coords[0])))) for s, z in pads]
        g = Frame(hall['ring'][0], hall['ring'][1]) if Polygon(hall['ring']).exterior.is_ccw else Frame(hall['ring'][1], hall['ring'][0])
        pads.append((Polygon(g.rect(2, g.long - 2, 1, 46)), hall['z'], 7))
        pads.append((Polygon(yard['ring']).buffer(-1), yard['z'], 11))
        out = self.h.copy()
        for j in range(out.shape[0]):
            for i in range(out.shape[1]):
                p, near = Point(self.x0 + i * STEP, self.y0 + j * STEP), []
                for shape, z, reach in pads:
                    d = shape.distance(p)
                    if d < reach:
                        near.append((d / reach, z))
                if near:
                    w = [(1 - d) ** 2 / (d + .001) for d, _ in near]
                    t = 1 - min(d for d, _ in near)
                    want = sum(a * z for a, (_, z) in zip(w, near)) / sum(w)
                    t = t * t * (3 - 2 * t)
                    out[j, i] += (want - out[j, i]) * t
        self.h = out; terraces(self, data, STEP)
        head = next(b for b in data['buildings'] if (b['name'] or '').startswith('범정관')); passage(self, head['ring'], head['z'], STEP); forehall(self, books['ring'], books['z'], STEP); self.approach(head['z'])
        self.steps(data); lakes.dig(self, STEP)

    def approach(self, top):
        """Even slope for the wide stair between the fountain plaza and the head office."""
        f = Frame((-181.5, 245.5), (-151.5, 215.5)); base = self.at(-184, 248)
        self.front = f, base, top
        for j in range(self.h.shape[0]):
            for i in range(self.h.shape[1]):
                x, y = self.x0 + i * STEP - f.a[0], self.y0 + j * STEP - f.a[1]
                u, v = x * f.t[0] + y * f.t[1], abs(-x * f.t[1] + y * f.t[0])
                if not -3 < u < 44 or v > 34: continue
                want = base + (top - base) * min(1, max(0, (u - 3) / 30)) - .9 * (4 < u < 32 and v < 14)
                t = min(1, max(0, (34 - v) / 16))
                self.h[j, i] += (want - self.h[j, i]) * t * t * (3 - 2 * t)

    def steps(self, data):
        """Deulsaem-gil: one long flight. Its smooth rise is cut into the hill."""
        line = LineString(max((w['line'] for w in data['ways'] if w['kind'] == 'steps'), key=lambda r: LineString(r).length))
        n = 145
        rise = np.array([self.at(*line.interpolate(i / (n - 1), True).coords[0]) for i in range(n)])
        if rise[0] > rise[-1]:
            line, rise = LineString(list(line.coords)[::-1]), rise[::-1]
        rise = rise * .55 + np.linspace(rise[0], rise[-1], n) * .45
        rise = np.maximum.accumulate(np.convolve(np.pad(rise, 12, mode='reflect', reflect_type='odd'), np.ones(25) / 25, 'valid'))
        self.stair, self.parts = line, plan(line.length, rise)
        spots = [(s, z) for a, b, z, *_ in self.parts for s in (a + .01, b)]
        rise = np.interp(np.linspace(0, line.length, n), *zip(*spots))
        for j in range(self.h.shape[0]):
            for i in range(self.h.shape[1]):
                p = Point(self.x0 + i * STEP, self.y0 + j * STEP)
                d = line.distance(p)
                if d < 24:
                    want = np.interp(line.project(p, True) * (n - 1), np.arange(n), rise) - 1.1 * (d < 9 and .012 < line.project(p, True) < .985)
                    t = min(1, max(0, (24 - d) / 12))
                    self.h[j, i] += (want - self.h[j, i]) * t * t * (3 - 2 * t)
