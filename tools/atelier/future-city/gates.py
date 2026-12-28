"""Large street faces: stone gateways, bracketed cornices and whole store walls, put together from the small pieces in fronts.py."""
from fronts import DOOR, LEAF, block, display, door, lantern, openings, pane, planter, trim as shared, word
from mass import Frame
from shapely.geometry import LineString, Point


def portal(k, f, u, z, title, wide=13, high=8.6, deep=3.0, pairs=3, stone='pearl', trim='maroon-dark'):
    """Grand way in: a stone frame standing in front of the wall, glass set back inside it, pairs of doors, a lit soffit and the name."""
    a, b, p = u - wide / 2, u + wide / 2, 1.3; block(k, f, a, a + p, z - .4, z + high, 0, deep, stone); block(k, f, b - p, b, z - .4, z + high, 0, deep, stone); block(k, f, a + p, b - p, z + high - 2.1, z + high, 0, deep, stone)
    block(k, f, a - .25, b + .25, z + high, z + high + .35, 0, deep + .25, trim); block(k, f, a - .12, a + p + .12, z - .4, z + .6, 0, deep + .12, 'granite-dark'); block(k, f, b - p - .12, b + .12, z - .4, z + .6, 0, deep + .12, 'granite-dark')
    g = deep - .75; h = high - 2.1; pane(k, f, a + p, b - p, z + DOOR + .5, z + h, g, 'glass-light'); n = round((wide - 2 * p) / 1.7)
    for i in range(1, n): block(k, f, a + p + (wide - 2 * p) * i / n - .04, a + p + (wide - 2 * p) * i / n + .04, z + DOOR + .5, z + h, g, g + .1, 'frame')
    block(k, f, a + p, b - p, z + DOOR + .42, z + DOOR + .56, g, g + .14, 'frame'); gap = (wide - 2 * p) / pairs; cuts = [a + p] + [a + p + gap * (i + .5) + e for i in range(pairs) for e in (-LEAF - .09, LEAF + .09)] + [b - p]; [pane(k, f, q, r, z, z + DOOR + .5, g + .1, 'glass-light') for q, r in zip(cuts[::2], cuts[1::2]) if r - q > .05]
    for i in range(pairs): door(k, f, a + p + gap * (i + .5), z + .01, 2, g + .16, 'frame', head=z + DOOR + .5, deep=.05 - g)
    block(k, f, a + p + .2, b - p - .2, z + h - .1, z + h - .02, g + .15, deep - .15, 'glow-warm'); block(k, f, a + p, b - p, z - .3, z + .012, g - .4, deep + .6, 'granite')
    word(k, f, u, z + h + .55, 1.05 if len(title) * 1.05 < wide - 2 else (wide - 2) / len(title), title, trim if stone in ('pearl', 'cream') else 'glow-white', deep + .02, .06); [lantern(k, shift(f, deep), c, z + 2.6) for c in (a + p / 2, b - p / 2)]; [planter(k, f, c, z, deep + .3, 1.3, 'granite-dark') for c in (a + p / 2, b - p / 2)]


def shift(f, out):
    """The same wall line moved towards the street."""
    return type(f)(f.at(0, -out), f.at(f.long, -out))


def cornice(k, f, z, mat='cream', under='maroon-dark', teeth=1.5):
    """Stepped top edge with small brackets beneath, z = its lower line."""
    block(k, f, -.2, f.long + .2, z + .35, z + .7, 0, .3, mat); block(k, f, -.4, f.long + .4, z + .7, z + 1.0, 0, .55, mat); n = max(1, int(f.long / teeth)); [block(k, f, (i + .5) * f.long / n - .18, (i + .5) * f.long / n + .18, z, z + .35, 0, .28, under) for i in range(n)]


@shared
def windows(k, f, z, tall, rng, skip=(), look='shop', trim='pearl', share=.85):
    """Department-store windows: every ground bay gets a stone casing and a lit scene, except spans in `skip`."""
    for u0, u1, s, h in openings(f, look, tall):
        if any(u1 > a and u0 < b for a, b in skip): continue
        if rng.random() < share: display(k, f, u0, u1, z + s, z + h, rng)
        for a, b in ((u0 - .14, u0), (u1, u1 + .14)): block(k, f, a, b, z + s, z + h, 0, .1, trim)
        block(k, f, u0 - .14, u1 + .14, z + h, z + h + .16, 0, .14, trim); block(k, f, u0 - .14, u1 + .14, z + s - .12, z + s, 0, .18, 'granite')


def dress(k, o, z, parts, rng, gates, belt='cream', quoin='maroon-dark', ground=lambda f: True, stone='pearl', share=.85):
    """Street face of a store: lit windows along the pavement, grand ways in, stone belts and a bracketed cornice at the top of every wall."""
    walls = [(f, tall, top) for ring, tall, top in parts for f in [Frame(a, b) for a, b in zip(ring, ring[1:] + ring[:1])] if o.exterior.distance(Point(f.at(f.long / 2, 0))) < .4 and f.long > 1.5]; spans = {}
    for (x, y), wide, high, pairs, title in gates:
        i = min(range(len(walls)), key=lambda i: LineString([walls[i][0].at(0, 0), walls[i][0].at(walls[i][0].long, 0)]).distance(Point(x, y))); f = walls[i][0]; u = min(f.long - wide / 2 - .6, max(wide / 2 + .6, (x - f.a[0]) * f.t[0] + (y - f.a[1]) * f.t[1]))
        portal(k, f, u, z, title, wide, high, 3.2, pairs, stone); spans.setdefault(i, []).append((u - wide / 2 - .3, u + wide / 2 + .3))
    for i, (f, tall, top) in enumerate(walls):
        ground(f) and windows(k, f, z, tall, rng, spans.get(i, ()), share=share); cornice(k, f, top + .1, belt, quoin or 'granite')
        block(k, f, 0, f.long, z + 4.95, z + 5.15, 0, .22, belt)
        if f.long > 8 and quoin: [block(k, f, u - .45, u + .45, z + 5.15, top + .1, 0, 0 + .3, quoin) for u in (.45, f.long - .45)]
