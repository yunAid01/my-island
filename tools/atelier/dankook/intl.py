"""국제관, rebuilt from the drone film: a tall east wing, a curved blue-glass heart and a lower west wing with screens."""
import math
import facade
from facade import band, crown, storeys
from granite import lattice
from mass import Frame, block, panel, plant
from shapes import Kit

T = 3.9


def international(kit, r, z, floors):
    west, east = [r[0], r[1], r[2], r[3], r[8]], [r[4], r[5], r[6], r[7]]
    bay = Frame(r[7], r[8]); n = max(3, int(bay.long / 2.4));          # narrower strips would be too slim for a pane, and turn into blank wall
    bow = [bay.at(bay.long * i / n, -3.2 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    heart = bow + [r[3], r[4]]
    top = storeys(kit, heart, z, ['skyglass'] * 5, 4.3); kit.walls(heart, z - 12, z, 'granite-dark'); crown(kit, heart, top, 'granite', .9)
    # east wing: cream ground floor with deep posts, four office floors
    storeys(kit, east, z, ['columns'], 5.2, 'beige'); kit.walls(east, z - 13, z, 'granite-dark'); band(kit, east, z + 5, .35, .15, 'beige')
    high = block(kit, east, z + 5.2, ['pair'] * 4, 'granite', T, foot=None, top='granite')
    for a, b in ((r[5], r[6]),):
        e = Frame(a, b); m = e.long / 2
        panel(kit, e, m - 1.3, m + 1.3, z + 5.4, high + .2, 'slate', .05)
        for i in range(4): panel(kit, e, m - 1.3, m + 1.3, z + 5.4 + i * T, z + 6.4 + i * T, 'steel', .16)
    g = Frame(r[4], r[5]); plant(kit, g, g.long - 30, 6, high, 14, 8, 3.6, 'granite')
    # west wing: one storey lower, glazed shop front and arabesque screens on the end
    f = Frame(r[0], r[1]); w = f.long
    low = block(kit, west, z, ['small'] * 5, 'granite', T, faces={0: ['curtain', 'blank', 'blank', 'blank', 'blank']}, foot='granite')
    for u0, u1 in ((.7, w / 2 - .9), (w / 2 + .9, w - .5)):
        lattice(kit, f, u0, u1, z + T + 1.2, low - .6)
        for i in (1, 2): panel(kit, f, u0 + 2, u1 - 2, z + T * (i + .75) + .5, z + T * (i + .75) + 1.4, 'glass-dark', .5)
    panel(kit, f, w / 2 - .7, w / 2 + .7, z + .3, low + .6, 'slate', .05)
    soil = max(facade.GROUND(*f.at(u, -.6)) for u in (1, w / 2, w - 1))          # the hill falls away here: a glazed shop front at the level of the street
    if z - soil > 4.4:
        for u0, u1 in ((.9, w / 2 - 1.1), (w / 2 + 1.1, w - .9)):
            panel(kit, f, u0, u1, soil + .3, soil + 3.5, 'frame', .05); n = round((u1 - u0) / 1.9)
            for i in range(n): a = (u1 - u0) / n; panel(kit, f, u0 + i * a + .07, u0 + (i + 1) * a - .07, soil + .42, soil + 3.38, 'glass-light', .1)
    side = Frame(r[8], r[0])
    for i in range(int(side.long / 2.4)): kit.box(*side.at(1.2 + i * 2.4, 1.6), low + 2.5, .16, 3.2, .16, 'steel', side.turn)
    for v in (.1, 3.1): kit.box(*side.at(side.long / 2, v), low + 2.62, side.long, .18, .18, 'steel', side.turn); [kit.box(*side.at(.6 + i * 4.8, v), low, .18, .18, 2.6, 'steel', side.turn) for i in range(int(side.long / 4.8) + 1)]
    h = Frame(r[2], r[3]); plant(kit, h, 6, 6, low, 9, 7, 3.4, 'granite')


def parasol():
    k = Kit(); k.drum(0, 0, 0, .04, .04, 2.5, 'steel', 6); k.drum(0, 0, 2.2, 1.45, .05, .55, 'white', 8); k.drum(0, 0, .68, .5, .5, .05, 'wood', 10)
    for a in range(4): k.box(.85 * math.cos(a * math.pi / 2), .85 * math.sin(a * math.pi / 2), 0, .42, .42, .45, 'wood')
    return k
