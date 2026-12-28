"""Roads that belong to an island: public roads cut away, drives end in turning circles inside the coast, one road runs to the harbour."""
import math
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
import form                                        # noqa: F401
import lakes                                       # noqa: F401  (before props: the two of them and paint import one another)
import landmarks, parking, roads, ways
from form import Kit, beam, lathe, offset
from groundmap import wide
from mass import Frame, pyramid
from towers import arch, faces

GATE, HEAD = (272, 206), (.985, .174)              # the walk to the harbour leaves the entrance court here
TOP, FOOT, RISE, TREAD = 55, 152, .17, .28          # hillside railway and stair: metres from GATE, step size


SPIRAL = Point(-256, 10).buffer(25.5)              # the hedge walk is laid out in fable.py


def settle(data):
    """Clip to the island, then keep walls clear with ../dankook/ways.py."""
    isle = Polygon(data['isle']); inner, out = isle.buffer(-14), []
    for w in data['ways']:
        if w['kind'] in ('tertiary', 'secondary', 'residential', 'unclassified'): continue      # through roads of the mainland
        cut = LineString(w['line']).intersection(inner).difference(SPIRAL)
        out += [{**w, 'line': [list(p) for p in g.coords]} for g in getattr(cut, 'geoms', [cut]) if g.geom_type == 'LineString' and g.length > 3]
    walls = {'buildings': [{'ring': r} for r in data['buildings']], 'ways': out}; ways.settle(walls, isle); data['ways'] = walls['ways']
    lines = [LineString(w['line']) for w in data['ways'] if w['kind'] == 'service']; ends = []
    for i, l in enumerate(lines):
        for p in (Point(l.coords[0]), Point(l.coords[-1])):
            if l.length > 40 and isle.exterior.distance(p) < 40 and all(j == i or q.distance(p) > 5 for j, q in enumerate(lines)) and all(math.dist(p.coords[0], e) > 20 for e in ends) and not any(Polygon(b).distance(p) < 10 for b in data['buildings']): ends.append(p.coords[0])
    data['bays'] = parking.bays(data); data['turns'] = [list(e) for e in ends if all(math.dist(e, c) > 11 for c, _, _ in data['bays'])]


def to_harbour(land, data):
    """The court lies 60 m above the sea, so arrival is by incline railway and stair down one evenly graded slope."""
    way = HEAD; at = lambda s: (GATE[0] + way[0] * s, GATE[1] + way[1] * s); g = LineString([at(0), at(FOOT)]); d = land.near(g, 34); hit = d < 34; s = np.zeros_like(land.h)
    s[hit] = shapely.line_locate_point(g, land.points[hit]); z0, z1 = land.at(*at(TOP)), land.sea + 1.4
    u = s - TOP - 1; run = FOOT - 4 - TOP; dip = np.clip(np.minimum(u, run - u) * .35, 0, .9)      # rails and stairs lie proud of the ground, which reaches the foot where they do
    land.blend([(np.maximum(0, d - 8), z0 + (z1 - z0) * np.clip(u / run, 0, 1) - dip, 26)]); data['ways'].append({'kind': 'pedestrian', 'line': [list(GATE), list(at(TOP - 3))]}); return at(FOOT), way


def incline(park):
    """Stair with landings beside a two-track cliff railway, stations at both ends."""
    land = park.land; f = Frame(GATE, (GATE[0] + HEAD[0], GATE[1] + HEAD[1])); f.long = FOOT; z0, z1 = land.at(*f.at(TOP, 0)), land.sea + 1.5; k = Kit(); n = round((z0 - z1) / RISE); per = 18; flat = (FOOT - TOP - 4 - n * TREAD) / max(1, n // per); u, z = TOP + 1., z0
    for i in range(n):
        z -= (z0 - z1) / n; w = TREAD + (flat if i % per == per - 1 else 0); r = f.rect(u, u + w, 3.2, 6.4); k.walls(r, z - 3.4, z, 'granite'); k.cap(r, z, 'cobble')
        if i % 6 == 0:
            for v in (3.25, 6.35): x, y = f.at(u, v); k.box(x, y, z - .12, .06, .06, z0 + (z1 - z0) * max(0, u - TOP - 1) / (FOOT - 4 - TOP) + 1.24 - z, 'frame', f.turn)      # up to the rail, also where a landing lets the steps dip
        u += w
    line = lambda v, up: [(*f.at(TOP + 1, v), z0 + up), (*f.at(FOOT - 3, v), z1 + up)]
    for v in (3.25, 6.35): beam(k, *line(v, 1.12), .07, .07, 'frame')
    for v in (-6, -2.2): [beam(k, *line(v + s, .32), .1, .16, 'steel') for s in (-.6, .6)]; beam(k, *line(v, -.5), 2, 1.3, 'granite', True)
    k.bake('campus-incline'); k = Kit()
    for u, z in ((TOP - 8, z0), (FOOT - 2, z1)):
        r = f.rect(u, u + 7, -8, 0); k.prism(r, z - 5, z + .3, 'granite', 'deck'); [k.box(*p, z + .3, .4, .4, 3.6, 'ivory', f.turn) for p in offset(r, -.4)]; pyramid(k, r, z + 3.9, 3, 'mint-roof', .8)
    k.bake('place-incline-stations'); slope = math.atan2(z0 - z1, FOOT - 4 - TOP); ends = []
    for v, tone, t in ((-6, 'red', .12), (-2.2, 'royal', .88)):
        b = Kit(); s = math.tan(slope)
        for i in range(3): x = (i - 1) * 2.1; b.box(x, 0, -x * s + .35, 2.05, 2, .9, tone); b.box(x, 0, -x * s + 1.25, 1.95, 1.9, 1.1, 'glass-light'); b.box(x, 0, -x * s + 2.35, 2.1, 2.1, .14, 'ivory')
        o = b.bake('incline-' + tone); p, q = line(v, .4); o.location, o.rotation_euler = [p[i] + (q[i] - p[i]) * t for i in range(3)], (0, 0, f.turn); ends.append([o.name, p, q])
    park.rides.append({'name': 'shuttle', 'cars': ends, 'speed': .05})


def harbour(park):
    """Arrival point: ../dankook's jetty shape, our own ticket hall, ferry and name."""
    land = park.land; at, way = park.quay; f = Frame(at, (at[0] + way[0] * 60, at[1] + way[1] * 60)); z = land.sea + 1.5; k = Kit()
    k.prism(f.rect(-6, 58, -4.5, 4.5), z - 9, z, 'granite', 'cobble'); k.prism(f.rect(40, 62, -15, 11), z - 9.02, z + .02, 'granite', 'cobble')
    for u in range(0, 40, 9):
        for v in (-4.1, 4.1): k.drum(*f.at(u, v), z, .28, .22, .8, 'slate', 10); k.drum(*f.at(u + 4, v), z, .07, .05, 3.6, 'frame', 6); k.box(*f.at(u + 4, v), z + 3.6, .4, .4, .3, 'lamp', f.turn)
    s = f.rect(43, 52, -14, -7); k.walls(s, z, z + 3.6, 'cream'); [arch(k, g, g.long / 2, 2.2, z, 2.7, 'glass-light', .05, 'royal') for g in faces(s)]; pyramid(k, s, z + 3.6, 3.6, 'mint-roof', 1)
    word = Kit(); landmarks.text(word, '꾸버랜드', 0, -.3, 1, 2.8, 'letters', .3); k.box(*f.at(59, 0), z, 1.2, 11, .95, 'granite', f.turn); k.box(*f.at(58.8, 0), z + .9, .12, 11, 3.2, 'ivory', f.turn); c, s = way[1], -way[0]; x, y = f.at(59, 0)
    for g, m in zip(word.faces, word.mats): k.face([(x - word.verts[i][0] * c + word.verts[i][1] * -s, y - word.verts[i][0] * s - word.verts[i][1] * c, z + word.verts[i][2]) for i in g], word.slots[m])
    k.bake('campus-pier'); b = Kit(); n = 12; ribs = []
    for i in range(n + 1):
        t = i / n; w = 3.1 * (1 - max(0, t - .55) ** 2 * 4.6) * (1 if i else .9); x = -9 + 19 * t; up = 1.5 * max(0, t - .5) ** 2 * 4 ; ribs.append([(x, -w * .7, -1.2), (x, w * .7, -1.2), (x, w, 1 + up), (x, -w, 1 + up)])
    for a, c in zip(ribs, ribs[1:]): [b.face([a[j], a[(j + 1) % 4], c[(j + 1) % 4], c[j]][::-1], ('wine', 'ivory', 'deck', 'ivory')[j]) for j in range(4)]
    b.face(ribs[0][::-1], 'ivory'); b.face(ribs[-1], 'ivory')
    for q, h, m in ((5.6, 2.3, 'ivory'), (4, 2, 'cream')): e = 1 if q > 5 else 3.3; b.prism([(-q - 1.6, -2.1), (q - 1.6, -2.1), (q - 1.6, 2.1), (-q - 1.6, 2.1)], e, e + h, m, 'mint-roof'); [b.box(-q - 1 + i * 1.5, v, e + .8, .9, .06, .8, 'glass-dark') for i in range(int(q * 1.25)) for v in (-2.13, 2.13)]
    lathe(b, -2.6, 0, 5.2, [(.7, 0), (.6, 2), (.7, 2), (.7, 2.5)], ['red', 'ivory', 'red'], 10); o = b.bake('ferry'); o.location, o.rotation_euler = (*f.at(50, 15.5), land.sea), (0, 0, f.turn)


def fit(data, land):
    """Once everything stands: slide each way sideways to where it is clear, narrow it where it must be, end it at walls."""
    from dressing import hull
    from shapely import STRtree
    parts = hull(('place-', 'ride-', 'campus-boat', 'campus-wheel', 'campus-crown', 'campus-pirate', 'campus-carousel', 'campus-sled'), land); tree = STRtree(parts); out = []
    clear = lambda x, y: min((parts[i].distance(Point(x, y)) for i in tree.query(Point(x, y).buffer(5))), default=5)
    wall = unary_union(parts + [Polygon(b) for b in data['buildings']])
    for w in data['ways']:
        g = LineString(w['line'])
        if w['kind'] == 'steps' or g.length < 2:
            cut = g.difference(wall.buffer(2.1)); out += [{**w, 'line': [list(c) for c in q.coords]} for q in getattr(cut, 'geoms', [cut]) if q.length > 2]; continue
        half = wide(w) / 2; n = max(2, int(g.length / 2)); pts = [g.interpolate(i / n, True).coords[0] for i in range(n + 1)]; move = []
        side = [(-(b[1] - a[1]) / max(.01, math.dist(a, b)), (b[0] - a[0]) / max(.01, math.dist(a, b))) for a, b in ((pts[max(0, i - 1)], pts[min(n, i + 1)]) for i in range(n + 1))]
        for (x, y), (u, v) in zip(pts, side):
            tries = sorted((abs(s) * .15 - min(half + .3, clear(x + u * s, y + v * s)), s) for s in np.arange(-3, 3.1, .5)); move.append(tries[0][1])
        for _ in range(3): move = [(move[max(0, i - 1)] + 2 * move[i] + move[min(n, i + 1)]) / 4 for i in range(n + 1)]
        new = [(x + u * s, y + v * s) for (x, y), (u, v), s in zip(pts, side, move)]; room = [min(half, clear(*p) - .7) for p in new]
        for _ in range(2): room = [min(room[i], (room[max(0, i - 1)] + room[min(n, i + 1)]) / 2 + .35) for i in range(n + 1)]
        for i in range(n):
            r = min(room[i], room[i + 1], clear((new[i][0] + new[i + 1][0]) / 2, (new[i][1] + new[i + 1][1]) / 2) - .7)
            if r < .7: continue
            if out and out[-1].get('at') == id(w) and out[-1]['line'][-1] == list(new[i]) and abs(out[-1]['wide'] - 2 * r) < .05: out[-1]['line'].append(list(new[i + 1]))
            else: out.append({**w, 'line': [list(new[i]), list(new[i + 1])], 'wide': 2 * r, 'at': id(w)})
    data['ways'] = out


def edges(park):
    """Low granite kerbs along the drives, broken where paths join."""
    land, data = park.land, park.data; k = Kit(); drives = unary_union([LineString(w['line']).buffer(wide(w) / 2) for w in data['ways'] if w['kind'] == 'service'] + [Point(p).buffer(8) for p in data['turns']]).buffer(1).buffer(-1)
    gaps = unary_union([Polygon(q).buffer(1.3) for _, _, q in data['bays']] + [LineString(w['line']).buffer(wide(w) / 2 + .4) for w in data['ways'] if w['kind'] != 'service'] + [Polygon(b).buffer(1) for b in data['buildings']] + [Point(park.quay[0]).buffer(9), Point(GATE).buffer(9)])
    for p in getattr(drives, 'geoms', [drives]):
        for ring in (p.exterior, *p.interiors):
            for line in roads.lines_of(LineString(ring.coords).simplify(.2).difference(gaps)): roads.strip(k, land, line, .14, 'granite', .13, 3.2, .5)
    k.bake('road-kerbs')


def arrival(park): harbour(park); incline(park); parking.park_cars(park); edges(park)
