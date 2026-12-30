"""blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/bag-studio.py
Also runs with python and the official bpy 4.5 package.
"""
from pathlib import Path
from math import sin, cos, tau, pi, sqrt
from base64 import b64encode
import bpy
from mathutils import Vector as V

root = Path(__file__).resolve().parents[1]
preview = root / '.local-only' / 'bag-atlas.webp'
preview.parent.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Winter harvest'
render = scene.render
render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
# Use direct sampling on Blender builds without OpenImageDenoise.
scene.cycles.samples = 64
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 4
render.film_transparent = True
render.resolution_x, render.resolution_y = 864, 144
render.resolution_percentage = 100
render.image_settings.file_format = 'WEBP'
render.image_settings.color_mode = 'RGBA'
render.image_settings.quality = 95
render.filepath = str(preview)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = -.43
scene.world = bpy.data.worlds.new('Open sky')
scene.world.color = (.42, .48, .62)
bpy.ops.object.camera_add(location=(0, 0, 15))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 12


def softbox(x, y, z, power, size, color):
    bpy.ops.object.light_add(type='AREA', location=(x, y, z))
    lamp = bpy.context.object
    lamp.rotation_euler = V((-x, -y, -z)).to_track_quat('-Z', 'Y').to_euler()
    lamp.data.shape = 'DISK'
    lamp.data.size, lamp.data.energy, lamp.data.color = size, power, color


softbox(-9, 12, 14, 4900, 9, (1, .89, .73))
softbox(10, 6, -7, 4100, 7, (1, .8, .53))
softbox(6, -5, 11, 1050, 9, (.8, .92, 1))


def paint(name, code, rough=.4, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF').inputs
    bsdf['Base Color'].default_value = (*[(v/255)**2.2 for v in bytes.fromhex(code)], 1)
    bsdf['Roughness'].default_value = rough
    bsdf['Metallic'].default_value = metal
    return m


leaf = paint('Orchard green', '4eaa29')
lime = paint('Leaf tips', '94cf33')
pine = paint('Under leaf', '276c2e')
cream = paint('Glints', 'fff4db', .22)
gold = paint('Honey gold', 'ffb619', .29, .55)
light_gold = paint('Raised gold', 'ffe276', .24, .43)
amber = paint('Struck gold', 'd97a04', .38, .46)
ink = paint('Cocoa', '310f1b', .32)


def node(parent, pos=(0, 0, 0), data=None, name='Detail'):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.parent, obj.location = parent, pos
    return obj


def loft(parent, mat, rings):
    n = len(rings[0])
    pts = [v for row in rings for v in row]
    sides = []
    for j in range(len(rings)-1):
        for k in range(n):
            i, r = j*n+k, j*n+(k+1) % n
            sides.append((i, r, r+n, i+n))
    sides += [tuple(reversed(range(n))), tuple(range(len(pts)-n, len(pts)))]
    geo = bpy.data.meshes.new(mat.name)
    geo.from_pydata(pts, [], sides)
    geo.materials.append(mat)
    for f in geo.polygons:
        f.use_smooth = True
    return node(parent, data=geo, name=mat.name)


def turned(parent, mat, levels, ribs=0, depth=0, sides=64):
    rows = []
    for y, radius in levels:
        row = []
        for k in range(sides):
            a = k*tau/sides
            r = radius*(1-depth*((1+cos(ribs*a+.24*y))*.5)**2)
            row.append((r*sin(a), y, r*cos(a)))
        rows.append(row)
    obj = loft(parent, mat, rows)
    sub = obj.modifiers.new('Round shoulders', 'SUBSURF')
    sub.levels = sub.render_levels = 2
    return obj


def cord(parent, mat, points, width, loop=False, radii=None):
    data = bpy.data.curves.new('Fillet', 'CURVE')
    data.dimensions, data.resolution_u = '3D', 6
    data.bevel_depth, data.bevel_resolution, data.use_fill_caps = width, 3, True
    line = data.splines.new('BEZIER')
    line.bezier_points.add(len(points)-1)
    line.use_cyclic_u = loop
    for i, (b, pt) in enumerate(zip(line.bezier_points, points)):
        b.co = pt
        b.handle_left_type = b.handle_right_type = 'AUTO'
        if radii:
            b.radius = radii[i]
    data.materials.append(mat)
    return node(parent, data=data, name=mat.name)


bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20)
template = bpy.context.object
unit = template.data
for face in unit.polygons:
    face.use_smooth = True
unit.materials.append(cream)
bpy.data.objects.remove(template, do_unlink=True)


def oval(parent, mat, pos, x, y=None, z=None, angle=0):
    obj = node(parent, pos, unit, mat.name)
    obj.scale = x, y or x, z or x
    obj.rotation_euler.z = angle
    obj.material_slots[0].link = 'OBJECT'
    obj.material_slots[0].material = mat
    return obj


def blade(parent, pos, angle, length, width, mat, tilt=0, bend=0, lobes=0):
    pivot = node(parent, pos)
    pivot.rotation_euler = (tilt, 0, angle)
    rows, vein = [], []
    for j in range(25):
        u = j/24
        w = width*(.015+sin(pi*u)**.74*(.78+.44*u))
        if lobes:
            w *= 1-.37*sin(lobes*pi*u)**6
        mid = V((bend*u*u, length*u, length*(.19*sin(u*pi)-.17*u*u)))
        rows.append([mid+V((w*sin(a), 0, .022*cos(a)-.3*w*sin(a)**2))
                     for a in (i*tau/12 for i in range(12))])
        if j % 4 == 0:
            vein.append(mid+V((0, 0, .022)))
    loft(pivot, mat, rows)
    cord(pivot, lime if mat != lime else leaf, vein, .013, radii=[1, 1, 1, .9, .7, .4, .01])


def timber(p):
    bark = paint('Chestnut bark', '8c4325', .64)
    bark_hi = paint('Fresh bark', 'bd6632', .52)
    cut = paint('End grain', 'ffcb7b')
    grain = paint('Growth rings', 'bd6627')
    twine = paint('Linen', 'ffe2a0', .72)
    p.rotation_euler = (0, -.94, .5)
    centers = [(sin(a)*.318, cos(a)*.318) for a in (0, tau/3, -tau/3)]
    for j, (x, y) in enumerate(centers):
        log = node(p, (x, y, (0, -.081, .046)[j]))
        rings = []
        for z, r in [(-.79, .22), (-.77, .254), (-.74, .27), (.729, .27), (.77, .258), (.785, .231)]:
            row = []
            for k in range(64):
                a = k*tau/64
                rr = r*(1+.025*cos(9*a+j)+.013*sin(14*a+z))
                row.append((rr*cos(a), rr*sin(a), z))
            rings.append(row)
        loft(log, bark if j != 1 else bark_hi, rings)
        for k in range(8):
            a = k*tau/8+j*.37
            cord(log, bark_hi if j != 1 else bark,
                 [(.269*cos(a+t*.115), .269*sin(a+t*.115), t) for t in (-.69, 0, .68)],
                 .014, radii=[.01, 1, .08])
        oval(log, cut, (0, 0, .785), .226, .224, .017)
        spiral = []
        for i in range(32):
            a, r = i*.48+j, .014+.0053*i
            spiral.append((r*cos(a), r*sin(a)*.96, .785+.017*sqrt(1-(r/.226)**2)))
        cord(log, grain, spiral, .011)
        cord(log, grain, [(.06, -.12, .799), (.103, -.149, .796), (.102, -.201, .79)], .012,
             radii=[.05, .7, 1])
    for z in (-.075, .016, .107):
        rope = []
        for j, (x, y) in enumerate(centers):
            for a in (tau*j/3+d*pi/6 for d in (-2, -1, 0, 1, 2)):
                rope.append((x+.301*sin(a), y+.301*cos(a), z))
        cord(p, twine, rope, .046, True)
    knot = node(p, (.457, .17, .02))
    oval(knot, twine, (0, 0, 0), .105, .086, .094)
    for s in (-1, 1):
        cord(knot, twine, [(0, 0, 0), (.073, -.083, s*.143), (.079, .012, s*.23),
                           (.026, .061, s*.132), (0, 0, 0)], .027)


def worm(p):
    pink = paint('Berry', 'f75984', .34)
    band = paint('Guava', 'ff9792', .39)
    cheek = paint('Warm cheeks', 'ef355d')
    # One continuous tube follows the curl. Annuli compress toward the tail.
    path = [(-.411, .421), (-.492, .178), (-.576, -.067), (-.49, -.369),
            (-.228, -.551), (.135, -.561), (.466, -.444), (.62, -.209),
            (.594, .024), (.42, .17), (.239, .159), (.138, .042), (.158, -.072)]
    controls = [V(v) for v in [path[0], *path, path[-1]]]
    rings = []
    for i in range(12*(len(path)-1)+1):
        j = min(i//12, len(path)-2)
        t = i/12-j
        a, b, c, d = controls[j:j+4]
        u, v, w = c-a, 2*a-5*b+4*c-d, -a+3*b-3*c+d
        mid = b+.5*t*(u+t*(v+t*w))
        normal = (u+2*v*t+3*w*t*t).normalized()
        q = i/(12*(len(path)-1))
        r = (.221-.15*q**2.4)*(1-.074*cos(pi*i/12)**8)
        if j == 1:
            r *= 1+.067*sin(pi*t)
        rings.append([(mid.x-normal.y*r*cos(h), mid.y+normal.x*r*cos(h), r*sin(h))
                      for h in (tau*k/32 for k in range(32))])
    tube = loft(p, pink, rings)
    tube.data.materials.append(band)
    for f in tube.data.polygons:
        if 12 <= f.index//32 < 24:
            f.material_index = 1
    oval(p, pink, (*path[-1], 0), .066)
    head = node(p, (-.392, .421, 0))
    head.rotation_euler.z = -.155
    oval(head, pink, (0, 0, 0), .354, .319, .31)
    for s in (-1, 1):
        oval(head, ink, (.139*s, .032, .285), .043, .065, .029)
        oval(head, cream, (.139*s-.009, .052, .309), .013)
        oval(head, cheek, (.2*s, -.047, .254), .055, .031, .021)
    cord(head, ink, [(-.065, -.038, .307), (0, -.084, .302), (.065, -.038, .307)], .016,
         radii=[.75, 1, .75])
    oval(head, cream, (-.093, .211, .214), .068, .023, .016, .51)


def carrot(p):
    orange = paint('Mandarin', 'ff6711')
    line = paint('Root creases', 'ba4211')
    p.rotation_euler = (.14, 0, -.727)
    levels = [(-1.134, .014), (-1.08, .08), (-.839, .158), (-.458, .262),
              (-.113, .353), (.136, .369), (.258, .336), (.336, .251), (.372, .081)]
    turned(p, orange, levels, 7, .034)
    for y, r, arc in [(.139, .36, -.66), (.059, .358, -.82), (-.168, .331, .73),
                      (-.386, .274, -.75), (-.557, .229, .68), (-.809, .163, -.59)]:
        pts = [(r*sin(a), y+.017*cos(a), r*cos(a)) for a in [arc+i*.201 for i in range(-2, 3)]]
        cord(p, line, pts, .018, radii=[.04, .83, 1, .85, .04])
    for a, h, w, z, color in [(.82, .67, .183, -.03, leaf), (-.79, .687, .191, .04, pine),
                                (.11, .798, .186, 0, leaf), (-.283, .57, .164, .113, lime)]:
        blade(p, (0, .292, z), a, h, w, color, .13, -.056, 3)


def tomato(p):
    p.rotation_euler = (.525, 0, .185)
    ruby = paint('Ripe tomato', 'f22313', .265)
    levels = [(-.734, .055), (-.74, .289), (-.67, .513), (-.464, .738),
              (-.196, .846), (.113, .891), (.396, .795), (.618, .649), (.743, .434),
              (.702, .26), (.534, .114), (.492, .041)]
    turned(p, ruby, levels, 6, .052)
    crown = node(p, (0, .77, 0))
    for i in range(6):
        turn = node(crown)
        turn.rotation_euler.y = i*tau/6+.21
        blade(turn, (0, -.067, 0), 0, .698 if i % 2 else .619, .15,
              leaf if i % 2 else pine, pi/2+.005, .067)
    cord(crown, pine, [(0, -.209, 0), (0, .04, 0), (.057, .188, -.044), (.164, .274, -.04)],
         .103, radii=[1.45, 1, .84, .61])
    oval(crown, lime, (.166, .277, -.04), .026, .061, .063, .573)


def pumpkin(p):
    p.rotation_euler = (.387, 0, -.082)
    flesh = paint('Harvest', 'ff8805', .44)
    stem = paint('Old vine', '76502b')
    levels = [(-.582, .048), (-.694, .29), (-.677, .5), (-.59, .71), (-.417, .88),
              (-.155, .956), (.144, .948), (.418, .861), (.604, .702), (.674, .515),
              (.609, .288), (.489, .117), (.423, .048)]
    turned(p, flesh, levels, 10, .163, 120)
    foot = node(p, (0, .43, 0))
    cord(foot, stem, [(0, 0, 0), (0, .264, 0), (-.047, .408, -.034), (-.147, .561, -.067)],
         .144, radii=[1.55, .95, .773, .727])
    oval(foot, amber, (-.147, .565, -.064), .105, .027, .105, .61)
    cord(foot, pine, [(.03, .297, .027), (.364, .487, .071), (.538, .512, .112),
                      (.604, .41, .145), (.511, .352, .132), (.454, .416, .115), (.492, .471, .123)], .026,
         radii=[1.3, 1.18, 1, 1, .86, .72, .14])
    blade(foot, (-.051, .295, .122), 1.76, .622, .229, leaf, .927, -.054, 3)


def medallion(p):
    p.rotation_euler = (.16, -.33, -.16)
    face = node(p)
    face.rotation_euler.x = pi/2
    turned(face, gold, [(-.14, .823), (-.135, .88), (-.106, .926), (.093, .926),
                        (.134, .884), (.142, .818), (.123, .764), (.092, .743), (.092, .006)], sides=96)
    for j in range(36):
        a = j*tau/36
        oval(p, amber, (.921*cos(a), .921*sin(a), 0), .01, .024, .103, a)
    for radius, z, width, material in [(.851, .127, .036, light_gold), (.732, .102, .022, amber)]:
        pts = [(radius*cos(tau*i/36), radius*sin(tau*i/36), z) for i in range(36)]
        cord(p, material, pts, width, True)
    for i in range(24):
        a = i*tau/24
        oval(p, light_gold, (.797*cos(a), .797*sin(a), .138), .023, .023, .017)
    # Raised sprout on an island above the waves.
    for z, mat in [(.109, amber), (.154, light_gold)]:
        cord(p, mat, [(0, -.215, z), (-.041, .056, z), (.083, .31, z)], .061)
        for x, y, a, w in [(-.211, .2, -.51, .242), (.165, .383, .54, .265)]:
            oval(p, mat, (x, y, z), w, .131, .061, a)
        oval(p, mat, (0, -.209, z), .479, .151, .065)
        cord(p, mat, [(-.416, -.392, z), (-.245, -.46, z), (.012, -.407, z),
                      (.283, -.464, z), (.426, -.387, z)], .043, radii=[.35, 1, 1, 1, .35])
    for x, y in [(.472, .073), (-.427, .407)]:
        for a in (0, pi/2):
            oval(p, light_gold, (x, y, .131), .031, .103, .031, a)


def fit(index, build, extent):
    station = node(None, name=build.__name__)
    build(station)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    low, high = [float('inf')]*2, [float('-inf')]*2
    for part in station.children_recursive:
        if part.type not in {'MESH', 'CURVE'}:
            continue
        obj = part.evaluated_get(deps)
        geo = obj.to_mesh()
        matrix = obj.matrix_world
        for v in geo.vertices:
            pt = matrix @ v.co
            for axis in (0, 1):
                low[axis] = min(low[axis], pt[axis])
                high[axis] = max(high[axis], pt[axis])
        obj.to_mesh_clear()
    size = extent/max(b-a for a, b in zip(low, high))
    station.scale = (size,)*3
    station.location = (index*2-5-size*(low[0]+high[0])/2, -size*(low[1]+high[1])/2, 0)


for index, (build, extent) in enumerate(zip((timber, worm, carrot, tomato, pumpkin, medallion),
                                            (1.81, 1.73, 1.806, 1.72, 1.80, 1.72))):
    fit(index, build, extent)

bpy.ops.wm.save_as_mainfile(filepath=str(preview.with_suffix('.blend')), compress=True)
bpy.ops.render.render(write_still=True)
data = b64encode(preview.read_bytes()).decode('ascii')
out = root / 'src/render/icons/bag-atlas.ts'
out.write_text("// Rendered by tools/bag-studio.py · wood, bait, carrot, tomato, pumpkin, miles\n"
               "export const bagAtlas='data:image/webp;base64,"+data+"'\n", encoding='utf8')
