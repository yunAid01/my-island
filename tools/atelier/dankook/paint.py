"""1:1 ground map: roads, red pavements, brick plazas, courts, track."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import LineString, Point, Polygon
from terrain import cover

WIDTH = {'secondary': 16, 'residential': 7, 'service': 7.5, 'pedestrian': 6, 'footway': 2.8, 'steps': 4.5, 'path': 2}
AXIS = LineString([(-221, 369), (-175.6, 320), (153, -8)])     # main gate -> Gaon-ro


def width(way):
    line = LineString(way['line'])
    return 15 if way['kind'] == 'service' and line.length > 40 and line.within(AXIS.buffer(6)) else WIDTH.get(way['kind'], 5)


class Sheet:
    def __init__(self, land, size=8192):
        self.x0, self.y0, self.w, self.h = land.core
        self.k = size / max(self.w, self.h)
        self.im = Image.new('RGB', (round(self.w * self.k), round(self.h * self.k)), '#6d8a4e')
        self.d = ImageDraw.Draw(self.im)

    def to(self, r):
        return [((p[0] - self.x0) * self.k, (self.h - p[1] + self.y0) * self.k) for p in r]

    def fill(self, shape, colour):
        for g in getattr(shape, 'geoms', [shape]):
            if g.geom_type == 'Polygon' and not g.is_empty: self.d.polygon(self.to(g.exterior.coords), fill=colour)

    def line(self, pts, colour, wide=.15):
        self.d.line(self.to(pts), fill=colour, width=max(1, round(wide * self.k)))

    def dashes(self, line, colour, on, off, wide=.18):
        for s in np.arange(4, line.length - 4, on + off):
            self.line([line.interpolate(s).coords[0], line.interpolate(s + on).coords[0]], colour, wide)

    def tiles(self, shape, base, grid, pitch, turn=math.pi / 4):
        """Brick field with a lighter stone grid along the campus axes."""
        self.fill(shape, base)
        c, r = shape.centroid, 90
        for a in (turn, turn + math.pi / 2):
            ux, uy = math.cos(a), math.sin(a)
            for i in np.arange(-r, r, pitch):
                cut = LineString([(c.x - uy * i - ux * r, c.y + ux * i - uy * r), (c.x - uy * i + ux * r, c.y + ux * i + uy * r)]).intersection(shape)
                for g in getattr(cut, 'geoms', [cut]):
                    if g.geom_type == 'LineString' and not g.is_empty: self.line(g.coords, grid, .45)


def court(s, shape, base='#3f73c0', field='#62ad86', spot='#2f5fb4'):
    s.fill(shape.buffer(2), base); s.fill(shape, field)
    s.line(shape.buffer(-.4).exterior.coords, '#eef4ee', .2)
    p = list(shape.minimum_rotated_rectangle.exterior.coords)
    (a, b), (c, d) = sorted(((p[0], p[1]), (p[1], p[2])), key=lambda e: math.dist(*e))
    m, u, v = shape.centroid, (d[0] - c[0], d[1] - c[1]), (b[0] - a[0], b[1] - a[1])
    at = lambda i, j: (m.x + u[0] * i + v[0] * j, m.y + u[1] * i + v[1] * j)
    s.fill(Point(m.x, m.y).buffer(1.8), spot); s.line([at(0, -.48), at(0, .48)], '#eef4ee')
    for k in (-1, 1):
        s.fill(Point(at(.3 * k, 0)).buffer(1.8), spot)
        s.line([at(.49 * k, -.17), at(.3 * k, -.17), at(.3 * k, .17), at(.49 * k, .17)], '#eef4ee')
        s.line([at(k * (.49 - .27 * math.cos(t)), .44 * math.sin(t)) for t in np.linspace(-1.5, 1.5, 20)], '#eef4ee')


def sunburst(s, c, r, rays=20):
    s.fill(c.buffer(r), '#b9806a'); s.fill(c.buffer(r * .93), '#d2b294')
    pts = [(c.x + (r * (.86 if i % 2 else .45)) * math.cos(i * math.pi / rays), c.y + (r * (.86 if i % 2 else .45)) * math.sin(i * math.pi / rays)) for i in range(rays * 2)]
    s.fill(Polygon(pts), '#b56a52'); s.fill(c.buffer(r * .3), '#d9bfa2')


def zebra(s, at, long=3.6, half=7):
    """Crossing over Gaon-ro at a distance from the gate junction."""
    line = LineString(AXIS.coords[1:]); p, q = line.interpolate(at), line.interpolate(at + long)
    n = (-(q.y - p.y) / long, (q.x - p.x) / long)
    for i in np.arange(-half + .4, half, 1.1): s.line([(p.x + n[0] * i, p.y + n[1] * i), (q.x + n[0] * i, q.y + n[1] * i)], '#eceae4', .55)


def stadium(s, field):
    s.fill(field.buffer(5), '#4f8a4a'); s.fill(field, '#c79a8d')
    for i in range(1, 8): s.line(field.buffer(-i * 1.22).exterior.coords, '#efe2dc', .1)
    turf = field.buffer(-9.8); s.fill(turf, '#3f7d43')
    box = list(turf.minimum_rotated_rectangle.exterior.coords)
    a, b, c, e = box[:4]
    if math.dist(a, b) < math.dist(b, c): a, b, c, e = b, c, e, a
    at = lambda u, v: (a[0] + (b[0] - a[0]) * u + (e[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (e[1] - a[1]) * v)
    rect = lambda u0, u1, v0, v1: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), at(u0, v0)]
    for i in range(10):
        if i % 2: s.fill(Polygon(rect(.18 + i * .064, .244 + i * .064, .06, .94)[:4]), '#478a4a')
    for r in (rect(.18, .82, .06, .94), rect(.18, .3, .25, .75), rect(.7, .82, .25, .75), [at(.5, .06), at(.5, .94)]): s.line(r, '#f2f5ee', .3)
    s.line(Point(at(.5, .5)).buffer(9.15).exterior.coords, '#f2f5ee', .3)


def paint(land, data, path):
    s = Sheet(land)
    s.fill(land.campus, '#7d9c57')
    areas = [(a, Polygon(a['ring']).buffer(0)) for a in data['areas']]
    for a, g in areas:
        if a['kind'] in ('park', 'cemetery'): s.fill(g, '#8cab5f')
    yard = next(g for a, g in areas if a['name'] == '노천마당')
    cars = [w for w in data['ways'] if w['kind'] in ('secondary', 'residential', 'service')]
    road = lambda w, extra=0: LineString(w['line']).buffer(width(w) / 2 + extra)
    for w in data['ways']:
        if w not in cars: s.fill(road(w), '#b9ab98')
    for w in cars: s.fill(road(w, 2.6), '#a2685a')
    for w in cars: s.fill(road(w, .35), '#cfcac0')
    for w in cars: s.fill(road(w), '#66686b')
    for w in cars:
        line, wide = LineString(w['line']), width(w)
        if wide > 12:
            for o in (-.18, .18): s.line(line.offset_curve(o).coords, '#e2b23c', .16)
            for o in (-wide / 4, wide / 4): s.dashes(line.offset_curve(o), '#f0efe9', 3, 5)
        elif line.length > 60: s.dashes(line, '#e2b23c', 3, 2)
    for a, g in areas:
        if a['kind'] == 'pedestrian': s.tiles(g, '#b07a5e', '#d3bb98', 6)
        elif a['name'] == '분수광장': s.tiles(g, '#c99a83', '#ddc4ae', 5)
        elif a['name'] == '노천마당': s.fill(g, '#85868a')
    for a, g in areas:
        if a['name'] != '평화의 광장': continue
        s.fill(g, '#b9745a'); c = Point(66.45, -2.6)
        for i, r in enumerate(range(48, 12, -2)): s.fill(c.buffer(r).intersection(g), '#c9927a' if i % 2 else '#b06a52')
        for k in (-1, 1): sunburst(s, Point(c.x + k * 21, c.y + k * 21), 12)
        for k in (-1, 1): s.fill(Point(c.x + 17 + k * 13, c.y - 17 + k * 13).buffer(8).intersection(g), '#7f9f55')
    sunburst(s, Point(200, 100), 7)
    for at in (14, 92, 176, 262, 318, 392): zebra(s, at)
    for at in (98, 268, 398): zebra(s, at)
    for a, g in areas:
        if a['name'] == '대운동장': stadium(s, g)
        elif a['name'] == '테니스장':
            s.fill(g, '#a9a48f')
            s.fill(g.intersection(Point(171, 107).buffer(33)), '#b8674f')
            for x, y in ((165, 92), (152, 105)): s.fill(Point(x, y).buffer(7, cap_style='square'), '#6fa27c')
        elif a['kind'] == 'pitch' and yard.contains(g.centroid): court(s, g, '#85868a', '#85868a', '#85868a')
        elif a['kind'] == 'pitch' and g.centroid.x < -60: court(s, g, '#85868a', '#85868a', '#85868a')
        elif a['kind'] == 'pitch': court(s, g)
    for b in data['buildings']: s.fill(Polygon(b['ring']).buffer(2.5, join_style='mitre'), '#b7ab99')
    im = s.im.resize((s.im.width // 2, s.im.height // 2), Image.LANCZOS)      # smooth edges
    im = cover(im, land, *land.core)
    speck = np.random.default_rng(7).normal(0, 1, (im.height, im.width))
    cloud = Image.fromarray(np.uint8(np.random.default_rng(3).random((im.height // 48, im.width // 48)) * 255)).resize(im.size, 3)
    shade = 1 + speck * .018 + (np.asarray(cloud.filter(ImageFilter.GaussianBlur(20))) / 255 - .5) * .14
    Image.fromarray(np.uint8(np.clip(np.asarray(im) * shade[..., None], 0, 255))).save(path, quality=88)
