"""Small mesh kit: collects faces per material, bakes one Blender object."""
import math
from pathlib import Path
import bmesh
import bpy
from mathutils.geometry import tessellate_polygon
from tiles import TILES, spread, tile

# name: (sRGB hex, roughness, metalness)
PALETTE = {
    'granite': (0xcfccc3, .84, 0), 'granite-dark': (0x8d8c88, .9, 0), 'stone': (0xc9c4b8, .88, 0), 'stone-dark': (0x9a958b, .92, 0),
    'line-white': (0xeeeeea, .8, 0), 'line-yellow': (0xe0ae35, .8, 0),
    'beige': (0xd8c8ac, .86, 0), 'sand': (0xc9baa3, .88, 0), 'white': (0xe6e5df, .8, 0), 'concrete': (0xaeaca5, .93, 0),
    'brick-red': (0xab6248, .92, 0), 'brick-orange': (0xb0805f, .92, 0), 'brick-tan': (0xbd9a7c, .92, 0), 'brick-dark': (0x89766a, .93, 0), 'brick-rough': (0xa58e7c, .95, 0),
    'slate': (0x626164, .85, 0), 'steel': (0xa3abb0, .42, .55), 'louvre': (0x84909b, .5, .5), 'blue': (0x2b5fa6, .6, .2),
    'glass': (0x34494c, .14, .25), 'glass-light': (0x4d7f83, .12, .25), 'glass-blue': (0x2f86b4, .12, .25), 'glass-dark': (0x24343a, .12, .25),
    'frame': (0x3c4245, .5, .5), 'roof': (0xb9ab91, .95, 0), 'roof-dark': (0x43403f, .6, .4), 'roof-metal': (0xa9b3b4, .4, .5),
    'metal': (0x9aa0a3, .4, .7), 'bronze': (0x656a5f, .55, .4), 'teal': (0x2d5a6b, .4, .5), 'letters': (0x1f4e9c, .5, .2),
    'bark': (0x6f543e, .95, 0), 'leaf': (0x74934f, .95, 0), 'leaf-dark': (0x55753f, .95, 0), 'leaf-pine': (0x4d6b42, .95, 0), 'leaf-gold': (0x8fae4c, .95, 0), 'leaf-core': (0x456332, 1, 0), 'maple': (0x7d473c, .95, 0),
    'lamp': (0xfff1c9, .4, 0), 'water': (0x5c7f83, .06, .1), 'fall': (0xdcebef, .3, 0), 'rock': (0x756f66, .95, 0), 'soil': (0xa58d72, 1, 0),
    'cobble': (0xc4c3bf, .9, 0), 'paving-red': (0xb98573, .9, 0), 'pool': (0x3c4a47, .06, .1), 'pond': (0x6b7434, .12, 0), 'sea': (0x2f7f93, .16, 0),
    'deck-green': (0x7fae86, .9, 0), 'deck-teal': (0x3f9d82, .9, 0), 'deck-lawn': (0x7f9a48, .95, 0),
    'car-white': (0xe9e9e6, .3, .1), 'car-dark': (0x33373c, .3, .3),
}
made, FOLDER = {}, Path(__file__).resolve().parents[3] / '.local-only/dankook'


def linear(v):
    v /= 255
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4


def material(name):
    if name not in made:
        colour, rough, metal = PALETTE[name]
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        rgb = [linear(colour >> s & 255) for s in (16, 8, 0)]
        b.inputs['Base Color'].default_value = (*rgb, 1)
        b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
        if name in TILES:
            t = m.node_tree.nodes.new('ShaderNodeTexImage')
            t.image = tile(name, colour, FOLDER)
            m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
        m.use_backface_culling = True
        made[name] = m
    return made[name]


def ccw(ring):
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))
    return ring if area > 0 else ring[::-1]


class Kit:
    def __init__(self):
        self.verts, self.faces, self.mats, self.slots, self.holes = [], [], [], [], []

    def face(self, pts, mat):
        n = len(self.verts)
        self.verts += [tuple(p) for p in pts]
        self.faces.append(tuple(range(n, n + len(pts))))
        if mat not in self.slots:
            self.slots.append(mat)
        self.mats.append(self.slots.index(mat))

    def cap(self, ring, z, mat, up=True):
        ring = ccw(ring)
        for tri in tessellate_polygon([[(x, y, 0) for x, y in ring]]):
            a, b, c = [ring[i] for i in tri]
            turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            pts = [a, b, c] if (turn > 0) == up else [c, b, a]
            self.face([(x, y, z) for x, y in pts], mat)

    def walls(self, ring, z0, z1, mat):
        ring = ccw(ring)
        for a, b in zip(ring, ring[1:] + ring[:1]):
            self.face([(*a, z0), (*b, z0), (*b, z1), (*a, z1)], mat)

    def prism(self, ring, z0, z1, mat, top=None):
        self.walls(ring, z0, z1, mat)
        self.cap(ring, z1, top or mat)

    def box(self, x, y, z, w, d, h, mat, turn=0):
        c, s = math.cos(turn), math.sin(turn)
        ring = [(x + u * w / 2 * c - v * d / 2 * s, y + u * w / 2 * s + v * d / 2 * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        self.prism(ring, z, z + h, mat)
        self.cap(ring, z, mat, False)

    def drum(self, x, y, z, r0, r1, h, mat, n=12, cap=True):
        at = [(math.cos(i / n * math.tau), math.sin(i / n * math.tau)) for i in range(n)]
        for (c, s), (d, t) in zip(at, at[1:] + at[:1]):
            self.face([(x + c * r0, y + s * r0, z), (x + d * r0, y + t * r0, z), (x + d * r1, y + t * r1, z + h), (x + c * r1, y + s * r1, z + h)], mat)
        if cap and r1 > 0:
            self.cap([(x + c * r1, y + s * r1) for c, s in at], z + h, mat)

    def bake(self, name, at=(0, 0, 0), smooth=False):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([tuple(p - q for p, q in zip(v, at)) for v in self.verts], [], self.faces)
        for s in self.slots:
            mesh.materials.append(material(s))
        mesh.polygons.foreach_set('material_index', self.mats)
        if any(s in TILES for s in self.slots):
            uv = mesh.uv_layers.new(name='UVMap').data
            for f, m in zip(mesh.polygons, self.mats):
                if self.slots[m] in TILES:
                    for loop, at_uv in zip(f.loop_indices, spread(self.slots[m], [self.verts[i] for i in f.vertices])): uv[loop].uv = at_uv
        if smooth:                          # weld first: faces carry their own corners
            b = bmesh.new(); b.from_mesh(mesh); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); b.to_mesh(mesh); b.free()
            mesh.shade_smooth()
        o = bpy.data.objects.new(name, mesh)
        o.location = at
        bpy.context.collection.objects.link(o)
        return o


def offset(ring, by):
    """Move every edge of a counter-clockwise ring outwards (negative = inwards)."""
    ring, out = ccw(ring), []
    for p, q, r in zip(ring[-1:] + ring[:-1], ring, ring[1:] + ring[:1]):
        a, b = math.dist(p, q), math.dist(q, r)
        n = ((q[1] - p[1]) / a, (p[0] - q[0]) / a)
        m = ((r[1] - q[1]) / b, (q[0] - r[0]) / b)
        k = by / max(.35, 1 + n[0] * m[0] + n[1] * m[1])
        out.append((q[0] + (n[0] + m[0]) * k, q[1] + (n[1] + m[1]) * k))
    return out
