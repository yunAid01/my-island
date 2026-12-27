"""Trees with real leaf clusters: alpha-cut foliage cards over a dark core, tapered limbs, textured bark."""
import math
from pathlib import Path
from random import Random
import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapes import FOLDER, linear, made, material

# foliage: (leaf colours from shade to sun, leaf length in pixels, needles?)
LEAVES = {
    'foliage-oak': ((0x5d7a38, 0x7b9849, 0xa0b45f), 44, False), 'foliage-deep': ((0x4b6a36, 0x64843f, 0x84a052), 42, False),
    'foliage-gold': ((0x8e9a3e, 0xb0b452, 0xcfc96e), 40, False), 'foliage-red': ((0x6e4034, 0x8a5342, 0xa86f55), 40, False),
    'foliage-clip': ((0x526f33, 0x708c41, 0x93a853), 24, False),
    'foliage-bough': ((0x4a6d38, 0x6b8c45, 0x93ad5a), 34, True),
    'foliage-pine': ((0x42603a, 0x587748, 0x7a935a), 46, True), 'foliage-grass': ((0x84964a, 0xa0ac59, 0xbfc274), 120, True),
}
KIND = {'oak': 'foliage-oak', 'deep': 'foliage-deep', 'cherry': 'foliage-oak', 'ginkgo': 'foliage-gold', 'maple': 'foliage-red', 'wood': 'foliage-oak', 'wooddeep': 'foliage-deep', 'shrub': 'foliage-deep'}


def sprig(name, size=320):
    """Draws one cluster of leaves or needles on a clear ground."""
    tones, long, needles = LEAVES[name]; rng = Random(name); im = Image.new('RGBA', (size, size)); d = ImageDraw.Draw(im); mid = size / 2
    grass = name.endswith('grass')
    for i in range(120 if grass else 420 if needles else 260):
        t = i / (420 if needles else 260); a, r = rng.uniform(0, math.tau), mid * .86 * math.sqrt(rng.random())
        x, y = mid + r * math.cos(a), mid + r * math.sin(a); c = tones[min(2, int(t * 3 * rng.uniform(.6, 1.2)))]; v = rng.uniform(.95, 1.05)
        rgb = tuple(min(255, int((c >> s & 255) * v)) for s in (16, 8, 0)) + (255,); turn = a + rng.uniform(-.9, .9); l = long * rng.uniform(.6, 1.1)
        if grass: x, y, turn, l = rng.uniform(.1, .9) * size, size, -math.pi / 2 + rng.uniform(-.5, .5), size * rng.uniform(.35, .95)
        if needles: d.line([(x, y), (x + math.cos(turn) * l, y + math.sin(turn) * l)], fill=rgb, width=5 if grass else 3); continue
        c, s = math.cos(turn), math.sin(turn)
        d.polygon([(x + c * u * l - s * w * l, y + s * u * l + c * w * l) for u, w in ((-.5, 0), (-.34, .25), (0, .35), (.32, .24), (.5, 0), (.32, -.24), (0, -.35), (-.34, -.25))], fill=rgb)
    a = np.asarray(im).copy(); solid = a[..., 3] > 127
    fill = np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(6)), float); mean = a[solid][:, :3].mean(0)
    a[~solid, :3] = np.where(fill[~solid] < 30, mean, mean); a[..., 3] = solid * 255      # colour bleeds under the cut-out edge
    path = Path(FOLDER) / f'{name}.png'; Image.fromarray(a).quantize(48).save(path); return bpy.data.images.load(str(path))


def leaf(name):
    if name not in made:
        m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = sprig(name)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color']); m.node_tree.links.new(t.outputs['Alpha'], b.inputs['Alpha']); made[name] = m
    return made[name]


class Plant:
    def __init__(self, seed): self.v, self.f, self.uv, self.n, self.m, self.mats, self.rng = [], [], [], [], [], [], Random(seed)

    def add(self, pts, normals, uvs, mat):
        i = len(self.v); self.v += pts; self.f.append(tuple(range(i, i + len(pts)))); self.uv += uvs; self.n += normals
        if mat not in self.mats: self.mats.append(mat)
        self.m.append(self.mats.index(mat))

    def limb(self, p, q, r0, r1, n=6):
        p, q = np.array(p, float), np.array(q, float); t = (q - p) / np.linalg.norm(q - p); a = np.cross(t, (0, 1, 0) if abs(t[1]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(t, a); long = float(np.linalg.norm(q - p))
        d = [a * math.cos(i * math.tau / n) + b * math.sin(i * math.tau / n) for i in range(n + 1)]
        for i in range(n): self.add([tuple(p + d[i + 1] * r0), tuple(p + d[i] * r0), tuple(q + d[i] * r1), tuple(q + d[i + 1] * r1)][::-1], [tuple(d[k]) for k in (i + 1, i, i, i + 1)][::-1], [((i + 1) / 3, 0), (i / 3, 0), (i / 3, long / 1.6), ((i + 1) / 3, long / 1.6)][::-1], 'bark')

    def core(self, c, r, flat, n=7, m=4):
        at = lambda i, j: np.array((math.sin(j / m * math.pi) * math.cos(i / n * math.tau), math.sin(j / m * math.pi) * math.sin(i / n * math.tau), -math.cos(j / m * math.pi)))
        for j in range(m):
            for i in range(n):
                ds = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; ds = ds[1:] if j == 0 else ds[:3] if j == m - 1 else ds
                if j == 0: ds = [at(i, 0), at(i + 1, 1), at(i, 1)]
                self.add([tuple(np.array(c) + d * r * (1, 1, flat)) for d in ds], [tuple(d) for d in ds], [(0, 0)] * len(ds), 'leaf-core')

    def cluster(self, c, r, mat, n, size, flat=.8, heart=(0, 0, 4)):
        """Leaf cards spread over an ellipsoid; their normals follow the crown so light rolls over it."""
        self.core(c, r * .56, flat); c = np.array(c, float); g = math.pi * (3 - math.sqrt(5))
        for i in range(n):
            z = 1 - 1.75 * (i + .5) / n; w = math.sqrt(max(0, 1 - z * z)); a = i * g + self.rng.uniform(-.3, .3)
            d = np.array((w * math.cos(a), w * math.sin(a), z)); at = c + d * r * .82 * (1, 1, flat)
            face = d + np.array([self.rng.uniform(-.75, .75) for _ in range(3)]); face /= np.linalg.norm(face)
            x = np.cross(face, (0, 0, 1)); x /= max(1e-6, np.linalg.norm(x)); y = np.cross(face, x); s = size * self.rng.uniform(.8, 1.2) / 2; t = self.rng.uniform(0, math.tau)
            x, y = x * math.cos(t) + y * math.sin(t), y * math.cos(t) - x * math.sin(t)
            up = at - np.array(heart); up = d * .7 + up / max(1e-6, np.linalg.norm(up)) * .6 + (0, 0, .25); up = tuple(up / np.linalg.norm(up))
            self.add([tuple(at + x * p * s + y * q * s) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [up] * 4, [(0, 0), (1, 0), (1, 1), (0, 1)], mat)

    def bake(self, name):
        me = bpy.data.meshes.new(name); me.from_pydata(self.v, [], self.f); me.polygons.foreach_set('material_index', self.m)
        for m in self.mats: me.materials.append(leaf(m) if m in LEAVES else material(m))
        uv = me.uv_layers.new(name='UVMap').data
        for i, p in enumerate(self.uv): uv[i].uv = p
        me.shade_smooth(); me.normals_split_custom_set(self.n)
        o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o


def tree(kind, seed):
    k = Plant(seed); r = k.rng
    if kind == 'tuft':
        for i in range(3): a = i * math.pi / 3; c, s = math.cos(a) * .55, math.sin(a) * .55; [k.add([(-c * d, -s * d, -.2), (c * d, s * d, -.2), (c * d, s * d, .5), (-c * d, -s * d, .5)], [(0, 0, 1)] * 4, [(0, 0), (1, 0), (1, 1), (0, 1)], 'foliage-grass') for d in (1, -1)]
        return k
    if kind == 'topiary':                   # clipped cloud pine: one flat dense dome on a short forked trunk
        for a in (-1, 1): k.limb((0, 0, -.5), (a * .5, .1, 1.3), .16, .08, 5)
        k.cluster((0, 0, 1.75), 1.75, 'foliage-clip', 54, .95, .52, (0, 0, .6)); return k
    if kind == 'azalea': k.cluster((0, 0, .32), 1.0, 'foliage-clip', 22, .75, .62, (0, 0, -.4)); return k
    if kind == 'hedge':
        for x in (-.4, .4): k.cluster((x, 0, .4), .62, 'foliage-clip', 14, .6, .8, (x, 0, 0))
        return k
    if kind == 'shrub': k.cluster((0, 0, .55), .95, KIND[kind], 16, 1.0, .75, (0, 0, 0)); k.cluster((.7, .3, .4), .65, KIND[kind], 10, .8, .75, (0, 0, 0)); return k
    if kind == 'redpine':                   # the garden pines by the stairs: low, leaning, many flat clouds on bare branches
        pts = [(0, 0, -.8), (.45, .1, 1.6), (.2, .5, 3.2), (.75, .3, 5.0)]
        for a, b, p, q in ((.24, .2, 0, 1), (.2, .15, 1, 2), (.15, .08, 2, 3)): k.limb(pts[p], pts[q], a, b, 7)
        for i in range(11):
            a, h = i * 2.4 + seed, 2.3 + i * .31; w = 2.5 - i * .2; c = (.4 + math.cos(a) * w, .3 + math.sin(a) * w, h); k.limb((.35, .3, h - .5), c, .08, .035, 4); k.cluster(c, r.uniform(1.0, 1.35), 'foliage-bough', 17, .95, .34, (.4, .3, h - 2.2))
        return k
    if kind in ('pine', 'woodpine'):        # Korean red pine: bent trunk, flat needle clouds
        full = kind == 'pine'; pts = [(0, 0, -.8), (.15, .1, 2), (-.15, .25, 4.2), (.2, .1, 6.6)]
        for a, b, p, q in ((.27, .21, 0, 1), (.21, .16, 1, 2), (.16, .08, 2, 3)): k.limb(pts[p], pts[q], a, b, 6 if full else 4)
        for i in range(6 if full else 3):
            a, h = i * 2.4 + seed, 4 + i * (.6 if full else 1.25); w = 1.5 * (i % 3 > 0) + .2; c = (math.cos(a) * w, math.sin(a) * w, h)
            if full: k.limb((0, .15, h - .7), c, .08, .04, 4)
            k.cluster(c, r.uniform(1.25, 1.7) if full else 1.9, 'foliage-pine', 14 if full else 9, 1.5 if full else 2, .42, (0, 0, 3.5))
        return k
    if kind == 'fir':
        k.limb((0, 0, -.8), (0, 0, 7.4), .24, .05, 6)
        for i in range(7): k.cluster((r.uniform(-.12, .12), r.uniform(-.12, .12), 1.3 + i * .98), 2.05 - i * .26, 'foliage-pine', 13 - i, 1.55 - i * .1, .55, (0, 0, 2))
        return k
    mat = KIND[kind]
    if kind.startswith('wood'):
        k.limb((0, 0, -1), (.1, 0, 4.2), .26, .12, 4)
        for i in range(3): k.cluster((math.cos(i * 2.1 + seed) * 1.25, math.sin(i * 2.1 + seed) * 1.25, 3.9 + i * 1.05), 2.25 - i * .25, mat, 11, 2.7, .82, (0, 0, 3))
        return k
    k.limb((0, 0, -.8), (.08, .05, 2.3), .28, .19); slim = .65 if kind == 'ginkgo' else 1
    k.cluster((0, 0, 6.1), 1.35, mat, 18, 1.5, .85, (0, 0, 3.6))
    for i in range(6):
        a, h = i * 2.4 + seed, 3.4 + (i % 3) * .95; c = (math.cos(a) * 1.55 * slim, math.sin(a) * 1.55 * slim, h)
        k.limb((.08, .05, 2.2), (c[0] * .8, c[1] * .8, h - .2), .12, .045, 4); k.cluster(c, r.uniform(1.0, 1.35), mat, 16, 1.4, .82, (0, 0, 3.4))
    return k
