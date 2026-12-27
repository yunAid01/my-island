"""The planted slope either side of the grand stair: clipped pines up the middle, hedges, azalea mounds, red pines, maples."""
from random import Random
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
from mass import Frame
from paint import width
from parking import apron, hall


def forecourt(data, land):
    f, _, _ = land.front; rng, out, used = Random(1947), [], []
    keep = prep(unary_union([apron(data).buffer(1)] + [LineString(w['line']).buffer(width(w) / 2 + 1.2) for w in data['ways'] if w['kind'] != 'steps'] + [Polygon(b['ring']).buffer(1.5) for b in data['buildings']]
        + [Polygon(a['ring']).buffer(.8) for a in data['areas'] if a['kind'] in ('plaza', 'pedestrian')]))

    def plant(kind, u, v, size, gap):
        x, y = f.at(u, v)
        if keep.contains(Point(x, y)) or any((x - a) ** 2 + (y - b) ** 2 < (gap + g) ** 2 / 4 for a, b, g in used): return
        used.append((x, y, gap)); out.append((kind, x, y, land.at(x, y), size, rng.uniform(0, 6.28)))
    for s in (-1, 1):
        for i in range(24): plant('hedge', 2.6 + i * 1.25, s * 13.9, 1, 1)
        for i, (u, v) in enumerate(((5, 17.5), (10.5, 19), (15.5, 17), (21, 18.5), (26.5, 17.2), (8, 25), (18, 26), (25, 25.5))): plant('redpine' if i != 6 else 'maple', u, s * v, rng.uniform(1.05, 1.35), 3)
        for i in range(7): plant('topiary', 30.6, s * (15.4 + i * 4.6), rng.uniform(.9, 1.15), 2.4)
        for _ in range(60): plant('redpine', rng.uniform(3, 28), s * rng.uniform(16.5, 40), rng.uniform(.75, 1.2), 4.6)
        for _ in range(700):
            u, v = rng.uniform(1, 31), rng.uniform(15, 42); kind = rng.choice(('azalea', 'azalea', 'azalea', 'azalea', 'tuft', 'shrub', 'shrub'))
            plant(kind, u, s * v, rng.uniform(1, 1.7), 1.0 if kind == 'tuft' else 1.9)
    ring = next(b['ring'] for b in data['buildings'] if (b['name'] or '').endswith('중앙도서관')); g = Frame(ring[0], ring[3])      # beds at the foot of the library
    for s in (-1, 1):
        for i in range(260):
            u, v = g.long / 2 + s * rng.uniform(10.8, 43), rng.uniform(-13, -2.6); x, y = g.at(u, v); kind = 'redpine' if i < 26 else rng.choice(('azalea', 'azalea', 'shrub', 'tuft')); gap = 5 if i < 26 else 2.1
            if v > -5.5 and i < 26 or keep.contains(Point(x, y)) or any((x - a) ** 2 + (y - b) ** 2 < (gap + q) ** 2 / 4 for a, b, q in used): continue
            used.append((x, y, gap)); out.append((kind, x, y, land.at(x, y), rng.uniform(.95, 1.35), i))
    h = hall(data)
    for u, v in ((-1.5, -3.2), (2.5, -3.6), (h.long + 1.5, -3.2), (h.long - 2.5, -3.6)):          # dark round shrubs at both corners of 범정관
        x, y = h.at(u, v); out.append(('topiary', x, y, land.at(x, y), 1.45, u))
    return out
