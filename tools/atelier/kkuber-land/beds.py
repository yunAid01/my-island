"""Planting: clipped hedge borders as real geometry, flowers as repeated clumps, paving drawn on one fine plate."""
import math
from random import Random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import Point, Polygon
from form import Kit
from props import blob
from terrain import picture
from tone import picture as settle_map


def parts(shape):
    return [g for g in getattr(shape, 'geoms', [shape]) if g.geom_type == 'Polygon' and g.area > .2]


class Garden:
    """Collects one formal garden: paving colours, hedges, flowers."""
    def __init__(self, box, size=8192):
        self.box, self.k = box, size / (box[2] - box[0])
        self.im = Image.new('RGB', (size, round((box[3] - box[1]) * self.k)), '#d9c49c'); self.d = ImageDraw.Draw(self.im)
        self.hedge, self.clumps, self.rng = Kit(), [], Random(1976)

    def to(self, pts): return [((p[0] - self.box[0]) * self.k, (self.box[3] - p[1]) * self.k) for p in pts]

    def fill(self, shape, colour):
        for g in parts(shape):
            self.d.polygon(self.to(g.exterior.coords), fill=colour)

    def line(self, pts, colour, wide): self.d.line(self.to(pts), fill=colour, width=max(1, round(wide * self.k)), joint='curve')

    def flags(self, shape, base, joint, pitch=1.6):
        """Square slabs: every one a slightly different tone."""
        rgb = np.array([int(base[i:i + 2], 16) for i in (1, 3, 5)]); mask = Image.new('L', self.im.size); m = ImageDraw.Draw(mask)
        for g in parts(shape):
            m.polygon(self.to(g.exterior.coords), fill=255)
            for h in g.interiors: m.polygon(self.to(h.coords), fill=0)
        x0, y0, x1, y1 = [round(v) for v in np.array(self.to([(shape.bounds[0], shape.bounds[3]), (shape.bounds[2], shape.bounds[1])])).ravel()]
        q = max(3, round(pitch * self.k)); w, h = x1 - x0, y1 - y0; rng = np.random.default_rng(3)
        tone = np.kron(rng.normal(1, .045, (h // q + 1, w // q + 1)), np.ones((q, q)))[:h, :w]
        tone[::q] *= .86; tone[:, ::q] *= .86
        self.im.paste(Image.fromarray(np.uint8(np.clip(tone[..., None] * rgb, 0, 255))), (x0, y0), mask.crop((x0, y0, x1, y1)))

    def bed(self, shape, z, flowers=(), edge='hedge', high=.42, thick=.42, gap=1.25, rows=None):
        """A bed: soil, hedge rim, then clumps on a jittered grid (or in rows)."""
        for g in parts(shape):
            g = g.simplify(.06)
            self.fill(g, '#6f7f3f')
            inner = g.buffer(-thick, join_style='mitre')
            if edge:
                out = list(g.exterior.coords)[:-1]; self.hedge.walls(out, z - .05, z + high, edge)
                for h in g.interiors: self.hedge.walls(list(h.coords)[:-1][::-1], z - .05, z + high, edge)
                for q in parts(inner):
                    for p in (q.exterior, *q.interiors):
                        r = list(p.coords)[:-1]; area = Polygon(r).exterior.is_ccw; r = r[::-1] if area == (p is q.exterior) else r
                        for a, b in zip(r, r[1:] + r[:1]): self.hedge.face([(*a, z), (*b, z), (*b, z + high), (*a, z + high)], edge)
                self.top(g.difference(inner), z + high, edge)
            if flowers:
                x0, y0, x1, y1 = inner.bounds
                for i in range(int((x1 - x0) / gap) + 1):
                    for j in range(int((y1 - y0) / gap) + 1):
                        x, y = x0 + (i + self.rng.random() * .7) * gap, y0 + (j + self.rng.random() * .7) * gap
                        if not inner.contains(Point(x, y)): continue
                        pick = flowers[int(rows(x, y)) % len(flowers)] if rows else self.rng.choice(flowers)
                        self.clumps.append((pick, x, y, z, self.rng.uniform(.8, 1.15) * gap / 1.25, self.rng.uniform(0, 6.28)))

    def top(self, shape, z, mat):
        import shapely
        for t in getattr(shapely.constrained_delaunay_triangles(shape), 'geoms', []): self.hedge.cap(list(t.exterior.coords)[:-1], z, mat)

    def finish(self, park, name, z, holes=None):
        """Bake hedges, lay the plate, plant."""
        self.hedge.bake('campus-' + name + '-hedges')
        im = self.im.resize((self.im.width // 2, self.im.height // 2), Image.LANCZOS)
        rng = np.random.default_rng(2); cloud = Image.fromarray(np.uint8(rng.random((im.height // 60, im.width // 60)) * 255)).resize(im.size, 3).filter(ImageFilter.GaussianBlur(12))
        tone = 1 + rng.normal(0, .025, (im.height, im.width)) + (np.asarray(cloud) / 255 - .5) * .16
        path = park.out / f'{name}.jpg'; Image.fromarray(np.uint8(np.clip(np.asarray(im) * tone[..., None], 0, 255))).save(path, quality=86)
        x0, y0, x1, y1 = self.box; k = Kit(); k.face([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], 'stone'); k.walls([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z - 1.6, z, 'stone')
        settle_map(path); o = k.bake('campus-' + name + '-plate'); o.data.materials.append(picture(name + '-map', path)); o.data.polygons[0].material_index = 1
        uv = (o.data.uv_layers.get('UVMap') or o.data.uv_layers.new(name='UVMap')).data
        for i, c in zip(o.data.polygons[0].loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): uv[i].uv = c
        for kind, x, y, h, size, turn in self.clumps:
            if park.land.at(x, y) < h + .1: park.put(park.clump(kind), x, y, h, turn, size)      # where a path climbs over the bed's edge nothing grows through it


def clump(colour, seed=1):
    """A 1.4 m tuft: leaves low, blossoms on top."""
    rng, k = Random(seed), Kit()
    blob(k, (0, 0, .16), .62, 'hedge-light', rng, 6, 3, .55)
    for i in range(7):
        a, r = i * 2.4, .16 + .075 * i; x, y, s = r * math.cos(a), r * math.sin(a), rng.uniform(.13, .2); h = .58 - r * .32
        k.face([(x + s, y, h), (x, y + s, h + .03), (x - s, y, h), (x, y - s, h + .03)], colour)
        k.face([(x + s * .5, y, h + .12), (x, y + s * .5, h + .13), (x - s * .5, y, h + .12), (x, y - s * .5, h + .13)], colour)
        for p, q in (((s, 0), (0, s)), ((0, s), (-s, 0)), ((-s, 0), (0, -s)), ((0, -s), (s, 0))): k.face([(x + p[0], y + p[1], h), (x + q[0], y + q[1], h), (x + q[0] * .5, y + q[1] * .5, h + .12), (x + p[0] * .5, y + p[1] * .5, h + .12)], colour)
    return k
