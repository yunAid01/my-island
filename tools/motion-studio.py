"""Build an editable animation study from the real-time game performance.
First: node tools/motion-capture.mjs
Then: blender -b --factory-startup --python-exit-code 1 -P tools/motion-studio.py
"""
from pathlib import Path
import bpy
from mathutils import Vector

work = Path(__file__).resolve().parents[1] / '.local-only'
take = work / 'motion.glb'
if not take.is_file():
    raise FileNotFoundError('Run node tools/motion-capture.mjs before Blender')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Kkuik • Performance study'
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, 48
bpy.ops.import_scene.gltf(filepath=str(take))
actors = [o for o in scene.objects if o.animation_data]
if not actors:
    raise RuntimeError('No animated pivots imported')
for label, frame in [('Walk', 0), ('Greeting', 9), ('Brace', 15), ('Water hits soil', 22),
                     ('Recoil', 23), ('Recover', 33), ('Settle', 40)]:
    scene.timeline_markers.new(label, frame=frame)

# glTF Y up / +Z forward is +Z up / -Y forward after import.
def look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def camera(name, pos, target, width):
    data = bpy.data.cameras.new(name)
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = pos
    data.type, data.ortho_scale = 'ORTHO', width
    look_at(obj, target)
    return obj


def softbox(name, pos, color, power, size):
    data = bpy.data.lights.new(name, 'AREA')
    data.color, data.energy, data.size = color, power, size
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = pos
    look_at(obj, (0, 0, .8))


scene.camera = camera('Ensemble', (0, -15, 4.1), (0, 0, 1.1), 13.4)
camera('Yun contact', (-8.8, -2.2, .67), (-5.3, 0, .47), 4.9)
camera('Park watering', (.72, -4.2, 2.5), (-2.95, -.31, .91), 7.6)
camera('Neighbor and puppy', (-.3, -4.5, 2.5), (1.06, 0, 1.38), 7.1)
softbox('Sun', (-4, -6, 7), (1, .845, .7), 1400, 5)
softbox('Sea fill', (5, -3, 4), (.70, .85, 1), 690, 6)
softbox('Rim', (0, 3, 5), (1, .83, .62), 1280, 5)
scene.world = bpy.data.worlds.new('Cloud cover')
scene.world.color = (.41, .48, .52)
bpy.ops.mesh.primitive_plane_add(size=50, location=(0, 0, -.004))
floor = bpy.context.object
floor.name = 'Contact plane'
mat = bpy.data.materials.new('Warm plaster')
mat.diffuse_color = (.80, .72, .58, 1)
floor.data.materials.append(mat)

scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 2304, 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(work / 'motion.png')
# Check the imported transforms at contact, recoil and recovery before saving.
for frame in [0, 8, 22, 23, 36, 48]:
    scene.frame_set(frame)
    if not all(abs(n) < 1000 for actor in actors for row in actor.matrix_world for n in row):
        raise RuntimeError('Invalid transforms at frame '+str(frame))
scene.frame_set(23)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(work / 'motion.blend'), compress=True)
bpy.ops.render.render(write_still=True)
