"""What a shop hangs on its wall: striped cloths, lamps, picture signs, show windows, balconies, pennants, raised letters."""
import math
import numpy as np
from craft import LEAF, door, flowers, pane, pilaster, shift, slab, soil
from form import beam, lathe, tube


def awning(k, f, u0, u1, z, deep=1.25, drop=.5, tones=('red', 'ivory'), stripe=.42):
    """Striped cloth on arms with a scalloped edge."""
    n = max(3, round((u1 - u0) / stripe)) | 1; w = (u1 - u0) / n; p = lambda u, d, h: (*f.at(u, -d), h)
    for i in range(n):
        a, b, m = u0 + i * w, u0 + (i + 1) * w, tones[i % 2]; lo = z - drop
        k.face([p(a, deep, lo), p(b, deep, lo), p(b, 0, z), p(a, 0, z)], m); k.face([p(a, 0, z - .03), p(b, 0, z - .03), p(b, deep, lo - .03), p(a, deep, lo - .03)], m)
        edge = [(a, lo), (a, lo - .16), (a + w * .25, lo - .24), (a + w * .75, lo - .24), (b, lo - .16), (b, lo)]
        k.face([p(u, deep, h) for u, h in edge], m); k.face([p(u, deep - .02, h) for u, h in edge[::-1]], m)
    for u in (u0, u1): q = [p(u, 0, z), p(u, 0, z - drop), p(u, deep, z - drop)]; k.face(q, tones[0]); k.face(q[::-1], tones[0])


def lantern(k, f, u, z, s=1., metal='frame'):
    """Wall lamp on a curled arm; it glows at night."""
    p = lambda d, h: (*f.at(u, -d), z + h * s); tube(k, [p(0, 0), p(.2 * s, .16), p(.42 * s, .14), p(.45 * s, .02)], .022 * s, metal, 4); x, y = f.at(u, -.45 * s)
    slab(k, f, u - .06, u + .06, z - .16 * s, z + .16 * s, .03, metal); lathe(k, x, y, z - .5 * s, [(0, 0), (.09 * s, .06 * s), (.14 * s, .36 * s), (0, .37 * s)], 'lamp', 6); lathe(k, x, y, z - .15 * s, [(.19 * s, 0), (.05 * s, .13 * s), (0, .19 * s)], metal, 6)


def star(n=5, r=.24, inner=.45): return [(r * (1 if i % 2 == 0 else inner) * math.sin(i * math.pi / n), r * (1 if i % 2 == 0 else inner) * math.cos(i * math.pi / n)) for i in range(n * 2)][::-1]


SIGNS = {   # what the shop sells, drawn as flat pieces: (outline, colour)
    'cone': [([(-.13, .02), (0, -.26), (.13, .02)], 'butter'), ([(.15 * math.cos(t), .02 + .2 * math.sin(t)) for t in np.linspace(0, math.pi, 8)], 'rose')],
    'cup': [([(-.15, .1), (-.1, -.2), (.1, -.2), (.15, .1)], 'ivory'), ([(.13, .05), (.12, -.1), (.22, -.08), (.23, .04)], 'ivory'), ([(-.05, .14), (.05, .14), (.02, .25), (-.03, .25)], 'cyan')],
    'star': [(star(), 'yellow')], 'flower': [(star(6, .25, .6), 'rose-pink'), ([(.08 * math.cos(t), .08 * math.sin(t)) for t in np.arange(8) / 8 * math.tau], 'yellow')],
    'bread': [([(.24 * math.cos(t), .13 * math.sin(t)) for t in np.arange(12) / 12 * math.tau], 'orange'), ([(-.1, -.02), (-.05, -.02), (-.02, .08), (-.07, .08)], 'cream'), ([(.02, -.02), (.07, -.02), (.1, .08), (.05, .08)], 'cream')],
    'hat': [([(-.24, -.1), (.24, -.1), (.24, -.04), (-.24, -.04)], 'gold'), ([(-.13, -.04), (.13, -.04), (.15, .2), (-.15, .2)], 'red')],
}


def hanging(k, f, u, z, what, tone='royal'):
    """Round board on an iron arm, square to the wall, the same picture on both sides."""
    slab(k, f, u - .05, u + .05, z - .1, z + .5, .03, 'frame'); tube(k, [(*f.at(u, -d), z + h) for d, h in ((0, .4), (.95, .4))], .025, 'frame', 4); tube(k, [(*f.at(u, -d), z + h) for d, h in ((0, 0), (.3, .06), (.4, .38))], .018, 'frame', 4)
    ring = [(.36 * math.cos(t), .36 * math.sin(t)) for t in np.arange(16) / 16 * math.tau]; c = z + .02
    for s in (1, -1):
        q = lambda pts, o: [(*f.at(u + s * o, -.55 - x), c + y) for x, y in (pts if s < 0 else pts[::-1])]; k.face(q(ring, .03), tone)
        for shape, mat in SIGNS[what]: k.face(q(shape, .045 + .006 * SIGNS[what].index((shape, mat))), mat)
    for (a, b), (d, e) in zip(ring, ring[1:] + ring[:1]): k.face([(*f.at(u + o, -.55 - x), c + y) for o, x, y in ((.03, a, b), (.03, d, e), (-.03, d, e), (-.03, a, b))], 'gold')


def shopfront(k, f, u0, u1, z=None, tone='royal', trim='ivory', cloth=None, sign=None, side=.5, high=3.6):
    """One shop: plinth, two posts, show windows each side of a door, transom lights, name board, cloth and lamps. Returns its top."""
    low, up = soil(f, u0, u1); z = up + .04 if z is None else max(z, up + .02); w = u1 - u0; leaves = 2 if w > 4.6 else 1; half = leaves * LEAF / 2 + .2; m = u0 + max(half + .9, min(w - half - .9, w * side))
    slab(k, f, u0, u1, low - .8, z + .08, .14, 'granite', under=False)
    for u in (u0 + .21, u1 - .21): pilaster(k, f, u, z, z + high - .5, tone, .36, .2)
    door(k, f, m, z, leaves, tone, trim, True)
    for a, b in ((u0 + .42, m - half), (m + half, u1 - .42)):
        if b - a < .5: continue
        slab(k, f, a, b, z + .08, z + .52, .13, tone); slab(k, f, a, b, z + .52, z + .6, .2, trim); n = max(1, round((b - a) / 1.05)); [pane(k, f, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, z + .6, z + 2.85, 'glass-light', .03) for i in range(n)]
        for i in range(n + 1): u = a + (b - a) * i / n; slab(k, f, max(a, u - .035), min(b, u + .035), z + .6, z + 2.85, .1, trim, under=False)
        slab(k, f, a, b, z + 2.3, z + 2.38, .11, trim); slab(k, f, a, b, z + 2.78, z + 2.87, .12, trim)
    slab(k, f, u0, u1, z + high - .5, z + high, .3, tone); slab(k, f, u0 + .25, u1 - .25, z + high - .41, z + high - .09, .33, trim, .3); slab(k, f, u0 - .05, u1 + .05, z + high, z + high + .12, .46, trim)
    if cloth: awning(k, shift(f, .3), u0 + .2, u1 - .2, z + high - .5, 1.2, .42, (cloth, 'ivory'))
    if sign: hanging(k, f, u1 - .2 if side < .5 else u0 + .2, z + high + .55, sign, tone)
    for u in (u0 + .21, u1 - .21): lantern(k, shift(f, .2), u, z + 2.45, .8)
    return z + high + .12


def balcony(k, f, u0, u1, z, deep=.95, rail='frame', floor='ivory', flower=None):
    """Slab on brackets with a 1.1 m railing."""
    slab(k, f, u0, u1, z - .16, z, deep, floor)
    for u in (u0 + .25, u1 - .25): q = [(*f.at(u, 0), z - .16), (*f.at(u, 0), z - .75), (*f.at(u, -deep * .8), z - .16)]; [beam(k, a, b, .12, .12, floor) for a, b in ((q[1], q[2]),)]
    line = [(u0 + .05, 0), (u0 + .05, deep - .05), (u1 - .05, deep - .05), (u1 - .05, 0)]
    for (a, d), (b, e) in zip(line, line[1:]):
        for h, t in ((1.08, .06), (.12, .035)): beam(k, (*f.at(a, -d), z + h), (*f.at(b, -e), z + h), t, t, rail)
        n = max(1, round(math.hypot(b - a, e - d) / .19))
        for i in range(n): s = (i + .5) / n; x, y = f.at(a + (b - a) * s, -(d + (e - d) * s)); beam(k, (x, y, z), (x, y, z + 1.08), .025, .025, rail)
    if flower: flowers(k, shift(f, deep - .02), u0 + .1, u1 - .1, z + .62, flower)


def flag(k, x, y, z, tone='red', h=2.4, turn=0.):
    """Pennant with a wave in it, seen from both sides."""
    lathe(k, x, y, z, [(.045, 0), (.03, h), (.08, h + .05), (0, h + .16)], 'gold', 5); c, s = math.cos(turn), math.sin(turn); n = 4
    for i in range(n):
        a, b = i / n, (i + 1) / n; q = lambda t, e: (x + c * t * 1.3 - s * .14 * math.sin(t * 5), y + s * t * 1.3 + c * .14 * math.sin(t * 5), z + h - .1 - .36 + e * .36 * (1 - t * .92)); pts = [q(a, -1), q(b, -1), q(b, 1), q(a, 1)]; k.face(pts, tone); k.face(pts[::-1], tone)


def typeface():
    """Jua, the lettering of 꾸익섬, unpacked once from the game's own web font."""
    import bpy
    from fontTools.ttLib import TTFont
    from form import HERE, OUT
    path = OUT / 'Jua.ttf'
    if not path.exists(): f = TTFont(HERE.parents[2] / 'web/Jua-Regular.woff2'); f.flavor = None; f.save(path)
    return bpy.data.fonts.load(str(path), check_existing=True)


def letters(k, place, text, size, mat, deep=.12, fine=2):
    """Raised letters, or painted ones with deep=0. place(u, v, out) turns a point of the flat text (centred, u right, v up) into the world."""
    import bpy
    c = bpy.data.curves.new('sign', 'FONT'); c.font = typeface(); c.body, c.size, c.align_x, c.resolution_u, c.extrude = text, size, 'CENTER', fine, deep / 2; c.fill_mode = 'BOTH' if deep else 'FRONT'; o = bpy.data.objects.new('sign', c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    for p in m.polygons:
        q = [place(v.x, v.y, v.z + deep / 2) for v in (m.vertices[i].co for i in p.vertices)]; k.face(q if deep or p.normal.z > 0 else q[::-1], mat)
    o.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.curves.remove(c)
