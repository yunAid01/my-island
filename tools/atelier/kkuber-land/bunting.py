"""Pennant strings over the broad walks, each hung between two footed poles."""
import math
import numpy as np
from shapely.geometry import LineString, Point
from form import Kit, beam, lathe
from groundmap import wide


def bunting(k, land, a, b, high=4.7, sag=.45):
    """Two footed poles and a string of pennants that hangs between them as a real cord does."""
    tops = []
    for x, y in (a, b): z = land.at(x, y); lathe(k, x, y, z - .5, [(.2, 0), (.2, .72), (.07, .85), (.055, high + .5), (.12, high + .55), (0, high + .75)], ['cast-rock', 'cast-rock', 'green-rail', 'gold', 'gold'], 6); tops.append((x, y, z + high))
    p, q = (np.array(t) for t in tops); n = max(6, round(math.dist(a, b) / .75)); at = lambda t: p + (q - p) * t - np.array((0, 0, sag * 4 * t * (1 - t))); pts = [at(i / n) for i in range(n + 1)]
    for i, (c, d) in enumerate(zip(pts, pts[1:])): beam(k, c, d, .03, .03, 'ivory'); e, g, m = c * .88 + d * .12, c * .12 + d * .88, (c + d) / 2 - np.array((0, 0, .46)); t = ('red', 'yellow', 'cyan', 'ivory', 'green-rail')[i % 5]; k.face([e, m, g], t); k.face([g, m, e], t)


def strings(park, zones, clear):
    """Pennants across the broad walks of the busy quarters."""
    placed, lanes = [], [(LineString(w['line']), wide(w) / 2 + .3) for w in park.data['ways']]
    for w in park.data['ways']:
        g, half = LineString(w['line']), wide(w) / 2
        if w['kind'] != 'pedestrian' or half < 3: continue
        for d in np.arange(9.4, g.length - 4, 17):
            p, q = g.interpolate(d), g.interpolate(d + .5); a = math.atan2(q.y - p.y, q.x - p.x); ends = [(p.x - math.sin(a) * s * (half + .8), p.y + math.cos(a) * s * (half + .8)) for s in (1, -1)]
            if any(clear.intersects(Point(e).buffer(.5)) or any(g.distance(Point(e)) < r for g, r in lanes) for e in ends) or any(math.hypot(p.x - x, p.y - y) < 26 for x, y in placed) or abs(park.land.at(*ends[0]) - park.land.at(*ends[1])) > 1 or max(park.land.at(*(np.array(ends[0]) * (1 - t) + np.array(ends[1]) * t)) for t in (.25, .5, .75)) > min(park.land.at(*e) for e in ends) + .35: continue
            placed.append((p.x, p.y)); bunting(zones.setdefault((round(p.x / 150), round(p.y / 150)), Kit()), park.land, *ends)
    return len(placed)
