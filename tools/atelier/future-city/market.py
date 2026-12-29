"""미래 장터: brick store with a tall green window wall to the north and round cream car decks to the east, as at the real corner."""
from random import Random
import numpy as np
import fronts
from shapely.geometry import Point, Polygon, box
from blocks import canopy, edges, garden, mass, ring_of
from facade import band
from gates import dress
from mall import glazing
from mass import Frame, plant
from shapes import Kit
from lettering import letters
from town import CITY

ROUND = 245                                       # east of this line the store turns into car decks
DECKS = 6


def decks(k, f, z, top):
    """One facet of the car decks: dark openings between thick cream parapets, a light under every ledge."""
    step = (top - z) / DECKS; fronts.pane(k, f, -.02, f.long + .02, z, top, .05, 'void')
    for i in range(DECKS + 1): y = z + i * step; fronts.block(k, f, -.1, f.long + .1, y - .35, y + (1.25 if i < DECKS else 1.0), 0, .42, 'pearl'); i and fronts.block(k, f, 0, f.long, y - .42, y - .35, .1, .3, 'glow-warm')
    if f.long > 12: [fronts.block(k, f, u - .25, u + .25, z, top, 0, .3, 'cream') for u in np.arange(6, f.long - 3, 8.2)]


def market(b):
    k, o = Kit(), Polygon(b['ring']); z = CITY + .17; ring = ring_of(o); x0, y0, x1, y1 = o.bounds
    roof, r = mass(k, o, box(x0 - 1, y0 - 1, ROUND, y1 + 1), z, ['shop', 'blank', 'blank', 'blank', 'narrow'], 'maroon', 4.8, top='pearl'); _, east = mass(k, o, box(ROUND, y0 - 1, x1 + 1, y1 + 1), z, ['shop'] + ['blank'] * 4, 'grey-panel', 4.8, top='pearl')
    dress(k, o, z, [(r, 4.8, roof), (east, 4.8, roof)], Random(38), [((205, 28.6), 14, 8.6, 4, '미래 장터'), ((170.3, 107), 12, 8.2, 3, '미래 장터'), ((215, 143.6), 13, 8.6, 4, '미래 장터')], 'pearl', None, stone='cream')
    for f in edges(east):
        if o.exterior.distance(Point(f.at(f.long / 2, 0))) < .4: decks(k, f, z + 5.4, roof - .4)
    band(k, ring, z + 4.7, .7, .5, 'awning-green'); wide = [f for f in edges(r) if f.long > 24 and o.exterior.distance(Point(f.at(f.long / 2, 0))) < .4]
    for f in wide:
        if f.t[0] < -.9: glazing(k, f, 12, 46, z + 9.8, z + 22.6, 'glass-green', 2.4, 3.2); fronts.word(k, f, 55.5, z + 14, 2.5, '미래 장터', 'glow-white', .12, .1)
        else: m = f.long / 2; glazing(k, f, m - 9, m + 9, z + 9.8, z + 22.6, 'glass-green', 2.4, 3.2); f.t[0] > .9 or fronts.word(k, f, m + 17 if m > 22 else m, z + 14, 2.4, '미래 장터', 'glow-white', .12, .1)
    inside = o.buffer(-7)
    for i in range(2):                               # the triangular glass ridges seen from the air
        a, c = (x0 + 22 + i * 26, y0 + 22), (x0 + 38 + i * 26, y1 - 28); w = 9 - i
        base = [(a[0] - w, a[1]), (a[0] + w, a[1]), (c[0], c[1])]; top = (a[0], a[1] + 14, roof + 5.5)
        if all(inside.contains(Point(p)) for p in base): k.walls(base, roof, roof + .8, 'pearl'); [k.face([(*p, roof + .8), (*q, roof + .8), top], 'glass-sky') for p, q in zip(base, base[1:] + base[:1])]
    garden(k, [(x0 + 12, y1 - 24), (x0 + 60, y1 - 24), (x0 + 60, y1 - 9), (x0 + 12, y1 - 9)], roof + .1, 9); f = Frame((x0 + 14, y0 + 6), (x1 - 40, y0 + 6))
    for u in np.arange(0, f.long - 12, 13): canopy(k, f, u, u + 11.5, 1, 9, roof + .1)
    f = Frame((x1 - 9, 70), (x1 - 9, 116))           # solar shades over the open top deck, with marked bays
    for u in (0, 15.5, 31): canopy(k, f, u, u + 14, 0, 9, roof + .1); canopy(k, f, u, u + 14, 16, 25, roof + .1); [k.cap(f.rect(u + 1 + j * 2.6, u + 1.12 + j * 2.6, 0, 5), roof + .1, 'mark-white') for j in range(6)]
    plant(k, Frame((248, 44), (262, 44)), 7, 4, roof, 12, 8, 4.2, 'maroon'); k.bake('bldg-038-미래 장터')
