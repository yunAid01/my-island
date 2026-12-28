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
    'steel': ((20, 60, 34), (-75, -30, 8), 24),
    'steel-side': ((-90, -130, 30), (-75, -30, 12), 26),
    'wheel': ((-150, -190, 34), (-184, -79, 20), 26),
    'carousel': ((-192, -218, 9), (-214, -196, 4), 26),
    'rose': ((-420, -281, 62), (-318, -281, 0), 26),
    'rose-low': ((-318, -255, 5), (-256, -281, 4), 24),
    'season': ((-262, -281, 58), (-120, -282, 4), 26),
    'stage': ((-172, -283, 7), (-92, -283, 7), 26),
    'row': ((-176, -330, 6), (-215, -351, 5), 24),
    'street': ((262, 262, 52), (110, 90, 4), 26),
    'street-air': ((205, 180, 48), (85, 70, 6), 24),
    'street-low': ((150, 152, 4), (100, 78, 10), 20),
    'alpine': ((186, -262, 7), (204, -318, 6), 20),
    'alpine-air': ((90, -290, 45), (215, -330, 6), 26),
    'sleds': ((190, -470, 60), (300, -420, 10), 24),
    'zoo': ((195, -290, 55), (250, -215, 0), 24),
    'zoo-low': ((205, -222, 6), (255, -219, 5), 22),
    'valley': ((420, -420, 60), (380, -260, 0), 24),
    'valley-low': ((330, -262, 4), (352, -222, 2), 26),
    'safari': ((600, -420, 70), (580, -270, 0), 24),
    'animals': ((560, -285, 5), (560, -250, 2), 30),
    'panda': ((10, -110, 24), (70, -55, 4), 28),
    'magic': ((-190, -190, 40), (-250, -105, 2), 24),
    'magic-low': ((-233, -143, 2), (-240, -95, 4), 20),
    'ship': ((-190, 118, 14), (-237, 112, 9), 26),
    'crown': ((40, -40, 12), (14, -66, 4), 24),
    'flume': ((-270, -40, 30), (-350, 12, 6), 24),
    'fable': ((-140, -40, 45), (-205, 15, 2), 24),
    'fable-low': ((-176, 4, 2), (-215, -18, 4), 20),
    'fair': ((150, -230, 40), (80, -290, 3), 24),
    'space': ((40, -160, 30), (100, -200, 3), 24),
    'water': ((30, 330, 60), (-90, 440, 0), 24),
    'water-hall': ((-60, 440, 18), (-50, 500, 8), 22),
    'cable': ((60, -60, 30), (-20, -50, 14), 22),
    'hill': ((-40, 100, 45), (-110, 190, 0), 24),
    'pier': ((560, 150, 45), (380, 225, 10), 24),
    'walk-palace': ((139, 150, 2), (152, 128, 5), 20),
    'walk-street': ((128, 113, 2), (112, 128, 5), 18),
    'walk-shops': ((134, 100, 2.2), (142, 96, 4), 18),
    'walk-castle': ((104, 66, 2), (84, 88, 6), 18),
    'walk-castle-east': ((122, 88, 2), (106, 100, 5), 18),
    'walk-market': ((112, 74, 2), (124, 74, 4), 18),
    'walk-venice': ((144, 158, 2), (134, 172, 5), 18),
    'walk-station': ((58, 38, 2), (42, 18, 6), 20),
    'walk-red-hall': ((30, 32, 2), (12, 48, 4), 18),
    'walk-alpine': ((190, -316, 2), (206, -326, 5), 18),
    'walk-alpine-north': ((197, -284, 2), (206, -296, 5), 18),
    'walk-bakery': ((176, -266, 2), (188, -278, 4), 18),
    'walk-lodges': ((186, -372, 2.2), (166, -366, 3), 18),
    'walk-row': ((-164, -334, 2.2), (-206, -347, 4), 18),
    'walk-fable': ((-202, -2, 2), (-218, -12, 4), 18),
    'walk-zoo': ((192, -200, 2.2), (206, -184, 3), 20),
    'walk-magic': ((-250, -76, 2.2), (-270, -66, 3), 18),
    'walk-carnival': ((92, -290, 2.2), (72, -302, 6), 20),
    'walk-huts': ((190, -246, 2.2), (187, -237, 2), 22),
    'walk-panda': ((34, -84, 3), (56, -62, 4), 22),
    'walk-grill': ((-150, -246, 2.2), (-146, -231, 3), 20),
    'walk-gate': ((196, 162, 2), (214, 176, 5), 18),
    'walk-gate-out': ((236, 184, 2.2), (214, 172, 6), 18),
    'gate': ((268, 210, 8), (212, 172, 8), 24),
}


def shoot(land, out, only=None, size=(960, 540), samples=14):
    s = bpy.context.scene
    s.render.engine, s.cycles.samples, s.cycles.use_denoising = 'CYCLES', samples, True
    s.cycles.max_bounces = 3
    s.render.resolution_x, s.render.resolution_y = size
    s.render.use_persistent_data = True
    s.view_settings.view_transform, s.view_settings.look = 'Standard', 'None'
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy, sun.data.angle, sun.data.color = 2.3, .03, (1, .93, .81)
    sun.rotation_euler = (math.radians(46), 0, math.radians(40)); s.collection.objects.link(sun)
    s.world = bpy.data.worlds.new('sky'); s.world.use_nodes = True
    back = s.world.node_tree.nodes['Background']; back.inputs[0].default_value, back.inputs[1].default_value = (.62, .84, 1, 1), .85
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
