"""Raised granite kerbs and crisp lane markings as real geometry on the painted roads."""
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapes import Kit
from ways import DRIVES, WIDTH


def strip(k, land, line, half, mat, up, step=2.5, wall=0):
    n = max(1, int(line.length / step + .5)); pts = [line.interpolate(i / n, True) for i in range(n + 1)]
    side = []
    for i, p in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n, i + 1)]; far = max(a.distance(b), .01); x, y = (a.y - b.y) / far * half, (b.x - a.x) / far * half
        z = max(land.at(p.x + s * x, p.y + s * y) for s in (-1, 0, 1)) + up
        side.append(((p.x + x, p.y + y, z), (p.x - x, p.y - y, z)))
    for (a, b), (c, d) in zip(side, side[1:]):
        k.face([b, d, c, a], mat)
        if wall:
            low = lambda p: (p[0], p[1], p[2] - wall)
            k.face([low(b), low(d), d, b], mat); k.face([low(c), low(a), a, c], mat)


def lines_of(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > 1]


ZEBRA = (17, 90.4, 168.8, 234.2, 349.8, 374.7, 380.2, 450.3)          # mapped crossings; the second row at the upper junction is from the film


def zebra(k, land, axis, at, wide=15):
    p, q = axis.interpolate(at), axis.interpolate(at + 1); ux, uy = q.x - p.x, q.y - p.y
    for i in range(int(wide)):
        v = i - wide / 2 + .5; x, y = p.x - uy * v, p.y + ux * v
        strip(k, land, LineString([(x, y), (x + ux * 4, y + uy * 4)]), .24, 'line-white', .05)


def roads(land, data, width, blocked, axis):
    kerb, mark = Kit(), Kit(); crossings = [LineString([axis.interpolate(a - .6), axis.interpolate(a + 4.6)]).buffer(9, cap_style='flat') for a in ZEBRA]
    for a in ZEBRA: zebra(mark, land, axis, a)
    lanes = [(LineString(w['line']), width(w)) for w in data['ways'] if w['kind'] in DRIVES and width(w) < 12]
    for c in map(Point, data['crossings']):
        line, w = min(lanes, key=lambda l: l[0].distance(c))
        if axis.distance(c) > 11 and line.distance(c) < 4 and line.length > 8: zebra(mark, land, line, min(line.length - 4.5, max(.5, line.project(c) - 2)), w)
    drives = [(LineString(w['line']), width(w)) for w in data['ways'] if w['kind'] in DRIVES]
    whole = unary_union([l.buffer(w / 2) for l, w in drives]).buffer(1).buffer(-1); inside = land.campus.buffer(15)
    paths = unary_union([LineString(w['line']).buffer(WIDTH.get(w['kind'], 3) / 2) for w in data['ways'] if w['kind'] not in DRIVES] + blocked)
    for poly in getattr(whole, 'geoms', [whole]):
        for ring in [poly.exterior, *poly.interiors]:
            for line in lines_of(LineString(ring.coords).simplify(.15).intersection(inside).difference(unary_union([paths] + crossings))): strip(kerb, land, line, .14, 'granite', .13, 3, .5)
    for i, (line, w) in enumerate(drives):
        clear = line.difference(unary_union([l.buffer(v / 2 + 1) for j, (l, v) in enumerate(drives) if j != i and not l.within(line.buffer(w / 2))] + crossings + blocked[2:]))
        for part in lines_of(clear.intersection(inside)):
            if w > 12:
                for o in (-.2, .2): strip(mark, land, part.offset_curve(o), .07, 'line-yellow', .045)
                for o in (-w / 4, w / 4): dashes(mark, land, part.offset_curve(o), 'line-white', 3, 5)
                for o in (-w / 2 + .5, w / 2 - .5): strip(mark, land, part.offset_curve(o), .07, 'line-white', .045)
            elif part.length > 30: dashes(mark, land, part, 'line-yellow', 3, 2)
    kerb.bake('road-kerbs'); mark.bake('road-lines')


def dashes(k, land, line, mat, on, off):
    s = 1
    while s + on < line.length:
        a, b = line.interpolate(s), line.interpolate(s + on); strip(k, land, LineString([a, b]), .07, mat, .045); s += on + off
