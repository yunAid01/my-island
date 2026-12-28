"""생활 가구관: ten-storey wedge on the corner, with an armchair and a lamp as giant boards on its blank wall."""
from random import Random
import fronts
import gates
from shapely.geometry import Polygon
from blocks import edges, mass, pad, poster
from culture import Z, slats
from facade import band
from shapes import Kit
from skins import beam


def showpiece(k, f, u, z):
    """An armchair and a floor lamp, twelve metres high, as flat relief boards bolted to the blank wall of the furniture hall."""
    put = lambda x0, x1, y0, y1, out, mat: fronts.block(k, f, u + x0, u + x1, z + y0, z + y1, 0, out, mat)
    put(-9, 9.6, -.5, 0, .5, 'cream'); [put(x - .35, x + .35, 0, 1.4, .3, 'timber') for x in (-7.2, .2)]; put(-7, 0, 3.4, 10.2, .3, 'awning-red'); put(-6.5, -.5, 4.6, 9.6, .4, 'tile-orange'); put(-7.9, .9, 1.4, 4.0, .5, 'awning-red'); put(-6.4, -.6, 3.6, 5.0, .6, 'awning-cream')
    [put(a, b, 1.4, 6.2, .7, 'awning-red') for a, b in ((-8.6, -6.6), (-.4, 1.6))]; put(3.6, 8.0, 0, .5, .4, 'frame'); put(5.6, 6.0, .5, 9.4, .3, 'frame')
    for i in range(5): put(3.4 + i * .38, 8.2 - i * .38, 9.0 + i * .7, 9.7 + i * .7, .5, 'cloth-c')
    put(3.6, 8.0, 8.86, 9.0, .45, 'glow-warm')


def furniture(rows):
    """Ten-storey wedge on the corner: braced green glass to the road, tan decks behind, red roof line."""
    k, o = Kit(), Polygon(rows[18]['ring'])
    side = lambda f: ['shop'] + ['deep-green'] * 7 if f.long > 20 and f.t[0] < 0 and f.t[1] < .5 and f.a[1] > 0 else ['shop', 'deep-green'] + ['louvre'] * 7 if 24 < f.long < 45 else None
    z, r = mass(k, o, None, Z, ['shop', 'deep-green'] + ['blank'] * 7, 'olive', 4.33, top='roof-red', plan=side)
    for f in edges(r):
        if f.long < 24: continue
        n = max(1, round(f.long / 13)); w = f.long / n
        if side(f) and 'louvre' not in side(f):
            for i in range(n):
                for j in range(2): a, b = Z + 9 + j * 14, Z + 23 + j * 14; beam(k, (*f.at(i * w, -.18), a), (*f.at((i + 1) * w, -.18), b), .3, .3, 'steel'); beam(k, (*f.at((i + 1) * w, -.18), a), (*f.at(i * w, -.18), b), .3, .3, 'steel')
    gates.dress(k, o, Z, [(r, 4.33, z)], Random(18), [((-160, 18), 14, 8.6, 4, '생활 가구관'), ((-190, -42), 12, 8.2, 3, '생활 가구관')], 'roof-red', 'maroon-dark', lambda f: True, 'roof-red')
    for f in edges(r):
        if f.long > 70: poster(k, f, 22, Z + 13, 10, 17, 1); poster(k, f, f.long - 9, Z + 13, 10, 17, 3); [slats(k, f, u, u + 8, Z + 11, Z + 36, Random(int(u)), 'maroon', .8) for u in (31, 41, 51)]
    for f in edges(r):
        if f.long > 45 and not side(f): showpiece(k, f, f.long * .5, Z + 12)
    band(k, r, Z + 8.5, .5, .35, 'roof-red'); [k.box(*f.at(f.long * .18, -.5), Z + 6, .5, 1.0, z - Z - 3, 'roof-red', f.turn) for f in edges(r) if f.long > 45]; x, y = o.representative_point().coords[0]; pad(k, x, y, z + .1, 5); k.bake('bldg-018-생활 가구관')
