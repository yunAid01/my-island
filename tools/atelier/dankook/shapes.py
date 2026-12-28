"""Small mesh kit: collects faces per material, bakes one Blender object."""
import math
from pathlib import Path
import bmesh
import bpy
from mathutils.geometry import tessellate_polygon
from tiles import TILES, spread, tile

# Colours sampled from the drone film, then warmed and lifted a little so they sit with the main island. name: (sRGB hex, roughness, metalness)
PALETTE = {
    'granite': (0xd9d6d0, .84, 0), 'granite-dark': (0xa5a3a2, .9, 0), 'stone': (0xd9cfbb, .88, 0), 'stone-dark': (0xa89c8a, .92, 0),
    'line-white': (0xf4f0e4, .8, 0), 'line-yellow': (0xe6b649, .8, 0),
    'beige': (0xdfcdaa, .86, 0), 'sand': (0xd3bd97, .88, 0), 'white': (0xf0ebdf, .8, 0), 'concrete': (0xbdb6a9, .93, 0),
    'brick-red': (0xa46c55, .92, 0), 'brick-orange': (0xb48368, .92, 0), 'brick-tan': (0xc8a486, .92, 0), 'brick-dark': (0x8b7163, .93, 0), 'brick-rough': (0xb39680, .95, 0),
    'rose': (0xb8685c, .9, 0), 'lilac': (0xe3c3cf, .9, 0), 'slate': (0x6e6a6a, .85, 0), 'steel': (0xb0b2af, .42, .55), 'louvre': (0x97a0a3, .5, .5), 'blue': (0x3f6fa8, .6, .2),
    'glass': (0x46656a, .3, 0), 'glass-light': (0x6b9295, .3, 0), 'glass-blue': (0x3d7580, .3, 0), 'glass-dark': (0x35494c, .3, 0),
    'frame': (0x43403d, .5, .5), 'roof': (0xc8bda6, .95, 0), 'roof-dark': (0x57524e, .6, .4), 'roof-metal': (0xb5b8b2, .4, .5),
    'metal': (0xaeb0ab, .4, .7), 'bronze': (0x6f8a72, .55, .4), 'teal': (0x3f7176, .4, .5), 'letters': (0x33548c, .5, .2),
    'bark': (0x7d5b41, .95, 0), 'leaf': (0x86a050, .95, 0), 'leaf-dark': (0x64813f, .95, 0), 'leaf-pine': (0x56754a, .95, 0), 'leaf-gold': (0xb0b455, .95, 0), 'leaf-core': (0x56733a, 1, 0), 'maple': (0x85503f, .95, 0),
    'lamp-head': (0x6fa9bd, .4, .2), 'net': (0x4f9c78, .8, 0), 'wood': (0xa97a52, .85, 0),
    'solar': (0x35465e, .4, .2), 'skylight': (0xd3e2e6, .5, .1), 'blind': (0xc9c8b8, .95, 0), 'lamp': (0xfff1c9, .4, 0), 'water': (0x7fa9a5, .06, .1), 'fall': (0xe6eeea, .3, 0), 'rock': (0x9b8a74, .95, 0), 'soil': (0xb0926e, 1, 0),
    'cobble': (0xcfc6b5, .9, 0), 'paving-red': (0xc58a74, .9, 0), 'pool': (0x6b9a98, .06, .1), 'pond': (0x7c8a50, .92, 0), 'bank-ground': (0xc4ad7c, .95, 0), 'sea': (0x4c8490, .16, 0),
    'deck-green': (0x94b98a, .9, 0), 'deck-teal': (0x5ea088, .9, 0), 'deck-lawn': (0x93a855, .95, 0),
    'mat-red': (0xa8443a, .95, 0), 'flag-navy': (0x35386f, .9, 0), 'flag-red': (0xe0434a, .9, 0), 'flag-blue': (0x2f62c0, .9, 0), 'car-glass': (0x465a60, .3, 0), 'car-white': (0xf2eee4, .3, .1), 'car-silver': (0xbfbfba, .3, .5), 'car-blue': (0x44628c, .3, .3), 'bay-blue': (0x5b93b8, .85, 0), 'car-dark': (0x4a4a4c, .3, .3),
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
        self.verts, self.faces, self.mats, self.slots, self.holes, self.blocks = [], [], [], [], [], []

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
