"""Physical audit of the built scene: nothing floats, no window looks into soil, no ground pokes through steps."""
import json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import bpy
import clash, student
from ground import Ground
from shapes import ccw
from ways import WIDTH, settle

bpy.ops.wm.open_mainfile(filepath=str(HERE.parents[2] / '.local-only/dankook/dankook.blend'))
data = json.loads((HERE / 'campus.json').read_text()); land = Ground(data); settle(data, land.campus); bad = {}
club = next(b for b in data['buildings'] if (b['name'] or '').startswith('혜당관')); club = ccw([tuple(p) for p in club['ring']]), club['z']
note = lambda kind, what: bad.setdefault(kind, []).append(what)
for o in bpy.context.scene.objects:
    x, y, z = o.location
    if o.name.startswith(('tree-', 'lamp', 'bench', 'car-', 'statue')):
        gap = z - land.at(x, y)
        if abs(gap) > (.6 if 'rock' in o.name or o.name.startswith(('tree-pine', 'tree-azalea')) else .12) and land.front[0].t and not (o.name.startswith('tree-topiary') and gap < 9 and abs(x + 166) < 16) and not student.standing(*club, x, y, z): note('standing off the ground', (o.name, round(gap, 2)))
        if z < land.sea - 2: note('under water', o.name)
    if o.name.startswith('bldg-'):
        me, low = o.data, 1e9; glass = [i for i, m in enumerate(me.materials) if m.name.startswith('glass')]
        rim = {}
        for v in me.vertices: k = (round(v.co.x), round(v.co.y)); rim[k] = min(rim.get(k, 1e9), v.co.z)
        for p in me.polygons:
            if p.material_index not in glass or p.area < .3: continue
            n = p.normal
            if abs(n.z) > .5: continue
            c = p.center + n * 1.4; top = max(me.vertices[i].co.z for i in p.vertices)
            if land.at(c.x, c.y) > top - .2: note('window under the soil', (o.name, tuple(round(q) for q in c)))
        base = [me.vertices[i].co for p in me.polygons for i in p.vertices if abs(p.normal.z) < .1]
        low = min(v.z for v in base); hang = [v for v in base if v.z < low + .5 and v.z > land.at(v.x, v.y) + .3]
        if hang: note('building foot in the air', (o.name, len(hang), round(max(v.z - land.at(v.x, v.y) for v in hang), 1)))
    if o.name in ('deulsaem-stream', 'campus-grand-stair', 'campus-library-stair', 'campus-student-court', 'campus-stairs', 'campus-terraces'):
        for p in o.data.polygons:
            c = p.center
            if p.normal.z > .9 and p.area > .2 and land.at(c.x, c.y) > c.z + .08: note('ground through ' + o.name, (round(land.at(c.x, c.y) - c.z, 2), round(c.x), round(c.y)))
solid = clash.trees(bpy.context.scene)
clash.trim(data, land, solid)
clash.roads([(w['kind'], w['line'], WIDTH.get(w['kind'], 5)) for w in data['ways'] if w['kind'] != 'steps'], land, solid, note)
clash.windows(solid, note)
for kind, items in bad.items(): print(f'{kind}: {len(items)}', items[:7])
print('physical audit:', 'clean' if not bad else 'issues left'); sys.exit(bool(bad))
