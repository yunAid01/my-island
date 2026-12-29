"""새에덴교회 on 죽전로: a long hall of pale stone panels with a blue glass wall, and the tall slab tower with its name written downwards."""
from random import Random
import numpy as np
from shapely.geometry import Point, Polygon
import fronts
import gates
from blocks import edges, garden, mass
from mass import Frame
from shapes import Kit
from town import CITY

Z, HALL = CITY + .17, 4.3
WIDE, DEEP, TOP = 9.5, 15, Z + 54                                         # the tower on the corner towards the university: along the street, along the side, height


def tower(k, f, low):
    """Stone slab flush with the street wall; joints every storey, a strip of blue glass, the name in standing letters, lower dark shoulders behind."""
    r = f.rect(0, WIDE, 0, DEEP); k.walls(r, Z - 2.2, TOP, 'grey-panel'); k.cap(r, TOP, 'roof')
    side, street = Frame(r[3], r[0]), Frame(r[0], r[1])
    for g, foot in ((side, Z), (street, Z), (Frame(r[1], r[2]), low), (Frame(r[2], r[3]), low)):
        fronts.block(k, g, -.25, g.long + .25, TOP - .5, TOP + .5, -.2, .25, 'pearl')
        for z in np.arange(foot + 3.6, TOP - 2, 4.3): fronts.block(k, g, .02, g.long - .02, z, z + .1, 0, .05, 'stone-dark')
    for z in np.arange(Z + 8.2, TOP - 8, 4.3): fronts.pane(k, side, 1.2, 4.0, z + .15, z + 4.15, .07, 'glass-blue'); fronts.block(k, side, 2.55, 2.65, z + .15, z + 4.15, .07, .14, 'frame')
    for g, u in ((side, 9.6), (street, WIDE / 2)): [fronts.word(k, g, u, TOP - 8.6 - i * 4.0, 3.2, ch, 'deep-roof', .04, .22) for i, ch in enumerate('새에덴교회')]
    x, y = f.at(WIDE / 2, DEEP / 2); k.box(x, y, TOP, 3, 3, 2.4, 'grey-panel', f.turn); k.box(x, y, TOP + 2.4, .4, .4, 5.4, 'glow-white', f.turn); k.box(x, y, TOP + 5.6, 2.6, .4, .4, 'glow-white', f.turn)
    for u0, u1, v0, v1, high in ((1, 9, DEEP, DEEP + 8, TOP - 10), (WIDE, WIDE + 8, 3, 13, TOP - 17)):
        ring = f.rect(u0, u1, v0, v1); k.walls(ring, low - .3, high, 'louvre'); k.cap(ring, high, 'roof')
        for e in edges(ring): n = int(e.long / 1.6); [fronts.block(k, e, (j + .5) * e.long / n - .09, (j + .5) * e.long / n + .09, low + 1.2, high, 0, .12, 'steel') for j in range(n) if Polygon(r).distance(Point(e.at(e.long / 2, -.3))) > .5]


def church(town, put):
    i, b = town.find(1030, -290); b['done'] = True; o = Polygon(b['ring']).buffer(0); k = Kit(); f = max(edges([tuple(p[:2]) for p in (o.exterior.coords if o.exterior.is_ccw else o.exterior.coords[::-1])][:-1]), key=lambda f: f.long)          # the wall along 죽전로, its first corner towards the university
    hall = o.difference(Polygon(f.rect(-3, WIDE, -2, DEEP)).buffer(.01)); long = lambda e: e.long > 40 and abs(e.t[0] * f.t[0] + e.t[1] * f.t[1]) > .99
    z, r = mass(k, o, max(getattr(hall, 'geoms', [hall]), key=lambda p: p.area), Z, ['pane', 'pane', 'ribbon', 'ribbon', 'ribbon', 'pane'], 'grey-panel', HALL, top='louvre', plan=lambda e: ['pane', 'pane', 'skyglass', 'skyglass', 'skyglass', 'skyglass'] if long(e) else ['curtain'] * 2 + ['skyglass'] * 4 if e.long < 7 else None)
    garden(k, r, z, 9); wall = max(edges(r), key=lambda e: e.long if long(e) and e.t[0] * f.t[0] > 0 else 0); x, y = wall.at(17, 0)
    for u in np.arange(0, wall.long + .1, wall.long / 6): fronts.block(k, wall, max(0, u - .35), min(wall.long, u + .35), Z + 2 * HALL, z, 0, .45, 'pearl')
    gates.dress(k, o, Z, [(r, HALL, z)], Random(9), [((x, y), 15, 8.4, 4, '새에덴교회')], 'pearl', None, lambda e: False, 'pearl'); tower(k, f, z)
    top = Frame(wall.at(22, 12), wall.at(66, 12)).rect(0, 44, 0, 9); k.walls(top, z, z + 5.4, 'grey-panel'); k.cap(top, z + 5.4, 'teal-roof'); [fronts.pane(k, Frame(top[0], top[1]), 2 + j * 5.2, 5.4 + j * 5.2, z + 1, z + 4.4, .03, 'glass-light') for j in range(8)]          # the roof light of the great hall
    k.bake(f'bldg-{i:03d}-새에덴교회')
