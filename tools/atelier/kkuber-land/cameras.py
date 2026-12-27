"""Cycles stills used to judge the park against the film."""
import math
import bpy
from mathutils import Vector
import form                                        # noqa: F401
from shapes import material

VIEWS = {   # name: eye (x, y, metres above ground there), target, lens
    'island': ((-900, -1000, 520), (100, -40, 0), 32),
    'island-north': ((700, 900, 460), (60, 20, 0), 32),
    'timber': ((-30, -300, 62), (55, -400, 14), 24),
    'timber-top': ((95, -345, 62), (28, -398, 10), 24),
    'timber-side': ((-20, -330, 8), (30, -400, 20), 22),
}


def shoot(land, out, only=None, size=(960, 540), samples=14):
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.use_denoising = 'CYCLES', samples, True
    s.cycles.max_bounces = 3
    s.render.resolution_x, s.render.resolution_y = size
    s.render.use_persistent_data = True
    s.view_settings.view_transform, s.view_settings.look = 'AgX', 'AgX - Medium High Contrast'
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy, sun.data.angle, sun.data.color = 4.6, .02, (1, .93, .82)
    sun.rotation_euler = (math.radians(46), 0, math.radians(40)); s.collection.objects.link(sun)
    s.world = bpy.data.worlds.new('sky'); s.world.use_nodes = True
    back = s.world.node_tree.nodes['Background']; back.inputs[0].default_value, back.inputs[1].default_value = (.45, .68, .95, 1), .8
    sea = bpy.data.meshes.new('sea'); sea.from_pydata([(-6e3, -6e3, land.sea), (6e3, -6e3, land.sea), (6e3, 6e3, land.sea), (-6e3, 6e3, land.sea)], [], [(0, 1, 2, 3)])
    sea.materials.append(material('sea')); s.collection.objects.link(bpy.data.objects.new('sea', sea))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
    cam.data.clip_end = 5000
    for name in only or VIEWS:
        eye, aim, lens = VIEWS[name]
        a = Vector((eye[0], eye[1], land.at(*eye[:2]) + eye[2])); b = Vector((aim[0], aim[1], land.at(*aim[:2]) + aim[2]))
        cam.location, cam.rotation_euler, cam.data.lens = a, (b - a).to_track_quat('-Z', 'Y').to_euler(), lens
        s.render.filepath = str(out / f'{name}.png')
        bpy.ops.render.render(write_still=True)
