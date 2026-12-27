"""city.json -> Blender scene -> future-city.blend / future-city.glb / stills in .local-only/future-city.

python3 tools/atelier/future-city/build.py [--render name...] [--only part...]      (pip install bpy==5.3.1 shapely numpy pillow)
"""
import sys
import time
import paths
import bpy
import town as plan
import audit
import facade
import land as ground
import decks, gantry, rail, scenery, sheet, shots, skins, station, streets, trains    # noqa: E401,F401

START = time.time()
say = lambda *a: print(f'{time.time() - START:5.1f}s', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
town = plan.Town(); land = ground.Land(town); facade.GROUND = land.at; scene['sea'], scene['bed'], scene['grid'] = 0, land.bed(), [ground.X0, ground.Y0, ground.NX, ground.NY, ground.STEP]


def put(source, x, y, z, turn=0, size=1, tilt=0):
    o = source if not source.get('used') else bpy.data.objects.new(source.name, source.data)
    if source.get('used'): bpy.context.collection.objects.link(o)
    source['used'] = o['used'] = 1
    o.location, o.rotation_euler, o.scale = (x, y, z), (-tilt, 0, turn), size if isinstance(size, tuple) else (size,) * 3
    return o


sheet.paint(town, land, paths.OUT / 'ground.jpg'); land.mesh(paths.OUT / 'ground.jpg'); say('ground')
streets.surfaces(town, land); streets.lines(town); decks.raised(town, land); say('streets')
lines = rail.tracks(town); rail.viaduct(town, land, lines); rail.yard(town, land, lines); gantry.frames(town, lines, put); rail.portals(town, land); rail.sheds(town, put)
station.station(town, land); say('railway')
scenery.everything(town, land, lines, put, say, scene)
for o in scene.objects: o['name'] = o.name       # three.js cleans node names; the viewer reads this copy
for m in list(bpy.data.objects):                       # library originals that were never placed
    if m.name.startswith(('mover-', 'tree-', 'person-', 'lamp-', 'train-', 'road-bench', 'road-shelter')) and not m.get('used'): bpy.data.objects.remove(m)
bpy.context.view_layer.update()
print('windows bricked up because a wall stands in front:', audit.windows(audit.solids(scene, lambda n: n.startswith('bldg-')), close=True))
size = {m: sum(len(p.vertices) - 2 for p in m.polygons) for m in {o.data for o in scene.objects}}; unique = sum(size.values())
total = sum(size[o.data] for o in scene.objects)
say('objects', len(scene.objects), 'unique triangles', unique, 'drawn', total)
bpy.ops.wm.save_as_mainfile(filepath=str(paths.OUT / 'future-city.blend'), compress=True)
if '--no-glb' not in sys.argv: bpy.ops.export_scene.gltf(filepath=str(paths.OUT / 'future-city.glb'), export_format='GLB', export_image_format='AUTO', export_yup=True, export_texcoords=True, export_extras=True); say('glb')
if '--render' in sys.argv: shots.shoot(land, paths.OUT, [a for a in sys.argv[sys.argv.index('--render') + 1:] if not a.startswith('--')])
