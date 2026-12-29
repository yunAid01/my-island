"""Physical audit of future-city.blend. python3 tools/atelier/future-city/check.py   exits 1 when something is left."""
import collections
import json
import math
import sys
import paths
import bpy
from mathutils import Vector
from shapely.geometry import LineString, Point
import audit
import land as ground
import town as plan
from traffic import along, dense

bpy.ops.wm.open_mainfile(filepath=str(paths.OUT / 'future-city.blend')); scene = bpy.context.scene; bpy.context.view_layer.update()
town = plan.Town(); land = ground.Land(town); bad, seen = {}, {}
note = lambda kind, what: bad.setdefault(kind, []).append(what)
floor = audit.solids(scene, lambda n: n.startswith(('island-', 'deck-', 'road-', 'rail-', 'bldg-9', 'bldg-034', 'viaduct')) and not n.startswith(('road-bench', 'road-shelter')))
build = audit.solids(scene, lambda n: n.startswith('bldg-'))


def under(x, y, z):
    """Highest surface at or just above the feet of a thing."""
    best = land.at(x, y)
    for s in floor.values():
        if s.lo.x - .1 < x < s.hi.x + .1 and s.lo.y - .1 < y < s.hi.y + .1:
            h = s.tree.ray_cast(Vector((x, y, z + .3)), audit.DOWN, 30)[0]
            if h: best = max(best, h.z) if best < z + .3 else h.z
    return best


for o in scene.objects:                                   # 1 things standing on something
    small = o.name.startswith(('tree-', 'lamp-', 'mover-', 'road-bench', 'road-shelter', 'gantry', 'train-'))
    if not small or o.get('fly') is not None or o.get('route') and town.hills.contains(Point(o.location[:2])): continue      # a drone at rest and cars inside a tunnel are checked by their routes
    x, y, z = o.location; seen['placed things'] = seen.get('placed things', 0) + 1; plant = o.name.startswith('tree-'); hold = under(x, y, z) + (.42 if o.name.startswith('train-') else 0)
    if not (-1.6 if plant else -.25 if o.name.startswith(('gantry', 'train-')) else -.12) < z - hold < (.12 if not plant else .35): note('not standing on the ground', (o.name, round(z - hold, 2), round(x), round(y), round(z, 1)))
    if not o.get('route') and not o.name.startswith(('train-', 'gantry')) and town.road.buffer(-.4).contains(Point(x, y)) and z < plan.CITY + 1: note('thing on the road', (o.name, round(x), round(y)))
for name, s in build.items():                             # 2 buildings and glass against soil
    glass = {i for i, m in enumerate(s.me.materials) if m.name.startswith('glass')}; feet = [v.co for v in s.me.vertices if v.co.z < s.lo.z + .3]; seen['buildings'] = len(build)
    gap = max(v.z - land.at(v.x, v.y) for v in feet)
    if gap > .3 and not name.startswith(('bldg-9', 'bldg-106')): note('building foot in the air', (name, round(gap, 1)))
    for p in s.me.polygons:
        if p.material_index in glass and abs(p.normal.z) < .5 and p.area > .3:
            seen['glass panes'] = seen.get('glass panes', 0) + 1; c = p.center + p.normal * 1.4
            if land.at(c.x, c.y) > max(s.me.vertices[i].co.z for i in p.vertices) - .2: note('window under the soil', (name, tuple(round(q) for q in c)))
trims = audit.solids(scene, lambda n: n.startswith('trim-')); audit.windows(trims, note); audit.windows(build, note)                                # 3 glass against walls and glass on glass
for n, s in {**build, **{n: v for n, v in floor.items() if not n.startswith(('island-ground', 'island-streets'))}}.items(): audit.loose(s, (lambda x, y, z=s.lo.z: z) if n.startswith(('bldg-106', 'bldg-902')) else land.at, note)      # 4 loose parts
for s in trims.values(): audit.loose(s, land.at, note, hosts=list(build.values()))
for n in ('bldg-029-꾸익 백화점 서관과 주차장', 'bldg-034-꾸익 백화점'): build['bldg-902-하늘다리'].tree.overlap(build[n].tree) or note('skybridge not joined', (n,))
wall = audit.solids(scene, lambda n: not n.startswith(('island-ground', 'island-streets', 'marks', 'mover-', 'train-quiet', 'tree-tuft', 'tree-flower')))


def sweep(name, line, half, high, step, rise=.35):
    """Drives a box along a line and looks for anything solid inside it."""
    long = LineString([p[:2] for p in line]).length
    for i in range(int(long / step)):
        (x, y, z), t, _ = along(line, i * step)
        if town.hills.buffer(-12).contains(Point(x, y)): continue
        n = Vector((-math.sin(t), math.cos(t), 0)); at = Vector((x, y, z + rise)); near = [w for w in wall.values() if w.lo.x - 3 < x < w.hi.x + 3 and w.lo.y - 3 < y < w.hi.y + 3 and w.lo.z < z + high and w.hi.z > z + rise]; seen['drive steps'] = seen.get('drive steps', 0) + 1
        for w in near:
            hit = [w.tree.ray_cast(at + n * v, audit.UP, high - rise)[0] for v in (-half, 0, half)] + [w.tree.ray_cast(at + audit.UP * h, n * d, half)[0] for h in (0, 1.2) for d in (-1, 1)]
            if any(hit): note('in the way of ' + name.split('-')[0], (w.o.name, name, round(x), round(y), round(z, 1)))


routes = json.loads(scene['routes'])                      # 5 moving things
for name, r in routes.items(): sweep(name, r['line'], 1.6 if r['kind'] == 'rail' else 1.35, 4.2 if r['kind'] == 'rail' else 3.35, 2)
for w in town.lanes: sweep('street ' + w['kind'], [(*p[:2], plan.CITY + .05) for p in w['line'].coords], w['width'] / 2 - .6, 3.2, 3)      # 6 streets are clear
for p in plan.parts(town.water.buffer(-4)):               # 7 streams run level to the sea
    if p.geom_type == 'Polygon':
        for s in range(0, int(p.exterior.length), 5): q = p.exterior.interpolate(s); seen['stream depths'] = seen.get('stream depths', 0) + 1; land.at(q.x, q.y) > -.4 and note('stream bed above water', (round(q.x), round(q.y), round(land.at(q.x, q.y), 1)))
h = land.h                                                # 8 sea on every side
for side, row in dict(south=h[0], north=h[-1], west=h[:, 0], east=h[:, -1]).items(): row.max() > -3 and note('land reaches the edge of the map', (side, round(float(row.max()), 1)))
print('looked at', seen)
for kind, items in bad.items():
    count = collections.Counter(str(i[0]).split('.')[0] + (' ' + str(i[1]) if 'way' in kind else '') for i in items); print(f'{kind}: {len(items)}', items[:4], dict(count.most_common(12)))
print('physical audit:', 'clean' if not bad else 'issues left'); sys.exit(bool(bad))
