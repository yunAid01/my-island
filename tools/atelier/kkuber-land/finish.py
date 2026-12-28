"""The last round, house by house: each surveyed building gets a figure of its own on the roof and planted, furnished walls.

Nothing is guessed: roofs and walls are found by probing what was really built, so every plinth sits on its roof
and every bed lies on the soil against its wall.
"""
import json, math
from random import Random
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
import charm, craft, toys
from bunting import strings
from dressing import hull
from animals import ball
from form import Kit, beam, ccw, lathe
from groundmap import wide
from mass import Frame
from names import board
from shops import letters
from stamp import stamp
from towers import faces

# area (x0, y0, x1, y1), what its houses show; the first area that holds a house counts, the list goes round
QUARTERS = (
    ((-140, -210, 70, 70), 'burger guitar jukebox popcorn star doughnut camera'),
    ((-90, -20, 320, 300), 'cone popcorn star gift tophat doughnut cupcake drum camera lolly teacup crown book candy melon pinwheel mug'),
    ((150, -460, 300, -256), 'mug bell pretzel acorn cheese cask loaf vane pumpkin mushroom apple bear strawberry'),
    ((-300, -150, -140, 130), 'windmill fox tortoise book crown rabbit mushroom lion key lolly blocks drum pinwheel candy hive tophat gift'),
    ((130, -460, 800, 40), 'lion acorn panda hive rabbit fox bear duck melon apple pot vane camera pumpkin'),
    ((-300, 330, 80, 620), 'beachball swimring starfish shell duck melon fish boat cone'),
    ((-400, -400, -80, -200), 'pot palette teacup strawberry loaf hive rabbit apple cupcake'),
    ((-900, -900, 900, 900), 'popcorn doughnut fish pig camera star bell pumpkin vane cask gift mug boat palette'))
TIPPY = ('cone', 'strawberry', 'apple', 'acorn', 'beachball', 'doughnut', 'pretzel', 'candy')      # these rest in a cup, not on their tip
PLAIN = ((-236, -66), (-268, -91), (-236, -99), (-212, -105), (-235, -165), (150, 90), (80, 130), (-46, 20), (204, 134), (228, 133), (219, 126), (-212, 67), (127, -145), (57, -215), (270, -104))      # cloth canopies carry nothing; the rest are crowned already by domes, towers, masts or sails
WALLS, SIGNS = ('place-',), []

def figure(name): return getattr(charm, name, None) or getattr(toys, name, None)

class Probe:
    """Everything built so far as one tree of faces, with the paint of each."""
    def __init__(self, land):
        self.land, verts, polys, self.paint = land, [], [], []
        for o in bpy.context.scene.objects:
            if o.type != 'MESH' or not o.name.startswith(WALLS): continue
            n = len(verts); w = o.matrix_world; verts += [w @ v.co for v in o.data.vertices]; polys += [tuple(n + i for i in p.vertices) for p in o.data.polygons]; self.paint += [o.data.materials[p.material_index].name for p in o.data.polygons]
        self.tree = BVHTree.FromPolygons(verts, polys)

    def down(self, x, y): h = self.tree.ray_cast(Vector((x, y, 200)), Vector((0, 0, -1))); return h[0].z if h[0] is not None else None

    def wall(self, f, u, h, far=2.4):
        """How far the wall is from a point `far` in front of the footprint line, h above the soil; None if it is not one."""
        return self.level(f, u, self.land.at(*f.at(u, -far)) + h, far)

    def level(self, f, u, z, far=2.4):
        """The same at a given height above the sea."""
        x, y = f.at(u, -far); way = Vector((f.at(u, 0)[0] - x, f.at(u, 0)[1] - y, 0)).normalized(); t = self.tree.ray_cast(Vector((x, y, z)), way, far * 2 + 1); return (t[3], self.paint[t[2]]) if t[0] is not None and t[1].dot(way) < -.9 else (None, '')

def crownpiece(k, probe, f, name, area, rng):
    """Finds a level or gently pitched stretch of roof near the front and stands the figure on a plinth there."""
    size = min(2.7, max(.9, .7 + area ** .5 * .045)); r = .62 * size; best = None
    for v in (1.7, 2.6, 3.8, 5.2):
        for u in (.5, .36, .64, .22, .78):
            x, y = f.at(f.long * u, v * max(1, size * .8)); z = [probe.down(*(np.array((x, y)) + d)) for d in ((0, 0), (r, r), (-r, r), (r, -r), (-r, -r), (r * 1.5, 0), (-r * 1.5, 0), (0, r * 1.5), (0, -r * 1.5))]
            if any(q is None for q in z): continue
            rise, high = max(z) - min(z), z[0] - probe.land.at(x, y)
            if rise > 1.9 or not 2.6 < high < 13: continue
            score = rise + v * .12 + abs(u - .5); best = min(best or (9e9,), (score, x, y, min(z), max(z)))
    if not best: return False
    _, x, y, low, top = best; turn = f.turn; words = board(name); tall = .42 + .16 * size; wide_ = len(words) * tall * .86 + .5; top += tall * 1.45 + .12; k.box(x, y, low - .3, r * 2, r * 2, top - low + .3, 'ivory', turn); k.box(x, y, top, r * 2.3, r * 2.3, .16, ('gold', 'terracotta', 'copper')[rng.randrange(3)], turn); mid = (x - f.a[0]) * f.t[0] + (y - f.a[1]) * f.t[1]; g = Frame(f.at(0, (y - f.a[1]) * f.t[0] - (x - f.a[0]) * f.t[1] - r), f.at(f.long, (y - f.a[1]) * f.t[0] - (x - f.a[0]) * f.t[1] - r)); a, b, low = mid - wide_ / 2, mid + wide_ / 2, top - tall * 1.45
    craft.slab(k, g, a - .07, b + .07, low - .07, top + .02, .1, 'gold', -.06); craft.slab(k, g, a, b, low, top - .05, .14, ('royal', 'wine', 'green-rail', 'timber-dark')[rng.randrange(4)]); letters(k, lambda u, v, d: (*g.at(mid + u, -.165 - d), low + tall * .4 + v), words, tall, 'ivory', 0, 1); top += .16
    if name in TIPPY: lathe(k, x, y, top, [(.5 * size, 0), (.44 * size, .12 * size), (.5 * size, .42 * size), (.42 * size, .42 * size), (.3 * size, .1 * size)], 'gold', 12); top += .1 * size
    stamp(k, figure(name), x, y, top - .02, turn, size); SIGNS.append((words, *g.at(mid, 0), top, *g.at(mid, -1))); return True

def bed(k, f, u0, u1, back, z, tones, rng):
    """Kerbed flower bed: coral kerb stones, soil, bushes behind, blossom in front."""
    deep = .85; p = lambda u, d, h: (*f.at(u, -back - d), z + h); n = max(1, round((u1 - u0) / .78)); s = (u1 - u0) / n
    k.face([p(u0, 0, .16), p(u0, deep, .16), p(u1, deep, .16), p(u1, 0, .16)], 'soil-dark')
    for i in range(n): craft.slab(k, craft.shift(f, back), u0 + i * s + .02, u0 + (i + 1) * s - .02, z - .5, z + .24 + .02 * (i % 2), deep + .16, ('paving-red', 'cream')[i % 3 == 2], deep, under=False)
    for u in (u0, u1): k.box(*f.at(u, -back - deep / 2), z - .5, .16, deep, .74, 'paving-red', f.turn)
    for i in range(n):
        u = u0 + (i + .5) * s; r = rng.uniform(.34, .44); tuft(k, *f.at(u, -back - .32), z + .1, r, ('hedge', 'hedge-light')[i % 2]); t = tones[i % len(tones)]
        for d, e in ((-.16, .62), (.14, .72)): q = f.at(u + d, -back - e); h = rng.uniform(.2, .34); lathe(k, *q, z + .1, [(.1, 0), (.04, h)], 'hedge-light', 3); lathe(k, *q, z + .06 + h, [(.05, 0), (.15, .07), (0, .16)], t, 5)


def tuft(k, x, y, z, r, mat): lathe(k, x, y, z, [(r * .8, 0), (r, r * .7), (r * .66, r * 1.45), (0, r * 1.75)], mat, 6, x)


def topiary(k, x, y, z, rng):
    lathe(k, x, y, z - .3, [(.26, 0), (.26, .34), (.36, .78), (.4, .78), (.4, .9), (.32, .9)], 'terracotta', 10); lathe(k, x, y, z + .5, [(.34, 0), (0, .02)], 'soil-dark', 8); lathe(k, x, y, z + .5, [(.05, 0), (.045, .5)], 'bark', 5)
    if rng.random() < .5: [lathe(k, x, y, z + h, [(0, 0), (r * .8, r * .4), (r, r), (r * .8, r * 1.6), (0, r * 2)], 'hedge', 7) for h, r in ((.9, .43), (1.64, .27))]
    else: lathe(k, x, y, z + .92, [(0, 0), (.44, .1), (.3, .62), (.16, 1.02), (0, 1.3)], 'hedge', 9)


def goods(k, f, u, back, z, rng):
    """Things a shop leaves by its wall: a crate of fruit, a cask, a sack."""
    x, y = f.at(u, -back - .5); k.box(x, y, z - .15, .86, .6, .62, 'timber', f.turn + .1); fruit = rng.choice(('orange', 'red', 'yellow', 'hedge-light'))
    for i in range(6): ball(k, *f.at(u - .26 + .26 * (i % 3), -back - .36 - .26 * (i // 3)), z + .5, .14, fruit, 1, 5)
    stamp(k, charm.cask, *f.at(u + .92, -back - .5), z - .06, f.turn, .72); lathe(k, *f.at(u - .78, -back - .42), z - .1, [(.26, 0), (.34, .22), (.26, .52), (.12, .6), (.2, .74), (0, .72)], 'cream', 9)


def easel(k, f, u, back, z, name):
    """Folding menu board, leaning on itself."""
    for s in (1, -1): a = [(*f.at(u + d, -back - .62 - s * .3), z - .05) for d in (-.32, .32)]; b = [(*f.at(u + d, -back - .62 - s * .02), z + 1.08) for d in (-.32, .32)]; q = [a[0], a[1], b[1], b[0]] if s > 0 else [a[1], a[0], b[0], b[1]]; k.face(q, 'timber-dark'); k.face([(c[0], c[1], c[2]) for c in q[::-1]], 'timber'); beam(k, a[0], b[0], .07, .05, 'timber'); beam(k, a[1], b[1], .07, .05, 'timber'); beam(k, b[0], b[1], .07, .06, 'timber', True)
    g = craft.shift(f, back + .62); P = lambda d, h: (*g.at(u + d, -.32 + h * .25), z + h); k.face([P(-.2, .75), P(.2, .75), P(.2, .8), P(-.2, .8)], 'ivory'); k.face([P(-.2, .58), P(.12, .58), P(.12, .63), P(-.2, .63)], 'yellow'); k.face([P(-.2, .4), P(.16, .4), P(.16, .45), P(-.2, .45)], 'rose-pink')


def wallside(k, probe, f, keep, tones, rng, busy):
    """Walk along one wall and use each free stretch: beds, goods, a board, clipped trees by the doors."""
    land = probe.land; step = .7; run = []; n = int(f.long / step)
    def close():
        if len(run) < 2: run.clear(); return
        us, back, z = [r[0] for r in run], max(r[1] for r in run), min(r[2] for r in run); a, b = us[0] - .25, us[-1] + .25; run.clear()
        if b - a < 2.6 and busy and rng.random() < .55: (goods if b - a > 2.1 else easel)(k, f, (a + b) / 2, back, z + .02, *((rng,) if b - a > 2.1 else ('',))); return
        while b - a > 1.1: e = min(b, a + rng.uniform(2.2, 4.4)); e = b if b - e < 1.3 else e; rng.random() < .72 and bed(k, f, a, e, back, z, tones, rng); a = e + .5
    for i in range(n):
        u = (i + .5) * step; x, y = f.at(u, -.6); d, paint = probe.wall(f, u, .55); low, _ = probe.wall(f, u, .2); z = [land.at(*f.at(u, -q)) for q in (.2, .8, 1.4)]
        good = d is not None and low is not None and abs(d - low) < .5 and 1.2 < d < 3.2 and max(z) - min(z) < .28 and not paint.startswith('glass') and not keep.intersects(Point(*f.at(u, d - 2.4 - .5)).buffer(.62))
        if good and run and (abs(z[1] - run[-1][2]) > .1 or abs((2.4 - d) - run[-1][1]) > .25 or z[1] - min(r[2] for r in run) > .16): close()
        if good: run.append((u, 2.4 - d, z[1]))
        else: close()
    close()


def finish(park):
    land, data = park.land, park.data; bpy.context.view_layer.update(); probe = Probe(land); count = {}; done = 0; zones, tops = {}, {}      # what stands by the walls is dropped from afar, what stands on the roofs is not
    lanes = [LineString(w['line']).buffer(wide(w) / 2 + .1) for w in data['ways'] if w['kind'] not in ('pedestrian',)] + [LineString(w['line']).buffer(1.6) for w in data['ways']]
    doors = [Point(f.at(u, 0)).buffer(w + 1.35) for f, u, w in craft.DOORS]; ends = prep(unary_union([Point(f.at(u, -.6)).buffer(w + .1) for f, u, w in craft.DOORS])); keep = prep(unary_union(lanes + doors + [Polygon(r).buffer(.3) for r in data['ponds']])); near = unary_union([LineString(w['line']) for w in data['ways']]); shut = prep(unary_union(lanes))
    for i, b in enumerate(data['buildings']):
        s = Polygon(b).buffer(0); c = s.centroid; rng = Random(i); q = next(n for n, (box, _) in enumerate(QUARTERS) if box[0] <= c.x <= box[2] and box[1] <= c.y <= box[3]); names = [w for w in QUARTERS[q][1].split() if figure(w)]
        k, h = (d.setdefault((round(c.x / 150), round(c.y / 150)), Kit()) for d in (zones, tops)); walls = [f for f in faces(ccw([tuple(p) for p in s.exterior.coords[:-1]])) if f.long > 2.4]
        if not walls: continue
        front = min(walls, key=lambda f: near.distance(Point(*f.at(f.long / 2, -3))) - min(f.long, 14) * .35)
        if not any(s.distance(Point(p)) < 12 for p in PLAIN):
            spots = [front] + [Frame(f.at(j * f.long / n, 0), f.at((j + 1) * f.long / n, 0)) for f in walls if f is not front and f.long > 22 and near.distance(Point(*f.at(f.long / 2, -3))) < 12 for n in (int(f.long // 18),) for j in range(n)]      # long terraces: one for every few houses
            for j, f in enumerate(spots[:7]): ok = crownpiece(h, probe, f, names[count.get(q, 0) % len(names)], s.area if j == 0 and len(spots) < 3 else min(s.area, 420), rng); count[q] = count.get(q, 0) + ok; done += ok
        tones = (('rose-red', 'rose-pink', 'rose-white'), ('bloom-yellow', 'rose-red', 'bloom-orange'), ('bloom-violet', 'rose-pink', 'bloom-yellow'), ('rose-pink', 'rose-white', 'bloom-violet'))[i % 4]
        for f in walls: near.distance(Point(*f.at(f.long / 2, -3))) < 13 and wallside(k, probe, f, keep, tones, rng, s.area > 60)
    for i, (f, u, w) in enumerate(craft.DOORS):             # a clipped tree each side of the wider doors
        rng = Random(i); mid = f.at(u, 0)
        if w < .9 or i % 3 == 2: continue
        for e in (u - w - .95, u + w + .95):
            x, y = f.at(e, -.75); d, _ = probe.wall(f, e, .5); z = [land.at(x + a, y + b) for a, b in ((0, 0), (.4, 0), (-.4, 0), (0, .4), (0, -.4))]
            if d is None or not 1.7 < d < 2.6 or max(z) - min(z) > .2 or shut.intersects(Point(x, y).buffer(.45)) or ends.intersects(Point(x, y).buffer(.4)): continue
            topiary(zones.setdefault((round(mid[0] / 150), round(mid[1] / 150)), Kit()), x, y, min(z), rng)
    print('strings of pennants', strings(park, zones, prep(unary_union([Polygon(b).buffer(.8) for b in data['buildings']] + [Polygon(r).buffer(.6) for r in data['ponds']] + hull(('place-street-gate', 'place-play', 'place-square', 'ride-', 'spin-', 'swing-', 'wheel-', 'water-'), land, .5) + lanes))))
    for kind, group in (('charm', zones), ('sign', tops)): [k.faces and k.bake(f'place-{kind}-{a}-{b}'.replace('--', '-m')) for (a, b), k in group.items()]
    (park.out / 'signs.json').write_text(json.dumps(SIGNS, ensure_ascii=False)); print('figures on roofs', done, 'for', len(data['buildings']), 'buildings')
