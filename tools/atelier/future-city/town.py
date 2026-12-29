"""The town plan in plain shapes: what is road, water, building ground, hill. Everything else asks this module."""
import json
from pathlib import Path
from shapely import make_valid
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, unary_union
import paths                      # noqa: F401  (adds ../dankook to the import path)
from ways import nudge

HERE = Path(__file__).resolve().parent
CITY, YARD, RAIL = 6.5, 13.9, 14.3            # street level, rail yard, top of rail; the sea is 0
# Main roads as one centre line each: (x, y, metres above the street). Two level points in a row lie on the ground.
AVENUES = {
    'motorway': (34, [(-353, 700, 6.5), (-353, -700, 6.5)]),
    'ramp': (17, [(-313.6, 571, 0), (-312, 420, 0), (-305, 190, 0), (-305, 150, .4), (-304, 100, 3.6), (-300, 50, 7), (-297, 0, 7.6), (-283, -48, 7.6), (-262, -100, 7.4), (-247, -150, 5.6), (-240, -200, 2.4), (-238, -240, 0), (-238, -300, 0)]),
    'poeun': (31, [(-452, -52, 0), (-385, -30, 0), (-286, 15, 0), (-156, 70, 0), (-40, 116, 0), (24, 136, 0), (80, 157, 0), (172, 191, 0), (226, 199, 0), (262, 192, 0), (296, 158, 0), (334, 96, 0), (376, 29, 0), (412, -8, 0), (466, -48, 0), (483, -59.6, 0)]),
    'yonggu-north': (31, [(127, 611, 0), (127, 600, 0), (127, 330, 0)]),
    'flyover': (16, [(127, 332, 0), (127, 326, .15), (128, 230, 6.9), (130, 200, 7.4), (131, 110, 7.4), (130, 80, 6.6), (128, -28, .15), (127, -34, 0)]),
    'yonggu-south': (30, [(127, -32, 0), (122, -62, 0), (114, -120, 0), (101, -230, 0), (94, -353, 0), (91, -441, 0), (89, -547, 0), (87.5, -649, 0)]),
    'dongbaek': (28, [(1219.8, 94.5, 0), (1222, 90, 0), (1270, -10, 0), (1320, -114, 0), (1340, -150, 0), (1351, -195, 0), (1358, -234, 0), (1365, -278, 0)]),
    'side-west': (9.5, [(115, 336, 0), (113, 240, 0), (114, 100, 0), (112, -20, 0), (113, -44, 0)]),
    'side-east': (9.5, [(139, 336, 0), (143.5, 250, 0), (144.5, 100, 0), (143, 10, 0), (134, -44, 0)]),
}
WIDTH = {'tertiary': 10, 'unclassified': 8, 'residential': 7, 'living_street': 6, 'service': 5}
RAILWAY = [(5, 720), (3, 560), (0, 300), (-2, 154), (-9, 0), (-15, -126), (-13, -240), (-16, -430), (-16, -800)]
HILLS = [   # outline, height, how far in before it reaches the top
    (Polygon([(-440, 566), (-335, 558), (-150, 566), (-20, 562), (100, 578), (160, 606), (172, 690), (80, 730), (-300, 730), (-440, 700)]), 38, 62),
    (Polygon([(-152, -636), (110, -640), (125, -700), (60, -790), (-90, -800), (-170, -720)]), 34, 58),
    (Polygon([(-450, -562), (-312, -562), (-304, -640), (-330, -730), (-450, -720)]), 27, 48),
    (Polygon([(318, -14), (378, -8), (432, -38), (470, -66), (482, -30), (560, 0), (590, -110), (560, -240), (500, -310), (440, -262), (372, -292), (322, -262)]), 40, 85),
    (Polygon([(1040, -756), (1036, -414), (930, -386), (1000, -356), (1088, -330), (1106, -268), (1235, -248), (1300, -262), (1420, -270), (1500, -300), (1512, -400), (1455, -530), (1325, -640), (1230, -745), (1100, -798), (955, -800), (928, -762)]), 44, 95),
    (Polygon([(1138, 80), (1186, 86), (1246, 116), (1270, 150), (1246, 218), (1160, 226), (1116, 170)]), 25, 36),
]
# Hill village (moved a little west of its real place): level terraces climbing east, one road up the middle.
VILLAGE, STEPS, RISE, DEEP_STEP = Polygon([(876, -412), (1042, -420), (1044, -748), (876, -740)]), 6, 3.6, 27.5
UP = -559                                                # the climbing road runs along this line
CLIMB = [(869, UP, 0), (883, UP, .25), (890, UP, RISE * .5), (876 + DEEP_STEP * 5.5, UP, RISE * 5.5), (876 + DEEP_STEP * 5.9, UP, RISE * 6)]
# Tunnel mouths: x, y, direction into the hill
PORTALS = {'motorway': [(-353, 566, 1.5708), (-353, -566, -1.5708)], 'ramp': [(-313.5, 566, 1.5708)], 'yonggu': [(127, 606, 1.5708), (87.6, -644, -1.5708)], 'poeun': [(478, -56.2, -.597)], 'dongbaek': [(1222, 90, 2.019), (1364, -272, -1.413)], 'rail': [(3, 566, 1.5708), (-15.8, -640, -1.5708)]}
NEW = [('townhall', 3, 466, -486, 518, -463), ('hub', 4, 387, -518, 449, -456)]          # 죽전로 40 and 30: kind, floors, west, south, east, north
END, SPARE = (1495, -31), (Point(1115, -215), Point(501, -470), Point(859, -536))          # where bus 24 turns; huts left out, one of them stands in the road
parts = lambda g: [p for p in getattr(g, 'geoms', [g]) if not p.is_empty]
flat = lambda pts: LineString([p[:2] for p in pts])


def runs(pts):
    """Splits an avenue into stretches: (on the ground?, points)."""
    out = []
    for a, b in zip(pts, pts[1:]):
        low = a[2] == 0 == b[2]
        if out and out[-1][0] == low: out[-1][1].append(b)
        else: out.append((low, [a, b]))
    return out


class Town:
    def find(self, x, y): return next((i, b) for i, b in enumerate(self.buildings) if Polygon(b['ring']).contains(Point(x, y)))

    def __init__(self):
        d = json.loads((HERE / 'city.json').read_text())
        more = json.loads((HERE / 'east.json').read_text()); self.east = east = Polygon(more['zone'])          # the later part along bus 24 replaces what the first survey had there
        d['ways'] = [{**w, 'line': list(g.coords)} for w in d['ways'] for g in parts(LineString(w['line']).difference(east)) if g.length > 3] + more['ways']
        big = lambda b: b['kind'] == 'commercial' or b['ring'][0][0] > 1340 and b['ring'][0][1] < -30 and Polygon(b['ring']).area > 270
        more['buildings'] = [{**b, 'east': True, **({'floors': 5, 'high': 20.5} if big(b) and not b['floors'] else {})} for b in more['buildings']] + [dict(home=False, floors=f, high=None, kind=kind, east=True, ring=[(x0, y0), (x1, y0), (x1, y1), (x0, y1)]) for kind, f, x0, y0, x1, y1 in NEW]
        d['buildings'] = [b for b in d['buildings'] if not east.contains(Polygon(b['ring']).centroid) and not any(Polygon(b['ring']).distance(p) < 1 for p in SPARE)] + [b for b in more['buildings'] if b['kind'] in ('townhall', 'hub') or not any(Polygon(b['ring']).contains(p) for p in SPARE)]          # NEW comes last: the map does not have them yet
        self.data, self.isle = d, Polygon(d['shore']).union(east).buffer(4).buffer(-4)
        self.water = unary_union([Polygon(r).buffer(0) for r in d['water'] if Polygon(r).area > 9000]).simplify(.5)
        self.hills = unary_union([h[0] for h in HILLS])
        self.yard = Polygon([(-112, -142), (-60, -139), (64, -146), (66, -250), (62, -400), (58, -520), (54, -626), (-124, -626), (-118, -400)])
        self.station = Polygon([(-27.5, -116), (5, -116.5), (11.5, 105.5), (-21.5, 106.5)])
        self.rail = LineString(RAILWAY)
        self.decks = {n: [r for low, r in runs(p) if not low] for n, (w, p) in AVENUES.items()}
        self.grade = unary_union([flat(r).buffer(w / 2, cap_style='flat', join_style='round') for w, p in AVENUES.values() for low, r in runs(p) if low])
        under = unary_union([flat(p).buffer(w / 2) for w, p in AVENUES.values()])
        self.pick(under)
        self.solid = solid = unary_union([Polygon(b['ring']) for b in self.buildings])
        self.streets(under)
        around = unary_union([Point(p).buffer(17) for p in ((-446, -50), (303, -91), END)])            # harbour loop, mapped roundabout, where bus 24 turns
        self.islands = unary_union([Point(p).buffer(r) for p, r in (((-446, -50), 8), ((303, -91), 6.5), (END, 7.5))])
        small = unary_union([w['line'].buffer(w['width'] / 2, cap_style='round') for w in self.lanes]).difference(solid.buffer(.6, join_style='mitre'))
        import buses
        plain = unary_union([self.grade, small, around]); self.road = make_valid(plain.union(buses.lanes(plain)).difference(self.islands).buffer(1.5).buffer(-3).buffer(1.5)).simplify(.12)
        self.path = [LineString(w['line']) for w in d['ways'] if w['kind'] in ('footway', 'cycleway', 'pedestrian', 'path')]
        self.shape_ground()

    def pick(self, under):
        """Keep mapped buildings that have room here; a corner that touches a main road is trimmed back."""
        self.buildings = []
        for b in self.data['buildings']:
            g = Polygon(b['ring']).buffer(0); c = g.centroid
            if VILLAGE.buffer(6).intersects(g) or self.hills.intersection(g).area > 30 or not self.isle.buffer(-14).contains(g) or self.water.distance(g) < 7 or c.x < -322: continue
            if self.station.contains(c) or self.yard.buffer(2).contains(c): continue            # built by hand
            cut = g.difference(under.buffer(4.5)).difference(self.rail.buffer(9 if c.y > 106 else 0))
            cut = max(parts(cut), key=lambda p: p.area, default=None)
            if cut is None or cut.area < 45 or cut.area < g.area * .55: continue
            self.buildings.append({**b, 'ring': [list(p) for p in cut.simplify(.4).exterior.coords][:-1]})

    def streets(self, under):
        """Mapped side streets, eased off the walls."""
        self.lanes = [{'kind': 'tertiary', 'width': 10, 'line': LineString([(850, UP), (869, UP)])}]
        off = unary_union([VILLAGE.buffer(4), self.yard.buffer(4), self.hills.buffer(3), under.buffer(-3), box(-600, -800, -318, 800), box(370, -45, 600, 20), box(1070, 95, 1320, 270), box(1370, 90, 1420, 120), box(-330, -700, -112, -515)])
        for w in self.data['ways']:
            line = LineString(w['line']); f = w['flags']
            if w['kind'] not in WIDTH or w['level'] < 0 or 'is_tunnel' in f or w['kind'] == 'service' and (w['level'] > 0 or line.length < 14): continue
            for g in parts(line.difference(off).intersection(self.isle.buffer(-16))):
                if g.length < 9: continue
                alley = box(126, -404, 345, -236).contains(g)                              # cafe street: narrow shared lanes
                wide = 5.6 if alley else WIDTH[w['kind']]
                if not self.water.intersects(g): g = nudge(g, self.solid, wide / 2 + (.7 if alley else 2.4 if wide < 8 else 3.4))
                self.lanes.append({'kind': w['kind'], 'width': wide, 'line': g})

    def shape_ground(self):
        solid = self.solid
        self.keep = unary_union([self.road.buffer(5), solid.buffer(3.5), self.islands]).difference(self.water.buffer(9))
        portal = unary_union([Point(p[:2]).buffer(20) for v in PORTALS.values() for p in v])
        walk = self.road.buffer(3.2, join_style='round').difference(self.road.buffer(.02)).difference(solid.buffer(.05)).intersection(self.isle.buffer(-3))
        self.walk = make_valid(walk.difference(self.water.buffer(10)).difference(self.hills).difference(portal)).buffer(-.35).buffer(.35).simplify(.12)
        self.bridges = [p for p in parts(self.road.intersection(self.water.buffer(10.5))) if p.area > 20]
