"""South end of the street: the red-roofed market hall and the brick station with its clock tower."""
import math
from craft import column, cornice, door, pilaster, quoins, ribs, shift, skylights, slab, soil
from facade import band
from form import beam, ccw, dome, gable, lathe, offset, tube
from fronts import back, row, shop
from mass import block, Frame
from shops import lantern
from towers import arch, at, clock, faces, finial, square


def lower_street(k, park):
    red_hall(k, park); clock_station(k, park)


def red_hall(k, park):
    """Red-roofed market hall: shops with striped cloths below, a row of round windows above, two corner towers."""
    ring, z = park.building(10, 60); ring = ccw([tuple(p) for p in ring]); k.walls(ring, z - 4, z + 7.4, 'butter'); k.cap(offset(ring, .5), z + 7.5, 'red-roof'); k.walls(offset(ring, .5), z + 7.2, z + 7.5, 'red-roof')
    f = Frame((-12, 41), (42, 47)); gable(k, f, 4, 50, 6, 32, z + 7.5, 3, 'red-roof', 'butter', .6); skylights(k, f, 6, 48, 1.4, 5, z + 7.5, (2.6, 1.7), (6.4, 9))
    for g in faces(ring):
        x, y = g.at(g.long / 2, 0)
        if g.long < 5: continue
        if y < 50 or x > 38:
            row(k, g, z, 4, 9, (), int(x) % 4, shop); n = round(g.long / 3.2)
            for i in range(n): arch(k, g, g.long * (i + .5) / n, 1.3, z + 4.7, 1.7, 'glass-light', .06, 'cream')
            cornice(k, g, 0, g.long, z + 6.75, 'cream', .45, .6, 'red')
        else: back(k, g, z, 7, 'cream')
    for x, y, h in ((47, 66, 13), (57, 70, 11)):
        lathe(k, x, y, z, [(2.7, -1), (2.7, .7), (2.4, .9), (2.4, 4), (2.55, 4.1), (2.55, 4.4), (2.4, 4.5), (2.4, h), (2.9, h + .5), (2.9, h + 1)], ['granite', 'granite', 'blush', 'cream', 'cream', 'cream', 'blush', 'cream', 'cream'], 16); finial(k, x, y, dome(k, x, y, z + h + 1, 2.7, 3.4, 'copper', 16, 6, .12), .8); ribs(k, x, y, z + h + 1, 2.7, 3.4, 'gold', 8, .12, .05)
        for i in range(6): a = i / 6 * math.tau; p = at((x, y), 2.38, a); g = Frame(at(p, .6, a - math.pi / 2), at(p, .6, a + math.pi / 2)); arch(k, g, .6, .9, z + h - 3.2, 2.2, 'glass-dark', .05, 'cream'); i % 2 or arch(k, g, .6, .8, z + 5.6, 1.9, 'glass-light', .05, 'cream')


def clock_station(k, park):
    """Brick station: arched doors under an iron canopy, stone piers, the clock tower on its corner."""
    ring, z = park.building(42, 5); ring = ccw([tuple(p) for p in ring]); block(k, ring, z, ['brickarch'], 'brick-red', 6.6, top='cream'); band(k, ring, z, 1, .15, 'granite')
    for g in faces(ring):
        if g.long < 5: continue
        n = max(1, int(g.long / 4.6 + .45)); w = g.long / n; cornice(k, g, 0, g.long, z + 6.1, 'cream', .6, .6); [pilaster(k, g, min(g.long - .25, max(.25, i * w)), z + 1, z + 6, 'cream', .45, .2) for i in range(n + 1)]
        for i in range(0, n, 2 if n > 2 else 1):
            low, up = soil(g, (i + .5) * w - 1.2, (i + .5) * w + 1.2)
            if up < z + .4 and z - low < 1.6: slab(k, g, (i + .5) * w - 1.45, (i + .5) * w + 1.45, z + .02, z + 3.2, .05, 'cream'); door(k, shift(g, .05), (i + .5) * w, z + .06, 2, 'green-rail', 'cream')
        if g.long > 16 and soil(g, 0, g.long, 2.6)[1] < z + .6:
            slab(k, g, .6, g.long - .6, z + 4.1, z + 4.28, 2.9, 'glass-light', top='mint-roof'); slab(k, g, .5, g.long - .5, z + 3.95, z + 4.32, 3, 'green-rail', 2.88); m = max(2, round(g.long / 5))
            for i in range(m + 1):
                u = .8 + (g.long - 1.6) * i / m; x, y = g.at(u, -2.7); h = park.land.at(x, y); column(k, x, y, h - .1, z + 4 - h, .13, 'green-rail', 8); beam(k, (*g.at(u, 0), z + 4.02), (x, y, z + 4.02), .1, .16, 'green-rail')
                for s in (-1, 1): 0 < i < m and tube(k, [(*g.at(u, -2.7), z + 3), (*g.at(u + s * .35, -2.7), z + 3.6), (*g.at(u + s * .9, -2.7), z + 3.96)], .04, 'green-rail', 4)
    c = (41, 23); s = square(*c, 3.4, .78); k.prism(s, z - 1, z + 8, 'brick-red'); k.prism(square(*c, 3, .78), z + 8.4, z + 13.4, 'cream'); k.prism(offset(s, .4), z + 7.6, z + 8.4, 'cream')
    for g in faces(square(*c, 3, .78)): clock(k, g, g.long / 2, z + 10.9, 1.35); quoins(k, g, 0, z + 8.5, z + 13, 'brick-red', 1); quoins(k, g, g.long, z + 8.5, z + 13, 'brick-red', -1); cornice(k, g, 0, g.long, z + 13, 'cream', .5, .5, 'copper')
    for g in faces(s):
        low, up = soil(g, 1, g.long - 1); arch(k, g, g.long / 2, 3, z, 5.6, 'glass-dark', .1, 'cream'); quoins(k, g, 0, z, z + 7.4, 'cream', 1); quoins(k, g, g.long, z, z + 7.4, 'cream', -1)
        if up < z + .3: door(k, shift(g, .12), g.long / 2, z + .06, 2, 'green-rail', 'cream'); [lantern(k, g, g.long / 2 + d * 2.2, z + 3.2, 1.2) for d in (-1, 1)]
    lathe(k, *c, z + 13.4, [(2.6, 0), (2.6, 1.6)], 'cream', 16); finial(k, *c, dome(k, *c, z + 15, 2.7, 2.5, 'copper', 16, 6), .8); ribs(k, *c, z + 15, 2.7, 2.5, 'mint-roof', 8, 0, .06)
