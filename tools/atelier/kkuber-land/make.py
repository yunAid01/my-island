"""park.json -> Blender scene -> kkuber-land.blend / .glb / rides.json / stills.

python3 tools/atelier/kkuber-land/make.py [--only part…] [--render name…] ; node tools/atelier/kkuber-land/view.mjs
"""
import json, math, sys
from form import HERE, OUT                    # first: puts ../dankook on the path
import bmesh
import bpy
from shapely.geometry import Point, Polygon
import clash, drives, facade, terrain, tone
from groundmap import paint, wide
from parkland import Land

data = json.loads((HERE / 'park.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
args = lambda flag: [a for a in sys.argv[sys.argv.index(flag) + 1:] if not a.startswith('--')] if flag in sys.argv else []
only = args('--only')
drives.settle(data)
land = Land(data); facade.GROUND = land.at; scene['sea'] = land.sea; quay = drives.to_harbour(land, data)


class Park:
    """What every part gets: ground, survey data, a place for ride data, and helpers to put things down."""
    def __init__(self): self.land, self.data, self.rides, self.taken, self.out, self.made = land, data, [], [], OUT, {}; self.quay = quay

    def building(self, x, y):
        i = min(range(len(data['buildings'])), key=lambda i: Polygon(data['buildings'][i]).distance(Point(x, y)))
        self.taken.append(i); return data['buildings'][i], land.bz[i]

    def keep(self, name, build):
        """One mesh per name, however often it is placed."""
        if name not in self.made: self.made[name] = build().bake(name)
        return self.made[name]

    def clump(self, colour):
        from beds import clump
        return self.keep('clump-' + colour, lambda: clump(colour))

    def put(self, source, x, y, z=None, turn=0, size=1, tilt=0):
        o = source if not source.get('used') else bpy.data.objects.new(source.name, source.data)
        if source.get('used'): bpy.context.collection.objects.link(o)
        source['used'] = 1
        o.location, o.rotation_euler, o.scale = (x, y, land.at(x, y) if z is None else z), (-tilt, 0, turn), (size,) * 3
        return o


ROUNDED = ('bench', 'stall', 'parked', 'truck', 'incline-', 'ferry', 'car-garden', 'car-timber', 'car-steel')      # things people stand beside


def soften(m, angle=math.radians(38)):
    """Round things shade round, edges stay crisp; adds no triangles."""
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-4)
    if m.name.startswith(ROUNDED): bmesh.ops.bevel(b, geom=[e for e in b.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .9 and e.calc_length() > .3], offset=.035, segments=1, affect='EDGES', clamp_overlap=True)
    b.to_mesh(m); b.free()
    m.shade_smooth(); m.set_sharp_from_angle(angle=angle)


park = Park()
import parts                                       # noqa: E402  (needs an empty Blender scene first)
for name, build in parts.PARTS:
    if not only or name in only: build(park)
bpy.context.view_layer.update()
solid = {o.name: (o, clash.BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons])) for o in scene.objects if o.name.startswith('place-')}
clash.windows(solid, None, True); drives.fit(data, land)
if '--nomap' not in sys.argv or not (OUT / 'ground.jpg').exists(): paint(land, data, OUT / 'ground.jpg'); tone.picture(OUT / 'ground.jpg')
edge = terrain.coast(land, OUT / 'coast.jpg'); tone.picture(edge); terrain.mesh(land, OUT / 'ground.jpg', edge)
(OUT / 'ways.json').write_text(json.dumps([[w['kind'], w['line'], wide(w)] for w in data['ways']]))

for o in scene.objects: o['name'] = o.name
for m in {o.data for o in scene.objects}: m.name.startswith(('campus-ground', 'tree-')) or soften(m)
bpy.context.view_layer.update()
count = lambda m: sum(len(p.vertices) - 2 for p in m.polygons)
sizes = sorted(((count(m), m.name) for m in {o.data for o in scene.objects}), reverse=True)
print('objects', len(scene.objects), 'unique triangles', sum(s for s, _ in sizes), 'drawn', sum(count(o.data) for o in scene.objects), 'relief', round(float(land.h.max()), 1), 'sea', round(land.sea, 1))
print(' '.join(f'{n}:{s}' for s, n in sizes[:24]))
if not only:
    (OUT / 'rides.json').write_text(json.dumps(park.rides, separators=(',', ':')))
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'kkuber-land.blend'), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT / 'kkuber-land.glb'), export_format='GLB', export_image_format='AUTO', export_yup=True, export_texcoords=True, export_extras=True)
if '--render' in sys.argv:
    from cameras import shoot
    shoot(land, OUT, args('--render'))
