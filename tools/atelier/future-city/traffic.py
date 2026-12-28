"""What moves. A route is a line with a speed limit, slow places and stops; the viewer turns it into a timetable."""
import math
from random import Random
import numpy as np
from shapely.geometry import LineString, Point
import depot
import rail
from town import AVENUES, CITY, RAIL

LIFT = .045


def side_line(pts, off):
    """Points beside a centre line (positive = right of travel), heights kept."""
    out = []
    for i, p in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; d = math.dist(a[:2], b[:2]) or 1; out.append((p[0] + (b[1] - a[1]) / d * off, p[1] - (b[0] - a[0]) / d * off, p[2]))
    return out


def dense(pts, gap=6):
    out = []
    for a, b in zip(pts, pts[1:]): n = max(1, round(math.dist(a[:2], b[:2]) / gap)); out += [tuple(a[k] + (b[k] - a[k]) * i / n for k in range(3)) for i in range(n)]
    return out + [pts[-1]]


def longer(pts, by):
    """Both ends run on into their tunnels."""
    f = lambda a, b: (a[0] + (a[0] - b[0]) / math.dist(a[:2], b[:2]) * by, a[1] + (a[1] - b[1]) / math.dist(a[:2], b[:2]) * by, a[2]); return [f(pts[0], pts[1]), *pts, f(pts[-1], pts[-2])]


def routes(lines):
    up = lambda pts: [(p[0], p[1], CITY + LIFT + p[2]) for p in pts]; out = {}
    a, b = up(AVENUES['motorway'][1]); motor = dense([(a[0], a[1] - 25, a[2]), (b[0], b[1] + 25, b[2])], 60)          # both ends stop inside the hill tunnels
    for i, off in enumerate((4.0, 8.0)): out[f'motor-s{i}'] = dict(line=side_line(motor, off), v=26 + i * -4, kind='road', n=14); out[f'motor-n{i}'] = dict(line=side_line(motor[::-1], off), v=26 - i * 4, kind='road', n=14)
    spine = AVENUES['yonggu-north'][1][:2] + [(127, 332, 0)] + AVENUES['flyover'][1][1:-1] + AVENUES['yonggu-south'][1]; spine = dense(longer(up(spine), 25))
    for i, off in enumerate((1.8, 5.3)): out[f'main-s{i}'] = dict(line=side_line(spine, off), v=15 - i * 2, kind='road', n=14); out[f'main-n{i}'] = dict(line=side_line(spine[::-1], off), v=15 - i * 2, kind='road', n=14)
    east = dense(longer(up(AVENUES['poeun'][1]), 25)); east = [p for p in east if math.dist(p[:2], (-446, -50)) > 24 and p[0] > -446]; turn = [(-446 + 10.6 * math.cos(a), -50 + 10.6 * math.sin(a), CITY + LIFT) for a in np.linspace(.9, 2 * math.pi - .55, 22)]
    loop = side_line(east[::-1], 1.8) + turn + side_line(east, 1.8); g = LineString([p[:2] for p in loop]); out['harbour'] = dict(line=loop, v=13, kind='road', n=13, slow=[[round(g.project(Point(turn[len(turn) // 2][:2]))), 26, 5]])
    for i, g in enumerate(rail.MAIN):
        pts = longer([(*p, RAIL) for p in g.coords], 34); pts = pts if i else pts[::-1]; g = LineString([p[:2] for p in pts]); mid = g.project(Point(-8.5, -4))
        out[f'rail-{i}'] = dict(line=pts, v=22, kind='rail', n=1, stop=[[round(mid, 1), 24]], a=.9)
    for r in out.values(): r['line'] = [[round(v, 2) for v in p] for p in r['line']]
    return out


def along(line, s):
    for a, b in zip(line, line[1:]):
        d = math.dist(a[:2], b[:2])
        if s <= d or b is line[-1]: t = s / d; return [a[k] + (b[k] - a[k]) * t for k in range(3)], math.atan2(b[1] - a[1], b[0] - a[0]), math.atan2(b[2] - a[2], d)
        s -= d


def traffic(lines, put, src, white):
    rng, out = Random(3), routes(lines); fleet = depot.fleet(put); kinds = ['car0', 'car1', 'car2', 'car3', 'car4', 'car5', 'car0', 'car3', 'car1', 'pod', 'pod']
    for name, r in out.items():
        long = LineString([p[:2] for p in r['line']]).length
        if r['kind'] == 'rail':
            head = r['stop'][0][0] + 60.6
            for i in range(6):
                p, t, _ = along(r['line'], head - 10.1 - i * 20.2); o = put(white['cab' if i in (0, 5) else 'mid'], p[0], p[1], p[2], t + (math.pi if i == 5 else 0)); o['route'], o['phase'], o['back'], o['flip'] = name, 0.0, 10.1 + i * 20.2, int(i == 5)
            r['stop'][0][0] = round(head, 1); continue          # the timetable follows the nose of the train
        for i in range(r['n']):
            s = (i + .35) / r['n'] * long; p, t, tilt = along(r['line'], s); o = put(src[rng.choice(kinds if not name.startswith('motor') else kinds[:9])], *p, t); o.rotation_euler = (0, -tilt, t); o['route'], o['phase'], o['back'], o['flip'] = name, i / r['n'], 0.0, 0
    return {**out, **fleet}
