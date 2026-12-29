"""Street-level pieces hung on a wall frame: doors, lit shop windows, signs, awnings, wall gear. u runs along the wall, `out` towards the street.

Doors follow the shared size table (docs/pilots/far-islands.md): 2.3 m high, leaves of 0.95 m or more."""
import math
from functools import wraps
import facade
from facade import LOOKS
from shapes import Kit
from lettering import letters
from skins import beam

DOOR, LEAF = 2.3, 1.0
SHOPS = ('하늘 빵집', '달빛 약국', '별 책방', '초록 분식', '구름 세탁소', '바람 꽃집', '푸른 문구', '온기 국수', '모퉁이 커피', '숲속 과일', '무지개 안경', '반짝 미용실', '포근 이불', '도란 찻집', '노을 사진관', '통통 만두',
         '햇살 의원', '솔솔 자전거', '달콤 케이크', '산책 신발', '느린 우체국', '물결 수선집', '아침 두부', '작은 공방')
TINTS = ('art-a', 'art-b', 'art-c', 'awning-red', 'awning-green', 'cloth-c', 'maroon', 'letters')


CELLS, CELL = {}, 125


def trim(draw):
    """Small street pieces of all buildings in one 125 m square share a mesh: fewer draw calls, and the viewer drops far squares. Models placed many times keep theirs."""
    @wraps(draw)
    def inner(k, f, *a, **b):
        if facade.GROUND is not None and k not in CELLS.values(): x, y = f.at(f.long / 2, 0); k = CELLS.setdefault((math.floor(x / CELL), math.floor(y / CELL)), Kit())
        return draw(k, f, *a, **b)
    return inner


def bake():
    for (i, j), k in sorted(CELLS.items()): k.bake(f'trim-{i}-{j}')


def block(k, f, u0, u1, z0, z1, out0, out1, mat):
    """Box from `out0` to `out1` in front of the wall (negative = inside the reveal). Its back faces the wall, so it is left out."""
    p = lambda u, o, z: (*f.at(u, -o), z)
    for q in (((u0, out1, z0), (u1, out1, z0), (u1, out1, z1), (u0, out1, z1)), ((u0, out0, z0), (u0, out1, z0), (u0, out1, z1), (u0, out0, z1)), ((u1, out1, z0), (u1, out0, z0), (u1, out0, z1), (u1, out1, z1)),
              ((u0, out1, z1), (u1, out1, z1), (u1, out0, z1), (u0, out0, z1)), ((u0, out0, z0), (u1, out0, z0), (u1, out1, z0), (u0, out1, z0))): k.face([p(*c) for c in q], mat)


def pane(k, f, u0, u1, z0, z1, out, mat): k.face([(*f.at(u, -out), z) for u, z in ((u0, z0), (u1, z0), (u1, z1), (u0, z1))], mat)


def word(k, f, u, z, size, text, mat, out, depth=.03): letters(k, text, *f.at(u, -out), z, size, mat, f.turn - math.pi / 2, depth)


def openings(f, look='shop', tall=4.0):
    """Where facade.storeys cuts this look into a wall: (u0, u1, sill, head) above the storey floor."""
    bay, share, sill, head = LOOKS[look][:4]; n = int(f.long / bay + .45)
    if f.long < 2.2 or not n: return []
    w = f.long / n; gap = w * (1 - share) / 2; return [(j * w + gap, (j + 1) * w - gap, sill, head * tall / 3.9) for j in range(n)]


@trim
def door(k, f, u, z, leaves=2, out=.06, skin='frame', glass='glass-light', head=None, step=0, deep=.35, bay=None):
    """Glazed leaves in a real frame with pull handles, kick plates and a light over the top; `head` closes the wall above up to that height."""
    w = LEAF * leaves; a, b = u - w / 2, u + w / 2; j = .09; block(k, f, a - j, a, z, z + DOOR + j, -deep, out + .06, skin); block(k, f, b, b + j, z, z + DOOR + j, -deep, out + .06, skin); block(k, f, a, b, z + DOOR, z + DOOR + j, -deep, out + .06, skin)
    for i in range(leaves):
        p, q = a + i * LEAF + .02, a + (i + 1) * LEAF - .02; pull = q - .16 if i % 2 == 0 else p + .16
        pane(k, f, p, q, z + .02, z + DOOR, out - .03, glass)
        for s, t, y0, y1 in ((p, p + .07, 0, DOOR), (q - .07, q, 0, DOOR), (p, q, 0, .26), (p, q, DOOR - .1, DOOR)): pane(k, f, s, t, z + y0, z + y1, out, skin)
        block(k, f, pull - .02, pull + .02, z + .8, z + 1.5, out + .05, out + .09, 'steel')
    if head and head > z + DOOR + j + .15: pane(k, f, a, b, z + DOOR + j, head, out - .03, glass); block(k, f, a - j, b + j, head - .08, head, -deep, out + .05, skin); block(k, f, u - .03, u + .03, z + DOOR + j, head - .08, -.1, out, skin)
    for p, q in ((bay[0], a - j), (b + j, bay[1])) if bay else ():       # the rest of the opening gets a side light in the same frame
        if q - p > .12: pane(k, f, p, q, z + .3, (head or z + DOOR + j) - .06, out - .03, glass); pane(k, f, p, q, z - .02, z + .3, out, skin); pane(k, f, p, q, (head or z + DOOR + j) - .06, head or z + DOOR + j, out, skin)
    if step: block(k, f, a - .5, b + .5, z - step - .4, z - .01, 0, 1.3, 'granite')


@trim
def display(k, f, u0, u1, z0, z1, rng, deep=.5):
    """Lit shop window: warm back panel, a plinth and shelves with goods, all inside the reveal of a recessed bay."""
    back = -deep + .06; pane(k, f, u0 + .04, u1 - .04, z0 + .04, z1 - .04, back, rng.choice(('cream', 'awning-cream', 'pearl'))); block(k, f, u0, u1, z1 - .16, z1 - .08, back, back + .1, 'glow-warm')
    kind = rng.randrange(3); tone = rng.sample(TINTS, 3); block(k, f, u0 + .06, u1 - .06, z0, z0 + .34, back, back + .36, 'timber')
    if kind == 0:                                              # shelves of small boxes
        for y in (1.05, 1.75):
            if z0 + y > z1 - .5: break
            block(k, f, u0 + .1, u1 - .1, z0 + y, z0 + y + .04, back, back + .26, 'timber'); u = u0 + .25
            while u < u1 - .5: w = rng.uniform(.28, .6); block(k, f, u, u + w, z0 + y + .04, z0 + y + rng.uniform(.2, .45), back + .03, back + .22, rng.choice(tone)); u += w + rng.uniform(.08, .35)
    elif kind == 1:                                            # hanging cloth or posters
        n = max(2, int((u1 - u0) / 1.1)); w = (u1 - u0 - .4) / n
        for i in range(n): c = u0 + .2 + w * (i + .5); block(k, f, c - w * .36, c + w * .36, z0 + 1.0, z1 - .45, back + .02, back + .07, tone[i % 3]); k.drum(*f.at(c, -(back + .2)), z0 + .34, .13, .1, .3, tone[(i + 1) % 3], 8)
    else:                                                      # pots and lamps
        n = max(2, int((u1 - u0) / .9))
        for i in range(n):
            c = u0 + (u1 - u0) * (i + .5) / n; p = f.at(c, -(back + .2)); k.drum(*p, z0 + .34, .12, .16, .26, tone[i % 3], 8); k.drum(*p, z0 + .6, .2, .06, .34, 'hedge', 7)
            if i % 2: k.drum(*p, z1 - .75, .17, .06, .2, 'glow-warm', 8); block(k, f, c - .01, c + .01, z1 - .56, z1 - .1, back + .19, back + .21, 'frame')


@trim
def sign(k, f, u, z, text, ground='frame', ink='glow-white', high=.72, wide=None, out=.16):
    """Fascia box standing off the wall, raised letters, a light strip under its lower edge."""
    size = high * .62; w = wide or max(2.2, len(text) * size * .95 + .7); block(k, f, u - w / 2, u + w / 2, z, z + high, 0, out, ground); block(k, f, u - w / 2 + .05, u + w / 2 - .05, z - .04, z, .03, out - .02, 'glow-warm'); word(k, f, u, z + high * .24, size, text, ink, out + .015, .02)


@trim
def blade(k, f, u, z, text, ground, ink='pearl', size=.42):
    """Projecting sign on two arms, one syllable above the other, readable from both ways along the street."""
    text = text.replace(' ', '')[:4]; h = len(text) * size * 1.28 + .24; c = f.at(u, -.72); k.box(*c, z, .16, .74, h, ground, f.turn)
    for y in (.2, h - .26): block(k, f, u - .03, u + .03, z + y, z + y + .06, 0, .36, 'frame')
    for s in (-1, 1):
        for i, ch in enumerate(text): x, y = f.at(u + s * .095, -.72); letters(k, ch, x, y, z + h - (i + 1) * size * 1.28, size, ink, f.turn + (0 if s > 0 else math.pi), .015)


@trim
def awning(k, f, u0, u1, z, mat, deep=1.25, drop=.42):
    """Sloped cloth with cream stripes, a valance and two arms."""
    p = lambda u, o, h: (*f.at(u, -o), z + h); n = max(2, round((u1 - u0) / .55)); w = (u1 - u0) / n
    for i in range(n): a, b, m = u0 + i * w, u0 + (i + 1) * w, mat if i % 2 == 0 else 'awning-cream'; k.face([p(a, deep, -drop), p(b, deep, -drop), p(b, .04, 0), p(a, .04, 0)], m); k.face([p(a, deep, -drop - .24), p(b, deep, -drop - .24), p(b, deep, -drop), p(a, deep, -drop)], m)
    k.face([p(u0, .04, -.03), p(u1, .04, -.03), p(u1, deep, -drop - .03), p(u0, deep, -drop - .03)], mat); k.face([p(u1, deep - .02, -drop - .24), p(u0, deep - .02, -drop - .24), p(u0, deep - .02, -drop), p(u1, deep - .02, -drop)], mat)
    for u in (u0 + .05, u1 - .05): beam(k, p(u, .02, -.75), p(u, deep - .04, -drop - .04), .035, .035, 'frame')


@trim
def cooler(k, f, u, z):
    """Outdoor unit on two brackets with its fan ring and a pipe into the wall."""
    block(k, f, u - .42, u + .42, z, z + .62, .12, .46, 'pearl'); block(k, f, u - .36, u + .36, z - .06, z, 0, .4, 'frame'); pane(k, f, u - .34, u + .2, z + .07, z + .55, .468, 'frame')
    for i in range(2): pane(k, f, u - .32, u + .18, z + .17 + i * .2, z + .21 + i * .2, .475, 'steel')


@trim
def pipe(k, f, u, z0, z1, mat='steel'):
    block(k, f, u - .05, u + .05, z0, z1, .02, .12, mat); block(k, f, u - .1, u + .1, z1 - .3, z1, 0, .2, mat)


@trim
def lantern(k, f, u, z): block(k, f, u - .03, u + .03, z + .3, z + .34, 0, .24, 'frame'); block(k, f, u - .09, u + .09, z, z + .3, .13, .31, 'glow-warm'); block(k, f, u - .12, u + .12, z + .3, z + .35, .1, .34, 'frame')


@trim
def planter(k, f, u, z, out, long=1.2, mat='granite'): block(k, f, u - long / 2, u + long / 2, z - .3, z + .46, out, out + .5, mat); [k.drum(*f.at(u + d * long / 3.2, -(out + .25)), z + .42, .26, .16, .42, 'hedge', 7) for d in (-1, 0, 1)]
