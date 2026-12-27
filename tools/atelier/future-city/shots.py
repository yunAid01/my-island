"""Cycles stills used to judge the model by eye. Heights in VIEWS are above the sea."""
import math
import bpy
from mathutils import Vector
from shapes import material

VIEWS = {
    'ball': ((-150, 200, 40), (-55, 295, 7), 30), 'lane': ((232.2, -262, 8.4), (231.6, -300, 8.2), 30), 'terrace': ((560.5, -625, 24), (574, -520, 15), 26), 'plat': ((-6.6, -78, 17.0), (-3, -20, 16.7), 24),
    'sports': ((-330, 160, 95), (-130, 320, 5), 28), 'village': ((420, -640, 95), (600, -440, 12), 30), 'square': ((112, -62, 13), (30, -18, 9), 24), 'street': ((-14, -30, 17.0), (-9, 10, 16.6), 24), 'tunnel': ((330, 40, 30), (440, -30, 8), 28), 'harbour': ((-640, -170, 50), (-440, -50, 5), 28), 'park': ((170, -90, 45), (240, -190, 6), 28),
    'cafe': ((232, -272, 9.2), (232, -340, 8.6), 22), 'cafe-air': ((350, -200, 70), (225, -330, 8), 30), 'towers': ((20, -330, 90), (170, -150, 40), 30), 'homes': ((90, 230, 90), (240, 440, 20), 30), 'row': ((330, -300, 60), (200, -430, 20), 28), 'quartet': ((430, -640, 120), (290, -490, 25), 30),
    'film-road': ((-215, 26, 21), (60, 150, 14), 27), 'film-bridge': ((-120, 84, 24), (10, 150, 10), 24), 'film-pair': ((-20, 330, 62), (0, 60, 26), 26), 'film-roofs': ((-190, -40, 72), (30, 70, 20), 28),
    'film-south': ((-35, -260, 80), (0, 20, 18), 30), 'film-tower': ((-430, -250, 90), (-230, 170, 40), 34), 'culture': ((-140, 20, 45), (-225, 140, 12), 26), 'mart': ((330, 260, 95), (200, 80, 10), 30),
    'station-south': ((60, -300, 62), (-8, -40, 18), 32), 'station-north': ((-70, 190, 40), (0, 60, 18), 28), 'platform': ((-9.5, -20, 17.1), (-5, 80, 17.5), 20), 'yard': ((-160, -560, 70), (-10, -300, 12), 30), 'portal': ((-240, 470, 40), (-300, 590, 14), 34),
    'island': ((-900, -1050, 620), (60, -20, 0), 30), 'north': ((560, 1100, 520), (40, 60, 0), 30), 'top': ((90, -40, 2300), (90, -39, 0), 46),
}


def shoot(land, out, only=None, size=(960, 540), samples=14, views=VIEWS):
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.use_denoising = 'CYCLES', samples, True
    s.cycles.max_bounces = 5
    s.render.resolution_x, s.render.resolution_y = size
    s.view_settings.view_transform, s.view_settings.look = 'Standard', 'None'; s.view_settings.exposure = -.12
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy, sun.data.angle, sun.data.color = 3.0, .02, (1, .80, .56)
    sun.rotation_euler = (math.radians(50), 0, math.radians(-38)); s.collection.objects.link(sun)
    s.world = bpy.data.worlds.new('sky'); s.world.use_nodes = True
    back = s.world.node_tree.nodes['Background']; back.inputs[0].default_value = (.62, .74, .84, 1); back.inputs[1].default_value = .8
    sea = bpy.data.meshes.new('sea'); sea.from_pydata([(-9e3, -9e3, 0), (9e3, -9e3, 0), (9e3, 9e3, 0), (-9e3, 9e3, 0)], [], [(0, 1, 2, 3)])
    sea.materials.append(material('sea')); s.collection.objects.link(bpy.data.objects.new('sea', sea))
    for m in bpy.data.materials:                        # lights glow a little by day too
        if m.name.startswith('glow') and m.use_nodes: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = b.inputs['Base Color'].default_value, 1.5
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
    cam.data.clip_end = 6000
    for name, (eye, aim, lens) in views.items():
        if only and name not in only: continue
        a, b = Vector(eye), Vector(aim)
        cam.location, cam.rotation_euler, cam.data.lens = a, (b - a).to_track_quat('-Z', 'Y').to_euler(), lens
        s.render.filepath = str(out / f'{name}.png'); bpy.ops.render.render(write_still=True)
