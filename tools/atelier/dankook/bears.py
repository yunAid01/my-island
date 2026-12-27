"""The bear statue as the drone film shows it: a mother walking on all fours, her cub sitting up against her flank."""
import math
from random import Random
import bmesh
import bpy
from mathutils import Vector, noise
from shapes import Kit, material

# Limbs as chains of (x, y, z, radius), metres. The mother walks towards -Y; the cub sits on her -X side.
MOTHER = [
    [(0, 1.2, 1.32, .4), (0, .75, 1.5, .5), (0, .15, 1.5, .5), (0, -.35, 1.62, .5), (0, -.68, 1.74, .42), (0, -1.0, 1.9, .32), (0, -1.24, 1.99, .27)], [(0, .55, 1.25, .42), (0, -.1, 1.25, .4)],
    [(0, -1.3, 1.97, .23), (0, -1.5, 1.9, .16), (0, -1.68, 1.86, .125), (0, -1.76, 1.86, .1)],
    [(-.17, -1.14, 2.16, .08), (-.21, -1.12, 2.26, .068)], [(.17, -1.14, 2.16, .08), (.21, -1.12, 2.26, .068)],
    [(-.24, -.5, 1.5, .36), (-.29, -.5, 1.0, .24), (-.3, -.5, .55, .18), (-.3, -.53, .18, .16), (-.3, -.72, .1, .15)],
    [(.24, -.6, 1.5, .34), (.28, -1.0, 1.28, .23), (.28, -1.32, 1.1, .17), (.28, -1.46, .82, .15), (.28, -1.44, .62, .14)],
    [(-.2, 1.05, 1.22, .42), (-.3, 1.12, .85, .31), (-.3, 1.36, .5, .19), (-.3, 1.5, .2, .15), (-.3, 1.34, .1, .15)],
    [(.2, .9, 1.2, .4), (.3, .72, .78, .28), (.3, .88, .42, .18), (.3, .86, .17, .15), (.3, .68, .1, .14)],
]
CUB = [
    [(-.74, .42, .28, .27), (-.7, .36, .62, .25), (-.66, .27, .96, .2), (-.68, .2, 1.17, .16), (-.73, .15, 1.34, .16)],
    [(-.76, .12, 1.36, .14), (-.88, .07, 1.4, .09), (-.97, .03, 1.42, .06)], [(-.7, .27, 1.46, .04), (-.7, .29, 1.52, .045)], [(-.72, .03, 1.46, .04), (-.72, .01, 1.52, .045)],
    [(-.64, .12, 1.0, .13), (-.58, -.1, .98, .1), (-.5, -.32, .94, .08)], [(-.8, .4, .94, .12), (-.93, .3, .68, .1), (-.95, .2, .48, .08)],
    [(-.82, .48, .2, .19), (-1.04, .34, .17, .13), (-1.12, .24, .08, .1)], [(-.7, .16, .2, .17), (-.88, -.02, .15, .12), (-.96, -.08, .08, .09)],
]


def skin(chains, voxel=.028):
    """Blend the limb chains into one body, then press fur strands into it."""
    verts, faces, ball = [], [], bpy.data.meshes.new('ball')
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1); b.to_mesh(ball); b.free()
    for chain in chains:
        for p, q in zip(chain, chain[1:]):
            n = max(2, int(math.dist(p[:3], q[:3]) / (min(p[3], q[3]) * .22)))
            for i in range(n + 1):
                c = [p[k] + (q[k] - p[k]) * i / n for k in range(4)]; base = len(verts)
                verts += [(c[0] + v.co.x * c[3], c[1] + v.co.y * c[3], c[2] + v.co.z * c[3]) for v in ball.vertices]
                faces += [tuple(base + v for v in f.vertices) for f in ball.polygons]
    me = bpy.data.meshes.new('bear'); me.from_pydata(verts, [], faces)
    o = bpy.data.objects.new('bear', me); bpy.context.collection.objects.link(o)
    m = o.modifiers.new('blend', 'REMESH'); m.mode, m.voxel_size = 'VOXEL', voxel
    s = o.modifiers.new('soft', 'SMOOTH'); s.factor, s.iterations = .5, 3
    bpy.context.view_layer.update()
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for v, n in zip(out.vertices, [v.normal.copy() for v in out.vertices]):
        x, y, z = v.co
        v.co += n * (noise.noise(Vector((x * 11, y * 11, z * 5))) * .03 + noise.noise(Vector((x * 4, y * 4, z * 3))) * .02)
        v.co.z = max(v.co.z, 0)
    return out


def eyes(kit):
    for x, y, z, r in ((-.13, -1.44, 2.05, .026), (.13, -1.44, 2.05, .026), (0, -1.85, 1.9, .05), (-.86, .15, 1.46, .015), (-.87, .02, 1.46, .015), (-1.03, .01, 1.44, .025)):
        kit.drum(x, y, z - r, r * .7, r, r, 'frame', 8); kit.drum(x, y, z, r, r * .5, r, 'frame', 8)


def disc(k, r, z, mat, n=64): k.cap([(r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n)) for i in range(n)], z, mat)


def plaza(k):
    """Star paving, pebble tray, tapered plinth with its relief, arc wall behind, two classical columns."""
    k.drum(0, 0, -1.5, 13, 13, 1.54, 'granite', 64); disc(k, 10.3, .07, 'slate'); disc(k, 10.1, .1, 'cobble')
    for r, inner, turn, mats in ((9.9, 5, math.pi / 8, ('brick-dark', 'stone-dark')), (10, 5, 0, ('paving-red', 'stone-dark'))):
        for i in range(8):
            a = turn + i * math.pi / 4; tip = (r * math.cos(a), r * math.sin(a))
            for s, m in zip((-1, 1), mats):
                side = (inner * math.cos(a + s * math.pi / 8), inner * math.sin(a + s * math.pi / 8))
                k.cap([(0, 0), side, tip] if s < 0 else [(0, 0), tip, side], .13 if turn else .16, m)
    disc(k, 4.9, .19, 'slate'); disc(k, 4.6, .22, 'stone-dark')
    k.box(0, 0, 0, 6.2, 6.6, .35, 'white')
    for x, y, w, d in ((0, -3.3, 6.6, .45), (0, 3.3, 6.6, .45), (-3.1, 0, .45, 6.15), (3.1, 0, .45, 6.15)): k.box(x, y, 0, w, d, .62, 'granite')
    k.box(0, 0, .3, 2.2, 3.4, 2.6, 'granite-dark')
    for z, h, w0, w1, y0, y1 in ((.3, .85, 2.9, 2.7, 4.1, 3.9), (1.19, .85, 2.68, 2.48, 3.88, 3.68), (2.08, .85, 2.46, 2.26, 3.66, 3.46)):
        lo = [(-w0 / 2, -y0 / 2), (w0 / 2, -y0 / 2), (w0 / 2, y0 / 2), (-w0 / 2, y0 / 2)]; hi = [(-w1 / 2, -y1 / 2), (w1 / 2, -y1 / 2), (w1 / 2, y1 / 2), (-w1 / 2, y1 / 2)]
        for i in range(4): j = (i + 1) % 4; k.face([(*lo[i], z), (*lo[j], z), (*hi[j], z + h), (*hi[i], z + h)], 'granite')
        k.cap(hi, z + h, 'granite')
    k.box(-1.37, 0, .85, .12, 1.9, 1.5, 'bronze')
    for i in range(26):                     # wall arc, 95 degrees, behind the mother
        a = math.pi / 2 + (i - 12.5) * math.radians(95) / 26; at = (12.6 * math.cos(a), 12.6 * math.sin(a))
        k.box(*at, -1, .84, .5, 3.1, 'granite', a + math.pi / 2); k.box(*at, 2.1, .88, .7, .13, 'granite-dark', a + math.pi / 2)
    for a in (math.radians(186), math.radians(-18)):
        x, y = 10.9 * math.cos(a), 10.9 * math.sin(a)
        k.box(x, y, 0, 1.1, 1.1, .4, 'beige'); k.drum(x, y, .4, .42, .33, 3.9, 'beige', 14); k.drum(x, y, 4.3, .36, .62, .45, 'beige', 10); k.box(x, y, 4.75, 1.15, 1.15, .16, 'beige')


def bears(name, at, turn):
    x, y, z = at
    k, rng = Kit(), Random(3); plaza(k)
    base = k.bake(name + '-plinth'); base.location, base.rotation_euler.z = at, turn
    rock = [[(rng.uniform(-.75, .7), rng.uniform(-1.2, 1.3), 2.86, .32), (rng.uniform(-.6, .5), rng.uniform(-1.0, 1.2), 3.0, .3)] for _ in range(26)]
    for chains, mat, up, part in ((MOTHER + CUB, 'bronze', 3.2, name), (rock, 'bronze', 0, name + '-rock')):
        mesh = skin(chains, .028 if up else .08)
        mesh.materials.clear(); mesh.materials.append(material(mat)); mesh.shade_smooth()
        o = bpy.data.objects.new(part, mesh); o.location, o.rotation_euler.z = (x, y, z + up), turn
        bpy.context.collection.objects.link(o)
    k = Kit(); eyes(k); o = k.bake(name + '-eyes'); o.location, o.rotation_euler.z = (x, y, z + 3.2), turn
