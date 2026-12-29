"""Gate, symbol tower, waterfall: documented sizes, photo-read shapes."""
import jua
import math
from random import Random
import bpy
from shapely.geometry import Polygon
from mass import Frame, pyramid
from props import blob
from shapes import Kit


def text(kit, word, x, y, z, size, mat, depth=.12):
    """Block letters as mesh, standing upright, readable from -Y."""
    font = bpy.data.curves.new(word, 'FONT')
    font.font = jua.face(); font.body, font.size, font.extrude, font.align_x, font.resolution_u = word, size, depth, 'CENTER', 2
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
        t = Kit(); text(t, 'DKU', 0, -.85, 9.75, 1.15, 'letters'); text(t, '1947', 0, -.85, 9.2, .5, 'letters', .05)
        c, d = math.cos(s), math.sin(s)
        for f, m in zip(t.faces, t.mats): k.face([(t.verts[i][0] * c - t.verts[i][1] * d, t.verts[i][0] * d + t.verts[i][1] * c, t.verts[i][2]) for i in f], t.slots[m])
    ring = [(2.9 * math.cos(i * math.tau / 40), 1.5 * math.sin(i * math.tau / 40), 10.35 + .75 * math.cos(i * math.tau / 40)) for i in range(40)]
    for p, q in zip(ring, ring[1:] + ring[:1]):
        for lo, hi in ((-.07, .07),):
            k.face([(p[0], p[1], p[2] + lo), (q[0], q[1], q[2] + lo), (q[0], q[1], q[2] + hi), (p[0], p[1], p[2] + hi)], 'steel')
            k.face([(q[0], q[1], q[2] + lo), (p[0], p[1], p[2] + lo), (p[0], p[1], p[2] + hi), (q[0], q[1], q[2] + hi)], 'steel')
    for s in (-1, 1): k.box(s * 1.95, 0, 10.35 + s * .5 - .05, 1.95, .1, .1, 'steel')       # arms that carry the ring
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


def waterfall(land, x, y, ring):
    """Narrow cascade of dark rock climbing the hill behind the pond, with the round pavilion."""
    k, rng, z = Kit(), Random(8), land.at(x, y)
    slope = lambda t: max(z + t * 17, land.at(x, y + 13 + t * 26) + .4)
    for i in range(170):
        t = rng.random(); side = rng.uniform(-1, 1); wide = 6.5 - 3.6 * t; r = rng.uniform(.7, 1.5)
        dip = 1.1 * max(0, 1 - abs(side) * wide / 1.4)
        blob(k, (x + side * wide, y + 13 + t * 26, slope(t) + r * .35 - dip), r, 'rock' if i % 3 else 'granite-dark', rng, 6, 4, .85, .3)
    for i in range(7):
        t = i / 7; k.box(x, y + 13 + t * 26 + 1.2, slope(t) - .6, 1.7, .3, slope(t + 1 / 7) - slope(t) + .9, 'fall'); k.box(x, y + 13 + t * 26 + 3, slope(t + 1 / 7) - .4, 1.9, 3.4, .5, 'fall')
    shore = Polygon(ring).exterior
    for i in range(70):
        p = shore.interpolate(i / 70, True); r = rng.uniform(.4, .9)
        blob(k, (p.x + rng.uniform(-.5, .5), p.y + rng.uniform(-.5, .5), z), r, 'rock' if i % 3 else 'leaf-dark', rng, 6, 4, .7, .25)
    px, py = 238, 106; pz = land.at(px, py)
    hexa = [(px + 2.6 * math.cos(i * math.pi / 3), py + 2.6 * math.sin(i * math.pi / 3)) for i in range(6)]
    k.prism(hexa, pz - 1, pz + .4, 'granite')
    for a, b in hexa: k.drum(px + (a - px) * .85, py + (b - py) * .85, pz + .4, .13, .13, 2.6, 'brick-dark', 8)
    pyramid(k, hexa, pz + 3, 1.7, 'roof-dark', .9)
    return k


def quay(land, start=(-206, 353), way=(-.68, .733)):
    """Where the line through the gate reaches the water, and its heading."""
    s = 20
    while land.at(start[0] + way[0] * s, start[1] + way[1] * s) > land.sea + 1.3: s += 1
    return (start[0] + way[0] * s, start[1] + way[1] * s), way


def pier(k, land, at, way):
    """Dankook Island harbour: a stone jetty with lamps and the island's name."""
    f = Frame(at, (at[0] + way[0] * 60, at[1] + way[1] * 60)); z = land.sea + 1.5
    k.prism(f.rect(-6, 58, -4.5, 4.5), z - 9, z, 'granite', 'cobble'); k.prism(f.rect(46, 62, -11, 11), z - 9, z, 'granite', 'cobble')
    for u in range(0, 46, 9):
        for v in (-4.1, 4.1): k.drum(*f.at(u, v), z, .28, .22, .8, 'slate', 10); k.drum(*f.at(u + 4, v), z, .07, .05, 3.6, 'frame', 6); k.box(*f.at(u + 4, v), z + 3.6, .4, .4, .3, 'lamp', f.turn)
    word = Kit(); text(word, '단국섬', 0, -.3, 1.0, 3.4, 'letters', .3)
    k.box(*f.at(54, 0), z, 1.2, 11, .9, 'granite', f.turn)
    c, s = way[1], -way[0]                  # the name faces boats coming in
    x, y = f.at(54, 0)
    for g, m in zip(word.faces, word.mats): k.face([(x - word.verts[i][0] * c - word.verts[i][1] * -s * -1, y - word.verts[i][0] * s - word.verts[i][1] * c, z + word.verts[i][2]) for i in g], word.slots[m])
