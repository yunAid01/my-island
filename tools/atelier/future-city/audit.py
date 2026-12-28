"""Geometry tests on the built scene: glass against walls, loose parts, things without ground, anything in the way of traffic."""
import collections
import math
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from shapes import material

UP, DOWN = Vector((0, 0, 1)), Vector((0, 0, -1))


def world(o):
    if o.matrix_world.is_identity: return o.data
    m = o.data.copy(); m.transform(o.matrix_world); return m


class Solid:
    def __init__(self, o):
        self.o, self.me = o, world(o); co = [v.co for v in self.me.vertices]; self.tree = BVHTree.FromPolygons(co, [p.vertices for p in self.me.polygons])
        self.lo, self.hi = Vector(map(min, zip(*co))), Vector(map(max, zip(*co)))

    def near(self, q, by): return all(self.lo[i] - by < q.hi[i] and q.lo[i] - by < self.hi[i] for i in range(3))


def solids(scene, test): return {o.name: Solid(o) for o in scene.objects if o.type == 'MESH' and test(o.name)}


def windows(some, note=None, close=False):
    """Glazing with another wall within 0.9 m in front, and two panes in one plane on top of each other."""
    shut = 0
    for name, s in some.items():
        around = [q for q in some.values() if s.near(q, 1)]; me = s.me; glass = {i for i, m in enumerate(me.materials) if m.name.startswith('glass')}; planes = collections.defaultdict(list)
        for p in me.polygons:
            if p.material_index not in glass or abs(p.normal.z) > .3 or p.area < .3 or len(p.vertices) != 4: continue
            n, c = p.normal, p.center; vs = [me.vertices[i].co for i in p.vertices]; hidden = 0
            for v in [c] + [c.lerp(v, .8) for v in vs]:
                for q in around:
                    h = q.tree.ray_cast(v + n * .07, n, .9)
                    if h[0] is not None and q.me.materials[q.me.polygons[h[2]].material_index].name not in ('frame', 'steel', 'pearl', 'glow-warm', 'glow-white'): hidden += 1; break
            if hidden > 2:
                if close:
                    own = s.o.data
                    if 'stone-dark' not in own.materials: own.materials.append(material('stone-dark'))
                    own.polygons[p.index].material_index = own.materials.find('stone-dark'); shut += 1; continue
                note('window behind a wall', (name, tuple(round(x) for x in c), hidden))
            side = Vector((-n.y, n.x, 0)).normalized(); us = [(v - s.lo).dot(side) for v in vs]; zs = [v.z for v in vs]; planes[round(n.x, 1), round(n.y, 1), round(c.dot(n) * 4)].append((min(us), max(us), min(zs), max(zs), c))
        for group in planes.values():
            group.sort(key=lambda a: a[0])
            for i, a in enumerate(group):
                for b in group[i + 1:]:
                    if b[0] > a[1] - .15: break
                    if note and (a[4] - b[4]).length < (a[1] - a[0] + a[3] - a[2] + b[1] - b[0] + b[3] - b[2]) / 2 and min(a[3], b[3]) - max(a[2], b[2]) > .15: note('windows overlap', (name, tuple(round(x) for x in a[4])))
    return shut


def loose(solid, ground, note, slack=.07, hosts=()):
    """Every connected piece of an object must reach the ground or touch a piece that does; trim may also touch one of its `hosts`."""
    me = solid.me; root = {}

    def find(a):
        while root.setdefault(a, a) != a: root[a] = root[root[a]]; a = root[a]
        return a
    key = [tuple(round(x, 2) for x in v.co) for v in me.vertices]
    for p in me.polygons:
        a = find(key[p.vertices[0]])
        for i in p.vertices[1:]: root[find(key[i])] = a
    boxes, touch = {}, set(); hosts = [h for h in hosts if h.near(solid, 1)]
    for k in {k for k in key if k in root} if hosts else ():
        if find(k) not in touch and any((h.tree.find_nearest(k, slack + .03)[0]) is not None for h in hosts): touch.add(find(k))
    for k in {k for k in key if k in root}: b = boxes.setdefault(find(k), [list(k), list(k)]); b[0] = [min(x, y) for x, y in zip(b[0], k)]; b[1] = [max(x, y) for x, y in zip(b[1], k)]
    pieces = list(boxes.values()); held = [b[0][2] < ground((b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2) + .35 for b in pieces]; held = [h or r in touch for h, r in zip(held, boxes)]; cell = collections.defaultdict(list); G = 8

    def cells(b): return [(i, j) for i in range(math.floor((b[0][0] - slack) / G), math.floor((b[1][0] + slack) / G) + 1) for j in range(math.floor((b[0][1] - slack) / G), math.floor((b[1][1] + slack) / G) + 1)]
    for i, b in enumerate(pieces):
        for c in cells(b): cell[c].append(i)
    todo = [i for i, h in enumerate(held) if h]
    while todo:
        i = todo.pop(); b = pieces[i]
        for c in cells(b):
            for j in cell[c]:
                if not held[j] and all(b[0][a] - slack < pieces[j][1][a] and pieces[j][0][a] - slack < b[1][a] for a in range(3)): held[j] = True; todo.append(j)
    for b, h in zip(pieces, held):
        if not h: note('loose part in the air', (solid.o.name, tuple(round(x, 1) for x in b[0]), tuple(round(y - x, 1) for x, y in zip(*b))))
