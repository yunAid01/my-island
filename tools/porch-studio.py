"""Stage the four in-game greetings from .local-only/porch.glb.

node tools/motion-capture.mjs --porch
blender -b --factory-startup --python-exit-code 1 -P tools/porch-studio.py -f 26
blender -b .local-only/porch.blend -o '//garden-####' -a
"""
from math import cos, sin, tau
from pathlib import Path
from random import Random

import bpy
from mathutils import Vector

work = Path(__file__).resolve().parents[1] / '.local-only'
take = work / 'porch.glb'
if not take.exists():
    raise FileNotFoundError('Capture the porch performance before building the set')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Kkuik | Seaside garden'
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, 95
bpy.ops.import_scene.gltf(filepath=str(take))
if not any(o.animation_data for o in scene.objects):
    raise ValueError('No animated actors in the capture')

scene.render.engine = 'CYCLES'
scene.render.resolution_x, scene.render.resolution_y = 1600, 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.filepath = '//garden-####'
scene.cycles.samples = 12
scene.cycles.max_bounces = 2
scene.cycles.sample_clamp_indirect = 1.5
scene.render.use_persistent_data = True
scene.render.image_settings.compression = 15
scene.cycles.use_denoising = False
scene.cycles.use_animated_seed = False
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Seaside sky')
# Keep blue sky visible without casting a strong cyan tint on the faces.
scene.world.use_nodes = True
tree = scene.world.node_tree
path = tree.nodes.new('ShaderNodeLightPath')
sky = tree.nodes.new('ShaderNodeMixRGB')
sky.inputs[1].default_value = (.38, .52, .73, 1)
sky.inputs[2].default_value = (.23, .75, 1.32, 1)
tree.links.new(path.outputs['Is Camera Ray'], sky.inputs[0])
tree.links.new(sky.outputs[0], tree.nodes['Background'].inputs['Color'])
path.location, sky.location = (-850, 260), (-550, 260)
rng = Random(33)
pick = rng.uniform


def layer(name):
    coll = bpy.data.collections.new(name)
    scene.collection.children.link(coll)
    return coll


def obj(name, data, pos, rot=(0, 0, 0)):
    item = bpy.data.objects.new(name, data)
    group.objects.link(item)
    item.location, item.rotation_euler = pos, rot
    return item


def aim(item, target):
    item.rotation_euler = (Vector(target)-item.location).to_track_quat('-Z', 'Y').to_euler()


def camera(name, x, offset, width):
    data = bpy.data.cameras.new(name)
    lens = obj(name, data, (x+offset, -13, 3.8))
    focus = (x, 0, 1.32)
    aim(lens, focus)
    dist = (Vector(focus)-lens.location).length
    data.lens = 36*dist/width
    data.dof.use_dof = True
    data.dof.focus_distance = dist
    data.dof.aperture_fstop = 2.2
    return lens


def light(name, pos, color, power, size, kind='AREA'):
    data = bpy.data.lights.new(name, kind)
    data.energy, data.color = power, color
    if kind == 'AREA':
        data.size = size
    else:
        data.angle = size
    aim(obj(name, data, pos), (0, 0, .85))


group = layer('Photography')
scene.camera = camera('Ensemble', 0, 0, 9.38)
camera('Kang and Park', -2, 1.24, 5.82)
camera('Min and Hyoseon', 2, -1.24, 5.82)
light('Afternoon', (-6, -3, 8), (1, .85, .69), 2.9, .17, 'SUN')
light('Porch bounce', (3, -5, 4.5), (1, .92, .87), 390, 6)
light('Rim', (-.6, 3, 5), (1, .83, .53), 650, 4)


def paint(name, hex_code):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*(((hex_code >> i & 255)/255)**2.2 for i in [16, 8, 0]), 1)
    mat.roughness = .84
    return mat


cream = paint('Vanilla', 0xfff3d7)
yellow = paint('Mango', 0xffba36)
red = paint('Hibiscus', 0xf6544a)
pink = paint('Peach', 0xff9487)
aqua = paint('Sea glass', 0x47c6c0)
indigo = paint('Shaded glass', 0x425b76)
cedar = paint('Cedar', 0xad5d38)
timber = paint('Chestnut', 0x743d27)
clay = paint('Terracotta', 0xe86942)
straw = paint('Sand', 0xf4cf94)
shell = paint('Shell', 0xffdfaa)
grass = paint('Meadow', 0xa3d959)
lime = paint('Sprouts', 0xc4df43)
leaf = paint('Leaf', 0x6cc748)
fir = paint('Foliage', 0x2d9b67)
moss = paint('Edge', 0x81c751)
water = paint('Sea', 0x42c9da)
foam = paint('Foam', 0xadf8ee)


# Linked seeds keep hundreds of petals, leaves and shingles editable.
def seed():
    base = bpy.context.object
    data = base.data
    data.materials.append(cream)
    for face in data.polygons:
        face.use_smooth = True
    bpy.data.objects.remove(base, do_unlink=True)
    return data


bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
bud = seed()
bpy.ops.mesh.primitive_cube_add(size=2)
bevel = bpy.context.object.modifiers.new('Eased edges', 'BEVEL')
bevel.width, bevel.segments, bevel.harden_normals = .097, 3, True
bpy.ops.object.modifier_apply(modifier=bevel.name)
block = seed()
bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=1, depth=2)
pole = seed()


def place(mesh, mat, x, y, z, w, d, h, pitch=0, roll=0, yaw=0):
    item = obj(mat.name, mesh, (x, y, z), (pitch, roll, yaw))
    item.material_slots[0].link = 'OBJECT'
    item.material_slots[0].material = mat
    item.scale = (w, d, h)
    return item


def stem(mat, a, b, r):
    u, v = Vector(a), Vector(b)
    stick = place(pole, mat, *((u+v)*.5), r, r, (v-u).length*.5)
    stick.rotation_euler = (v-u).to_track_quat('Z', 'Y').to_euler()


def flower(x, y, z, col, radius):
    stem(fir, (x, y, z-.19), (x, y, z), .014)
    for k in range(5):
        a = tau*(k+.22)/5
        r = radius
        place(bud, col, x+r*cos(a), y+.68*r*sin(a), z+.72*r*sin(a),
              r, .64*r, .42*r, .79, 0, a)
    place(bud, yellow, x, y-.03, z+.012, .73*r, .63*r, .74*r)


group = layer('Path and wildflowers')
place(block, grass, 0, -3, -.33, 14, 7.1, .3)
place(block, straw, 0, .04, -.086, 10, 1.24, .085)
for side in [-1, 1]:
    for i in range(24):
        x = -6+.54*i
        y = side*(1.24+.15*sin(x*2))
        place(bud, grass, x, y, -.052, .6, .28, .072)
        place(bud, shell, x, y*.68, .001, pick(.05, .17), .049, .006, yaw=pick(-.4, .4))
        if i % 4 == 0:
            continue
        for k in range(4):
            a = k*tau/4
            place(bud, rng.choice([moss, leaf, lime]), x+.09*cos(a), y+.08*sin(a),
                  .075, .06, .043, pick(.09, .19), 0, .77, a)
        if side > 0 or abs(x) > 3.6 or abs(x) < .6:
            flower(x, y, .21, rng.choice([cream, cream, yellow, pink]), pick(.045, .089))
for i in range(135):
    x, y = pick(-6, 6), pick(-6, -1.5)
    place(bud, rng.choice([grass, moss, lime]), x, y, -.024, .2, .13, .01)
    if i % 10 == 0:
        flower(x, y, .13, rng.choice([cream, pink]), .073)
for x in [-4.55, -3.98, 4.03, 4.62]:
    for k in range(12):
        a = k*tau/12
        place(bud, rng.choice([leaf, fir, moss]), x+.31*cos(a), -2.41+.28*sin(a),
              .31, .22, .12, pick(.35, .67), 0, .7, a)
    for k in range(4):
        flower(x+pick(-.36, .36), -2.58+pick(-.24, .24), pick(.4, .79),
               rng.choice([cream, yellow, red]), .115)

group = layer('Garden fence')
for z in [.2, .55]:
    place(block, cedar, -1, 2.43, z, 5.47, .061, .068)
for k in range(28):
    x = -6+k*.37
    place(block, cream, x, 2.36, .33, .13, .058, .38)
    place(block, cream, x, 2.36, .69, .095, .057, .095, roll=.785)
    place(bud, cedar, x, 2.30, .56, .023, .012, .023)
    if abs(x) > 2.2 or abs(x) < .67:
        place(bud, rng.choice([fir, leaf]), x, 2.06, .11, .48, .32, pick(.3, .68))
        flower(x, 1.81, .43, rng.choice([cream, pink, yellow]), .087)

group = layer('Orange tree')
stem(timber, (-5, 3, -.1), (-4.7, 3.2, 2.27), .29)
for x, z in [(-5.5, 2), (-4.34, 2.41), (-3.81, 2.95), (-4.6, 3.45), (-5.8, 3.6)]:
    stem(cedar, (-4.9, 3, 1.18), (x, 3, z), .15)
    for k in range(7):
        a = tau*k/7
        place(bud, [fir, leaf, moss][k % 3], x+.54*cos(a), pick(2.6, 3.43),
              z+.41*sin(a), .84, .88, .73)
    place(bud, yellow, x, 1.98, z-.32, .186, .182, .184)
    place(bud, fir, x+.05, 1.97, z-.14, .112, .047, .053, roll=.43)

group = layer('Cottage')
place(block, cream, 5.74, 4.1, 1.62, 2.65, 1.42, 1.68)
for z in [.23, 2.56]:
    place(block, cedar, 5.64, 2.68, z, 2.62, .09, .079)
for x in [3.21, 5.26, 7.48]:
    place(block, timber, x, 2.64, 1.28, .08, .083, 1.34)
for x in [4.25, 6.37]:
    place(block, aqua, x, 2.61, 1.55, .76, .11, .72)
    place(block, indigo, x, 2.5, 1.55, .665, .037, .623)
    place(block, cream, x, 2.43, 1.55, .047, .04, .66)
    place(block, cream, x, 2.43, 1.55, .66, .04, .044)
    place(block, cedar, x, 2.41, .82, .89, .26, .073)
    place(block, clay, x, 2.39, .99, .73, .197, .153)
    for k in range(8):
        xx = x-.6+k*.17
        place(bud, fir, xx, 2.39, 1.14, .18, .18, .15)
        flower(xx, 2.27, pick(1.2, 1.41), rng.choice([pink, yellow, cream]), .082)
for k in range(6):
    for i in range(16):
        x = 2.91+i*.38
        place(block, clay if (i+k) % 3 else red, x, 2.22+.37*k, 2.77+.26*k,
              .201, .32, .105, pitch=.55)
        if k == 0:
            place(bud, cream, x, 2.08, 2.56, .219, .183, .152)

group = layer('Tide and islands')
place(block, water, 0, 27, -.47, 49, 24, .18)
for k in range(138):
    x, y = pick(-14, 14), pick(4, 26)
    place(bud, foam, x, y, -.28, pick(.12, .73), .078, .021)
for x, y, height in [(-8, 16, 2.4), (-6, 16, 1.34), (4.2, 18, 1.38), (6, 20, 2)]:
    place(bud, foam, x, y, -.29, 3.41, 1.54, .19)
    place(bud, straw, x, y, -.26, 3.03, 1.42, .43)
    place(bud, fir, x, y, -.21, 2.68, 1.29, height)

for x, z in [(-4.2, 1.83), (3.9, 2.47)]:
    for dx, h in [(-1.1, .28), (-.46, .56), (.16, .76), (.89, .48), (1.45, .22)]:
        place(bud, cream, x+dx, 24, z, .73, .53, h).visible_shadow = False

group = layer('Festival bunting')
for i in range(14):
    x = -4.61+i*.59
    z = 3.46+.04*x*x
    if i:
        stem(timber, prev, (x, 3.07, z), .014)
    prev = (x, 3.07, z)
    mesh = bpy.data.meshes.new('Cotton pennant')
    mesh.from_pydata([(-.216, 0, 0), (0, -.07, -.43), (.216, 0, 0)], [], [(0, 1, 2)])
    mesh.materials.append([red, yellow, cream, aqua][i % 4])
    pennant = obj('Bunting', mesh, prev, (0, -.08*x, 0))
    pennant.modifiers.new('Cloth', 'SOLIDIFY').thickness = .012

# The GLB switches faces using stepped scale curves. Catch both a missing
# mouth and two expressions rendered on top of one another before saving.
cast = [o for o in scene.objects if o.name.startswith(('Kang_', 'Park_', 'Min_', 'Hyoseon_'))]
if len(cast) != 4:
    raise ValueError('Expected four residents')
faces = [[o for o in actor.children_recursive if o.name.startswith('neighbor-face_')] for actor in cast]
for frame in range(scene.frame_end + 1):
    scene.frame_set(frame)
    for actor, variants in zip(cast, faces):
        if sum(abs(o.matrix_world.determinant()) > 1e-8 for o in variants) != 1:
            raise ValueError(f'Check {actor.name} expression at frame {frame}')
for frame, label in [(0, 'Hello'), (15, 'Listening'), (23, 'Curtsey'), (48, 'Next line'),
                     (68, 'Dreaming'), (79, 'Candle out'), (95, 'Settle')]:
    scene.timeline_markers.new(label, frame=frame)
scene.frame_set(26)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(work/'porch.blend'), compress=True, relative_remap=False)
