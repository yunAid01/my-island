"""What one finds in the lobby of the real 죽전역: gates, navy signs over them, train boards, machines, lockers, small shops, line map, posters. Shop names are made up."""
import math
from random import Random
import numpy as np
import fronts
from concourse import CEIL, DOOR, FAR, GATES, NORTH, SIDE, SOUTH, Z, bar
from lettering import letters
from mass import Frame
from platforms import F, machine, seat


WEST, EAST = Frame(F.at(SOUTH, SIDE), F.at(NORTH, SIDE)), Frame(F.at(NORTH, -SIDE), F.at(SOUTH, -SIDE))    # walls, seen from the hall
STATIONS = ('청량리', '왕십리', '선릉', '수서', '모란', '서현', '정자', '오리', '죽전', '보정', '기흥', '수원', '인천')
on = lambda s, u: u - SOUTH if s > 0 else NORTH - u          # place along a long wall


def gates(k, u, half):
    """Row of ticket gates: steel bodies 1.0 m high, 1.15 m apart, a card plate and a green arrow; rails close the rest."""
    n = round(half * 2 / 1.42)
    for i in range(n + 1):
        v = -half + i * 2 * half / n; bar(k, u, v, Z, 1.5, .24, .94, 'steel'); bar(k, u, v, Z + .94, 1.56, .28, .06, 'flag-navy')
        for e in (-1, 1): bar(k, u + e * .5, v + e * .02, Z + 1.0, .3, .18, .03, 'glow-mint' if (i + (e > 0)) % 2 else 'train-yellow'); bar(k, u + e * .752, v, Z + .5, .01, .16, .16, 'glow-mint' if e < 0 else 'awning-red')
        k.cap(F.rect(u - .9, u + .9, v + .3, v + .36), Z + .008, 'mark-yellow')
    return half


def fence(k, u, v0, v1):
    bar(k, u, (v0 + v1) / 2, Z + .12, .04, abs(v1 - v0), .95, 'glass-sky'); bar(k, u, (v0 + v1) / 2, Z + 1.07, .07, abs(v1 - v0), .06, 'steel'); [bar(k, u, v, Z, .07, .07, 1.1, 'steel') for v in np.linspace(v0, v1, 1 + round(abs(v1 - v0) / 1.6))]


def arrow(k, u, v, z, size, face, mat):
    """Up arrow on a sign that looks along the hall (face -1: read from the south)."""
    p = lambda a, b: (*F.at(u, v - a * size * face), z + b * size); k.face([p(-.4, .5), p(.4, .5), p(0, 1)], mat); k.face([p(-.13, 0), p(.13, 0), p(.13, .5), p(-.13, .5)], mat)


def overhead(k, u):
    """Long navy sign: tracks for those going in, exits for those coming out; train boards hang below it."""
    bar(k, u, 0, Z + 3.35, .18, 13.4, .66, 'flag-navy'); [bar(k, u, v, Z + 4.0, .06, .06, CEIL - Z - 4.0, 'steel') for v in (-6, -2, 2, 6)]
    say = lambda text, v, z, size, mat, e, off=.096: letters(k, text, *F.at(u + e * off, v), Z + z, size, mat, F.turn + (0 if e > 0 else math.pi), .005)
    say('타는 곳', 0, 3.52, .36, 'train-yellow', -1); say('나가는 곳', 0, 3.52, .36, 'train-yellow', 1)
    for v, a, b, way in ((5.7, '1', '2', '보정  기흥  인천'), (-3.0, '3', '4', '오리  서현  청량리')):
        for i, n in enumerate((a, b)): bar(k, u - .095, v - i * .56, Z + 3.45, .012, .46, .46, 'glow-white'); say(n, v - i * .56, 3.53, .34, 'flag-navy', -1, .104)
        say(way, v - 2.1, 3.57, .24, 'glow-white', -1); arrow(k, u - .1, v + .62 if v > 0 else v - 3.75, Z + 3.5, .36, -1, 'glow-white')
    for v, text in ((4.6, '1  풍덕천 방면'), (-4.6, '2  백화점, 광장')): say(text, -v, 3.55, .28, 'glow-white', 1)
    for v, rows in ((4.6, ('인천행    곧 도착', '고색행    오리')), (-4.6, ('청량리행  곧 도착', '왕십리행  보정'))):
        bar(k, u, v, Z + 2.62, .16, 3.0, .6, 'frame'); [bar(k, u, v + e, Z + 3.2, .05, .05, .16, 'steel') for e in (-1.2, 1.2)]
        for i, text in enumerate(rows): say(text, v, 2.95 - i * .26, .19, 'awning-red' if i else 'train-yellow', -1, .086)


def vending(k, f, u, tone, label):
    """Ticket machine or cash machine: 1.0 x 0.6 x 1.95 m, sloped screen, slots, a lit name on top."""
    fronts.block(k, f, u - .5, u + .5, Z, Z + 1.95, 0, .6, tone); fronts.block(k, f, u - .42, u + .42, Z + 1.12, Z + 1.6, .6, .62, 'glow-white'); fronts.block(k, f, u - .36, u + .1, Z + 1.18, Z + 1.54, .62, .63, 'art-a'); fronts.block(k, f, u + .16, u + .36, Z + 1.18, Z + 1.34, .62, .63, 'glow-mint')
    fronts.block(k, f, u - .42, u + .42, Z + .92, Z + 1.0, .6, .72, 'steel'); fronts.block(k, f, u - .2, u + .2, Z + .5, Z + .68, .6, .61, 'void'); fronts.word(k, f, u, Z + 1.72, .15, label, 'glow-white', .605, .004)


def poster(k, f, u, i):
    """Lit advertising case with a little island scene."""
    a, b, c = (('art-a', 'art-c', 'train-yellow'), ('awning-cream', 'awning-red', 'art-b'), ('art-c', 'art-a', 'pearl'), ('art-b', 'awning-green', 'awning-cream'))[i % 4]; z = Z + .75; fronts.block(k, f, u - .95, u + .95, z, z + 2.3, 0, .1, 'steel'); at = lambda q, h, o=.112: (*f.at(u + q, -o), z + h)
    k.face([at(-.85, .1, .105), at(.85, .1, .105), at(.85, 2.2, .105), at(-.85, 2.2, .105)], a); k.face([at(-.85, .1), at(.85, .1), at(.85, .7), at(.4, 1.05), at(-.2, .75), at(-.6, .9), at(-.85, .8)], b); k.face([at(.35 + .24 * math.cos(t), 1.65 + .24 * math.sin(t)) for t in np.linspace(0, math.tau, 13)[:-1]], c)


def shops(k):
    """Row along the south wall: convenience store, coffee, doughnuts, trinkets."""
    f = Frame(F.at(SOUTH + 3.4, -SIDE), F.at(SOUTH + 3.4, SIDE)); rng = Random(7); w = f.long / 4
    for i, (name, tone) in enumerate((('역 편의점', 'awning-green'), ('기차 커피', 'maroon-dark'), ('동글 도넛', 'awning-red'), ('반짝 소품', 'art-a'))):
        a, b = i * w, (i + 1) * w; fronts.display(k, f, a + .25, b - 2.0, Z + .5, Z + 2.9, rng, .8); fronts.block(k, f, a + .1, b - 1.95, Z, Z + .5, -.8, 0, 'timber'); fronts.door(k, f, b - 1.05, Z, 1, -.05, 'frame'); fronts.block(k, f, a, b, Z + 2.95, Z + 3.75, -.8, .1, tone); fronts.word(k, f, (a + b) / 2, Z + 3.1, .5, name, 'glow-white', .115, .012)
        fronts.block(k, f, b - .12, b + .12, Z, CEIL, -3.4, .04, 'hall-white'); fronts.block(k, f, a, b, Z + 3.75, CEIL, -.8, .02, 'hall-white'); fronts.block(k, f, b - 2.0, b - .1, Z, Z + 2.95, -.9, -.12, 'hall-white')


def line_map(k, f, u):
    """The yellow line from end to end, this station marked."""
    fronts.block(k, f, u - 6.3, u + 6.3, Z + 1.0, Z + 2.5, 0, .06, 'pearl'); fronts.block(k, f, u - 5.9, u + 5.9, Z + 1.55, Z + 1.68, .06, .07, 'train-yellow'); fronts.word(k, f, u - 4.5, Z + 2.16, .22, '수인분당선 노선도', 'frame', .065, .004)
    for i, n in enumerate(STATIONS): c = u - 5.7 + i * .95; here = n == '죽전'; fronts.block(k, f, c - .1, c + .1, Z + 1.5, Z + 1.73, .07, .085, 'awning-red' if here else 'glow-white'); fronts.word(k, f, c, Z + (1.84 if i % 2 else 1.2), .24 if here else .17, n, 'awning-red' if here else 'frame', .065, .004)


def service(k):
    """Glass help desk beside the gates, a clock, lockers, machines, seats."""
    for u, v, du, dv in ((GATES - 2, 11.9, .05, 4.6), (GATES + 2, 11.9, .05, 4.6), (GATES, 9.6, 4, .05)): bar(k, u, v, Z, du, dv, .95, 'hall-wall'); bar(k, u, v, Z + .95, du * .8, dv * .8 if du > 1 else dv, 1.5, 'glass-sky'); bar(k, u, v, Z + 2.4, max(du, .1), max(dv, .1), .5, 'flag-navy')
    letters(k, '고객 안내', *F.at(GATES - 2.06, 11.9), Z + 2.5, .3, 'glow-white', F.turn + math.pi, .005); [bar(k, GATES + e * 2, 9.6, Z, .1, .1, 2.9, 'steel') for e in (-1, 1)]; bar(k, GATES, 11.6, Z + .9, 2.4, .7, .06, 'timber'); bar(k, GATES, 11.6, Z, 2.2, .5, .9, 'hall-white')
    for i, (tone, label) in enumerate((('deep-roof', '교통카드'), ('deep-roof', '교통카드'), ('deep-roof', '일회용 표'), ('awning-green', '보증금 환급'))): vending(k, WEST, on(1, 96.3 + i * 1.3), tone, label)
    fronts.sign(k, WEST, on(1, 98.2), Z + 2.75, '표 사는 곳', 'flag-navy', high=.6, wide=5.4, out=.12); f = EAST; a = on(-1, 103.2)
    fronts.block(k, f, a, a + 5.4, Z, Z + 1.95, 0, .55, 'steel'); fronts.sign(k, f, a + 2.7, Z + 2.75, '물품 보관함', 'flag-navy', high=.6, wide=5.4, out=.12)
    for i in range(6):
        for j in range(3): fronts.block(k, f, a + .08 + i * .885, a + .9 + i * .885, Z + .1 + j * .62, Z + .66 + j * .62, .55, .575, ('train-yellow', 'pearl')[(i + j) % 2]); fronts.block(k, f, a + .72 + i * .885, a + .8 + i * .885, Z + .34 + j * .62, Z + .42 + j * .62, .575, .6, 'frame')


def paid(k):
    """Between the gates: posters, drinks machines, seats, doors to toilets and office, the line map."""
    for i, u in enumerate((114, 119, 146, 151, 184, 196, 201)): poster(k, WEST, on(1, u), i); poster(k, EAST, on(-1, u), i + 2)
    line_map(k, WEST, on(1, 132)); line_map(k, EAST, on(-1, 132))
    for f, u, name, tone in ((EAST, on(-1, 164), '화장실', 'art-a'), (EAST, on(-1, 172), '화장실', 'awning-red'), (WEST, on(1, 164), '수유실', 'art-b'), (WEST, on(1, 172), '역무실', 'flag-navy')): fronts.block(k, f, u - .62, u + .62, Z, Z + 2.35, 0, .05, 'steel'); fronts.block(k, f, u - .52, u + .52, Z, Z + 2.27, .05, .07, tone); fronts.block(k, f, u + .36, u + .42, Z + .95, Z + 1.2, .07, .13, 'steel'); fronts.sign(k, f, u, Z + 2.6, name, 'flag-navy', high=.55, out=.12)
    for u in (124.5, 162.5, 177.5):
        for v in (0, ): seat(k, u, v, Z); seat(k, u + 2.8, v, Z)
    for i, u in enumerate((141, 142.1, 143.2)): machine(k, u, 0, ('deep-roof', 'awning-red', 'awning-green')[i], Z)
    for s, text in ((1, '1, 2  보정  기흥  인천'), (-1, '3, 4  오리  서현  청량리')):          # over the foot of each stair
        for b in (112, 150, 190): bar(k, b + 1.2, s * 7.3, Z + 3.5, .14, 4.4, .56, 'flag-navy'); [bar(k, b + 1.2, s * 7.3 + e, Z + 4.05, .05, .05, CEIL - Z - 4.05, 'steel') for e in (-1.8, 1.8)]; [letters(k, text, *F.at(b + 1.2 + e * .076, s * 7.3), Z + 3.66, .27, 'glow-white', F.turn + (0 if e > 0 else math.pi), .005) for e in (-1, 1)]


def ways_out(k):
    a, b = DOOR; m = (a + b) / 2
    for f, u, text in ((WEST, on(1, m), '1  풍덕천 방면'), (EAST, on(-1, m), '2  백화점, 중앙 광장'), (Frame(F.at(NORTH, SIDE), F.at(NORTH, -SIDE)), SIDE, '3  버스 타는 곳')): fronts.block(k, f, u - 4.2, u + 4.2, Z + 3.45, Z + 4.15, 0, .12, 'train-yellow'); fronts.word(k, f, u, Z + 3.62, .38, text, 'frame', .125, .005)
    strip = lambda u0, u1, v0, v1: k.cap(F.rect(u0, u1, v0, v1), Z + .008, 'mark-yellow')          # raised guide paving
    strip(m - .15, m + .15, -SIDE - .8, SIDE + .8); [strip(p, q, -.15, .15) for p, q in ((m, GATES - .9), (GATES + .9, 123), (128.8, 140), (144.5, 161), (167, 176), (182, FAR - .9), (FAR + .9, NORTH + .4))]
    [strip(b - .75, b - .45, -9, 9) for b in (112, 150, 190)]


def fittings(k):
    gates(k, GATES, 9.2); fence(k, GATES, -SIDE, -9.4); gates(k, FAR, 7.1); [fence(k, FAR, *q) for q in ((-SIDE, -7.3), (7.3, SIDE))]; overhead(k, GATES - 2.6); shops(k); service(k); paid(k); ways_out(k)
