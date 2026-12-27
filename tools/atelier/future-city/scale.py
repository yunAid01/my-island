"""Scale audit: measures built things in metres and fails outside the stated range. python3 tools/atelier/future-city/scale.py"""
import sys
import paths
import bpy
from shapely.geometry import Point, Polygon
import town as plan
from homes import rect
import rail
from rail import MAIN
from town import AVENUES, RAIL

bpy.ops.wm.open_mainfile(filepath=str(paths.OUT / 'future-city.blend')); scene = bpy.context.scene; bpy.context.view_layer.update(); town = plan.Town(); rail.tracks(town); rows, bad = [], 0
of = lambda start: [o for o in scene.objects if o.name.startswith(start)]


def test(name, values, lo, hi, unit='m'):
    global bad
    values = [v for v in values]; ok = bool(values) and min(values) >= lo - 1e-3 and max(values) <= hi + 1e-3; bad += not ok
    rows.append((name, f'{min(values):.2f}' + (f'–{max(values):.2f}' if max(values) - min(values) > .005 else '') if values else 'nothing found', f'{lo}–{hi} {unit}', len(values), 'ok' if ok else 'OUT OF RANGE'))


def span(o, axis, mats=None):
    """Extent along a local axis, times the object's own scale; `mats` limits it to some materials."""
    use = [o.data.vertices[i].co[axis] for p in o.data.polygons if not mats or o.data.materials[p.material_index].name in mats for i in p.vertices]; return (max(use) - min(use)) * o.scale[axis]


above = lambda o: max(v.co.z for v in o.data.vertices) * o.scale.z
test('person height', [above(o) for o in of('person-')], 1.6, 1.8)
cars = [o for o in scene.objects if o.name.startswith('mover-car')]; test('car length', [span(o, 0) for o in cars], 4.4, 4.6); test('car width', [span(o, 1) for o in cars], 1.8, 1.95); test('car height', [above(o) for o in cars], 1.4, 1.55)
test('bus length', [span(o, 0) for o in of('mover-bus')], 11, 12); test('bus width', [span(o, 1) for o in of('mover-bus')], 2.45, 2.6)
sets = of('train-'); test('train car length', [span(o, 0) for o in sets], 19.3, 20.2); test('train car width', [span(o, 1) for o in sets], 3.0, 3.25); test('train height over rail, pantograph included', [above(o) for o in sets], 3.6, 5.2)
yard = bpy.data.objects['rail-yard'].data; steel = [yard.vertices[i].co for p in yard.polygons if yard.materials[p.material_index].name == 'rail' for i in p.vertices if abs(yard.vertices[i].co.y + 180) < 14]; gauge = []
for y0 in range(-192, -168, 2):                               # inner faces of the two rails, square to the running line
    near = [(p, MAIN[0]) for p in steel if abs(p.y - y0) < 3 and MAIN[0].distance(Point(p.x, p.y)) < .9]
    if len(near) > 7: gauge.append(2 * min(g.distance(Point(p.x, p.y)) for p, g in near))
hall = next(o for o in of('bldg-901')).data; top = max(v.z for p in hall.polygons if hall.materials[p.material_index].name == 'mark-yellow' for v in [hall.vertices[p.vertices[0]].co])
test('track gauge (inner faces)', gauge, 1.40, 1.47); test('platform over rail', [top - RAIL], 1.05, 1.15)
test('street lamp', [above(o) for o in of('lamp-road')], 8, 10); test('path lamp', [above(o) for o in of('lamp-garden')], 3, 5); test('street and park trees', [above(o) for o in scene.objects if o.name.startswith(('tree-oak', 'tree-ginkgo', 'tree-deep'))], 3.8, 12)
doors = []
for o in of('bldg-7'): z = [max(o.data.vertices[i].co.z for i in p.vertices) for p in o.data.polygons if o.data.materials[p.material_index].name == 'timber' and abs(p.normal.z) < .1 and p.area > 1.5 and p.area < 3]; doors += z
test('village front door', doors, 2.0, 2.3); test('village house length', [span(o, 0) for o in of('bldg-7')], 9, 14)
lanes = [(w / 2 - 1.1) / max(1, round((w / 2 - 1.2) / 3.5)) for n, (w, p) in AVENUES.items()]; test('traffic lane', lanes, 3.0, 3.95)
high = {}
for o in of('bldg-home'): high[o.name] = o
homes = [b for b in town.buildings if b['home'] and b['floors'] and b['floors'] > 7]; test('apartment storey', [(b['high'] or b['floors'] * 2.8) / b['floors'] for b in homes], 2.6, 3.2)
gaps = []
for b in town.buildings:                                      # built outline against the mapped one: centre and long side
    x, y, long, deep, t = rect(Polygon(b['ring'])); o = min(high.values(), key=lambda o: (o.location.x - x) ** 2 + (o.location.y - y) ** 2)
    if (o.location.x - x) ** 2 + (o.location.y - y) ** 2 < .04 and b['high'] and b['floors'] > 9: wall = [v.co.z for v in o.data.vertices]; gaps.append(max(wall) - b['high'])
test('apartment top above mapped height (roof rooms)', gaps, 1.5, 6.5); test('green tower', [max(v.co.z for v in bpy.data.objects['bldg-021-초록타워 전망대'].data.vertices) - 6.67], 105, 118)
for i, name in ((34, '꾸익 백화점'), (29, '꾸익 백화점 서관과 주차장')): o = bpy.data.objects[f'bldg-{i:03d}-{name}']; test(f'{name}: height minus mapped', [max(v.co.z for v in o.data.vertices) - 6.67 - town.buildings[i]['high']], -1.5, 9)
for r in rows: print('{:46s} {:>16s}  allowed {:>14s}  n={:<5d} {}'.format(*r))
print('scale audit:', 'clean' if not bad else f'{bad} out of range'); sys.exit(bool(bad))
