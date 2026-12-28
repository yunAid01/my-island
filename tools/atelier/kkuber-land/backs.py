"""Walls nobody dressed: the backs and gable ends that a visitor on a path would still see get windows, a stone foot and climbing roses.

Bare stretches are found by probing what stands there, never by a list, so a wall that already has windows is left alone.
"""
import math
from random import Random
import bpy
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
import craft
from finish import Probe
from form import Kit, ccw, lathe
from mass import Frame
from towers import faces

SEEN, STEP, FLOOR, FAR = 17, .5, 3.7, 4.5           # metres from a path; probing step; one storey to the next; how far out a probe starts
BARE = ('glass', 'frame', 'wine', 'cast-rock', 'gold', 'rock', 'soil', 'water', 'steel', 'deck', 'granite', 'cloth', 'thatch', 'roof')
LOOKS = (('ivory', 'green-rail', 'rose-red'), ('ivory', 'royal', 'bloom-yellow'), ('timber-dark', 'wine', 'rose-pink'), ('ivory', 'copper', 'rose-white'))
found, taken = {}, []


def bare(probe, f, u, z, heights):
    """Distance of a flat, unglazed wall over all these heights, or None."""
    got = [probe.level(f, u, z + h, FAR) for h in heights]
    if any(d is None or p.startswith(BARE) for d, p in got): return None
    d = [q for q, _ in got]
    if max(d) - min(d) > .07 or not 1.2 < d[0] < 8.5 or len({p for _, p in got}) > 1: return None
    found[got[0][1]] = found.get(got[0][1], 0) + 1; return d[0], got[0][1]


def climber(k, f, u, z, tone, rng, tall=2.7):
    """Rose on a trellis: the laths are fixed to the wall and the stem starts in the soil."""
    for s in (-.5, 0, .5): craft.slab(k, f, u + s - .03, u + s + .03, z - .2, z + tall, .07, 'timber', under=False)
    for h in (.5, 1.2, 1.9, 2.5): craft.slab(k, f, u - .62, u + .62, z + h, z + h + .06, .09, 'timber')
    lathe(k, *f.at(u, -.16), z - .3, [(.05, 0), (.04, tall * .8)], 'bark', 4)
    for i in range(13):
        h = .35 + i * (tall - .3) / 13; x, y = f.at(u + .46 * math.sin(i * 2.3), -.17); r = rng.uniform(.2, .3); lathe(k, x, y, z + h, [(0, -r * .6), (r, 0), (0, r * .8)], ('hedge', 'hedge-light')[i % 2], 5, i)
        if i % 2: lathe(k, *f.at(u + .46 * math.sin(i * 2.3) + .1, -.36), z + h + .04, [(0, -.07), (.1, 0), (0, .09)], tone, 5)


def dress(k, probe, f, look, rng, doors):
    """One wall: split into flat runs, then bays of about three metres."""
    land = probe.land; trim, wood, bloom = look; runs, run = [], []
    for i in range(int(f.long / STEP) + 1):
        u = min(f.long - .1, i * STEP + .1); z = land.at(*f.at(u, -.3)); d = bare(probe, f, u, z, (.75, 1.4, 2.1, 2.35)) if not doors.contains(Point(f.at(u, 0))) else None
        if d is not None and run and d[1] == run[-1][1][1] and abs(d[0] - run[-1][1][0]) < .06 and abs(z - run[-1][2]) < .3: run.append((u, d, z)); continue
        if run: runs.append(run)
        run = [(u, d, z)] if d is not None else []
    if run: runs.append(run)
    made = 0
    for run in runs:
        a, b = run[0][0], run[-1][0]
        if b - a < 2.6: continue
        g = craft.shift(f, FAR - run[0][1][0]); soil = [land.at(*g.at(r[0], -.2)) for r in run]; low, high = min(soil), max(soil); n = max(1, round((b - a) / 3.1)); wide = (b - a) / n
        if high - low < 1.1 and not any(math.dist(g.at((a + b) / 2, 0), q) < 1.6 for q in taken): craft.slab(k, g, a, b, low - .5, high + .46, .09, 'stone', under=False)
        for i in range(n):
            u = a + (i + .5) * wide; spot = g.at(u, 0)
            if any(math.dist(spot, q) < 1.6 for q in taken): continue
            taken.append(spot); z = max(land.at(*g.at(u + e, -.3)) for e in (-.6, 0, .6)); w = min(1.25, wide - 1.5)
            if n > 3 and i % 4 == 2: climber(k, g, u, z, bloom, rng)
            else: craft.window(k, g, u, z + 1.1, w if w > .7 else .8, 1.5 if bare(probe, f, u, z, (2.1, 2.8)) else .95, trim, 'glass-light', wood if wide > 2.95 else None, bloom if i % 2 == 0 else None, bars=(1, 1))
            made += 1; h = FLOOR
            while h < 15 and all(bare(probe, f, u + e, z + h, (.7, 1.2, 1.9, 2.6)) is not None for e in (-.95, 0, .95)): craft.window(k, g, u, z + h + 1, w if w > .7 else .8, 1.4, trim, 'glass-light', wood if wide > 2.95 else None, bars=(1, 1)); h += FLOOR
    return made


def built():
    """Frames of the walls as they really stand, for houses that were built off their surveyed line."""
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or not o.name.startswith('place-') or o.data.users > 1: continue
        for p in o.data.polygons:
            n = o.matrix_world.to_3x3() @ p.normal
            if abs(n.z) > .05 or p.area < 9 or o.data.materials[p.material_index].name.startswith(BARE): continue
            pts = [o.matrix_world @ o.data.vertices[i].co for i in p.vertices]; t = (-n.y, n.x); low = min(q.z for q in pts); u = sorted(((q.x - pts[0].x) * t[0] + (q.y - pts[0].y) * t[1]) for q in pts if q.z < low + 1.2)
            if len(u) > 1 and u[-1] - u[0] > 3 and max(q.z for q in pts) - low > 2.8: yield Frame(*((pts[0].x + t[0] * e, pts[0].y + t[1] * e) for e in (u[0], u[-1])))


def backs(park):
    land, data = park.land, park.data; bpy.context.view_layer.update(); probe = Probe(land); near = unary_union([LineString(w['line']) for w in data['ways']]); zones = {}; made = 0
    houses = [Polygon(b).buffer(0) for b in data['buildings']]; doors = prep(unary_union([Point(f.at(u, 0)).buffer(w + .8) for f, u, w in craft.DOORS]))
    walls = [f for s in houses for f in faces(ccw([tuple(p) for p in s.exterior.coords[:-1]]))] + list(built())
    for f in walls:
        x, y = f.at(f.long / 2, -2.2); i = int(abs(x) // 9 + abs(y) // 9)
        if f.long < 3 or near.distance(Point(x, y)) > SEEN: continue
        made += dress(zones.setdefault((round(x / 200), round(y / 200)), Kit()), probe, f, LOOKS[i % 4], Random(i), doors)
    for (a, b), k in zones.items(): k.faces and k.bake(f'place-back-{a}-{b}'.replace('--', '-m'))
    print('bare bays dressed', made, 'on', {p: n for p, n in sorted(found.items(), key=lambda q: -q[1])})
