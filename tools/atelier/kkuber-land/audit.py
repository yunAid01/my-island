"""Physical audit of the built island: floating parts, feet in the air, soil over windows, walls in ways, windows on windows, rides in ground or sea."""
import json, sys
import numpy as np
import form
from form import HERE, OUT
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import clash, drives
from parkland import Land

data = json.loads((HERE / 'park.json').read_text()); drives.settle(data); land = Land(data); drives.to_harbour(land, data); bad = {}
bpy.ops.wm.open_mainfile(filepath=str(OUT / 'kkuber-land.blend')); scene = bpy.context.scene; bpy.context.view_layer.update()
note = lambda kind, what: bad.setdefault(kind, []).append(what)
LOOSE, FIXED = ('tree-', 'lamp', 'bench', 'planter', 'stall', 'animal', 'truck', 'parked'), ('place-', 'ride-', 'campus-', 'wheel-', 'spin-', 'swing-', 'road-', 'incline-', 'water-', 'horse-', 'car-')
for o in scene.objects:
    x, y, z = o.matrix_world.translation
    if o.name.startswith(LOOSE):
        if 'seal' in o.name: continue                       # they lie on the pool stage
        gap = z - land.at(x, y)
        if abs(gap) > .15: note('standing off the ground', (o.name, round(gap, 2)))
        if z < land.sea and 'flamingo' not in o.name: note('in the sea', o.name)

verts, polys, part, names, mats = [], [], [], [], []                  # one big mesh split into connected pieces
for o in scene.objects:
    if not o.name.startswith(FIXED) or o.name.startswith('campus-ground'): continue
    m = o.data; w = o.matrix_world; first = len(verts); verts += [w @ v.co for v in m.vertices]; up = list(range(len(m.vertices)))
    def root(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    for p in m.polygons:
        a = root(p.vertices[0])
        for i in p.vertices[1:]: up[root(i)] = a
    ids = {}
    for p in m.polygons:
        r = root(p.vertices[0])
        if r not in ids: ids[r] = len(names); names.append(o.name)
        polys.append(tuple(first + i for i in p.vertices)); part.append(ids[r]); mats.append(m.materials[p.material_index].name)
tree = BVHTree.FromPolygons(verts, polys); members = [[] for _ in names]
for i, n in enumerate(part): members[n].append(i)
grounded = set(); loose = []
for n, faces in enumerate(members):
    pts = {i for f in faces for i in polys[f]}
    if any(verts[i].z < land.at(verts[i].x, verts[i].y) + .06 for i in pts): grounded.add(n)
    else: loose.append((n, faces, pts))
for n, faces, pts in loose:                                 # held by something if it touches or cuts another piece
    probe = [verts[i] for i in list(pts)[:80]] + [sum((verts[i] for i in polys[f]), Vector()) / len(polys[f]) for f in faces[:40]]
    if any(part[h[2]] != n for p in probe for h in tree.find_nearest_range(p, .16)): continue
    own = BVHTree.FromPolygons(verts, [polys[f] for f in faces])
    if any(part[j] != n for _, j in own.overlap(tree)): continue
    c = sum((verts[i] for i in pts), Vector()) / len(pts); note('piece floating', (names[n], mats[faces[0]], tuple(round(v, 1) for v in c), round(c.z - land.at(c.x, c.y), 1)))

solid = {}
for o in scene.objects:
    if not o.name.startswith('place-') or o.name in ('place-light-tree',): continue
    solid[o.name] = (o, BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons])); m = o.data; glass = {i for i, q in enumerate(m.materials) if q.name.startswith('glass')}
    for p in m.polygons:
        zs = [m.vertices[i].co.z for i in p.vertices]
        if p.material_index in glass and abs(p.normal.z) < .5 and p.area > .3:
            c = p.center + p.normal * 1.2
            if land.at(c.x, c.y) > max(zs) - .2: note('window under the soil', (o.name, tuple(round(q) for q in p.center)))
        elif abs(p.normal.z) < .1 and m.materials[p.material_index].name in ('granite', 'cast-rock') and p.area > 4:
            low = [m.vertices[i].co for i in p.vertices if m.vertices[i].co.z < min(zs) + .1]
            if all(v.z > land.at(v.x, v.y) + .1 for v in low) and not any(min(verts[i].z for i in polys[h[2]]) < low[0].z - .3 for v in low for h in tree.find_nearest_range(v, .6)): note('foundation in the air', (o.name, tuple(round(q) for q in p.center)))
class Overhead:
    """Strings of pennants are thinner than a finger: a ray may slip past the lower face and meet the upper one from inside. Overhead is overhead."""
    def __init__(self, tree): self.tree = tree
    def ray_cast(self, *a): h, n, i, d = self.tree.ray_cast(*a); return h, Vector((0, 0, -1)) if n and d > 3.2 else n, i, d
clash.roads(json.loads((OUT / 'ways.json').read_text()), land, {b: (o, Overhead(t) if b.startswith('place-charm') else t) for b, (o, t) in solid.items()}, note); clash.windows(solid, note)
for r in json.loads((OUT / 'rides.json').read_text()):          # two strands of one ride: enough air between them, water never uphill
    if 'p' not in r or 'cable' in r['name']: continue
    p = np.array(r['p']); n = len(p); step = r['long'] / n; high = int(p[:, 2].argmax())
    for i in range(n):
        d = np.hypot(*(p[:, :2] - p[i, :2]).T); dz = np.abs(p[:, 2] - p[i, 2]); gap = np.abs(np.arange(n) - i); gap = np.minimum(gap, n - gap) * step
        if ((d < 1.5) & (dz < 2.3) & (gap > 12)).any(): note('strands too close', (r['name'], tuple(int(v) for v in p[i])))
    if 'log' in r['name']: [note('water uphill', (r['name'], i)) for i in range(high, n - 1) if p[i + 1, 2] > p[i, 2] + .06]
for r in json.loads((OUT / 'rides.json').read_text()):
    if 'p' not in r: continue
    for x, y, z in r['p']:
        if z < max(land.at(x, y) + (0 if 'cable' not in r['name'] else 3), land.sea) - .05: note('ride in ground or sea', (r['name'], round(x), round(y), round(z - land.at(x, y), 1)))
        elif 'cable' in r['name']:
            for v, (_, t) in solid.items():
                h = t.ray_cast(Vector((x, y, z - 3.1)), Vector((0, 0, 1)), 3)
                if h[0] is not None: note('ride through a building', (r['name'], v, round(x), round(y)))
        else:
            near = [v for v, (_, t) in solid.items() if t.find_nearest(Vector((x, y, z + 1.1)), .95)[0] is not None]
            if near and 'station' not in near[0]: note('ride brushes a building', (r['name'], near[0], round(x), round(y)))      # platforms may be close
from collections import Counter
for kind, items in bad.items(): print(f'{kind}: {len(items)}', Counter(str(i[0]) + (' ' + i[1] if len(i) > 1 and isinstance(i[1], str) else '') for i in items).most_common(12) if isinstance(items[0], tuple) else '', items[:: max(1, len(items) // 10)][:12])
print('pieces', len(names), 'physical audit:', 'clean' if not bad else 'issues left'); sys.exit(bool(bad))
