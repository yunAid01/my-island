"""Island ground: level town, carved stream with walkable banks, raised rail yard, wooded tunnel hills, beaches and cliffs."""
import base64
import bpy
import numpy as np
import shapely
from PIL import Image
from shapely.ops import unary_union
import paths
from town import CITY, CLIMB, DEEP_STEP, HILLS, RISE, STEPS, UP, VILLAGE, YARD
from terrain import picture

STEP, DEEP = 4, 7
X0, Y0, NX, NY = -640, -900, 577, 441              # 2304 x 1760 m
ease = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1))


def noise(rng, cells, sharp=1):
    im = Image.fromarray(np.float32(rng.normal(0, 1, (NY // cells + 3, NX // cells + 3)))).resize((NX + cells, NY + cells), Image.BICUBIC)
    return np.asarray(im)[:NY, :NX] * sharp


class Land:
    sea = 0

    def __init__(self, town):
        rng = np.random.default_rng(43)
        xs, ys = np.meshgrid(X0 + np.arange(NX) * STEP, Y0 + np.arange(NY) * STEP)
        pts = shapely.points(xs, ys)
        far = lambda g: shapely.distance(g, pts)
        inside = lambda g: np.where(shapely.contains(g, pts), far(g.boundary), 0)
        for g in (town.isle, town.water, town.keep, town.yard): shapely.prepare(g)
        out, wet, keep = far(town.isle), far(town.water), far(town.keep)
        self.wet, self.out = wet, out
        rough = noise(rng, 6, 1.6) + noise(rng, 13, 3)
        h = np.full((NY, NX), CITY, float)
        for outline, high, reach in HILLS:           # woods over the tunnels: shoulders and gullies, never on a road
            deep = inside(outline)
            top = high * ease(deep / reach) * (1 + rough * .035) + rough * .5 * ease(deep / 30)
            h = np.maximum(h, CITY + np.maximum(top, 0))
        self.hill = h > CITY + .02
        step = np.clip(np.floor((xs - 876) / DEEP_STEP) + 1, 0, STEPS) * RISE; road = np.interp(xs, [p[0] for p in CLIMB], [p[2] for p in CLIMB]) - .35
        step = np.where(np.abs(ys - UP) < 8, road, step); near = far(VILLAGE)
        h = np.where(near < 14, np.maximum(CITY + step * (1 - near / 14), h * (near > 0)), h)        # terraces of the hill village
        d = np.maximum(0, out + noise(rng, 9, 5) * np.clip(out / 25, 0, 1))
        low = CITY - ease(d / 9) * 3.1 - np.clip((d - 7) / 26, 0, 1) * (CITY - 3.1) - ease((d - 30) / 45) * DEEP      # bank, sand, sea bed
        cliff = 1 - ease((d - 2) / (10 + (h - CITY) * .5))
        h = np.where(out > 0, np.where(h > CITY + 5, low + (h - CITY) * cliff + rough * .6 * cliff, low), h)
        drop = np.where(wet == 0, -2.2, np.where(wet < 3, .5 + wet * .2, np.where(wet < 11.5, 1.35, 1.35 + (CITY - 1.35) * ease((wet - 11.5) / 11))))
        free = ease(keep / 7.5)
        carved = np.where(wet == 0, drop, h - np.maximum(0, h - drop) * np.where(wet < 23, free, 0))
        self.valley = (wet < 23) & (carved < h - .15)
        h = np.minimum(h, carved)
        lift = far(town.yard)
        slope = CITY + (YARD - CITY) * (1 - np.clip((lift - .5) / 10, 0, 1)) * np.where(lift > 0, ease(keep / 5), 1)
        h = np.where((wet > 9) | (lift == 0) & (wet > 0), np.maximum(h, np.where(lift < 11, slope, -99)), h)
        h = np.where(wet < 2, np.minimum(h, np.where(wet == 0, -2.2, .5)), h)      # the stream runs through under everything
        soft = (keep > 6) & (out == 0) & (wet > 24) & (lift > 14) & ~self.hill
        self.h, self.soft = h, soft

    def at(self, x, y):
        u, v = (x - X0) / STEP, (y - Y0) / STEP
        i, j = min(max(int(u), 0), NX - 2), min(max(int(v), 0), NY - 2)
        u, v, h = u - i, v - j, self.h
        if u + v <= 1: return float(h[j, i] + (h[j, i + 1] - h[j, i]) * u + (h[j + 1, i] - h[j, i]) * v)      # same triangles as the mesh
        return float(h[j + 1, i + 1] + (h[j + 1, i] - h[j + 1, i + 1]) * (1 - u) + (h[j, i + 1] - h[j + 1, i + 1]) * (1 - v))

    def bed(self):
        """Depth round the shore for the viewer's sea, one byte per grid point."""
        return base64.b64encode(np.uint8(np.clip((self.h + 8) / 12 * 255, 0, 255)).tobytes()).decode()

    def mesh(self, image):
        """Level blocks become single big faces; slopes keep the full grid."""
        h, level = self.h, np.zeros((NY - 1, NX - 1), bool)
        for want in (CITY, YARD): level |= (np.abs(h[:-1, :-1] - want) < .004) & (np.abs(h[1:, 1:] - want) < .004) & (np.abs(h[1:, :-1] - want) < .004) & (np.abs(h[:-1, 1:] - want) < .004)
        dry = np.maximum.reduce([h[:-1, :-1], h[1:, 1:], h[1:, :-1], h[:-1, 1:]]) > -DEEP + .2
        verts, index, faces = [], {}, []

        def vert(i, j, own):
            if (i, j, own) not in index: index[i, j, own] = len(verts); verts.append((X0 + i * STEP, Y0 + j * STEP, float(h[j, i])))
            return index[i, j, own]
        done = ~level
        for j in range(NY - 1):
            for i in range(NX - 1):
                if not level[j, i]:
                    if dry[j, i]: a, b, c, d = vert(i, j, 0), vert(i + 1, j, 0), vert(i + 1, j + 1, 0), vert(i, j + 1, 0); faces += [(a, b, d), (b, c, d)]
                elif not done[j, i]:
                    w = 1
                    while w < 16 and i + w < NX - 1 and not done[j, i + w] and abs(h[j, i + w] - h[j, i]) < .004: w += 1
                    t = 1
                    while t < 16 and j + t < NY - 1 and not done[j + t, i:i + w].any() and np.abs(h[j + t, i:i + w] - h[j, i]).max() < .004: t += 1
                    done[j:j + t, i:i + w] = True
                    faces.append((vert(i, j, 1), vert(i + w, j, 1), vert(i + w, j + t, 1), vert(i, j + t, 1)))
        me = bpy.data.meshes.new('island-ground'); me.from_pydata(verts, [], faces); me.materials.append(picture('island-map', image))
        uv = me.uv_layers.new(name='UVMap').data; at = np.array([verts[l.vertex_index][:2] for l in me.loops])
        uv.foreach_set('uv', ((at - (X0, Y0)) / ((NX - 1) * STEP, (NY - 1) * STEP)).astype(np.float32).ravel())
        me.shade_smooth(); o = bpy.data.objects.new('island-ground', me); bpy.context.collection.objects.link(o)
        heavy = o.vertex_groups.new(name='far'); i, j = np.array([(k[0], k[1]) for k in index]).T; low = self.h[j, i]
        heavy.add([int(n) for n in np.nonzero(self.hill[j, i] & (low > CITY + 4) | (low < -1.6))[0]], 1, 'REPLACE')      # only woods and sea bed are thinned
        m = o.modifiers.new('thin', 'DECIMATE'); m.ratio, m.vertex_group = .58, 'far'; bpy.context.view_layer.objects.active = o
        with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='thin')
        return len(faces)
