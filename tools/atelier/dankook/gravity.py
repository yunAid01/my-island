"""Nothing hangs in the air: every loose part of every building has to touch something that in the end stands on the ground.

/path/to/python tools/atelier/dankook/gravity.py        (after build.py)
"""
import json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from ground import Ground
from ways import settle

REACH = .16                                   # glazing bars and signs sit this far off the wall on fixings nobody models


class Groups:
    def __init__(self, n): self.up = list(range(n))

    def top(self, i):
        while self.up[i] != i: self.up[i] = self.up[self.up[i]]; i = self.up[i]
        return i

    def join(self, a, b): self.up[self.top(a)] = self.top(b)


def loose(o, soil):
    """Groups of faces that reach neither the ground nor anything that does."""
    me = o.data; spots = [o.matrix_world @ v.co for v in me.vertices]; faces = [tuple(p.vertices) for p in me.polygons]; tree = BVHTree.FromPolygons(spots, faces); g, seen = Groups(len(faces) + 1), {}; ground = len(faces)
    for i, f in enumerate(faces):             # shared corners
        for v in f: key = tuple(round(c, 3) for c in spots[v]); j = seen.setdefault(key, i); g.join(i, j)
    for i, f in enumerate(faces):
        if any(spots[v].z < soil(spots[v].x, spots[v].y) + .12 for v in f): g.join(i, ground)
    for i, f in enumerate(faces):             # near enough to be fixed on
        if g.top(i) == g.top(ground): continue
        mid = sum((spots[v] for v in f), Vector()) / len(f)
        for p in [mid] + [spots[v] for v in f]:
            for _, _, j, _ in tree.find_nearest_range(p, REACH): g.join(i, j)
    for part in groups(g, len(faces), ground):             # run through by a beam or slab, with no corner near
        for _, j in BVHTree.FromPolygons(spots, [faces[i] for i in part]).overlap(tree):
            if j not in part: g.join(part[0], j)
    return [(len(part), tuple(round(c, 1) for c in spots[faces[part[0]][0]]), me.materials[me.polygons[part[0]].material_index].name) for part in groups(g, len(faces), ground)]


def groups(g, n, ground):
    out = {}
    for i in range(n):
        if g.top(i) != g.top(ground): out.setdefault(g.top(i), []).append(i)
    return list(out.values())


if __name__ == '__main__':
    bpy.ops.wm.open_mainfile(filepath=str(HERE.parents[2] / '.local-only/dankook/dankook.blend'))
    data = json.loads((HERE / 'campus.json').read_text()); land = Ground(data); settle(data, land.campus); bad = 0
    for o in bpy.context.scene.objects:
        if not o.name.startswith(('bldg-', 'campus-', 'symbol', 'main-gate', 'fountain')) or o.name in ('campus-ground', 'campus-coast'): continue
        parts = loose(o, land.at); bad += len(parts)
        if parts: print(o.name, len(parts), sorted(parts, reverse=True)[:6])
    print('hanging in the air:', bad); sys.exit(bool(bad))
