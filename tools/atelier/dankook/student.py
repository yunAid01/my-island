"""혜당관, rebuilt from the drone film: two stepped wings with green roof decks round a raised court and hall."""
from facade import band
from mass import Frame, block, panel
from shapes import offset

T = 3.9


def deck(kit, ring, z, mat):
    kit.cap(offset(ring, -.4), z + .12, mat)


def student(kit, r, z, floors):
    f, w = Frame(r[0], r[1]), Frame(r[0], r[1]).long
    d, court = Frame(r[1], r[2]).long, z + T + .9
    for side, green in ((0, 'deck-green'), (1, 'deck-teal')):
        at = (lambda u0, u1, v0, v1: f.rect(w - u1, w - u0, v0, v1)) if side else f.rect
        outer, inner = (1, 3) if side else (3, 1)
        grid = lambda n, more=(): ['whitegrid'] * n + list(more)
        # front of the wing: three terraces stepping down to the court
        for u0, u1, v0, v1, n in ((0, 14, 0, 22, 4), (14, 20.5, 2, 24, 3), (20.5, 27.5, 1, 11, 2)):
            ring = at(u0, u1, v0, v1)
            faces = {0: grid(2, ['pane'] * (n - 2)), inner: grid(n)}
            top = block(kit, ring, z, ['pane'] * n, 'brick-red', faces=faces); deck(kit, ring, top, green)
        g = Frame(at(0, 14, 0, 22)[0], at(0, 14, 0, 22)[1])
        u = 1.2 if side else 9.8
        panel(kit, g, u, u + 3, z + 2 * T, z + 4 * T + .6, 'white', .06); panel(kit, g, u + .7, u + 2.3, z + 2 * T + .5, z + 3 * T - .3, 'glass', .1); panel(kit, g, u + .7, u + 2.3, z + 3 * T + .3, z + 4 * T - .3, 'glass', .1)
        for ring, looks in ((at(11, 23, 22, 33), grid(5, ['blank'])), (at(1.5, 11, 22, 46), ['pane'] * 4), (at(11, 24, 33, 46), ['pane'] * 5), (at(0, 24, 46, d), ['pane'] * 5), (at(6, 16, 50, 58), ['blank'] * 6)):
            top = block(kit, ring, z, looks, 'brick-red')
            if len(looks) == 4: deck(kit, ring, top, green)
        band(kit, at(0, 24, 46, d), z + 5 * T - .5, .35, .2, 'white')
        # pyramid stair beside the entrance
        for i in range(30):
            k, e = i * .16, 9.5 - i * .3
            kit.prism(at(24.5 + i * .1, 34 - i * .02, -e - .01, 1), z - 1, z + k + .17, 'granite')
    # raised court over the entrance hall
    kit.prism(f.rect(27.5, w - 27.5, -.5, 28), z - 3, court, 'brick-red', 'granite')
    kit.prism(f.rect(33, w - 33, -.9, -.4), court - 1.3, court + .5, 'brick-red', 'white')
    for i in range(6): panel(kit, f, 35 + i * (w - 70) / 6 + .2, 35 + (i + 1) * (w - 70) / 6 - .2, z + .1, court - 1.5, 'glass', .6)
    for i in range(7): kit.cap(f.rect(28 + i * (w - 56) / 6 - .1, 28 + i * (w - 56) / 6 + .1, 0, 25), court + .03, 'stone-dark')
    # the hall: white window base, red drum above with five tall windows, stepped roof
    hall = f.rect(29.5, w - 29.5, 25, d - 3)
    top = block(kit, hall, court, ['whitegrid', 'blank', 'blank', 'blank'], 'brick-red', foot='brick-red')
    h = Frame(hall[0], hall[1])
    for i in range(5): panel(kit, h, h.long / 2 - 5.6 + i * 2.3, h.long / 2 - 3.7 + i * 2.3, court + T + 1, court + 2 * T + 1.6, 'white', .08); panel(kit, h, h.long / 2 - 5.2 + i * 2.3, h.long / 2 - 4.1 + i * 2.3, court + T + 1.3, court + 2 * T + 1.2, 'glass', .13)
    kit.prism(f.rect(w / 2 - 6, w / 2 + 6, 22.8, 25), court + 2.9, court + 3.3, 'slate')
    block(kit, f.rect(33, w - 33, 31, d - 14), top, ['blank'], 'brick-red', 2.6)
