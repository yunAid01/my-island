"""Dormitories after the campus guide map: brick feet, cream window grids, yellow stair towers. Storey heights are estimates."""
import math
from facade import band, crown, storeys
from mass import Frame, panel


def dorm(upper, low, foot='brick-orange', cores=1, tall=3.2, tower='sand'):
    def make(kit, r, z, floors):
        low_n = min(low, floors - 1); kit.walls(r, z - 13, z, 'granite-dark'); mid = storeys(kit, r, z, ['dorm'] * low_n, tall, foot); band(kit, r, mid - .15, .3, .1, 'white')
        top = storeys(kit, r, mid, ['dorm'] * (floors - low_n), tall, upper); crown(kit, r, top, 'white', 1.0)
        for f in (Frame(a, b) for a, b in zip(r, r[1:] + r[:1])):
            if f.long < 26: continue
            n = max(1, round(f.long / 34)) * cores
            for i in range(n):
                u = f.long * (i + .5) / n; ring = f.rect(u - 2.6, u + 2.6, -.9, 5); kit.walls(ring, z - 6, top + 3, tower); crown(kit, ring, top + 3, 'white', .4); g = Frame(ring[0], ring[1])
                for k in range(floors): panel(kit, g, 1.7, 3.5, z + k * tall + 1, z + k * tall + 2.7, 'frame', .03); panel(kit, g, 1.8, 3.4, z + k * tall + 1.1, z + k * tall + 2.6, 'glass', .06)
        return top
    return make
