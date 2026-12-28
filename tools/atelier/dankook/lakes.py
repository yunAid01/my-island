"""Three fishing ponds dug into level ground. They are made up for the game; only the pond at the waterfall is on the real campus map."""
import math
from random import Random
from shapely.geometry import Polygon
from mass import pyramid
from props import blob
from shapes import Kit

DEEP, DROP, FLAT = 1.25, .35, 5             # basin below the bank, water below the bank, level strip round the water
# name, centre, mean radius, distance over which the bank meets the hill again, direction of the jetty from the centre (degrees)
LAKES = (('lily', (-231, 325), 11.5, 18, 8), ('rocky', (-93, -155), 11.5, 20, 95), ('marsh', (201, -89), 11, 17.4, 160))


def radius(lake, a):
    """The shoreline is a soft bean, never a circle."""
    name, (x, y), r, *_ = lake; k = x * .7 + y
    return r * (1 + .1 * math.sin(2 * a + k) + .06 * math.sin(3 * a + 2 * k))


def ring(lake, more=0, n=48):
    (x, y) = lake[1]
    return [(x + (radius(lake, i / n * math.tau) + more) * math.cos(i / n * math.tau), y + (radius(lake, i / n * math.tau) + more) * math.sin(i / n * math.tau)) for i in range(n)]


def taken(x, y, more=3.4):
    """No tree in the water, on the bank or in front of the jetty."""
    return any(math.dist((x, y), lake[1]) < radius(lake, math.atan2(y - lake[1][1], x - lake[1][0])) + more for lake in LAKES)


def dig(land, step):
    land.lakes = {}
    ease = lambda t: (lambda c: c * c * (3 - 2 * c))(min(1, max(0, t)))
    for lake in LAKES:
        name, (x, y), r, reach, _ = lake
        rim = sorted(land.at(*p) for p in ring(lake, 1)); bank = rim[len(rim) // 2]; land.lakes[name] = round(bank - DROP, 2)
        for j in range(land.h.shape[0]):
            for i in range(land.h.shape[1]):
                u, v = land.x0 + i * step - x, land.y0 + j * step - y; d = math.hypot(u, v)
                if d > reach + 6: continue
                edge = radius(lake, math.atan2(v, u))
                if d <= edge + FLAT: land.h[j, i] = bank - DEEP * ease((edge + 2.4 - d) / 3.6)
                else: land.h[j, i] += (bank - land.h[j, i]) * (1 - ease((d - edge - FLAT) / (reach + 6 - edge - FLAT)))


def shape(lake, more=0): return Polygon(ring(lake, more))


def spots(land):
    """What the fishing code needs: water centre and height, open radius, and where the jetty ends."""
    out = {}
    for lake in LAKES:
        name, (x, y), r, _, a = lake; a = math.radians(a); d = radius(lake, a) - 5
        out[name] = {'at': [x, y], 'water': land.lakes[name], 'radius': round(min(radius(lake, i / 9) for i in range(57)) - 1.5, 1), 'jetty': [round(x + d * math.cos(a), 1), round(y + d * math.sin(a), 1), round(land.lakes[name] + .55, 2)]}
    return out


class Shore:
    """Polar placing round one pond: at(angle in degrees from the jetty, metres out from the waterline)."""
    def __init__(self, land, lake):
        self.land, self.lake, self.water, self.base = land, lake, land.lakes[lake[0]], math.radians(lake[4])
        self.floor, self.body, self.rng = Kit(), Kit(), Random(lake[0])

    def at(self, deg, out):
        a = self.base + math.radians(deg); d = radius(self.lake, a) + out
        return self.lake[1][0] + d * math.cos(a), self.lake[1][1] + d * math.sin(a)

    def jetty(self):
        k, w, a = self.floor, self.water, self.base; top = w + .55; far = radius(self.lake, a)
        along = lambda d, s: (self.lake[1][0] + d * math.cos(a) - s * math.sin(a), self.lake[1][1] + d * math.sin(a) + s * math.cos(a))
        d = far + 2.2
        while d > far - 5.2:
            wide = 4 if d < far - 3.1 else 2.1
            k.box(*along(d, 0), top - .08, .3, wide, .08, 'wood', a); d -= .34
        k.box(*along(far - 1.4, 0), top - .13, 7.2, 1.9, .06, 'bark', a); k.box(*along(far - 4.15, 0), top - .13, 1.9, 3.8, .06, 'bark', a)       # boards under the planks: no foot slips through a gap
        for s in (-.8, .8): k.box(*along(far - 1.5, s), top - .24, 7.2, .14, .16, 'bark', a)
        for d, s in ((far - 5, -1.8), (far - 5, 1.8), (far - 3.4, -1.8), (far - 3.4, 1.8), (far - .8, -.95), (far - .8, .95)): self.body.drum(*along(d, s), w - 1.8, .12, .1, 1.8 + (1.15 if abs(s) > 1 else .75), 'bark', 7)
        for d in (far - 5, far - 3.4): k.box(*along(d, 0), top - .24, .16, 4, .16, 'bark', a)
        self.body.drum(*along(far - 3.7, 1.3), top, .2, .26, .4, 'blue', 10); self.body.box(*along(far - 3.7, -1.25), top, .75, .45, .42, 'wood', a)      # bucket and tackle box
        x, y = along(far + 2.6, 1.9); z = self.land.at(x, y); b = self.body; t = a + math.pi / 2                                                       # a sign with a wooden fish
        b.box(x, y, z - .4, .14, .14, 1.9, 'bark', t); b.box(x, y, z + 1.45, 1.3, .1, .62, 'wood', t)
        for f in (1, -1):
            p = lambda u, h: (x + u * math.cos(t) + f * .07 * math.cos(a), y + u * math.sin(t) + f * .07 * math.sin(a), z + 1.76 + h)
            body = [p(.38 * math.cos(q / 12 * math.tau), .17 * math.sin(q / 12 * math.tau)) for q in range(12)]; tail = [p(-.34, 0), p(-.56, .17), p(-.56, -.17)]
            for face in (body, tail): b.face(face if f > 0 else face[::-1], 'white')

    def bank(self):
        """A smooth sandy lip that hides the 5 m steps of the ground grid."""
        w = self.water; rows = [[(*p, w + h) for p in ring(self.lake, out, 60)] for out, h in ((-2.6, -.85), (-.5, -.14), (.5, .13), (1.5, DROP + .03), (3, DROP + .04), (5, DROP - .45))]
        for a, b in zip(rows, rows[1:]):
            for i in range(60): j = (i + 1) % 60; self.floor.face([a[j], a[i], b[i], b[j]], 'bank-ground')

    def stones(self, arcs, big=(.5, 1.1)):
        for lo, hi, gap in arcs:
            q = lo
            while q < hi: r = self.rng.uniform(*big); x, y = self.at(q, self.rng.uniform(-.7, .4)); blob(self.body, (x, y, self.water + r * .1), r, 'rock', self.rng, 7, 4, .66, .2); q += gap * self.rng.uniform(.7, 1.3)

    def reeds(self, lo, hi, n, tails=True, out=(-2.2, .3)):
        for _ in range(n):
            x, y = self.at(self.rng.uniform(lo, hi), self.rng.uniform(*out)); z = min(self.land.at(x, y), self.water)
            for i in range(6):
                q, h, lean = self.rng.uniform(0, 6.28), self.rng.uniform(1.3, 2.3), self.rng.uniform(.1, .45); c, s = math.cos(q), math.sin(q); u, v = x + c * .12, y + s * .12
                for e in (1, -1): f = [(u - s * .05, v + c * .05, z - .1), (u + s * .05, v - c * .05, z - .1), (u + c * lean, v + s * lean, z + h)]; self.body.face(f[::e], 'leaf' if i % 2 else 'leaf-dark')
            if tails: h = self.rng.uniform(1.7, 2.2); self.body.drum(x, y, z - .1, .025, .02, h, 'leaf-dark', 5); self.body.drum(x, y, z + h - .15, .075, .07, .42, 'bark', 7)

    def lilies(self, lo, hi, n, bloom=.35, out=(-5, -1.6)):
        for _ in range(n):
            x, y = self.at(self.rng.uniform(lo, hi), self.rng.uniform(*out)); r, q = self.rng.uniform(.35, .72), self.rng.uniform(0, 6.28); z = self.water + .03 + self.rng.random() * .02
            self.body.face([(x, y, z)] + [(x + r * math.cos(q + .25 + i * .578), y + r * math.sin(q + .25 + i * .578), z) for i in range(11)], 'leaf' if self.rng.random() < .6 else 'leaf-dark')
            if self.rng.random() > bloom: continue
            for m, (low, wide, high) in enumerate(((.02, .36, .16), (.05, .22, .32))):
                for i in range(7):
                    a = i * math.tau / 7 + m * .45; c, s = math.cos(a), math.sin(a); t = wide * .33
                    f = [(x, y, z + low), (x + c * wide * .6 + s * t, y + s * wide * .6 - c * t, z + high * .55), (x + c * wide, y + s * wide, z + high), (x + c * wide * .6 - s * t, y + s * wide * .6 + c * t, z + high * .55)]; self.body.face(f, 'lilac' if m == 0 else 'white'); self.body.face(f[::-1], 'lilac')
            self.body.drum(x, y, z + .05, .07, .09, .14, 'line-yellow', 6)

    def hops(self, start, end, gap=1.35):
        """Stepping stones from bank to bank."""
        (x0, y0), (x1, y1) = self.at(start, .4), self.at(end, .4); n = round(math.dist((x0, y0), (x1, y1)) / gap)
        for i in range(n + 1): x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; self.floor.drum(x + .12 * (-1) ** i, y, self.water - 1.3, .68, .56, 1.52, 'granite', 9)

    def shelter(self, deg):
        """Six-post pavilion with a tiled cap, standing on the bank."""
        x, y = self.at(deg, 4.6); z = max(self.land.at(x + 1.6 * math.cos(i), y + 1.6 * math.sin(i)) for i in range(7)); hexa = lambda r: [(x + r * math.cos(i * math.pi / 3 + self.base), y + r * math.sin(i * math.pi / 3 + self.base)) for i in range(6)]
        self.floor.prism(hexa(2.3), z - 1.2, z + .3, 'granite', 'wood')
        for p in hexa(1.95): self.body.drum(*p, z + .28, .12, .11, 2.75, 'mat-red', 8)
        self.body.prism(hexa(2.15), z + 2.95, z + 3.2, 'teal'); self.body.cap(hexa(2.15), z + 2.95, 'wood', False); pyramid(self.body, hexa(2.15), z + 3.2, 1.3, 'slate', .65); self.body.drum(x, y, z + 4.42, .16, .05, .4, 'slate', 8)

    def spring(self, deg):
        """A stack of boulders with a thin fall that feeds the pool."""
        for u, v, h, r in ((1.2, -1.5, .3, 1.35), (1.2, 1.5, .3, 1.4), (2.3, 0, .9, 1.7), (2.6, -1.2, 1.7, 1.15), (2.6, 1.2, 1.7, 1.15), (3.2, 0, 2.2, 1.2)):
            x, y = self.at(deg, u); a = self.base + math.radians(deg); blob(self.body, (x - v * math.sin(a), y + v * math.cos(a), self.water + h), r, 'rock', self.rng, 8, 5, .8, .16)
        a = self.base + math.radians(deg); p = lambda out, side, h: (*(lambda q: (q[0] - side * math.sin(a), q[1] + side * math.cos(a)))(self.at(deg, out)), self.water + h)
        path = [(2.3, 2.95), (1.35, 2.75), (.75, 1.9), (.35, .9), (.1, -.05)]
        for (o0, h0), (o1, h1) in zip(path, path[1:]): self.body.face([p(o1, -.5, h1), p(o1, .5, h1), p(o0, .42, h0), p(o0, -.42, h0)][::-1], 'fall'); self.body.face([p(o1, -.5, h1), p(o1, .5, h1), p(o0, .42, h0), p(o0, -.42, h0)], 'fall')


def build(land):
    for lake in LAKES:
        s, name = Shore(land, lake), lake[0]; s.bank(); s.jetty()
        if name == 'lily': s.stones(((25, 330, 11),), (.3, .75)); s.lilies(60, 300, 46); s.reeds(120, 170, 9); s.reeds(215, 250, 7); s.shelter(-42)
        if name == 'rocky': s.stones(((22, 338, 8.5),), (.6, 1.35)); s.spring(180); s.hops(75, 128); s.reeds(255, 285, 5, False)
        if name == 'marsh': s.stones(((30, 330, 22),), (.3, .6)); s.reeds(40, 165, 46); s.reeds(200, 320, 40); s.lilies(100, 260, 14, .1)
        s.floor.bake('campus-lake-' + name); s.body.bake('lake-' + name)
        water = Kit(); water.cap(ring(lake, 1.5), s.water, 'pond'); water.bake('water-' + name)
    print('ponds', spots(land))
