"""Ways in. Every hall gets a glazed lobby box with doors, canopy, lamps and planters where a path comes closest on level ground.
The film and pictures show few doors, so where they stand is a guess; their size follows docs/pilots/far-islands.md."""
import math
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
import facade
from fittings import bench, doors, planter
from mass import Frame, panel
from ways import WIDTH

PATHS, DRIVES, FEET, WALLS, PLANTS = None, None, None, [], []


def know(data):
    """Called once by build.py: where people walk, and what else stands about."""
    global PATHS, DRIVES, FEET, WALLS
    FEET = unary_union([LineString(w['line']).buffer(1.6) for w in data['ways'] if w['kind'] != 'service'])
    DRIVES = unary_union([LineString(w['line']).buffer(WIDTH.get(w['kind'], 5) / 2 + .4) for w in data['ways'] if w['kind'] in ('service', 'secondary', 'residential', 'unclassified', 'tertiary')])
    PATHS = unary_union([LineString(w['line']) for w in data['ways']] + [Polygon(a['ring']) for a in data['areas'] if a['kind'] in ('plaza', 'pedestrian')]); WALLS = [Polygon(b['ring']).buffer(0) for b in data['buildings']]


def level(f, u, half=4.2):
    """Highest and lowest ground in front of a stretch of wall."""
    hs = [facade.GROUND(*f.at(u + a * half, -v)) for a in (-1, -.5, 0, .5, 1) for v in (.6, 2.4, 4.2)]; return max(hs), min(hs)


def spot(edges, z, half=4.2):
    """Best place along the walls: near a path, level, no other building in front."""
    best = None
    for f in edges:
        n = int((f.long - 2 * half) / 1.5)
        for i in range(n + 1):
            u = half + (f.long - 2 * half) * (i / n if n else .5); hi, lo = level(f, u, half); x, y = f.at(u, -4); ahead = Point(*f.at(u, -3.5)).buffer(2.6)
            if hi - lo > 1.1 or not z - 2.5 < hi < z + 9 or any(w.intersects(ahead) for w in WALLS) or DRIVES.intersects(Polygon(f.rect(u - half - 1, u + half + 1, -5.2, 0))): continue
            cost = PATHS.distance(Point(x, y)) + 9 * (hi - lo) + abs(u - f.long / 2) * .12
            if best is None or cost < best[0]: best = (cost, f, u, hi)
    return best and best[1:]


def rack(kit, f, u, z):
    """Five hoops with three bicycles leaning in them."""
    for i in range(5):
        a = u + (i - 2) * .75
        for v in (-1.0, -1.7): kit.box(*f.at(a, v), z - .3, .05, .05, 1.05, 'steel', f.turn)
        kit.box(*f.at(a, -1.35), z + .72, .05, .75, .05, 'steel', f.turn)
        if i % 2: continue
        paint = ('teal', 'mat-red', 'blue')[i // 2]; b = a + .16
        for v in (-.85, -1.9):                                                              # wheels: thin rings of eight
            pts = [(v + .33 * math.cos(k * math.pi / 4), z + .35 + .33 * math.sin(k * math.pi / 4)) for k in range(8)]
            for (v0, h0), (v1, h1) in zip(pts, pts[1:] + pts[:1]): stick(kit, f, b, v0, h0, v1, h1, 'frame')
        for v0, h0, v1, h1 in ((-.85, .35, -1.1, .85), (-1.1, .85, -1.65, .8), (-1.65, .8, -1.35, .35), (-1.35, .35, -1.1, .85), (-1.35, .35, -.85, .35), (-1.9, .35, -1.68, 1.0)): stick(kit, f, b, v0, z + h0, v1, z + h1, paint)
        kit.box(*f.at(b, -1.08), z + .88, .12, .26, .06, 'frame', f.turn); kit.box(*f.at(b, -1.68), z + 1.0, .5, .05, .05, 'frame', f.turn)


def stick(kit, f, u, v0, z0, v1, z1, mat, t=.025):
    """A thin bar in the plane u = const, seen from both sides."""
    d = math.hypot(v1 - v0, z1 - z0) or 1; a, b = (z0 - z1) / d * t, (v1 - v0) / d * t
    q = [(*f.at(u, v0 - a), z0 - b), (*f.at(u, v1 - a), z1 - b), (*f.at(u, v1 + a), z1 + b), (*f.at(u, v0 + a), z0 + b)]; kit.face(q, mat); kit.face(q[::-1], mat)


def side(kit, f, u, s, bikes):
    """Beside a lobby, while the wall and level ground last: bicycles or a bench, then a low bed of azaleas."""
    def free(a, b):
        if min(a, b) < .5 or max(a, b) > f.long - .5: return False
        hi, lo = level(f, (a + b) / 2, abs(b - a) / 2); strip = Polygon(f.rect(min(a, b), max(a, b), -2.3, -.2)); return hi - lo < .3 and not FEET.intersects(strip) and not DRIVES.intersects(strip) and sum(w.intersects(strip) for w in WALLS) == 0
    if free(u, u + s * 4.2):
        c = u + s * 2.1; x, y = f.at(c, -1); z = facade.GROUND(x, y)
        if bikes: rack(kit, f, c, z)
        else: bench(kit, x, y, z, f.turn); kit.drum(*f.at(c + s * 1.7, -1), z - .2, .24, .27, 1.05, 'granite-dark', 12); kit.drum(*f.at(c + s * 1.7, -1), z + .85, .29, .29, .06, 'steel', 12)
    for i in range(3):
        a = u + s * (4.6 + i * 5)
        if not free(a, a + s * 4.6): return
        c = a + s * 2.3; x, y = f.at(c, -.85); z = facade.GROUND(x, y); planter(kit, x, y, z, f.turn, 4.6, 1, .24)
        for q in (-1.7, -.6, .55, 1.65): px, py = f.at(c + q, -.85); PLANTS.append(('azalea', px, py, z + .16, .55 + .08 * math.sin(c + q), q * 3 + a))


def lobby(kit, f, u, soil, wall='white', pairs=2, deep=2, high=3.5):
    """Glass front between two piers under a flat canopy; steps make up what the ground falls."""
    half = pairs * 1.05 + 1.3; z = soil + .05; front = Frame(f.at(u - half, -deep), f.at(u + half, -deep)); wide = front.long
    kit.prism(f.rect(u - half, u + half, -deep, .02), z - 4, z + high, wall, 'roof')
    for s in (.28, wide - .28): kit.box(*front.at(s, -.12), z - 1, .62, .5, high + 1, wall, f.turn); kit.box(*front.at(s, -.12), z - .3, .74, .62, .8, 'granite-dark', f.turn)
    g = Frame(front.at(0, -.05), front.at(wide, -.05)); mid = wide / 2; doors(kit, g, mid, z, pairs, 2.35, .06); panel(kit, g, .62, wide - .62, z + 2.98, z + high - .2, 'glass-dark', .02)
    for s in (.62, wide - 1.36):                                                     # side lights: slim stiles, two rails
        panel(kit, g, s, s + .74, z + .05, z + 2.95, 'glass', .02)
        for q in (.03, .71): kit.box(*g.at(s + q, -.06), z, .06, .08, 2.98, 'frame', g.turn)
        for h in (0, 1.0, 2.35, 2.92): kit.box(*g.at(s + .37, -.05), z + h, .74, .06, .06, 'frame', g.turn)
    kit.prism(f.rect(u - half - .5, u + half + .5, -deep - 1.9, .02), z + high, z + high + .34, 'white', 'roof'); kit.cap(f.rect(u - half - .5, u + half + .5, -deep - 1.9, .02), z + high, 'wood', False)
    for s in (-half + .1, half - .1): kit.drum(*f.at(u + s, -deep - 1.55), z - 1.2, .1, .1, high + 1.2, 'steel', 10); kit.drum(*f.at(u + s, -deep - 1.55), z - .2, .2, .2, .3, 'granite-dark', 10)
    for s in (-1.4, 1.4): kit.box(*f.at(u + s, -deep - .9), z + high - .05, .7, .16, .05, 'lamp', f.turn)
    kit.box(*f.at(u, -deep - .85), z, pairs * 2, 1.2, .025, 'frame', f.turn)
    low = level(f, u, half)[1]; n = max(1, math.ceil((z - low) / .165))
    for i in range(n): kit.prism(f.rect(u - half - .4 - i * .3, u + half + .4 + i * .3, -deep - 2.1 - i * .32, .02), z - 4, z - i * .165, 'granite')
    for s in (-1, 1):
        x, y = f.at(u + s * (half + 1.9), -1.1); here = facade.GROUND(x, y)
        if abs(here - z) > .5: continue
        planter(kit, x, y, here, f.turn, 2.2, 1.1, .5)
        for q in (-.55, .55): PLANTS.append(('azalea', x + math.cos(f.turn) * q, y + math.sin(f.turn) * q, here + .4, .5, q + u))
    for s in (-1, 1): side(kit, f, u + s * (half + 3.4), s, s > 0)
    return z


def edges(ring): return [Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1]) if math.dist(a, b) > 11]


def enter(kit, ring, z, wall='white', pairs=2, only=None):
    found = spot([f for i, f in enumerate(edges(ring)) if only is None or i in only], z)
    if found: lobby(kit, *found, wall=wall, pairs=pairs)
    return found
