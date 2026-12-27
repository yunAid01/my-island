"""The bear statue: a mother sitting upright, her cub leaning on her side (1980, 2.5 m bronze, 6 m in all)."""
import math
from random import Random
import bpy
from mathutils import Vector, noise
from shapes import Kit, material

# Limbs as chains of (x, y, z, radius), metres. The front looks to -Y; both heads turn to -X.
MOTHER = [
    [(.3, .32, .42, .6), (.32, .28, .8, .58), (.33, .16, 1.2, .55), (.3, .06, 1.52, .46), (.22, -.02, 1.8, .36), (.12, -.08, 2.02, .29), (.05, -.14, 2.14, .26)],
    [(.02, -.18, 2.13, .24), (-.12, -.3, 2.08, .17), (-.26, -.45, 2.05, .115), (-.35, -.53, 2.05, .095)],
    [(-.08, -.02, 2.3, .07), (-.11, -.02, 2.37, .062)], [(.2, .02, 2.3, .07), (.24, .03, 2.37, .062)],
    [(.03, -.1, 1.45, .29), (-.02, -.3, 1.05, .23), (-.03, -.45, .6, .18), (-.04, -.53, .2, .15), (-.06, -.66, .1, .14)],
    [(.62, -.05, 1.42, .3), (.78, -.2, 1.08, .24), (.8, -.36, .75, .19), (.74, -.45, .52, .15), (.72, -.52, .42, .13)],
    [(.62, .25, .45, .42), (.78, -.1, .45, .3), (.76, -.3, .2, .2), (.76, -.5, .1, .15)], [(0, .25, .4, .4), (-.02, 0, .3, .26), (.02, -.2, .12, .17)],
]
CUB = [
    [(-.6, .12, .27, .31), (-.57, .08, .6, .29), (-.53, .04, .9, .24), (-.55, -.01, 1.12, .18), (-.6, -.05, 1.26, .155)],
    [(-.62, -.08, 1.31, .15), (-.71, -.17, 1.35, .1), (-.8, -.24, 1.39, .065)],
    [(-.65, .02, 1.44, .03), (-.67, .03, 1.47, .042)], [(-.48, .01, 1.42, .03), (-.46, .02, 1.45, .042)],
    [(-.45, -.1, .95, .14), (-.3, -.27, .88, .11), (-.16, -.36, .84, .085)], [(-.72, -.04, .88, .14), (-.8, -.2, .62, .11), (-.76, -.3, .42, .09)],
    [(-.74, .02, .2, .2), (-.82, -.24, .17, .14), (-.82, -.38, .08, .1)], [(-.45, -.1, .17, .16), (-.4, -.34, .09, .1)],
]


def skin(chains, voxel=.028):
    """Blend the limb chains into one body, then press fur strands into it."""
    verts, faces = [], []
    ball = bpy.data.meshes.new('ball')
    import bmesh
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
    s = o.modifiers.new('soft', 'SMOOTH'); s.factor, s.iterations = .5, 2
    bpy.context.view_layer.update()
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    normals = [v.normal.copy() for v in out.vertices]
    for v, n in zip(out.vertices, normals):
        x, y, z = v.co
        fur = noise.noise(Vector((x * 13, y * 13, z * 4.5))) * .035 + noise.noise(Vector((x * 4, y * 4, z * 3))) * .02
        v.co += n * fur
    for v in out.vertices: v.co.z = max(v.co.z, 0)
    return out


def eyes(kit):
    for x, y, z, r in ((-.2, -.33, 2.22, .028), (.0, -.42, 2.2, .028), (-.72, -.23, 1.42, .014), (-.42, -.59, 2.08, .045), (-.85, -.28, 1.4, .025)):
        kit.drum(x, y, z - r, r * .7, r, r, 'frame', 8); kit.drum(x, y, z, r, r * .5, r, 'frame', 8)


def bears(name, at, turn):
    x, y, z = at
    k, rng = Kit(), Random(3)
    k.drum(0, 0, -1.5, 10, 10, 1.55, 'granite', 48); k.drum(0, 0, .05, 9.4, 9.4, .04, 'sand', 48)
    for i in range(56):                     # panelled ring wall behind the statue, open to the front
        if abs(i - 42) < 9: continue
        a = i * math.tau / 56; k.box(9.6 * math.cos(a), 9.6 * math.sin(a), 0, 1.05, .45, 1.75, 'granite', a + math.pi / 2)
        k.box(9.6 * math.cos(a), 9.6 * math.sin(a), 1.75, 1.1, .6, .12, 'granite-dark', a + math.pi / 2)
    for w, h0, h in ((3.7, 0, .55), (3.05, .55, .75), (2.8, 1.3, .22), (2.7, 1.52, 1.4)): k.box(0, 0, h0, w, w * .8, h, 'granite-dark')
    base = k.bake(name + '-plinth'); base.location, base.rotation_euler.z = at, turn
    rock = [[(rng.uniform(-.8, .85), rng.uniform(-.55, .5), 2.75, .38), (rng.uniform(-.8, .8), rng.uniform(-.4, .4), 2.95, .36)] for _ in range(12)]
    for chains, mat, up, part in ((MOTHER + CUB, 'bronze', 3.28, name), (rock, 'rock', 0, name + '-rock')):
        mesh = skin(chains, .028 if up else .09)
        mesh.materials.clear(); mesh.materials.append(material(mat)); mesh.shade_smooth()
        o = bpy.data.objects.new(part, mesh); o.location, o.rotation_euler.z = (x, y, z + up), turn
        bpy.context.collection.objects.link(o)
    k = Kit(); eyes(k); o = k.bake(name + '-eyes'); o.location, o.rotation_euler.z = (x, y, z + 3.28), turn
