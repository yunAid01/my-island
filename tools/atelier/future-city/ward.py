"""Public buildings on the way: 보정동 행정복지센터, the fire station with its engines, and the post office."""
import math
from random import Random
from shapely.geometry import Polygon, box
import fronts
import gates
import gear
from blocks import canopy, edges, garden, loose, mass
from mass import Frame
from shapes import Kit
from skins import fill
from town import CITY

Z = CITY + .17
side = lambda r, x, y: max(edges(r), key=lambda f: -f.t[1] * -x + f.t[0] * -y if f.long > 8 else -9)              # the wall that looks towards (x, y)


def centre(town):
    """죽전로 40: three storeys of pale panels round a glazed hall, a taller grey stair block, a deep eave, solar roof and three flags."""
    i, b = next((i, b) for i, b in enumerate(town.buildings) if b['kind'] == 'townhall'); b['done'] = True; o = Polygon(b['ring']); k = Kit(); z, r = mass(k, o, None, Z, ['pane', 'pane', 'ribbon'], 'white', 4.1, top='cream'); f = side(r, 0, 1); u = f.long * .6
    fronts.block(k, f, u - 9, u + 9, Z + 4.2, z - .3, 0, .5, 'frame'); [fronts.pane(k, f, u - 8.8 + j * 2.2, u - 6.72 + j * 2.2, Z + 4.4 + n * 3.8, Z + 7.9 + n * 3.8, .52, 'glass-sky') for j in range(8) for n in range(2)]; fronts.block(k, f, -.6, f.long + .6, z + 1.15, z + 1.45, 0, 1.6, 'timber'); fronts.block(k, f, 0, f.long, z + 1.08, z + 1.15, .3, 1.3, 'glow-warm')
    gates.dress(k, o, Z, [(r, 4.1, z)], Random(4), [(f.at(u, 0), 11, 6.4, 3, '행정복지센터')], 'cream', None, lambda g: False, 'pearl'); fronts.block(k, f, 2.4, 11.6, z - 3.3, z - .5, 0, .3, 'grey-panel'); fronts.word(k, f, 7, z - 2.7, 1.7, '보정동', 'deep-roof', .31); garden(k, r, z, 3); canopy(k, Frame(f.at(3, 4), f.at(f.long - 13, 4)), 0, f.long - 16, 0, 8, z + .1, 2.3)
    t = f.rect(f.long - 10, f.long - 2, 5, 14); k.walls(t, z - .2, z + 5.2, 'grey-panel'); k.cap(t, z + 5.2, 'roof'); e = Frame(t[0], t[1]); [fronts.pane(k, e, 1.2 + j * 1.6, 1.8 + j * 1.6, z + 1.2, z + 4.4, .03, 'glass-blue') for j in range(4)]
    for j, m in enumerate(('awning-red', 'pearl', 'art-a')): p = f.at(5 + j * 1.6, -5.2); k.drum(*p, Z - .3, .09, .06, 8.3, 'steel', 8); k.face([(p[0], p[1], Z + 6.6), (p[0] + 1.6, p[1] + .3, Z + 6.5), (p[0] + 1.6, p[1] + .3, Z + 7.6), (p[0], p[1], Z + 7.7)], m); k.face([(p[0], p[1], Z + 7.7), (p[0] + 1.6, p[1] + .3, Z + 7.6), (p[0] + 1.6, p[1] + .3, Z + 6.5), (p[0], p[1], Z + 6.6)], m)
    k.bake(f'bldg-{i:03d}-보정동 행정복지센터')


def engine():
    """Fire engine, 7.8 x 2.45 m, +x forward: crew cab, lockers, a folded ladder."""
    k = Kit(); k.box(2.75, 0, .5, 2.2, 2.4, 2.1, 'awning-red'); k.box(-1.25, 0, .5, 5.6, 2.4, 2.35, 'awning-red'); k.box(0, 0, .42, 7.6, 2.2, .3, 'frame'); k.box(3.87, 0, 1.55, .04, 2.1, .85, 'glass-dark'); k.box(3.86, 0, .6, .1, 2.3, .3, 'pearl')
    for s in (-1, 1):
        k.box(2.95, s * 1.21, 1.55, 1.3, .03, .8, 'glass-dark'); [k.box(x, s * 1.21, .95, 1.5, .03, 1.65, 'steel') for x in (-3.1, -1.3, .5)]; k.box(-.2, s * 1.215, .72, 7, .03, .12, 'cloth-c'); k.box(3.88, s * .85, .75, .05, .34, .2, 'glow-white'); k.box(-1.4, s * .32, 2.84, 5.2, .07, .16, 'pearl')
        for x in (2.5, -2.3): gear.wheel(k, x, s * 1.02, .5, .3)
    for i in range(13): k.box(-3.9 + i * .41, 0, 2.9, .06, .62, .06, 'pearl')
    k.box(2.9, 0, 2.6, .4, 1.6, .22, 'glow-warm'); return k


APRON = box(717.5, -570, 748, -545)                                   # hard standing from the garage doors to 보정로


def station(town, put):
    i, b = town.find(740, -533); b['done'] = True; o = Polygon(b['ring']); k = Kit(); z, r = mass(k, o, None, Z, ['blank', 'pane', 'pane'], 'brick-orange', 4.4, top='cream'); f = side(r, 0, -1); g = side(r, -1, 0)
    for j in range(3):
        a = 2.2 + j * 6.1; fronts.block(k, f, a - .25, a + 5.05, Z, Z + 4.25, 0, .3, 'pearl'); fronts.pane(k, f, a, a + 4.8, Z + .02, Z + 4.0, .32, 'awning-red'); [fronts.pane(k, f, a + .25, a + 4.55, Z + .9 + n * .95, Z + 1.35 + n * .95, .34, 'glass-light') for n in range(3)]
    fronts.sign(k, f, 11.3, Z + 4.5, '보정119 안전센터', 'awning-red', 'glow-white', 1.1, 13); fronts.door(k, f, 24.5, Z + .02, 2, .1, 'frame', deep=0); fronts.block(k, f, 22.5, 26.5, Z + 2.8, Z + 3.0, 0, 1.6, 'pearl'); fronts.sign(k, g, g.long / 2, Z + 4.5, '119', 'awning-red', 'glow-white', 1.3, 5)
    t = f.rect(f.long - 6, f.long - 1, 1, 6); k.walls(t, z, z + 7.2, 'awning-red'); k.cap(t, z + 7.2, 'pearl'); [fronts.word(k, Frame(t[q], t[q + 1]), 2.5, z + 3.4, 1.9, '119', 'glow-white', .05) for q in (0, 1)]; k.bake(f'bldg-{i:03d}-보정119 안전센터')
    k = Kit(); fill(k, APRON.difference(town.solid.buffer(.1)).difference(town.road.buffer(3.3)), CITY + .06, 'asphalt'); way = box(700, -563, 728, -553).difference(town.road).difference(APRON.difference(town.road.buffer(3.3))); fill(k, way, CITY + .21, 'asphalt'); k.bake('road-fire-apron')
    with loose(): e = engine().bake('road-fire-engine')
    for j in (0, 2): put(e, *f.at(4.6 + j * 6.1, -6.2), CITY + .06, f.turn - math.pi / 2)


def post(town):
    i, b = town.find(754, -560); b['done'] = True; o = Polygon(b['ring']); k = Kit(); z, r = mass(k, o, None, Z, ['shop', 'pane', 'pane'], 'cream', 3.9, top='awning-red'); f = side(r, 0, -1); g = side(r, -1, 0)
    for w in (f, g): fronts.block(k, w, 0, w.long, Z + 3.35, Z + 4.35, 0, .3, 'awning-red'); fronts.word(k, w, w.long / 2, Z + 3.55, .68, '보정동 우체국', 'glow-white', .32); fronts.openings(w, 'shop', 3.9)
    m = fronts.openings(g, 'shop', 3.9); u0, u1, s, h = m[len(m) // 2]; fronts.door(k, g, (u0 + u1) / 2, Z + .02, 2, -.12, 'frame', head=Z + h, bay=(u0, u1)); p = g.at(3, -1.6); k.box(*p, Z, .6, .5, 1.25, 'awning-red', g.turn); k.drum(*p, Z + 1.25, .3, .2, .16, 'awning-red', 10); k.bake(f'bldg-{i:03d}-보정동 우체국')


def ward(town, put): centre(town); station(town, put); post(town)
