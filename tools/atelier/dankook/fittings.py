"""Things people touch: railings, balconies, benches, planters, terrace tables. Sizes follow docs/pilots/far-islands.md (rail 1.1 m, seat .45 m)."""
import math
from facade import Edge, buried
from mass import Frame, panel

RAIL = 1.1


def both(kit, a, b, z0, z1, mat):
    q = [(*a, z0), (*b, z0), (*b, z1), (*a, z1)]; kit.face(q, mat); kit.face(q[::-1], mat)


def rail(kit, pts, z, glass=True, pitch=1.6, high=RAIL):
    """Steel posts and handrail through the points, with a glass or two-bar infill."""
    for a, b in zip(pts, pts[1:]):
        f = Frame(a, b); n = max(1, round(f.long / pitch))
        for i in range(n + 1): kit.box(*f.at(min(f.long - .03, max(.03, f.long * i / n)), 0), z, .05, .05, high, 'steel', f.turn)
        kit.box(*f.at(f.long / 2, 0), z + high - .03, f.long, .08, .05, 'steel', f.turn)
        if glass: both(kit, f.at(.05, 0), f.at(f.long - .05, 0), z + .12, z + high - .1, 'glass-light')
        else:
            for h in (.35, .7): kit.box(*f.at(f.long / 2, 0), z + h, f.long, .03, .03, 'steel', f.turn)


def handrail(kit, f, u, steps):
    """Along a stair: steps is a list of (v, height) from bottom to top."""
    for (v0, z0), (v1, z1) in zip(steps, steps[1:]):
        for s in (-.03, .03):
            a, b = f.at(u + s, v0), f.at(u + s, v1); q = [(*a, z0 + .9), (*b, z1 + .9), (*b, z1 + .97), (*a, z0 + .97)]; kit.face(q, 'steel'); kit.face(q[::-1], 'steel')
        q = [(*f.at(u - .035, v0), z0 + .97), (*f.at(u + .035, v0), z0 + .97), (*f.at(u + .035, v1), z1 + .97), (*f.at(u - .035, v1), z1 + .97)]; kit.face(q, 'steel'); kit.face(q[::-1], 'steel')
        n = max(1, round(abs(v1 - v0) / 1.5))
        for i in range(n): kit.box(*f.at(u, v0 + (v1 - v0) * i / n), z0 + (z1 - z0) * i / n - .1, .05, .05, 1.05, 'steel', f.turn)
    kit.box(*f.at(u, steps[-1][0]), steps[-1][1] - .1, .05, .05, 1.05, 'steel', f.turn)


def window_bars(kit, ring, sides, z, storeys, tall=3.9, bay=2.7, share=.72):
    """Two slim bars across the tall openings of the white grid, storey by storey."""
    for number in sides:
        f = Frame(ring[number], ring[(number + 1) % 4]); n = int(f.long / bay + .45)
        if f.long < 2.2 or not n: continue
        wide = f.long / n; gap = wide * (1 - share) / 2
        for i in storeys:
            for j in range(n):
                u0, u1, base = j * wide + gap, (j + 1) * wide - gap, z + i * tall
                if buried(Edge(kit, f.a, f.at(f.long, 0)), u0, u1, base + .3): continue
                for h in (.72, 1.12): kit.box(*f.at((u0 + u1) / 2, .14), base + h, u1 - u0, .04, .05, 'steel', f.turn)


def balcony(kit, f, u0, u1, z, deep=1.35):
    """Slab with a white edge, glass rail round it and a pair of doors behind."""
    ring = f.rect(u0, u1, -deep, .02); kit.prism(ring, z - .22, z, 'white', 'granite'); kit.cap(ring, z - .22, 'white', False)
    rail(kit, [f.at(u0 + .08, -.05), f.at(u0 + .08, -deep + .1), f.at(u1 - .08, -deep + .1), f.at(u1 - .08, -.05)], z)


def bench(kit, x, y, z, turn, long=2.2):
    """Granite feet, four timber slats."""
    c, s = math.cos(turn), math.sin(turn)
    for u in (-long / 2 + .3, long / 2 - .3): kit.box(x + u * c, y + u * s, z, .32, .46, .39, 'granite-dark', turn)
    for i in range(4): v = -.19 + i * .127; kit.box(x - v * s, y + v * c, z + .39, long, .1, .06, 'wood', turn)


def planter(kit, x, y, z, turn, long=3, wide=1.5, high=.5):
    f = Frame((x - math.cos(turn), y - math.sin(turn)), (x + math.cos(turn), y + math.sin(turn))); ring = lambda e: f.rect(1 - long / 2 + e, 1 + long / 2 - e, -wide / 2 + e, wide / 2 - e)
    kit.prism(ring(0), z - .1, z + high, 'granite'); kit.cap(ring(.14), z + high + .012, 'soil'); kit.walls(ring(-.05), z + high - .09, z + high - .01, 'stone'); kit.cap(ring(-.05), z + high - .09, 'stone', False)


def table(kit, x, y, z, turn, shade=None):
    """Round table, four stools, and a parasol when a colour is named."""
    kit.drum(x, y, z, .28, .2, .05, 'frame', 10); kit.drum(x, y, z, .04, .04, .72, 'steel', 6); kit.drum(x, y, z + .72, .55, .55, .05, 'wood', 14)
    for i in range(4): a = turn + i * math.pi / 2; kit.drum(x + math.cos(a) * 1.0, y + math.sin(a) * 1.0, z, .17, .21, .45, 'white', 10)
    if not shade: return
    kit.drum(x, y, z + .7, .03, .03, 1.9, 'steel', 6); kit.drum(x, y, z + 2.35, 1.5, .05, .55, shade, 8, False); ring = [(x + 1.5 * math.cos(-i * math.tau / 8), y + 1.5 * math.sin(-i * math.tau / 8)) for i in range(8)]
    for a, b in zip(ring, ring[1:] + ring[:1]): kit.face([(*a, z + 2.35), (*b, z + 2.35), (x, y, z + 2.85)], shade)


def doors(kit, f, u, z, pairs=1, high=2.35, out=.1):
    """Pairs of glass leaves with dark stiles, a transom and long steel pulls."""
    for i in range(pairs):
        c = u + (i - (pairs - 1) / 2) * 2.1; panel(kit, f, c - 1, c + 1, z, z + high, 'frame', out); panel(kit, f, c - 1, c + 1, z + high + .08, z + high + .6, 'glass-light', out)
        for s in (-1, 1): a, b = sorted((c + s * .06, c + s * .94)); panel(kit, f, a, b, z + .12, z + high - .08, 'glass-light', out + .02); kit.box(*f.at(c + s * .14, -out - .06), z + .85, .04, .05, .8, 'steel', f.turn)
