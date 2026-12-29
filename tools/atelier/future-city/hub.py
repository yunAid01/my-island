"""보정미르휴먼센터, the new civic house at 죽전로 30: a glazed square ring round a courtyard, held up over an open corner square; the library fills the ring."""
import math
from shapely.geometry import Point, box
from shapely.ops import unary_union
import fronts
from blocks import edges, mass
from mass import Frame
from shapes import Kit
from skins import beam, fill, slab
from town import CITY

Z, TALL = CITY + .17, 4.2
SITE, COURT = box(387, -518, 449, -456), box(405, -500, 431, -476)
LOW = unary_union([box(420, -515.5, 446.5, -458.5), box(389.5, -515.5, 446.5, -492), box(389.5, -515.5, 405, -480)])          # floors 1 to 3; the north-west corner stays open
DECK = Z + 3 * TALL                                                      # underside of the ring
BEDS = [(393, -512, 9, 5), (433, -512, 9, 4.5), (443, -496, 4, 11), (443, -478, 4, 9), (412, -460, 12, 3.4)]                  # roof beds: middle, size
TREES = [(393, -451.5), (403, -451.5), (413, -451.5), (398, -470), (410, -468), (383.6, -468), (383.6, -480)]
mitre = lambda g, d: g.buffer(d, join_style='mitre')
walls = lambda g, inward=False: edges([p[:2] for p in g.exterior.coords][:-1] if g.exterior.is_ccw != inward else [p[:2] for p in g.exterior.coords][:0:-1])


def glazing(k, f, z0, z1, gap=2.5, post='timber', gaps=()):
    """Glass wall with timber posts and a rail at waist height; `gaps`: spans left to the doors."""
    n = max(1, round(f.long / gap)); w = f.long / n
    for i in range(n):
        if any(a < (i + .5) * w < b for a, b in gaps): continue
        fronts.pane(k, f, i * w + .07, (i + 1) * w - .07, z0, z1, .04, 'glass-light'); fronts.block(k, f, i * w + .07, (i + 1) * w - .07, z0 + 1.0, z0 + 1.07, .04, .1, 'frame')
    for i in range(n + 1): fronts.block(k, f, max(0, i * w - .07), min(f.long, i * w + .07), z0, z1, 0, .24, post)


def ring(k):
    """Fourth storey: white floor and roof plates reaching out past a glass wall, the same again round the court."""
    slab(k, SITE.difference(COURT), DECK, DECK + .7, 'white', under=True); fill(k, LOW.intersection(COURT), DECK + .02, 'timber'); z0, z1 = DECK + .7, DECK + 4.7
    for g, inward in ((mitre(SITE, -1.5), False), (mitre(COURT, 1.3), True)):
        for f in walls(g, inward): k.face([(*f.at(0, 0), z0), (*f.at(f.long, 0), z0), (*f.at(f.long, 0), z1), (*f.at(0, 0), z1)], 'frame'); glazing(k, f, z0, z1)
    roof = mitre(SITE, .7).difference(mitre(COURT, -.5)); slab(k, roof, z1, z1 + .75, 'white', 'pearl', under=True); return z1 + .75


def roof(k, z):
    for f, s in [(f, 1) for f in walls(mitre(SITE, .3))] + [(f, 1) for f in walls(mitre(COURT, -.1), True)]:                            # glass rail, 1.1 m
        fronts.block(k, f, 0, f.long, z, z + 1.02, -.05, 0, 'glass-light'); fronts.block(k, f, 0, f.long, z + 1.02, z + 1.1, -.08, .03, 'steel')
    for i in range(6): y = -490 + i * 4.4; k.prism([(389.6, y), (401.4, y), (401.4, y + 2.6), (389.6, y + 2.6)], z, z + .5, 'steel', 'solar')
    for x, y, w, d in BEDS:
        k.prism([(x - w / 2, y - d / 2), (x + w / 2, y - d / 2), (x + w / 2, y + d / 2), (x - w / 2, y + d / 2)], z, z + .5, 'white', 'lawn')
        for i in range(3): t = (i - 1) * .3; k.drum(x + w * t * (w > d), y + d * t * (d > w), z + .45, 1.0, .75, .9, 'hedge', 7)
    k.box(418, -508, z, 13, 8, 4.0, 'slate'); k.box(425, -466, z, 8, 6, 3.4, 'grey-panel'); f = Frame((421, -469), (429, -469)); fronts.door(k, f, 4, z + .01, 2, .1, 'frame', deep=0)
    f = Frame((449, -456), (387, -456)); fronts.word(k, f, 47, z + .02, 2.3, '보정도서관', 'deep-roof', .2, .3)           # letters standing on the roof edge above the square


def square(k):
    """Open corner under the ring: slim columns, wide steps to the first-floor terrace, benches, the name stone."""
    fill(k, mitre(SITE, 4).difference(LOW), Z + .012, 'paving-grid')
    for x, y in ((389, -458), (399, -458), (409, -458), (389, -468), (389, -477), (399, -468)): k.drum(x, y, Z - .3, .34, .34, DECK - Z + .3, 'white', 12, False)
    for i in range(28): k.box(413, -482.1 - (9.9 - i * .3) / 2 - i * .3, Z - .2 if i == 0 else Z + i * .15, 10, 9.9 - i * .3, .35 if i == 0 else .15, 'granite')
    for x in (408.1, 417.9):
        beam(k, (x, -482.2, Z + 1.15), (x, -490.4, Z + 5.25), .08, .08, 'steel'); [beam(k, (x, -482.2 - 8.2 * t, Z + 4.1 * t), (x, -482.2 - 8.2 * t, Z + 4.1 * t + 1.1), .06, .06, 'steel') for t in (.01, .25, .5, .75, 1)]
    for y in (-463, -472): k.box(404, y, Z, 3.2, .5, .45, 'timber')
    k.box(391.5, -453.4, Z - .1, 6.4, .7, 1.75, 'granite-dark'); f = Frame((394.7, -453.05), (388.3, -453.05)); fronts.word(k, f, 3.2, Z + .75, .52, '보정미르휴먼센터', 'pearl', .02, .05)


def house(town):
    i, b = next((i, b) for i, b in enumerate(town.buildings) if b['kind'] == 'hub'); b['done'] = True; k = Kit(); terrace = lambda f: abs(f.t[1]) < .01 and abs(f.at(1, 0)[1] + 492) < .1; hall = lambda f: abs(f.t[0]) < .01 and abs(f.at(1, 0)[0] - 420) < .1
    z, r = mass(k, LOW, None, Z, ['whitegrid', 'curtain', 'curtain'], 'white', TALL, roof=False, plan=lambda f: ['blank', 'blank', 'curtain'] if terrace(f) else ['blank', 'curtain', 'curtain'] if hall(f) else ['whitegrid', 'pane', 'pane'] if f.at(1, 0)[0] < 390 else None)
    band = mitre(LOW, 1.0).difference(LOW); [slab(k, band.difference(box(406, -492, 420, -480)), Z + n * TALL - .16, Z + n * TALL + .16, 'white', under=True) for n in (1, 2)]
    for f in edges(r):
        if hall(f): glazing(k, f, Z + .02, Z + 3.7, 2.4, 'timber', ((f.long / 2 - 4, f.long / 2 + 4),)); [fronts.door(k, f, f.long / 2 + e, Z + .02, 2, .1, 'frame', deep=0) for e in (-2.4, 0, 2.4)]; fronts.block(k, f, f.long / 2 - 4.4, f.long / 2 + 4.4, Z + 2.75, Z + 3.0, 0, 1.0, 'white')
        if terrace(f): fronts.door(k, f, f.long / 2, Z + TALL + .02, 3, .1, 'frame', deep=0)
    roof(k, ring(k)); square(k); k.bake(f'bldg-{i:03d}-보정미르휴먼센터 (보정도서관)')


def grounds(put, plants):
    for j, (x, y) in enumerate(TREES): put(plants['oak' if j % 3 else 'maple'], x, y, Z, j * 1.7, .62 if j in (3, 4) else .8)


ROOM = mitre(SITE, 4.2)
