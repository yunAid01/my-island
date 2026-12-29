"""Street furniture read from the drone film: tall lamps, humps, hatched junctions, arrows, benches, goals."""
import math
from shapely.geometry import LineString, Point
from roads import strip
from shapes import Kit

HATCH, HUMPS, ARROWS = ((355.5, 373),), (46, 128, 205, 296, 404), (394, 300, 190)       # metres along Gaon-ro


def lamp():
    """9 m steel pole, a curved arm over the road and a sky-blue head."""
    k = Kit(); k.box(0, 0, -.4, .4, .4, .75, 'steel'); k.drum(0, 0, 0, .11, .07, 8.2, 'steel', 8)
    bow = [(0, 7.6), (-.35, 8.45), (-1.1, 8.95), (-2.2, 9.1)]
    for (y0, z0), (y1, z1) in zip(bow, bow[1:]):
        n = 4
        for i in range(n):
            y, z = y0 + (y1 - y0) * (i + .5) / n, z0 + (z1 - z0) * (i + .5) / n; k.box(0, y, z - .05, .1, abs(y1 - y0) / n + .06, abs(z1 - z0) / n + .1, 'steel')
    k.box(0, -2.6, 9.02, .34, 1.1, .14, 'lamp-head'); k.box(0, -2.65, 8.97, .24, .8, .05, 'lamp')
    return k


def bench():
    k = Kit()
    for x in (-.7, .7): k.box(x, 0, -.3, .12, .45, .72, 'granite-dark')
    for i in range(4): k.box(0, -.18 + i * .12, .42, 1.8, .09, .05, 'wood')
    return k


def sedan(paint):
    """A car with a sloping bonnet, cabin glass, tyres and lamps."""
    k = Kit(); w = .9
    body = [(-2.2, .28), (2.2, .28), (2.25, .62), (2.1, .86), (1.05, .95), (-1.55, .98), (-2.15, .9), (-2.25, .6)]
    cabin = [(1.05, .94), (.35, 1.43), (-.95, 1.45), (-1.75, .97)]
    for ring, half, top, mats in ((body, w, w, [paint] * 8), (cabin, w * .93, w * .72, ['car-glass', paint, 'car-glass', None])):
        side = lambda s, p: (s * (half if p[1] < 1.2 else top), -p[0], p[1])
        for i, (p, q) in enumerate(zip(ring, ring[1:] + ring[:1])):
            if mats[i]: k.face([side(1, p), side(1, q), side(-1, q), side(-1, p)], mats[i])
        flank = paint if ring is body else 'car-glass'
        k.face([side(1, p) for p in ring][::-1], flank); k.face([side(-1, p) for p in ring], flank)
    for x in (-.82, .82):
        for y in (-1.38, 1.38):
            for a in range(8):
                p = lambda i, r=.33: (y + r * math.cos(i * math.pi / 4), .33 + r * math.sin(i * math.pi / 4)); (y0, z0), (y1, z1) = p(a), p(a + 1)
                k.face([(x - .11, y0, z0), (x + .11, y0, z0), (x + .11, y1, z1), (x - .11, y1, z1)], 'frame')
                s = math.copysign(.11, x); tri = [(x + s, y, .33), (x + s, y0, z0), (x + s, y1, z1)]; k.face(tri if x > 0 else tri[::-1], 'steel')
        k.box(x * .8, -2.2, .62, .34, .12, .14, 'white'); k.box(x * .8, 2.19, .66, .34, .12, .14, 'maple')
    return k


def markings(land, axis, half=7.2):
    """Yellow hatching where Gaon-ro meets the plaza road, striped humps and lane arrows."""
    k = Kit()

    def at(s, v):
        p, q = axis.interpolate(s), axis.interpolate(s + .5); u = ((q.x - p.x) * 2, (q.y - p.y) * 2)
        return p.x - u[1] * v, p.y + u[0] * v
    for a, b in HATCH:
        for i in range(int((b - a + 2 * half) / 1.1)):
            t = a - 2 * half + i * 1.1; ends = [(max(a, min(b, t + (v + half))), v) for v in (-half, half)]
            lo, hi = max(-half, a - t - half), min(half, b - t - half)
            if hi - lo > 1: strip(k, land, LineString([at(t + half + lo, lo), at(t + half + hi, hi)]), .16, 'line-yellow', .05)
    for s in HUMPS:
        for i in range(int(half * 2 / .62)):
            v = -half + .31 + i * .62; strip(k, land, LineString([at(s, v), at(s + 2.6, v)]), .31, 'line-white' if i % 2 else 'line-yellow', .075, .9, .06)
    for s in ARROWS:
        for v, flip in ((1.9, 1), (5.5, 1), (-1.9, -1), (-5.5, -1)):
            x = s if flip > 0 else s - 14
            strip(k, land, LineString([at(x, v), at(x - flip * 2.6, v)]), .09, 'line-white', .05)
            tip = [at(x - flip * 4, v), at(x - flip * 2.5, v + flip * .45), at(x - flip * 2.5, v - flip * .45)]
            face = [(*p, land.at(*p) + .055) for p in tip]
            k.face(face if (face[1][0] - face[0][0]) * (face[2][1] - face[0][1]) > (face[1][1] - face[0][1]) * (face[2][0] - face[0][0]) else face[::-1], 'line-white')
    return k


def goals(land, at):
    """Two goals and the green ball fence at the corner of the pitch. at(u, v) maps the turf's box."""
    k = Kit()
    for u, back in ((.185, -.015), (.815, .015)):
        a, b, c, d = at(u, .445), at(u, .555), at(u + back, .555), at(u + back, .445)
        rail = lambda p, q, z: k.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, land.at(*p) + z, math.dist(p, q), .1, .1, 'white', math.atan2(q[1] - p[1], q[0] - p[0]))
        for p, h in ((a, 2.4), (b, 2.4), (c, 1.3), (d, 1.3)): k.drum(*p, land.at(*p) - .2, .06, .06, h + .2, 'white', 6)
        rail(a, b, 2.34); rail(c, d, 1.25); rail(b, c, .05); rail(a, d, .05); rail(c, d, .05)
    line = [at(.93, .55), at(.93, .97), at(.80, .97)]
    for p, q in zip(line, line[1:]):
        n = int(math.dist(p, q) / 4)
        for i in range(n + 1): x, y = p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n; k.drum(x, y, land.at(x, y) - .4, .06, .06, 4.4, 'net', 6)
        for z in (.1, 1.4, 2.7, 3.95): k.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, land.at(*p) + z, math.dist(p, q), .05, .07, 'net', math.atan2(q[1] - p[1], q[0] - p[0]))
    return k


CLOCK = (-125.6, 287.4)                      # verge below the ICT hall, where the campus road starts uphill


def clock():
    """Cast-iron street clock with four faces on a stepped stone foot, after the photo on the university site."""
    k = Kit(); k.box(0, 0, -1.2, 2.6, 2.6, 1.9, 'granite'); k.box(0, 0, .7, 1.7, 1.7, .55, 'stone'); k.box(0, 0, 1.25, .8, .8, .3, 'frame'); k.box(0, 0, 1.55, .56, .56, 1.1, 'frame'); k.box(0, 0, 2.65, .7, .7, .12, 'line-yellow')
    k.drum(0, 0, 2.77, .17, .12, 1.9, 'frame', 10); k.drum(0, 0, 4.67, .12, .4, .3, 'frame', 10); k.box(0, 0, 4.97, 1.1, 1.1, 1.2, 'frame'); k.box(0, 0, 6.17, 1.24, 1.24, .1, 'line-yellow'); k.drum(0, 0, 6.27, .5, .08, .5, 'frame', 8); k.drum(0, 0, 6.77, .07, .02, .35, 'line-yellow', 6)
    for i in range(4):
        c, s = math.cos(i * math.pi / 2), math.sin(i * math.pi / 2)
        p = lambda u, h, out: (u * c + out * s, u * s - out * c, 5.57 + h)
        disc = lambda r, out, mat: k.face([p(r * math.cos(a * math.pi / 10), r * math.sin(a * math.pi / 10), out) for a in range(20)], mat)
        disc(.53, .565, 'line-yellow'); disc(.47, .575, 'white')

        def hand(a, r0, r1, w, out=.59):
            x, y = math.sin(a), math.cos(a); k.face([p(x * r - y * v, y * r + x * v, out) for r, v in ((r0, w), (r0, -w), (r1, -w), (r1, w))], 'frame')
        for t in range(12): hand(t * math.pi / 6, .36, .44, .022 if t % 3 else .035)
        hand(math.radians(305), -.05, .24, .03); hand(math.radians(54), -.07, .35, .02, .6)
    return k
