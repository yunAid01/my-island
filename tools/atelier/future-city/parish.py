"""The big church at the bend of 죽전로: a broad pale hall behind a rounded glass foyer, and the slim tower everyone steers by."""
import math
from random import Random
import numpy as np
from shapely.geometry import Polygon
import fronts
import gates
from blocks import edges, garden, mass, ring_of
from mass import Frame
from shapes import Kit
from skins import beam
from town import CITY

Z, HALL = CITY + .17, 4.3


def tower(k, f, u, v, foot, high):
    """Slab tower 11 x 8 m: stone sides, a bowed glass front with floor lines, a lit cap and a plain cross."""
    w, d = 11, 8; at = lambda a, b: f.at(u + a, v + b); ring = [at(-w / 2, 0), at(w / 2, 0), at(w / 2, d), at(-w / 2, d)]; k.walls(ring, foot, high, 'pearl'); k.cap(ring, high, 'roof')
    bow = [(a, -2.2 * math.cos(a / 3.6 * math.pi / 2)) for a in np.linspace(-3.6, 3.6, 9)]
    for (a, p), (b, q) in zip(bow, bow[1:]): k.face([(*at(a, p), foot), (*at(b, q), foot), (*at(b, q), high + 2.6), (*at(a, p), high + 2.6)], 'glass-sky')
    top = [at(a, p) for a, p in bow]; k.cap(top, high + 2.6, 'pearl'); k.face([(*top[-1], high), (*top[0], high), (*top[0], high + 2.6), (*top[-1], high + 2.6)], 'pearl')
    for z in np.arange(foot + 3.4, high + 2.7, 3.4):
        for (a, p), (b, q) in zip(bow, bow[1:]): beam(k, (*at(a, p - .05), z), (*at(b, q - .05), z), .14, .3, 'pearl')
    for a in (-w / 2 + .3, w / 2 - .3): k.box(*at(a, -.1), foot, .6, .5, high - foot + 1.2, 'stone', f.turn)
    for side, g in ((0, Frame(ring[1], ring[2])), (1, Frame(ring[3], ring[0]))):
        for z in np.arange(foot + 1, high - 7, 3.4): fronts.pane(k, g, 3.1, 4.9, z, z + 1.9, .03, 'glass')
    front = Frame(at(-w / 2, -2.3), at(w / 2, -2.3)); m = w / 2; z = high + 2.6
    k.box(*at(0, 2.5), high, 3.4, 3.4, 4.2, 'stone', f.turn); k.box(*at(0, 2.5), high + 4.2, .42, .42, 6.2, 'glow-white', f.turn); k.box(*at(0, 2.5), high + 8.0, 2.9, .42, .42, 'glow-white', f.turn)
    for i, ch in enumerate('언덕교회'): fronts.word(k, front, m, high - 3.2 - i * 2.5, 1.9, ch, 'maroon-dark', .12, .06)


def church(town, put):
    i, b = town.find(1030, -290); b['done'] = True; o = Polygon(b['ring']); k = Kit()
    z, r = mass(k, o, None, Z, ['shop', 'pane', 'ribbon', 'pane', 'ribbon'], 'grey-panel', HALL, top='pearl', plan=lambda f: ['curtain'] * 5 if f.long < 7 else None); garden(k, r, z, 9)
    front = max((f for f in edges(r)), key=lambda f: f.long)                    # the wall along 죽전로
    for u in np.arange(6, front.long - 4, 10.6): k.box(*front.at(u, -.2), Z, 1.1, .7, z - Z + .9, 'stone', front.turn)
    x, y = front.at(front.long * .45, 0); gates.dress(k, o, Z, [(r, HALL, z)], Random(9), [((x, y), 15, 8.4, 4, '꽃메 언덕교회')], 'cream', 'granite', stone='pearl', share=.4); tower(k, front, 12, 6.5, z - .2, Z + 58)
    hall = Frame(front.at(34, 12), front.at(84, 12)); ring = hall.rect(0, 46, 0, 9); k.walls(ring, z, z + 5.4, 'pearl'); k.cap(ring, z + 5.4, 'teal-roof'); [fronts.pane(k, Frame(ring[0], ring[1]), 2 + j * 5.5, 5.6 + j * 5.5, z + 1, z + 4.4, .03, 'glass-light') for j in range(8)]          # the roof light of the great hall
    k.bake(f'bldg-{i:03d}-꽃메 언덕교회')
