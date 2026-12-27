"""Overlap audit: buildings standing in roads, windows behind walls, windows on top of each other."""
import collections
from shapely.geometry import LineString
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from shapes import material

UP = Vector((0, 0, 1))


def trees(scene):
    out = {}
    for o in scene.objects:
        if o.name.startswith('bldg-'): out[o.name] = (o, BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons]))
    return out


def roads(ways, land, solid, note):
    """ways: (name, points, width). Drives and walks each one and looks for walls in the way."""
    for name, pts, width in ways:
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            long = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5; n = max(1, int(long / 1.5)); sx, sy = (ay - by) / max(long, .01), (bx - ax) / max(long, .01)
            for i in range(n):
                for side in (-.5, 0, .5):
                    x, y = ax + (bx - ax) * i / n + sx * side * width, ay + (by - ay) * i / n + sy * side * width; at = Vector((x, y, land.at(x, y) + .3))
                    for b, (_, tree) in solid.items():
                        hit, normal, _, far = tree.ray_cast(at, UP, 90)
                        if hit and (normal.z > 0 or far < 3.2): note(f'{b} in the way', (name, round(x), round(y), 'edge' if side else 'middle'))


def tidy(kit):
    """Before baking: a window that another wall runs into is bricked up, so nothing ever cuts through glass."""
    tree, drop = BVHTree.FromPolygons([Vector(v) for v in kit.verts], kit.faces), set()
    for first, last, (a, b, c, d), wall in list(kit.holes):
        a, b, c, d = map(Vector, (a, b, c, d)); n = (b - a).cross(d - a).normalized(); hits = 0
        for u in (.05, .35, .65, .95):
            for v in (.06, .5, .94): hits += tree.ray_cast(a + (b - a) * u + (d - a) * v + n * .02, n, .9)[0] is not None
        if hits and (hits == 12 or wall != 'frame'):
            drop.update(range(first, last)); kit.face([a, b, c, d], wall if wall != 'frame' else 'stone-dark')
    kit.faces = [f for i, f in enumerate(kit.faces) if i not in drop]; kit.mats = [m for i, m in enumerate(kit.mats) if i not in drop]


def trim(data, land, solid):
    """Footpaths end where a real wall, step or canopy post begins, not only at the mapped outline."""
    out = []
    for w in data['ways']:
        if w['kind'] not in ('footway', 'pedestrian', 'path'): out.append(w); continue
        line = LineString(w['line']); n = max(1, int(line.length)); run = []
        for i in range(n + 1):
            p, q, r = line.interpolate(i / n, True), line.interpolate(max(0, i / n - .01), True), line.interpolate(min(1, i / n + .01), True); far = max(q.distance(r), .01); sx, sy = (q.y - r.y) / far * 1.5, (r.x - q.x) / far * 1.5; bad = False
            for side in (-1, 0, 1):
                x, y = p.x + sx * side, p.y + sy * side; at = Vector((x, y, land.at(x, y) + .3))
                bad = bad or any(h[0] is not None and (h[1].z > 0 or h[3] < 3.2) for h in (t.ray_cast(at, UP, 90) for _, t in solid.values()))
            if not bad: run.append([p.x, p.y])
            if bad or i == n:
                if len(run) > 3: out.append({**w, 'line': run})
                run = []
    data['ways'] = out


def windows(solid, note, close=False):
    """close=True turns glazing that another wall stands against into plain wall."""
    for name, (o, _) in solid.items():
        me = o.data; planes = collections.defaultdict(list); glass = {i for i, m in enumerate(me.materials) if m.name.startswith('glass')}
        for p in me.polygons:
            if p.material_index not in glass or abs(p.normal.z) > .3 or p.area < .3 or len(p.vertices) != 4: continue
            n, c = p.normal, p.center; vs = [me.vertices[i].co for i in p.vertices]; hidden = 0
            by = ''
            for v in [c] + [c.lerp(v, .8) for v in vs]:
                for other, (q, t) in solid.items():
                    h = t.ray_cast(v + n * .07, n, .9)
                    if h[0] is not None: hidden += 1; by = other[:7] + ' ' + q.data.materials[q.data.polygons[h[2]].material_index].name; break
            if hidden > 2 and close:
                if 'stone-dark' not in me.materials: me.materials.append(material('stone-dark'))
                p.material_index = me.materials.find('stone-dark'); continue
            if hidden > 2 and not by.endswith('frame'): note('window behind a wall', (name[:9], me.materials[p.material_index].name, tuple(round(q) for q in c), hidden, by))
            side = Vector((-n.y, n.x, 0)).normalized(); us = [v.dot(side) for v in vs]; zs = [v.z for v in vs]
            planes[(round(n.x, 1), round(n.y, 1), round(c.dot(n) * 4))].append((min(us), max(us), min(zs), max(zs), c))
        for group in planes.values():
            for i, a in enumerate(group):
                for b in group[i + 1:]:
                    if note and min(a[1], b[1]) - max(a[0], b[0]) > .15 and min(a[3], b[3]) - max(a[2], b[2]) > .15: note('windows overlap', (name, tuple(round(q) for q in a[4])))
