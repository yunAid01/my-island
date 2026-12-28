"""The small things on a finished hall: roof plant, skylights, solar rows, rain pipes. Placed only where the roof or wall is really free.
Guesses, not surveyed: the references do not show these roofs from close by."""
import math, random
from shapely.geometry import MultiPoint, Polygon
from shapely.ops import unary_union
from mass import Frame
from shapes import ccw


def local(f, u, v): return lambda a, b: f.at(u + a, v + b)


def cooler(kit, f, u, v, z):
    """Air handler on skids: louvred sides, two fans on top, a duct that drops into the roof."""
    p = local(f, u, v)
    for b in (-.7, .7): kit.box(*p(0, b), z, 4, .16, .22, 'frame', f.turn)
    kit.box(*p(0, 0), z + .22, 3.8, 1.8, 1.6, 'white', f.turn)
    for b in (-.92, .92): kit.box(*p(-.5, b), z + .5, 2.3, .06, 1, 'louvre', f.turn)
    for a in (-1.1, .3): kit.drum(*p(a, 0), z + 1.82, .62, .62, .16, 'frame', 12); kit.drum(*p(a, 0), z + 1.98, .16, .16, .05, 'steel', 6)
    kit.box(*p(2.3, 0), z + .7, .9, .8, .7, 'steel', f.turn); kit.box(*p(2.75, 0), z, .7, .8, 1.4, 'steel', f.turn)


def units(kit, f, u, v, z):
    """Four outdoor units on a rack, pipes along the back."""
    p = local(f, u, v); kit.box(*p(0, 0), z, 5.2, .9, .14, 'concrete', f.turn); kit.box(*p(0, .62), z + .2, 5.2, .14, .12, 'steel', f.turn)
    for a in (-1.95, -.65, .65, 1.95): kit.box(*p(a, 0), z + .14, 1.05, .5, 1.3, 'white', f.turn); kit.box(*p(a - .1, -.27), z + .4, .68, .05, .68, 'frame', f.turn)


def skylight(kit, f, u, v, z):
    """Glazed ridge on a kerb."""
    p = local(f, u, v); kit.box(*p(0, 0), z, 4.6, 2, .45, 'white', f.turn); c = lambda a, b, h: (*p(a, b), z + h)
    for a in (-1.55, 0, 1.55):
        q = [c(a - .7, -.9, .47), c(a + .7, -.9, .47), c(a + .7, 0, 1), c(a - .7, 0, 1)]; r = [c(a + .7, .9, .47), c(a - .7, .9, .47), c(a - .7, 0, 1), c(a + .7, 0, 1)]
        kit.face(q, 'glass-light'); kit.face(r, 'glass-light')
        for s in (-.7, .7): t = [c(a + s, -.9, .47), c(a + s, .9, .47), c(a + s, 0, 1)]; kit.face(t if s > 0 else t[::-1], 'white')


def solar(kit, f, u, v, z):
    """One tilted row of panels on a steel frame."""
    p = local(f, u, v); c = lambda a, b, h: (*p(a, b), z + h)
    for a in (-2.6, 0, 2.6): kit.box(*p(a, .6), z, .08, .08, 1.05, 'steel', f.turn); kit.box(*p(a, -.6), z, .08, .08, .42, 'steel', f.turn)
    q = [c(-3, -.8, .4), c(3, -.8, .4), c(3, .8, 1.15), c(-3, .8, 1.15)]; kit.face(q, 'solar'); kit.face([(x, y, h - .05) for x, y, h in q[::-1]], 'steel')
    for i in range(7): a = -3 + i; b = max(-2.96, min(2.96, a)); kit.face([c(b - .03, -.8, .42), c(b + .03, -.8, .42), c(b + .03, .8, 1.17), c(b - .03, .8, 1.17)], 'line-white')


def tank(kit, f, u, v, z):
    """Water tank on a plinth with a ladder."""
    p = local(f, u, v); kit.box(*p(0, 0), z, 2.9, 2.9, .3, 'concrete', f.turn); kit.drum(*p(0, 0), z + .3, 1.25, 1.25, 2, 'steel', 16); kit.drum(*p(0, 0), z + 2.3, 1.3, .3, .35, 'steel', 16)
    for a in (-.2, .2): kit.box(*p(a, -1.32), z, .05, .05, 2.5, 'frame', f.turn)
    for i in range(6): kit.box(*p(0, -1.32), z + .4 + i * .35, .4, .03, .04, 'frame', f.turn)


def vents(kit, f, u, v, z):
    """Three mushroom vents and a mast."""
    p = local(f, u, v)
    for a in (-1.2, 0, 1.2): kit.drum(*p(a, 0), z, .16, .16, .7, 'steel', 8); kit.drum(*p(a, 0), z + .7, .34, .1, .22, 'steel', 10); kit.drum(*p(a, 0), z + .68, .1, .34, .02, 'frame', 10, False)
    kit.box(*p(0, .7), z, .5, .5, .2, 'concrete', f.turn); kit.drum(*p(0, .7), z + .2, .045, .03, 3.4, 'steel', 6)


SIZE = {cooler: (6.4, 2.6), units: (5.6, 1.9), skylight: (5, 2.6), solar: (6.4, 2.2), tank: (3.2, 3.4), vents: (3.4, 2)}


def busy(kit, z):
    """Everything that already stands on or rises through this roof."""
    out = []
    for f in kit.faces:
        pts = [kit.verts[i] for i in f]
        if max(p[2] for p in pts) > z + .25: out.append(MultiPoint([p[:2] for p in pts]).convex_hull.buffer(.45, quad_segs=1))
    return unary_union(out)


def roof(kit, ring, z, dice, sun):
    f = max((Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1])), key=lambda f: f.long); shape = Polygon(ring).buffer(0)
    if shape.area < 160: return
    free = shape.buffer(-1.5, join_style='mitre').difference(busy(kit, z)); pts = [((x - f.a[0]) * f.t[0] + (y - f.a[1]) * f.t[1], (y - f.a[1]) * f.t[0] - (x - f.a[0]) * f.t[1]) for x, y in ring]; u0, u1, v0, v1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)

    def put(make, u, v):
        nonlocal free
        w, d = SIZE[make]; pad = Polygon(f.rect(u - w / 2, u + w / 2, v - d / 2, v + d / 2))
        if not free.contains(pad): return False
        make(kit, f, u, v, z + .05); free = free.difference(pad.buffer(.7, join_style='mitre')); return True
    if sun:                                                      # rows of panels fill one half, everything else the other
        rows = 0
        for j in range(int((v1 - v0) / 2.9)):
            for i in range(int((u1 - u0) / 7.2)):
                if rows < 18 and i % 7 != 3: rows += put(solar, u0 + 4 + i * 7.2, v1 - 3 - j * 2.95)
    want = [cooler, units, vents, skylight, units, vents, tank, cooler, skylight, vents][:2 + int(shape.area / 170)]
    for make in want: any(put(make, dice.uniform(u0, u1), dice.uniform(v0, v1)) for _ in range(40))


def pipes(kit, ring, z, top):
    """Rain pipes beside the outer corners: hopper, brackets, a shoe at the foot."""
    for a, b, c in zip(ring, ring[1:] + ring[:1], ring[2:] + ring[:2]):
        f = Frame(a, b); bend = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
        if f.long < 14 or bend <= 0: continue
        x, y = f.at(f.long - .24, -.09); kit.box(x, y, z - 1.5, .11, .11, top - z + 1.1, 'steel', f.turn); kit.box(x, y, top - .5, .3, .2, .32, 'steel', f.turn)
        for i in range(1, int((top - z) / 3.9) + 1): kit.box(x, y, z + i * 3.9 - 1, .19, .15, .06, 'frame', f.turn)


def finish(kit, name):
    """Called for every hall once its masses stand."""
    dice = random.Random(name); sun = name in SUNNY
    for ring, z, top in list(kit.blocks):
        if name not in DONE: roof(kit, ccw(ring), top, dice, sun)
        if name not in PIERS and top - z > 7: pipes(kit, ccw(ring), z, top)


SUNNY = ('주차빌딩',)                            # the 4K drone film shows none on the brick halls; the law school has its own
DONE = ('범정관(대학본부)', '퇴계기념중앙도서관', '혜당관(학생회관)')      # already finished by hand, gardens and all
PIERS = ('제1공학관', '제2공학관', '제3공학관') + DONE      # own corner piers
