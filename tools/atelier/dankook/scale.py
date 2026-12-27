"""Scale audit: 1 unit = 1 m. Measures the built scene against the mapped outlines and real object sizes."""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import bpy
from shapely.geometry import MultiPoint, Polygon
from shapely.ops import unary_union
from ground import Ground

bpy.ops.wm.open_mainfile(filepath=str(HERE.parents[2] / '.local-only/dankook/dankook.blend'))
data = json.loads((HERE / 'campus.json').read_text()); land = Ground(data); bad = 0
REAL = {   # object: (what is measured, smallest, largest) in metres
    'car-white': ('zxy', (1.35, 1.7), (1.75, 1.95), (4.3, 4.9)), 'lamp-tall': ('z', (8.5, 10)), 'lamp': ('z', (3.8, 5.5)), 'student': ('z', (1.55, 1.85)),
    'tree-pine': ('z', (6, 11)), 'tree-oak': ('z', (6, 10)), 'tree-wood': ('z', (6, 11)), 'tree-fir': ('z', (6, 11)), 'tree-shrub': ('z', (.8, 1.8)), 'field-goals': ('', ),
}
for name, (axes, *spans) in REAL.items():
    o = bpy.data.objects.get(name)
    if not o: print('  no object', name); continue
    top = max(v.co.z for v in o.data.vertices); size = {'z': top, 'x': o.dimensions.x / o.scale.x, 'y': o.dimensions.y / o.scale.y}
    for a, (lo, hi) in zip(axes, spans):
        ok = lo <= size[a] <= hi; bad += not ok; print(f'  {name} {a} {size[a]:.2f} m (real {lo}-{hi})', '' if ok else '<-- off')
print('building | outline match | height over entrance | mapped floors, height')
for i, b in enumerate(data['buildings']):
    o = next((o for o in bpy.context.scene.objects if o.name.startswith(f'bldg-{i:02d}-')), None)
    if not o: continue
    walls = [Polygon([o.data.vertices[k].co.xy for k in p.vertices]).buffer(0) for p in o.data.polygons if abs(p.normal.z) > .5 and p.area > .5]
    shape, real = unary_union([w for w in walls if w.area > .3]), Polygon(b['ring']).buffer(0)
    match = shape.intersection(real).area / real.area * 100; spill = shape.difference(real.buffer(1.2)).area / real.area * 100
    g = [land.at(*p) for p in b['ring']]; tall = max(v.co.z for v in o.data.vertices) - min(g)
    print(f"  {o.name[5:26]} | {match:.0f}% +{spill:.0f}% | {tall:.1f} | {({k: v for k, v in b.items() if k not in ('ring', 'name', 'kind', 'id')})}")
sys.exit(bool(bad))
