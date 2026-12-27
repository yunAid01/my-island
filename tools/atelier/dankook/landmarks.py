"""Gate, symbol tower, bears, Deulsaem-gil, waterfall: documented sizes, photo-read shapes."""
import math
from random import Random
import bpy
import numpy as np
from shapely.geometry import Polygon
from mass import Frame, panel, pyramid
from props import blob
from shapes import Kit


def text(kit, word, x, y, z, size, mat, depth=.12):
    """Block letters as mesh, standing upright, readable from -Y."""
    font = bpy.data.curves.new(word, 'FONT')
    font.body, font.size, font.extrude, font.align_x, font.resolution_u = word, size, depth, 'CENTER', 2
    o = bpy.data.objects.new(word, font); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    for f in m.polygons: kit.face([(x + m.vertices[i].co.x, y - m.vertices[i].co.z, z + m.vertices[i].co.y) for i in f.vertices], mat)
    bpy.data.objects.remove(o)


def rough(kit, x, y, w, d, z0, z1, rng, mat='stone', row=.62):
    """Split-face masonry: every course and block juts a little differently."""
    n = round((z1 - z0) / row)
    for j in range(n):
        out = rng.uniform(0, .07)
        kit.box(x, y, z0 + j * (z1 - z0) / n, w + out, d + out, (z1 - z0) / n, mat if rng.random() > .2 else 'beige')


def tower():                                # 14 m: split pillar, slim pyramid (dark grey today), DKU, ring, two coins
    k, rng = Kit(), Random(14)
    k.drum(0, 0, -3, 6.2, 6.2, 4, 'stone', 36); k.drum(0, 0, 1, 6.4, 6.4, .2, 'granite', 36)
    a, b = [(-2.4, -2), (2.4, -2), (2.4, 2), (-2.4, 2)], [(-1.6, -1.2), (1.6, -1.2), (1.6, 1.2), (-1.6, 1.2)]
    for i in range(4): j = (i + 1) % 4; k.face([(*a[i], 1.2), (*a[j], 1.2), (*b[j], 2.5), (*b[i], 2.5)], 'granite')
    k.cap(b, 2.5, 'granite')
    for s in (-1, 1): rough(k, s * .66, 0, .86, 1.5, 2.5, 11, rng)
    rough(k, 0, 0, 2.2, 1.5, 11, 11.6, rng); rough(k, -.72, 0, .74, 1.5, 11.6, 12.3, rng); rough(k, .72, 0, .74, 1.5, 11.6, 12.3, rng); rough(k, 0, 0, 2.2, 1.5, 12.3, 12.7, rng)
    pyramid(k, [(-1.1, -.75), (1.1, -.75), (1.1, .75), (-1.1, .75)], 12.7, 1.3, 'granite-dark', .02)
    for s in (0, math.pi):
        t = Kit(); text(t, 'DKU', 0, -.85, 9.7, 1.75, 'letters'); text(t, '1947', 0, -.85, 9.2, .5, 'letters', .05)
        c, d = math.cos(s), math.sin(s)
        for f, m in zip(t.faces, t.mats): k.face([(t.verts[i][0] * c - t.verts[i][1] * d, t.verts[i][0] * d + t.verts[i][1] * c, t.verts[i][2]) for i in f], t.slots[m])
    ring = [(2.9 * math.cos(i * math.tau / 40), 1.5 * math.sin(i * math.tau / 40), 10.35 + .75 * math.cos(i * math.tau / 40)) for i in range(40)]
    for p, q in zip(ring, ring[1:] + ring[:1]):
        for lo, hi in ((-.07, .07),):
            k.face([(p[0], p[1], p[2] + lo), (q[0], q[1], q[2] + lo), (q[0], q[1], q[2] + hi), (p[0], p[1], p[2] + hi)], 'steel')
            k.face([(q[0], q[1], q[2] + lo), (p[0], p[1], p[2] + lo), (p[0], p[1], p[2] + hi), (q[0], q[1], q[2] + hi)], 'steel')
    for s in (-1, 1): coin(k, s * 3.9, -1.6, 2.25, 1.15, s * .45)
    return k


def coin(k, x, y, z, r, turn, thick=.45, hole=.36):
    c, s, n = math.cos(turn), math.sin(turn), 32
    p = lambda u, v, w: (x + u * c - w * s, y + u * s + w * c, z + v)
    rim = [(math.cos((i + .5) * math.tau / n), math.sin((i + .5) * math.tau / n)) for i in range(n)]
    sq = [(a / max(abs(a), abs(b)) * hole, b / max(abs(a), abs(b)) * hole) for a, b in rim]
    for i in range(n):
        j = (i + 1) % n; a, b, u, v = rim[i], rim[j], sq[i], sq[j]; t = thick / 2
        k.face([p(a[0] * r, a[1] * r, -t), p(b[0] * r, b[1] * r, -t), p(*v, -t), p(*u, -t)], 'granite')
        k.face([p(b[0] * r, b[1] * r, t), p(a[0] * r, a[1] * r, t), p(*u, t), p(*v, t)], 'granite')
        k.face([p(b[0] * r, b[1] * r, -t), p(a[0] * r, a[1] * r, -t), p(a[0] * r, a[1] * r, t), p(b[0] * r, b[1] * r, t)], 'granite')
        k.face([p(*u, -t), p(*v, -t), p(*v, t), p(*u, t)], 'granite-dark')


def gate():                                 # 32 m x 7.8 m: two stepped granite sails, teal brackets
    k = Kit()
    for s in (-1, 1):
        for i in range(6):
            g, y = i * .62, i * .42
            shape = [(6.6, -3), (6.6, 3.3), (5.9, 3.3), (5.9, 7.2 - g * .7), (6.7, 7.8 - g), (16 - g, 2.9), (11.6 - g, -3)]
            pts = [(s * u, v) for u, v in shape]
            if s > 0: pts = pts[::-1]
            pts = pts[::-1]
            lo, hi = y, y + .44
            k.face([(u, lo, v) for u, v in pts][::1] if s > 0 else [(u, lo, v) for u, v in pts], 'granite')
            k.face([(u, hi, v) for u, v in pts[::-1]], 'granite')
            for a, b in zip(pts, pts[1:] + pts[:1]): k.face([(b[0], lo, b[1]), (a[0], lo, a[1]), (a[0], hi, a[1]), (b[0], hi, b[1])], 'granite' if i % 2 else 'stone')
        for z, w in ((5.5, 1.4), (4.1, 1.4)): k.box(s * 6.1, 1.1, z, w, 2.5, .3, 'teal')
        k.box(s * 6.7, 1.1, 4.1, .3, 2.5, 1.7, 'teal')
        for x, y, h in ((9, -1.5, .7), (11, -2, .5), (12.6, -1.2, .9)): k.box(s * x, y, -.6, 1.3, 1, h + .6, 'white')
        text(k, 'DKU 단국대학교' if s < 0 else 'DANKOOK UNIV.', s * 9.6, -.06, 3.9, .62, 'letters', .04)
    return k


def stream(land):
    """Deulsaem-gil: exactly 219 steps in flights with paved landings, water running down the middle."""
    k, line, rise = Kit(), land.stair, land.rise
    long, flights, tread = line.length, 15, .36
    counts = [219 // flights + (i < 219 % flights) for i in range(flights)]
    h = float(rise[-1] - rise[0]) / 219
    parts, z, s, done = [], float(rise[0]) + .14, 0, 0
    for c in counts:                        # a flight sits where the hill reaches its middle height
        run = c * tread
        mid = float(np.interp(rise[0] + (done + c / 2) * h, rise, np.linspace(0, long, len(rise))))
        start = max(s + 1.6, min(mid - run / 2, long - run * 1.02 - (219 - done - c) * tread - 1.6 * (flights - counts.index(c))))
        parts.append((s, start, z, 0)); parts += [(start + i * tread, start + (i + 1) * tread, z + (i + 1) * h, 1 + i) for i in range(c)]
        s, z, done = start + run, z + c * h, done + c
    parts.append((s, long, z, 0))
    for a, b, top, step in parts:
        p, q = line.interpolate(a), line.interpolate(min(b, long))
        if p.distance(q) < .05: continue
        f = Frame((p.x, p.y), (q.x, q.y)); u = f.long + .03
        for v0, v1, up, mat in ((-7, -1.5, 0, 'granite'), (1.5, 7, 0, 'granite'), (-1.6, -.95, .3, 'granite-dark'), (.95, 1.6, .3, 'granite-dark'), (-7.6, -7, .75 if step else .3, 'white'), (7, 7.6, .75 if step else .3, 'white')):
            k.prism(f.rect(0, u, v0, v1), top - 2.6, top + up, mat)
            if step and mat == 'granite': k.face([(*f.at(-.02, v1), top - .05), (*f.at(-.02, v0), top - .05), (*f.at(-.02, v0), top), (*f.at(-.02, v1), top)], 'stone-dark')
        k.prism(f.rect(0, u, -.95, .95), top - 1.6, top + (.02 if step else .08), 'fall' if step % 3 == 1 else 'water')
    return k


def waterfall(land, x, y, ring):
    """Rock wall and cascade on the hillside north of the pond, with the hexagonal pavilion."""
    k, rng, z = Kit(), Random(8), land.at(x, y)
    for i in range(130):
        u, h = rng.uniform(-15, 15), rng.random()
        r = rng.uniform(1, 2.3)
        if abs(u) < 1.6 and h > .1: continue
        top = max(z + h * 10 * (1 - (u / 19) ** 2), land.at(x + u, y + 15 + h * 7) + .6)
        blob(k, (x + u, y + 15 + h * 7 + rng.uniform(-1, 1), top - r * .5), r * 1.15, 'rock' if i % 3 else 'stone-dark', rng, 6, 4, .8, .3)
    for i in range(4): k.box(x, y + 16.6 + i * 1.7, z - 1, 2.6, 1.8, 3.4 + i * 2.5, 'granite-dark'); k.box(x, y + 15.6 + i * 1.7, z, 1.6, .12, 2.5 + i * 2.5, 'fall')
    shore = Polygon(ring).exterior
    for i in range(70):
        p = shore.interpolate(i / 70, True); r = rng.uniform(.45, 1.1)
        blob(k, (p.x + rng.uniform(-.5, .5), p.y + rng.uniform(-.5, .5), z), r, 'rock', rng, 6, 4, .7, .25)
    px, py = x - 24, y - 12; pz = land.at(px, py)
    hexa = [(px + 2.6 * math.cos(i * math.pi / 3), py + 2.6 * math.sin(i * math.pi / 3)) for i in range(6)]
    k.prism(hexa, pz - 1, pz + .4, 'granite')
    for a, b in hexa: k.drum(px + (a - px) * .85, py + (b - py) * .85, pz + .4, .13, .13, 2.6, 'brick-dark', 8)
    pyramid(k, hexa, pz + 3, 1.7, 'roof-dark', .9)
    return k
