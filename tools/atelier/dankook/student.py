"""혜당관, massing from the drone film: two stepped wings with green roof decks round a raised court and hall.
The court and its stairs are ground to walk on, so they are built apart from the walls. Doors, furniture and the hall's sides are guesses."""
import facade
from facade import band
from fittings import balcony, bench, doors, handrail, planter, rail, table, window_bars
from hall import hall
from mass import Frame, block, panel
from shapes import offset

T, RISE = 3.9, 3.9 + .9                     # storey, court above the lower floor
STEPS, OUT, TREAD, REST = 40, 12.7, .28, 1.5
WINGS = ((0, 14, 0, 22, 4), (14, 20.5, 2, 24, 3), (20.5, 27.5, 1, 11, 2))


def sides(f):
    """Both halves of the building; the second mirrors the first."""
    w = f.long
    return ((0, f.rect, 'deck-green'), (1, lambda u0, u1, v0, v1: f.rect(w - u1, w - u0, v0, v1), 'deck-teal'))


def deck(kit, ring, z, mat, open_sides, garden=True):
    """Green roof deck with a rail on its open edges, planting boxes, a table and a door from the stairwell."""
    inner = offset(ring, -.4); kit.cap(inner, z + .12, mat)
    for i in open_sides: rail(kit, [inner[i], inner[(i + 1) % 4]], z + .12, False, high=1.45)
    g = Frame(inner[0], inner[1]); deep = Frame(inner[1], inner[2]).long
    if garden: table(kit, *g.at(g.long * .5, deep * .3), z + .12, g.turn + .5, 'white' if mat == 'deck-teal' else 'mat-red')


def wing(kit, f, side, at, green, z):
    outer, inner = (1, 3) if side else (3, 1); grid = lambda n, more=(): ['whitegrid'] * n + list(more)
    for u0, u1, v0, v1, n in WINGS:                                                 # three terraces stepping down to the court
        ring = at(u0, u1, v0, v1); top = block(kit, ring, z, ['pane'] * n, 'brick-red', faces={0: grid(2, ['pane'] * (n - 2)), inner: grid(n)})
        deck(kit, ring, top, green, (0, inner) if n < 4 else (0, inner, outer)); window_bars(kit, ring, (0,), z, range(2)); window_bars(kit, ring, (inner,), z, range(n))
        band(kit, ring, z + 2 * T - .12, .24, .1, 'white')
    front = at(0, 14, 0, 22); g = Frame(front[0], front[1]); u = 1.2 if side else 9.8                 # tall stair window
    panel(kit, g, u, u + 3, z + 2 * T, z + 4 * T + .6, 'white', .06)
    for i in (2, 3):
        a, b = z + i * T + (.5 if i == 2 else .3), z + (i + 1) * T - .3; panel(kit, g, u + .7, u + 2.3, a, b, 'glass', .1); kit.box(*g.at(u + 1.5, -.12), a, .06, .06, b - a, 'frame', g.turn)
        for h in (.33, .66): kit.box(*g.at(u + 1.5, -.12), a + (b - a) * h, 1.6, .06, .06, 'frame', g.turn)
    tower = at(11, 23, 22, 33); g = Frame(tower[0], tower[1])
    back = at(0, 24, 46, f.deep)
    for ring, looks in ((tower, grid(5, ['blank'])), (at(1.5, 11, 22, 46), ['pane'] * 4), (at(11, 24, 33, 46), ['pane'] * 5), (back, ['pane'] * 5), (at(6, 16, 50, 58), ['blank'] * 6)):
        top = block(kit, ring, z, looks, 'brick-red')
        if len(looks) == 4: deck(kit, ring, top, green, (outer,))
    window_bars(kit, tower, (inner,), z, range(5)); band(kit, tower, z + 5 * T - .14, .28, .14, 'white')
    spans = {3: (.2, 8.6) if side else (3.4, 11.8), 4: (.2, 11.8)}                                      # balconies above the lower roofs
    for i, (a, b) in spans.items(): balcony(kit, g, a, b, z + i * T + (.1 if i == 4 else .16)); doors(kit, g, (a + b) / 2, z + i * T + .16, 1, 2.2, .06)
    for i in (1, 3, 5): band(kit, back, z + i * T - .5 if i == 5 else z + i * T - .14, .35 if i == 5 else .22, .2 if i == 5 else .08, 'white')
    e = Frame(back[1], back[2]) if not side else Frame(back[3], back[0])                                 # way in from the lane beside the wing
    soil = facade.GROUND(*e.at(e.long / 2, -1)); doors(kit, e, e.long / 2, soil + .05, 1, 2.2, .1); kit.prism(e.rect(e.long / 2 - 1.8, e.long / 2 + 1.8, -1.5, .02), soil + 3.05, soil + 3.22, 'slate')
    for x in (3.2, e.long - 3.2): kit.drum(*e.at(x, -.1), soil - .5, .07, .07, z + 5 * T - soil + .4, 'steel', 6)


def student(kit, r, z, floors):
    f, w = Frame(r[0], r[1]), Frame(r[0], r[1]).long; f.deep = Frame(r[1], r[2]).long; court = z + RISE
    for side, at, green in sides(f): wing(kit, f, side, at, green, z)
    # under the court: a deep porch with a glazed front, level with the square
    soil = max(facade.GROUND(*f.at(w * k, -1)) for k in (.4, .5, .6)) + .04; g = Frame(f.at(33, 3), f.at(w - 33, 3)); n = 7
    for ring in (f.rect(27.5, 33, -.45, 28), f.rect(w - 33, w - 27.5, -.45, 28), f.rect(33, w - 33, 3.2, 28)): kit.walls(ring, z - 4, court - .06, 'brick-red')
    kit.walls(g.rect(0, g.long, 0, .3), z - 4, court - .06, 'frame'); kit.cap(f.rect(33, w - 33, -.5, 3.1), court - 1.1, 'white', False); kit.walls(f.rect(33, w - 33, -.5, 3.1), court - 1.1, court - .06, 'white')
    for i in range(n):
        u0, u1 = g.long * i / n, g.long * (i + 1) / n; m = (u0 + u1) / 2
        if i in (2, 4): doors(kit, g, m, soil, 1, 2.3, .06); panel(kit, g, u0 + .2, u1 - .2, soil + 3, court - 1.2, 'glass-light', .05); kit.box(*g.at(m, -.8), soil, 2.1, 1.3, .03, 'mat-red', g.turn)
        else:
            panel(kit, g, u0 + .12, u1 - .12, soil, court - 1.2, 'glass', .05)
            for h in (.05, 1.05, 2.95): kit.box(*g.at(m, -.08), soil + h, u1 - u0, .08, .08, 'frame', g.turn)
            kit.box(*g.at(m, -.08), soil, .07, .09, court - 1.2 - soil, 'frame', g.turn)
        kit.box(*g.at(m, -1.8), court - 1.16, .45, .45, .05, 'lamp', g.turn)
    for i in range(n + 1): u = min(g.long - .3, max(.3, g.long * i / n)); kit.box(*g.at(u, -3.1), z - 4, .55, .55, court - 1.1 - z + 4, 'white', g.turn); kit.box(*g.at(u, -3.1), soil - .1, .68, .68, .5, 'granite-dark', g.turn)
    hall(kit, f, f.rect(29.5, w - 29.5, 25, f.deep - 3), court, z)


def stair(kit, f, side, z, court):
    """Forty steps with a landing, widest at the foot, from the square up to the court."""
    low = min(facade.GROUND(*f.at(u, -OUT)) for u in (26, f.long - 26)) - .03; h = (court - low) / STEPS; v, y, line = -OUT, low, []
    ring = lambda a, b, c, d: f.rect(f.long - b, f.long - a, c, d) if side else f.rect(a, b, c, d)
    for i in range(STEPS):
        long = TREAD + (REST if i == STEPS // 2 - 1 else 0); a, b = 24.5 + (3 * i / STEPS), 33.6 - (.6 * i / STEPS); y += h
        kit.prism(ring(a, b, v, v + long + .02), low - 1.4, y, 'granite'); q = ring(a, b, v - .004, v); kit.face([(*q[0], y - .045), (*q[1], y - .045), (*q[1], y - .01), (*q[0], y - .01)], 'granite-dark')
        if i in (0, STEPS // 2 - 1, STEPS - 1): line.append((v, y))
        if i == STEPS // 2 - 1: line.append((v + REST, y))
        v += long
    for u in (27.9, 30.4, 32.8): handrail(kit, f, f.long - u if side else u, line)
    return v


def court(kit, r, z):
    """Everything above the lower hall that can be walked on, with its furniture."""
    f, w = Frame(r[0], r[1]), Frame(r[0], r[1]).long; top = z + RISE
    for side in (0, 1): stair(kit, f, side, z, top)
    kit.prism(f.rect(27.5, w - 27.5, -.5, 25), top - .5, top, 'granite')
    kit.prism(f.rect(33.2, w - 33.2, -.62, -.3), top - .7, top + .16, 'white'); rail(kit, [f.at(33.3, -.42), f.at(w - 33.3, -.42)], top + .16, False, high=1.0)
    for u in (27.6, w - 27.6): rail(kit, [f.at(u, 11.2), f.at(u, 24.9)], top, False)
    for i in range(7): kit.cap(f.rect(28 + i * (w - 56) / 6 - .1, 28 + i * (w - 56) / 6 + .1, 0, 25), top + .012, 'stone-dark')
    for v in (6, 12.5, 19): kit.cap(f.rect(28.1, w - 28.1, v - .06, v + .06), top + .01, 'stone-dark')
    for s, u in ((1, 31.2), (-1, w - 31.2)):
        for v in (4.4, 10.6, 16.8): planter(kit, *f.at(u, v), top, f.turn + 1.5708, 3.4, 1.7); bench(kit, *f.at(u + s * 1.45, v), top, f.turn + 1.5708 * s)
    for i in range(3): table(kit, *f.at(w / 2 + (i - 1) * 5.2, 13 + (i % 2) * 2), top, i, ('mat-red', 'white', 'teal')[i])
    for u in (35, w - 35):
        for v in (1.6, 21.5): kit.drum(*f.at(u, v), top, .09, .09, .78, 'frame', 8); kit.drum(*f.at(u, v), top + .78, .11, .11, .16, 'lamp', 8)


def garden(r, z):
    """Plants for the boxes and decks: kind, x, y, z, size, turn."""
    f, w = Frame(r[0], r[1]), Frame(r[0], r[1]).long; out = []
    for s, u in enumerate((31.2, w - 31.2)):
        for i, v in enumerate((4.4, 10.6, 16.8)):
            out.append((('maple', 'cherry', 'ginkgo')[(i + s) % 3], *f.at(u, v), z + RISE + .45, .5, i * 2.1 + s))
            for d in (-1.2, 1.2): out.append(('azalea', *f.at(u, v + d), z + RISE + .45, .55, i + d))
    for side, at, _ in sides(f):
        for u0, u1, v0, v1, n in WINGS:
            g = Frame(*at(u0, u1, v0, v1)[:2]); deep = v1 - v0
            for k in range(3): out.append((('shrub', 'azalea', 'hedge')[k], *g.at(1.6 + (g.long - 3.2) * k / 2, min(deep - 1.6, 9 if n < 3 else 14)), z + n * T + .1, .75, k * 1.7 + side))
    return out


def standing(r, z, x, y, h):
    """True when a plant at height h sits on the court or on one of the roof decks."""
    return any(abs(x - q[1]) + abs(y - q[2]) + abs(h - q[3]) < .05 for q in garden(r, z))
