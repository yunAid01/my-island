"""Signs of the island, in the round typeface the main island uses everywhere (web/Jua-Regular.woff2)."""
import math
from functools import lru_cache
import bpy
from mathutils.geometry import tessellate_polygon
from shapely.geometry import Polygon
from shapely.ops import unary_union
import paths

FONT = str(paths.HERE.parents[2] / 'web/Jua-Regular.woff2')
SMOOTH = .008                                     # share of the letter size: bends flatter than this are dropped to save triangles


def outline(word, smooth):
    """Shapes of a word, one unit high, centred on its width."""
    c = bpy.data.curves.new(word, 'FONT'); c.font = bpy.data.fonts.load(FONT, check_existing=True); c.body, c.size, c.align_x, c.resolution_u = word, 1, 'CENTER', 2
    o = bpy.data.objects.new(word, c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    whole = unary_union([p.buffer(1e-4) for f in m.polygons if (p := Polygon([m.vertices[i].co[:2] for i in f.vertices])).area > 1e-9]); bpy.data.objects.remove(o)
    whole = whole.simplify(smooth); return [g for g in getattr(whole, 'geoms', [whole]) if g.area > 1e-4]


@lru_cache(None)
def glyphs(word, size, depth):
    """Faces of a raised word lying in its own plane, front and edges only; each word is built once."""
    out = []
    for g in outline(word, SMOOTH if size > 1 else SMOOTH * (1.8 if size > .7 else 3)):
        g = g if g.exterior.is_ccw else Polygon(g.exterior.coords[::-1], [r.coords for r in g.interiors]); rings = [list(g.exterior.coords[:-1])] + [list(r.coords[:-1] if not r.is_ccw else r.coords[:0:-1]) for r in g.interiors]; pts = [p for r in rings for p in r]
        for t in tessellate_polygon([[(*p, 0) for p in r] for r in rings]):
            a, b, c = (pts[i] for i in t); turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            if abs(turn) > 1e-9: out.append([(p[0] * size, p[1] * size, depth) for p in ((a, b, c) if turn > 0 else (c, b, a))])
        if depth > .03:                           # small signs are painted, not raised
            for r in rings: out += [[(a[0] * size, a[1] * size, -depth), (b[0] * size, b[1] * size, -depth), (b[0] * size, b[1] * size, depth), (a[0] * size, a[1] * size, depth)] for a, b in zip(r, r[1:] + r[:1])]
    return out


def letters(k, word, x, y, z, size, mat, turn, depth=.05):
    """Raised letters centred at x, y whose face looks along the angle `turn`."""
    tx, ty = math.cos(turn), math.sin(turn)
    for f in glyphs(word, size, depth): k.face([(x - a * ty + c * tx, y + a * tx + c * ty, z + b) for a, b, c in f], mat)
