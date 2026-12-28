"""Whole walls of everyday buildings: rows of shops, lived-in windows, balconies and the service side, put together from fronts.py."""
from fronts import SHOPS, TINTS, awning, blade, block, cooler, display, door, openings, pipe, sign, trim
from mass import Frame
from shapely.geometry import Point, Polygon


@trim
def shopfront(k, f, z, tall, rng, clear=1.4, skin='frame', look='shop', share=.55, tags=.4):
    """Turns one ground-floor wall made of `look` bays into shops: a door, lit windows, a name board and awnings for every two or three bays."""
    bays = openings(f, look, tall); i = 0; words = rng.sample(SHOPS, len(SHOPS)); count, doors = 0, []
    while i < len(bays):
        left = len(bays) - i; n = 1 if left == 1 else 3 if left in (3, 5) else 2; group = bays[i:i + n]; at = rng.randrange(n); text = words[count % len(words)]; tone = rng.choice(TINTS[:-1] + ('deep-roof',))
        for j, (u0, u1, s, h) in enumerate(group):
            if j == at: m = (u0 + u1) / 2 if u1 - u0 < 3.4 else u0 + 1.25; doors.append(m); door(k, f, m, z + .02, 2 if u1 - u0 > 2.3 else 1, -.12, skin, head=z + h, bay=(u0, u1))
            elif rng.random() < share: display(k, f, u0, u1, z + s, z + h, rng)
        a, b = group[0][0], group[-1][1]; top = z + group[0][3] + .12; high = .72
        if z + tall - top < .5: top = z + tall - .36           # low storeys carry the board across the floor line
        else: high = min(high, z + tall - top - .06)
        sign(k, f, (a + b) / 2, top, text, tone, 'maroon-dark' if tone == 'cloth-c' else 'glow-white', high, min(b - a, 6.2))
        if clear > 1.3 and rng.random() < .4: awning(k, f, a + .05, b - .05, z + group[0][3] + .1, rng.choice(('awning-red', 'awning-green', 'art-a')))
        if clear > 1.1 and rng.random() < tags: blade(k, f, min(f.long - .25, b + .12), z + tall + .5, text, tone, 'maroon-dark' if tone == 'cloth-c' else 'pearl')
        i += n; count += 1
    return doors                                               # where people walk in: keep tables away


@trim
def window_care(k, f, z, tall, rng, look='cosy', shutter=None, boxes=.6):
    """Lived-in upper windows: shutters folded back and flower boxes on the sill."""
    for u0, u1, s, h in openings(f, look, tall):
        if shutter: [block(k, f, a, a + .34, z + s - .04, z + h + .04, .01, .06, shutter) for a in (u0 - .4, u1 + .06)]
        if rng.random() < boxes:
            block(k, f, u0, u1, z + s - .3, z + s - .08, .08, .34, 'timber'); tone = rng.choice(('awning-red', 'cloth-c', 'pearl', 'tile-pink')); block(k, f, u0 + .05, u1 - .05, z + s - .1, z + s + .05, .1, .31, 'hedge')
            for i in range(3): p = f.at(u0 + (u1 - u0) * (i + .5) / 3 + rng.uniform(-.1, .1), -.24); k.drum(*p, z + s + .03, .13, .06, .11, tone, 5)


@trim
def balcony(k, f, u0, u1, z, deep=1.1, rail='frame'):
    """Slab on two brackets with a 1.1 m rail."""
    block(k, f, u0, u1, z - .16, z, 0, deep, 'pearl'); block(k, f, u0, u1, z + 1.05, z + 1.1, deep - .07, deep, rail); [block(k, f, u, u + .05, z + 1.05, z + 1.1, 0, deep, rail) for u in (u0, u1 - .05)]
    n = max(3, int((u1 - u0) / .3)); [block(k, f, u0 + (u1 - u0 - .03) * i / n, u0 + (u1 - u0 - .03) * i / n + .03, z, z + 1.05, deep - .05, deep - .02, rail) for i in range(n + 1)]; [block(k, f, u, u + .03, z, z + 1.05, o, o + .03, rail) for u in (u0, u1 - .03) for o in (.2, .42, .64, .86)]


def street_sides(ring, free, road, most=2):
    """Walls people can walk along, nearest street first, each with the free depth in front of it."""
    out = []
    for f in [Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1])]:
        deep = next((d for d in (1.6, 1.0) if f.long > 4 and free.contains(Polygon(f.rect(.3, f.long - .3, -d, -.2)))), 0)
        if deep: out.append((road.distance(Point(f.at(f.long / 2, 0))) - min(f.long, 30) * .2, len(out), f, deep - .1))
    out.sort(key=lambda a: a[:2]); return [(f, d) for _, _, f, d in out[:most]]


def back_yard(k, ring, busy, z, floors, tall, rng, most=8):
    """Service side: outdoor units under some windows and rain pipes at the corners."""
    for f in [Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1])]:
        if f.long < 6 or any(f.at(0, 0) == g.at(0, 0) for g in busy): continue
        pipe(k, f, .3, z, z + floors * tall)
        for _ in range(min(most, int(f.long / 6) * max(1, floors - 1))):
            if floors > 1: cooler(k, f, 1.2 + 2.9 * rng.randrange(max(1, int((f.long - 2) / 2.9))) - .1, z + rng.randrange(1, floors) * tall + .1)


UPSTAIRS = ('수학 교실', '피아노 학원', '하얀 치과', '한의원', '미술 학원', '태권도', '햇살 내과', '사진관', '영어 교실', '미용실', '만화 카페', '요가 교실', '안과', '보드게임', '바둑 교실', '발레 학원', '코딩 교실', '당구장', '독서실', '필라테스')


@trim
def storey_signs(k, f, z, floors, tall, rng, look='office', out=.42, share=.72):
    """Bright boards under the windows of the upper floors, one for every clinic or school upstairs, as on the shop blocks round 죽전역."""
    bays = openings(f, look, tall); names = rng.sample(UPSTAIRS, len(UPSTAIRS)); count = 0
    for n in range(1, min(floors, 6)):
        i = rng.randrange(2) if len(bays) > 3 else 0
        while i < len(bays):
            group = bays[i:i + (2 if bays[0][1] - bays[0][0] < 3.4 else 1)]; i += len(group)
            if rng.random() > share - n * .06: continue
            a, b = group[0][0], group[-1][1]; name = names[count % len(names)]; tone = rng.choice(TINTS); count += 1
            if b - a > 1.6: size = min(.78, (b - a - .3) / len(name) / .62 / .95); sign(k, f, (a + b) / 2, z + n * tall + .02, name, tone, 'maroon-dark' if tone in ('cloth-c', 'art-c') else 'glow-white', size, b - a, out)
