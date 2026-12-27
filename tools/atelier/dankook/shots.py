"""Cycles stills used to judge the model by eye."""
import math
import bpy
from mathutils import Vector
from shapes import material

VIEWS = {   # name: eye (x, y, metres above ground), target, lens
    'island': ((-760, 1010, 430), (-10, 0, 0), 32),
    'harbour': ((-470, 560, 26), (-200, 300, 24), 28),
    'overview': ((-330, 640, 250), (-20, 60, 0), 34),
    'gate': ((-246, 396, 3), (-150, 292, 9), 30),
    'main-hall': ((-108, 174, 2.2), (-137, 204, 11), 17),
    'library': ((40, 170, 34), (-72, 135, 8), 30),
    'insangsa': ((-60, 330, 26), (80, 250, 6), 28),
    'bears': ((60.6, 8.4, 1.6), (68, -.4, 4.1), 30),
    'bear-close': ((61.2, 2.9, 3), (66.3, -2.5, 4.5), 45),
    'bear-side': ((73, 3.2, 5.4), (66.1, -3, 3.6), 30),
    'main-front': ((-196, 262, 20), (-151, 215, 8), 26),
    'yard': ((-62, 34, 14), (-108, -28, 3), 24),
    'student-air': ((-70, 128, 42), (15, 45, 8), 30),
    'insangsa-air': ((-60, 262, 52), (70, 256, 8), 28),
    'plaza': ((130, -14, 34), (10, 20, 4), 26),
    'stream': ((-212, 188, 4), (-100, 76, 8), 28),
    'student': ((-50, 120, 22), (15, 45, 8), 28),
    'arts': ((95, -10, 16), (165, -55, 8), 26),
    'field': ((560, 190, 60), (380, 70, 0), 28),
    'beartopia': ((180, 130, 26), (220, 48, 0), 28),
    'pond': ((196, 96, 6), (216, 132, 4), 24),
    'stream-mid': ((-124, 100, 3), (-90, 67, 4), 24),
    'east-side': ((-330, 100, 60), (-170, 80, 5), 28),
}


def shoot(land, out, only=None, size=(1280, 720), samples=24):
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.use_denoising = 'CYCLES', samples, True
    s.cycles.max_bounces = 3
    s.render.resolution_x, s.render.resolution_y = size
    s.view_settings.view_transform, s.view_settings.look = 'AgX', 'AgX - Base Contrast'
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy, sun.data.angle, sun.data.color = 4.2, .02, (1, .92, .8)
    sun.rotation_euler = (math.radians(50), 0, math.radians(-38))
    s.collection.objects.link(sun)
    s.world = bpy.data.worlds.new('sky'); s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (.42, .66, .95, 1)
    s.world.node_tree.nodes['Background'].inputs[1].default_value = .75
    sea = bpy.data.meshes.new('sea'); sea.from_pydata([(-6e3, -6e3, land.sea), (6e3, -6e3, land.sea), (6e3, 6e3, land.sea), (-6e3, 6e3, land.sea)], [], [(0, 1, 2, 3)])
    sea.materials.append(material('sea')); s.collection.objects.link(bpy.data.objects.new('sea', sea))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
    cam.data.clip_end = 4000
    for name, (eye, aim, lens) in VIEWS.items():
        if only and name not in only: continue
        a = Vector((eye[0], eye[1], land.at(*eye[:2]) + eye[2])); b = Vector((aim[0], aim[1], land.at(*aim[:2]) + aim[2]))
        cam.location, cam.rotation_euler, cam.data.lens = a, (b - a).to_track_quat('-Z', 'Y').to_euler(), lens
        s.render.filepath = str(out / f'{name}.png')
        bpy.ops.render.render(write_still=True)
