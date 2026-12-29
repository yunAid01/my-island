"""Puts the bus lines on the island: shelters and signs at every stop, and the buses themselves."""
import math
from functools import lru_cache
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
import buses
import omnibus
from lettering import letters
from mass import Frame
from shapes import Kit
from town import CITY

WALK = CITY + .17
plan = lru_cache(None)(buses.routes)


def places(town):
    """One place per kerb: lines that stop together share a shelter. Returns middle, heading, kerb distance and the room it needs."""
    out = []
    for r in plan().values():
        g = LineString([p[:2] for p in r['line']])
        for h in r['halts']:
            twin = next((o for o in out if math.dist(o['at'], h['at']) < 6), None)
            if twin: twin['lines'].append((r['number'], r['paint'])); continue
            s = g.project(Point(h['at'])); a, b = g.interpolate(s - 3), g.interpolate(s + 3); t = math.atan2(b.y - a.y, b.x - a.x); right = math.sin(t), -math.cos(t); e = 1.25
            while town.road.contains(Point(h['at'][0] + right[0] * e, h['at'][1] + right[1] * e)): e += .05
            f = Frame((h['at'][0] + right[0] * e - math.cos(t) * 3.2, h['at'][1] + right[1] * e - math.sin(t) * 3.2), (h['at'][0] + right[0] * e + math.cos(t) * 3.2, h['at'][1] + right[1] * e + math.sin(t) * 3.2)); room = Polygon(f.rect(-.4, 8, -2.5, 0))
            out.append(dict(name=h['name'], at=h['at'], turn=t, right=right, kerb=e, room=room, lines=[(r['number'], r['paint'])])); clash = room.intersection(town.solid).area
            if clash > .1 or e > 3: print('bus stop without room:', h['name'], h['at'], round(clash, 1), round(e, 2))
    return out


def stops(halts, put, src):
    k = Kit()
    for h in halts:
        t = h['turn']; at = lambda u, v: (h['at'][0] + math.cos(t) * u + h['right'][0] * (h['kerb'] + v), h['at'][1] + math.sin(t) * u + h['right'][1] * (h['kerb'] + v)); numbers = sorted({n for n, _ in h['lines']}, key=lambda n: (len(n), n))
        put(src['stop'], *at(0, 1.35), WALK, t + math.pi); long = max(2.4, len(h['name']) * .3 + .6)
        k.box(*at(0, .62), WALK + 2.74, long, .1, .46, 'deep-roof', t); [k.box(*at(u, .62), WALK - .2, .08, .08, 2.95, 'steel', t) for u in (-long / 2 + .3, long / 2 - .3)]
        for s in (-1, 1): letters(k, h['name'], *at(0, .62 + s * .054), WALK + 2.86, .27, 'glow-white', t + s * -math.pi / 2, .006)
        top = 2.02 + .34 * len(numbers); c = at(4.4, .62); k.drum(*c, WALK - .3, .045, .045, top + .75, 'steel', 8); k.drum(*c, WALK, .16, .14, .08, 'granite-dark', 10)     # flag beside the front door: a disc and one plate per line
        k.box(*c, WALK + top, .5, .1, .4, 'art-a', t); k.box(*c, WALK + top + .11, .3, .13, .18, 'glow-white', t)
        for i, n in enumerate(numbers):
            z = WALK + 1.98 + .34 * i; k.box(*c, z, .82, .08, .32, dict(h['lines'])[n], t)
            for s in (-1, 1): p = at(4.4, .62 + s * .043); letters(k, n, *p, z + .08, .2, 'frame' if dict(h['lines'])[n] in ('train-yellow', 'awning-cream') else 'glow-white', t + s * -math.pi / 2, .004)
    k.bake('road-bus-signs')


def fleet(put):
    """Three pieces per bus that ride as one: the cabin all share, a shell per colour, boards per line."""
    from traffic import along
    out = plan(); inside, coats, signs = omnibus.cabin().bake('mover-bus'), {}, {}
    for name, r in out.items():
        paint, key = r['paint'], (r['number'], r['place'])
        if paint not in coats: coats[paint] = omnibus.shell(paint).bake(f'mover-coat-bus-{paint}')
        if key not in signs: signs[key] = omnibus.boards(*key, r['ink']).bake(f"mover-sign-bus-{r['number']}")
        for i in range(r['n']):
            p, t, _ = along(r['line'], buses.where(r, buses.clock(r), (r['first'] + i / r['n']) * r['period']) or 0)
            for part in (inside, coats[paint], signs[key]): o = put(part, *p, t); o['route'], o['phase'], o['back'], o['flip'], o['unit'], o['line'] = name, r['first'] + i / r['n'], 0.0, 0, f'{name}-{i}', r['number']
    return out
