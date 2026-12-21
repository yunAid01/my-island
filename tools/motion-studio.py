"""Build an editable animation study from the real-time game performance.
First: node tools/motion-capture.mjs
Then: blender -b --factory-startup --python-exit-code 1 -P tools/motion-studio.py
"""
from pathlib import Path
import bpy
from math import cos, sin, tau
from random import Random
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


scene.camera = camera('Ensemble', (-.36, -16, 6.75), (-.36, 0, .88), 15.35)
camera('Yun contact', (-8.8, -2.2, .67), (-5.3, 0, .47), 3.5)
camera('Park watering', (.72, -4.2, 2.5), (-2.95, -.31, .91), 6.7)
camera('Kang greeting', (-.3, -4.5, 2.5), (1.06, 0, 1.38), 6.5)
softbox('Sun', (-5, -5, 8), (1, .83, .62), 1190, 3.6)
softbox('Sea fill', (6, -3, 4), (.73, .85, 1), 360, 6)
softbox('Rim', (1, 4, 5), (1, .85, .59), 980, 5)
scene.world = bpy.data.worlds.new('Cloud cover')
scene.world.color = (.26, .38, .50)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'

# A cut-away bank with scalloped edges. The centre stays flat at the exact
# GLB contact plane. No materials or geometry on the imported actors change.
shore = bpy.data.collections.new('Meadow and tidepool')
scene.collection.children.link(shore)
rng = Random(316)
pick = rng.uniform


def paint(name, color, grain=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    tree = mat.node_tree
    shader = tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = .78
    if grain:
        coord = tree.nodes.new('ShaderNodeTexCoord')
        noise = tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = grain
        ramp = tree.nodes.new('ShaderNodeValToRGB')
        for elem, value in zip(ramp.color_ramp.elements, (.67, 1.16)):
            elem.color = (*(v*value for v in color), 1)
        tree.links.new(coord.outputs['Object'], noise.inputs['Vector'])
        tree.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
        tree.links.new(ramp.outputs['Color'], shader.inputs['Base Color'])
        coord.location, noise.location, ramp.location = (-1030, 220), (-800, 220), (-520, 220)
    return mat


turf = paint('Pistachio grass', (.305, .548, .116), 2.1)
moss = paint('Moss edge', (.183, .417, .108), 4)
sand = paint('Shell sand', (.88, .591, .294), 3.9)
lagoon = paint('Lagoon', (.048, .506, .515), .54)
foam = paint('Foam', (.51, .876, .79))
white = paint('Petal', (1, .957, .761))
yellow = paint('Pollen', (1, .544, .036))
coral = paint('Coral', (.99, .171, .142))
leaf = paint('Wax leaf', (.064, .339, .137))
lime = paint('Young leaf', (.337, .617, .052))
fern = paint('Fern', (.117, .508, .224))


def bank(name, layers, material, hollow=False):
    points, faces, n = [], [], 112
    for j, (w, d, z) in enumerate(layers):
        for i in range(n):
            a = i*tau/n
            wobble = 1+.016*sin(6*a)+.019*sin(9*a)+.009*cos(14*a)
            points.append((-.3+w*wobble*cos(a), d*wobble*sin(a), z))
            if j:
                u, v = (j-1)*n+i, (j-1)*n+(i+1)%n
                faces.append((u, v, v+n, u+n))
    if not hollow:
        faces.append(tuple(range(len(points)-n, len(points))))
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    shore.objects.link(obj)
    data.materials.append(material)
    for poly in data.polygons:
        poly.use_smooth = len(poly.vertices) == 4


bank('Ocean', [(45, 45, -.63)], lagoon)
bank('Surf', [(9.47, 5.85, -.622), (9.12, 5.58, -.62)], foam, True)
bank('Beach', [(9.28, 5.64, -.67), (9.05, 5.48, -.45), (8.68, 5.15, -.312), (8.42, 4.95, -.3)], sand)
bank('Bank', [(8.32, 4.85, -.32), (8.24, 4.72, -.12)], moss)
bank('Lawn', [(8.3, 4.82, -.18), (8.26, 4.76, -.075), (8.12, 4.64, -.01), (7.98, 4.49, -.002)], turf)

# Linked geometry for all pebbles, flower parts, ripples and leaves.
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
source = bpy.context.object
seed = source.data
seed.materials.append(white)
for poly in seed.polygons:
    poly.use_smooth = True
bpy.data.objects.remove(source, do_unlink=True)


def piece(mat, x, y, z, w, d, h, tilt=0, az=0):
    obj = bpy.data.objects.new(mat.name, seed)
    shore.objects.link(obj)
    obj.material_slots[0].link = 'OBJECT'
    obj.material_slots[0].material = mat
    obj.location = (x, y, z)
    obj.scale = (w, d, h)
    obj.rotation_euler = (0, tilt, az)
    return obj


def flower(x, y, color, r):
    for k in range(5):
        a = tau*k/5+.26
        piece(color, x+r*cos(a), y+r*sin(a), .11+.5*r*sin(a), r, .63*r, .44*r, -.5*sin(a), a)
    piece(yellow, x, y-.017, .13, .74*r, .69*r, .66*r)
    piece(leaf, x, y, .053, .016, .016, .068)


def sprig(x, y, size):
    for k in range(5):
        a = k*tau/5
        r = pick(.65, 1.2)*size
        piece([leaf, fern, lime, fern, leaf][k], x+.5*r*cos(a), y+.5*r*sin(a),
              .54*r, .32*r, .57*r, r, .63+.12*k, a)


for x, y, r in [(-7.45, 1.17, .45), (-6.62, -1.21, .43), (-5.97, -1.98, .21),
                (-4.29, 2.37, .21), (-2.91, -3.01, .18), (.52, -3.65, .43),
                (2.14, 2.73, .32), (4.82, -2.38, .22), (6.71, .81, .45)]:
    sprig(x, y, r)
    for j in range(3):
        flower(x+pick(-.53, .52), y-pick(.19, .45), [white, coral, white][j], pick(.067, .114))

for i in range(145):
    x, y = pick(-8, 8), pick(-4.4, 4.4)
    if ((x+.3)/7.88)**2+(y/4.41)**2<1 and abs(y)>1.3:
        r = pick(.035, .12)
        piece(rng.choice([moss, lime, lime]), x, y, .002, r, .49*r, .009, az=pick(-1, 1))
for i in range(124):
    x, y = pick(-9, 9), pick(-9, 14)
    if ((x+.3)/9.55)**2+(y/5.9)**2>1:
        piece(foam, x, y, -.625, pick(.053, .39), pick(.023, .086), .011)

# The small plant is directly below the trajectory of the watering can.
for side in [-1, 1]:
    piece(leaf, -2.38+side*.077, -1.09, .102, .06, .077, .14, side*.88)
piece(lime, -2.38, -1.07, .142, .042, .073, .138)

scene.render.engine = 'CYCLES'
# A single distant skiff provides scale without standing in front of the actors.
def sail(name, points, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], [tuple(range(len(points)))])
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    shore.objects.link(obj)
    obj.modifiers.new('Sailcloth', 'SOLIDIFY').thickness = .012
    return obj


wood = paint('Mast', (.437, .201, .061))
piece(wood, -1.44, 9.22, -.027, .015, .02, .745)
piece(foam, -1.45, 9.22, -.629, 1.23, .38, .031)
sail('Hull', [(-2.3, 9.16, -.38), (-2.03, 9.16, -.615),
              (-0.96, 9.16, -.615), (-0.64, 9.16, -.38)], coral)
sail('Mainsail', [(-1.48, 9.22, .72), (-2.18, 9.23, -.30),
                  (-1.48, 9.04, -.30)], white)
sail('Jib', [(-1.38, 9.22, .49), (-1.38, 9.19, -.29), (-0.79, 9.23, -.21)], yellow)
sail('Pennant', [(-1.42, 9.22, .72), (-1.42, 9.22, .59), (-1.11, 9.23, .66)], coral)
for x, y, r in [(4.07, 10.52, .8), (4.86, 10.76, 1.03), (5.43, 10.70, .43)]:
    piece(foam, x, y, -.625, 1.25*r, .68*r, .031)
    piece(sand, x, y, -.64, 1.09*r, .61*r, .31*r)
    piece(leaf, x, y, -.59, .83*r, .56*r, r)
    piece(fern, x-.26*r, y-.24*r, -.57, .67*r, .45*r, .71*r)

scene.cycles.samples = 36
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = False
scene.render.resolution_x, scene.render.resolution_y = 2304, 1008
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '//motion.png'

# Material swaps in the GLB have a STEP scale track. Ensure each take shows
# one expression per actor at any given time, including the frame boundaries.
for frame in [0, 8, 22, 23, 36, 48]:
    scene.frame_set(frame)
    if not all(abs(n) < 1000 for actor in actors for row in actor.matrix_world for n in row):
        raise RuntimeError('Invalid transforms at frame '+str(frame))
    faces = [o for o in actors if o.name.startswith('neighbor-face_')]
    if faces and sum(abs(o.matrix_world.determinant()) > 1e-9 for o in faces) != 1:
        raise RuntimeError('Overlapping facial expressions at '+str(frame))
scene.frame_set(22)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(work / 'motion.blend'), compress=True, relative_remap=False)
scene.render.filepath = str(work / 'motion.png')
bpy.ops.render.render(write_still=True)
