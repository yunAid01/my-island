"""Mapped roads and paths, made to respect the buildings: drives keep clear of walls, footpaths stop at the door."""
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import nearest_points, unary_union

WIDTH = {'secondary': 16, 'residential': 7, 'service': 7.5, 'pedestrian': 6, 'footway': 2.8, 'steps': 4.5, 'path': 2}
DRIVES = ('secondary', 'residential', 'service')


def nudge(line, solid, room):
    """Push the points that run too close to a wall out to `room` metres, then ease the bend."""
    pts = [line.interpolate(d) for d in range(0, int(line.length), 3)] + [Point(line.coords[-1])]
    keep = solid.buffer(room, join_style='mitre'); hit = [keep.contains(p) for p in pts]
    if not any(hit) or sum(solid.contains(p) for p in pts) > len(pts) * .3: return line
    for _ in range(4):
        pts = [nearest_points(keep.exterior if keep.geom_type == 'Polygon' else keep.boundary, p)[0] if keep.contains(p) else p for p in pts]
        near = [any(hit[max(0, i - 5):i + 6]) for i in range(len(pts))]
        pts = [Point((a.x + 2 * p.x + b.x) / 4, (a.y + 2 * p.y + b.y) / 4) if n and _ < 3 else p for a, p, b, n in zip(pts[:1] + pts[:-1], pts, pts[1:] + pts[-1:], near)]
    return LineString(pts)


def settle(data, campus):
    near = campus.buffer(22)                # mapped roads end just outside the campus; the gate road runs on to the harbour
    solid = unary_union([Polygon(b['ring']).buffer(0) for b in data['buildings']]); out = []
    for w in data['ways']:
        g = LineString(w['line']).intersection(near); g = max(getattr(g, 'geoms', [g]), key=lambda s: s.length)
        if g.is_empty or g.length < 1: continue
        if w['kind'] in DRIVES: parts = [nudge(g, solid, WIDTH[w['kind']] / 2 + 3)]
        elif w['kind'] == 'steps': parts = [g]
        else: cut = g.difference(solid.buffer(.4)); parts = [p for p in getattr(cut, 'geoms', [cut]) if p.length > 2]
        out += [{**w, 'line': [list(p) for p in part.coords]} for part in parts]
    data['ways'] = out
