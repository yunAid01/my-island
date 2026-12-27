"""Overhead line portals over the viaduct and the yard."""
import math
import numpy as np
from shapely.geometry import LineString
from rail import BED
from shapes import Kit
from skins import beam
from town import YARD


def frames(town, lines, put):
    """Overhead line portals: narrow ones on the viaduct, wide ones over the fan of tracks."""
    made = {}
    for w in (11, 30):
        k = Kit(); h = 7.4
        for s in (-1, 1): k.box(s * w / 2, 0, -.6, .32, .32, h + 1.1, 'steel')
        for z in (h - .55, h + .1): beam(k, (-w / 2, 0, z), (w / 2, 0, z), .16, .12, 'steel')
        n = w // 2
        for i in range(n): a = -w / 2 + w * i / n; beam(k, (a, 0, h - .55 + .65 * (i % 2)), (a + w / n, 0, h - .55 + .65 * ((i + 1) % 2)), .07, .07, 'steel')
        for i in range(1, w // 5 + 1): x = -w / 2 + i * w / (w // 5 + 1); beam(k, (x, 0, h - .6), (x, 0, h - 1.7), .06, .06, 'frame'); beam(k, (x, -.02, h - 1.7), (x + 1, 0, h - 1.7), .05, .05, 'frame')
        made[w] = k.bake(f'gantry-{w}')
    for y in np.arange(150, 556, 45):
        cut = [g.intersection(LineString([(-60, y), (60, y)])) for g in lines]; xs = [c.x for c in cut if c.geom_type == 'Point']
        if xs: put(made[11], sum((min(xs), max(xs))) / 2, y, BED)
    for y in np.arange(-150, -606, -38):
        cut = [g.intersection(LineString([(-200, y), (100, y)])) for g in lines]; xs = [c.x for c in cut if c.geom_type == 'Point']
        lo, hi = min(xs) - 2.4, max(xs) + 2.4
        if y > -215: lo, hi = -28, 4
        n = max(1, math.ceil((hi - lo) / 31))
        for i in range(n): put(made[30], lo + (hi - lo) * (i + .5) / n, y, YARD, size=(max(.3, (hi - lo) / n / 30), 1, 1))
