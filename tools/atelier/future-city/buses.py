"""Bus lines of the island: where they run and stop, and which bus drives them. Each keeps to the kerb lane, so it never cuts across the cars."""
import math
import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from town import AVENUES, CITY, END

LIFT, PULL, SLOW, CRUISE = .045, 1.1, 5.0, 12.5    # above the asphalt, metres per second squared, speed through a corner and on the straight
STAND, PERIOD = 8, 360                                   # every line repeats after six minutes, so the gaps between buses stay the same all day
WIDE, MAIN, SIDE, STREET, LANE = 13.4, 12.6, 2.3, 2.9, 2.0          # metres right of the centre line on each kind of road
POEUN = [p[:2] for p in AVENUES['poeun'][1]]; SPINE = [(127, 640), (127, 336), None, (124.4, -47.6), (122, -62), *[p[:2] for p in AVENUES['yonggu-south'][1]][2:], (86.5, -682)]
STAY = [(114, 322), (113, 240), (114, 100), (112, -20), (112.3, -30)]; BACK = [(134.5, -40), (143, 10), (144.5, 100), (143.5, 250), (139.5, 326)]
RIVER = [(102.9, -112.6), (78.4, -118.3), (34.8, -129.5), (14.7, -131.8), (-8.4, -131.9), (-31, -129.7), (-71, -124.9), (-110, -121.6), (-129.3, -121.3)]
arc = lambda x, y, r, a, b: [(x + r * math.cos(t), y + r * math.sin(t)) for t in np.radians(np.linspace(a, b, 15))]
SOUTH = [([(127, 640), (127, 340)], MAIN), (STAY, SIDE), (SPINE[3:], MAIN)]; NORTH = [(SPINE[3:][::-1], MAIN), (BACK, SIDE), ([(127, 340), (127, 640)], MAIN)]
HOTEL = [(276.7, 156.4), (287.4, 139.4), (295.5, 116.5), (296.5, 102.9), (293.9, 77.2), (288.8, 52.4), (280.2, 32.6), (254.1, 13)]
HILL = [(305.4, -108), (303.8, -242.6), (308.8, -263.7), (318.4, -281.2), (346.1, -313.5), (371.5, -346.6), (373.1, -371.7), (371.1, -398.6), (374.1, -442.2)]
EAST = [([(91, -441), (94, -353), (101, -230), (114, -120), (122, -62), (124.4, -47.6)], MAIN), (BACK[:3] + [(143.6, 185)], SIDE), ([(110, 169.5), (172, 191), (226, 199), (262, 192), (280, 174)], WIDE), (HOTEL, STREET), ([(254.1, 13), (258.1, 2.1), (296, -73)], STREET), (arc(303, -91, 11.8, 148, 262), 0), (HILL, STREET), ([(374, -442.2), (228.3, -441.2), (103, -440.7)], STREET)]
WEST = [([(-154.8, 70.5), (-40, 116), (24, 136), (80, 157), (113, 169)], WIDE), ([(113.6, 160), (114, 100), (112, -20), (112.3, -30)], SIDE), ([(124.4, -47.6), (122, -62), (114, -120)], MAIN), (RIVER, LANE), ([(-129.3, -121.3), (-129.5, -55.4), (-128.3, -42.6), (-130.9, -17.2), (-150.1, 44.7), (-154.8, 56.9)], STREET)]
AWAY = [(374.1, -442.2), (505, -443.9), (714, -444.2), (781.3, -444.4), (837.4, -410.8), (953, -296.3), (1110.5, -221.2), (1308.6, -119.6), (1330.7, -108.4), (1429.2, -58.1), (1495.4, -31.4)]          # Jukjeon-ro to the high school
SCHOOL = [*EAST[:-1], (AWAY, STREET), (arc(*END, 13.4, 244, 520), 0), (AWAY[::-1], STREET), EAST[-1]]
FRONT, PLAZA, OVER = '죽전역', '죽전역 중앙 광장', '죽전역 광장 건너편'
# route: (number, paint, ink, direction, stretches, closed, buses, first one after this share of the period, stops (name, near point))
LINES = {
    'bus-24': ('24', 'train-yellow', 'frame', '단국대', SCHOOL, True, 4, 0.0333, [('죽전역', (127, -119)), ('보정동 행정복지센터', (450, -447)), ('중앙공원', (770, -447)), ('꽃메마을 3단지', (928, -324)), ('꽃메마을 2단지', (1130, -214)), ('대지고등학교', (1374, -90)),
        ('대지고등학교 건너편', (1366, -87)), ('꽃메마을 1단지', (1190, -177)), ('꽃메마을 2단지 건너편', (1040, -252)), ('꽃메마을 3단지 건너편', (905, -340)), ('중앙공원 건너편', (745, -441)), ('보정동 행정복지센터 건너편', (440, -440)), ('보정동 카페거리', (190, -438))]),
    'bus-40': ('40', 'train-yellow', 'frame', '도담마을', EAST, True, 2, 0.9944, [(OVER, (127, -119)), ('아이스링크', (200, 183)), ('언덕 공원', (302, -170)), ('보정동 카페거리', (325, -439)), ('남쪽 시장', (109, -307))]),
    'bus-720-s': ('720-3', 'awning-green', 'pearl', '단국대', SOUTH, False, 2, 0.1833, [('북쪽 아파트', (114, 470)), (PLAZA, (109, -66)), ('보정동 카페거리 입구', (80, -381))]),
    'bus-720-n': ('720-3', 'awning-green', 'pearl', '새봄초', NORTH, False, 2, 0.2444, [('보정동 카페거리 입구', (107, -470)), (OVER, (127, -119)), ('북쪽 아파트', (140, 470))]),
    'bus-700-s': ('700', 'awning-red', 'pearl', '급행', SOUTH, False, 1, 0.9444, [(PLAZA, (109, -66))]),
    'bus-700-n': ('700', 'awning-red', 'pearl', '급행', NORTH, False, 1, 0.0333, [(OVER, (127, -119))]),
    'bus-20': ('20', 'awning-cream', 'frame', '마을버스', WEST, True, 1, 0.75, [(FRONT, (0, 114)), (PLAZA, (109, -66)), ('탄천 산책길', (-29, -128)), ('서쪽 백화점 뒷길', (-131, -70))]),
}


def join(stretches, closed):
    """Kerb-side line through all stretches: neighbours are cut where they cross, then every corner is rounded."""
    runs = [list((LineString(p).offset_curve(-off) if off else LineString(p)).coords) for p, off in stretches]; n = len(runs)
    for i in range(n if closed else n - 1):
        a, b = LineString(runs[i]), LineString(runs[(i + 1) % n]); hit = a.intersection(b)
        if hit.is_empty: continue
        q = hit if hit.geom_type == 'Point' else hit.geoms[0]; s, t = a.project(q), b.project(q)
        runs[i] = [p for p in runs[i] if a.project(Point(p)) < s - .1] + [q.coords[0]]; runs[(i + 1) % n] = [q.coords[0]] + [p for p in runs[(i + 1) % n] if b.project(Point(p)) > t + .1]
    pts = [p for r in runs for p in r]; pts = [p for i, p in enumerate(pts) if i == 0 or math.dist(p, pts[i - 1]) > .3]
    if closed:                                    # the ring opens in the middle of its longest straight
        if math.dist(pts[0], pts[-1]) < .3: pts.pop()
        i = max(range(len(pts)), key=lambda i: math.dist(pts[i], pts[(i + 1) % len(pts)])); pts = pts[i + 1:] + pts[:i + 1]; m = tuple((a + b) / 2 for a, b in zip(pts[0], pts[-1])); pts = [m, *pts, m]
    out, slow = [pts[0]], []
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        u, v = math.dist(a, b), math.dist(b, c); bend = abs(math.remainder(math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]), math.tau)); cut = min(11 if bend > .5 else 7, u * .48, v * .48)
        p, q = (tuple(b[k] + (o[k] - b[k]) * cut / d for k in (0, 1)) for o, d in ((a, u), (c, v))); out += [tuple((1 - t) ** 2 * p[k] + 2 * t * (1 - t) * b[k] + t * t * q[k] for k in (0, 1)) for t in (np.linspace(0, 1, 7) if bend > .12 else (0, .5, 1))]
        if bend > .5: slow.append(Point(b))
    out.append(pts[-1]); g = LineString(out); return g, [[round(g.project(p)), 12, SLOW] for p in slow]


def clock(r):
    """Same timetable as viewer/movers.js, one entry per metre."""
    p = np.array(r['line']); long = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); n = math.ceil(long); v = np.full(n + 1, float(r['v'])); a = r['a']; f = lambda x: math.floor(x + .5)
    for s, reach, slow in r['slow']: v[max(0, s - reach):min(n, s + reach) + 1] = np.minimum(v[max(0, s - reach):min(n, s + reach) + 1], slow)
    for s, _ in r['stop']: v[f(s)] = .05
    for i in range(1, n + 1): v[i] = min(v[i], math.sqrt(v[i - 1] ** 2 + 2 * a))
    for i in range(n - 1, -1, -1): v[i] = min(v[i], math.sqrt(v[i + 1] ** 2 + 2 * a))
    wait = {f(s) + 1: w for s, w in r['stop']}; return np.concatenate([[0], np.cumsum([2 / (v[i] + v[i - 1]) + wait.get(i, 0) for i in range(1, n + 1)])])


def routes():
    out = {}
    for name, (line, paint, ink, place, stretches, closed, n, first, stops) in LINES.items():
        g, slow = join(stretches, closed); halts = [dict(name=title, line=line, s=g.project(Point(at))) for title, at in stops]
        r = dict(line=[[round(x, 2), round(y, 2), CITY + LIFT] for x, y in g.coords], v=CRUISE, a=PULL, kind='bus', number=line, paint=paint, ink=ink, place=place, n=n, first=first, period=PERIOD, loop=closed, slow=slow, stop=sorted([round(h['s'], 1), STAND] for h in halts))
        for h in halts: q = g.interpolate(h.pop('s')); h['at'] = [round(q.x, 1), round(q.y, 1)]
        busy = clock(r)[-1]; r['period'] = next((PERIOD * f for f in (.5, 1, 1.5, 2) if busy < PERIOD * f), 0) if closed else PERIOD; spare = r['period'] - busy; assert spare > 0, (name, 'cannot keep the timetable', spare)
        for s in r['stop']: s[1] = round(float(STAND + (spare / len(halts) if closed else 4)), 2)
        r['halts'] = halts; out[name] = r
    return out


def lanes(road):
    """Ground the buses sweep: the kerb gives way where a bus turns."""
    return swept(1.9).intersection(road.buffer(5))


def swept(by): return unary_union([join(v[4], v[5])[0].buffer(by) for v in LINES.values()])


def where(r, time, t):
    """Metres along the line at time t, None while the bus is out of town."""
    t %= r['period']
    if t >= time[-1]: return None if not r['loop'] else 0.0
    i = int(np.searchsorted(time, t, 'right')) - 1; wait = next((w for s, w in r['stop'] if math.floor(s + .5) == i), 0); return i + max(0, min(1, (t - time[i] - wait) / (time[i + 1] - time[i] - wait)))
