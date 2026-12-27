"""park.json -> Blender scene -> kkuber-land.blend / .glb / rides.json / stills.

python3 tools/atelier/kkuber-land/make.py [--only part…] [--render name…] ; node tools/atelier/kkuber-land/view.mjs
"""
import json, sys
import form
from form import HERE, OUT
import bpy
import terrain
from groundmap import paint
from parkland import Land

data = json.loads((HERE / 'park.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
args = lambda flag: [a for a in sys.argv[sys.argv.index(flag) + 1:] if not a.startswith('--')] if flag in sys.argv else []
only = args('--only')
land = Land(data)
if '--nomap' not in sys.argv or not (OUT / 'ground.jpg').exists(): paint(land, data, OUT / 'ground.jpg')
terrain.mesh(land, OUT / 'ground.jpg', terrain.coast(land, OUT / 'coast.jpg'))
scene['sea'] = land.sea


class Park:
    """What every part gets: ground, survey data, a place for ride data, and helpers to put things down."""
    def __init__(self): self.land, self.data, self.rides, self.taken, self.out, self.made = land, data, [], [], OUT, {}

    def building(self, x, y):
        from shapely.geometry import Point, Polygon
        i = min(range(len(data['buildings'])), key=lambda i: Polygon(data['buildings'][i]).distance(Point(x, y)))
        self.taken.append(i); return data['buildings'][i], land.bz[i]

    def clump(self, colour):
        from beds import clump
        if colour not in self.made: self.made[colour] = clump(colour).bake('clump-' + colour)
        return self.made[colour]

    def put(self, source, x, y, z=None, turn=0, size=1):
        o = source if not source.get('used') else bpy.data.objects.new(source.name, source.data)
        if source.get('used'): bpy.context.collection.objects.link(o)
        source['used'] = 1
        o.location, o.rotation_euler.z, o.scale = (x, y, land.at(x, y) if z is None else z), turn, (size,) * 3
        return o


park = Park()
import parts                                       # noqa: E402  (needs an empty Blender scene first)
for name, build in parts.PARTS:
    if not only or name in only: build(park)

for o in scene.objects: o['name'] = o.name
bpy.context.view_layer.update()
count = lambda m: sum(len(p.vertices) - 2 for p in m.polygons)
sizes = sorted(((count(m), m.name) for m in {o.data for o in scene.objects}), reverse=True)
print('objects', len(scene.objects), 'unique triangles', sum(s for s, _ in sizes), 'drawn', sum(count(o.data) for o in scene.objects), 'relief', round(float(land.h.max()), 1), 'sea', round(land.sea, 1))
print(' '.join(f'{n}:{s}' for s, n in sizes[:24]))
(OUT / 'rides.json').write_text(json.dumps(park.rides, separators=(',', ':')))
if not only:
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'kkuber-land.blend'), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / 'kkuber-land.glb'), export_format='GLB', export_image_format='AUTO', export_yup=True, export_texcoords=True, export_extras=True)
if '--render' in sys.argv:
    from cameras import shoot
    shoot(land, OUT, args('--render'))
