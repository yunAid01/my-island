"""Dormitories after the campus guide map: brick feet, cream window grids, yellow stair towers. Storey heights are estimates."""
import math
from facade import band, crown, storeys
from mass import Frame, panel


def guards(kit, ring, z, floors, tall, bay=3.3, share=.46):
    """Low steel bars across every window above the ground floor."""
    for a, b in zip(ring, ring[1:] + ring[:1]):
        f = Frame(a, b); n = int(f.long / bay + .45)
        if f.long < 2.2 or not n: continue
        wide = f.long / n
        for i in range(1, floors):
            for j in range(n):
                u0, u1, h = j * wide + wide * (1 - share) / 2, (j + 1) * wide - wide * (1 - share) / 2, z + i * tall + .78
                for k in (.18, .42): panel(kit, f, u0 - .05, u1 + .05, h + k, h + k + .045, 'frame', .05)


def dorm(upper, low, foot='brick-orange', cores=1, tall=3.2, tower='brick-tan', rose=0):
    def make(kit, r, z, floors):
        low_n = min(low, floors - 1); kit.walls(r, z - 13, z, 'granite-dark'); mid = storeys(kit, r, z, ['dorm'] * low_n, tall, foot); band(kit, r, mid - .15, .3, .1, 'white')
        rose_n = min(rose, floors - low_n - 1); top = storeys(kit, r, mid, ['dorm'] * rose_n, tall, 'rose') if rose_n else mid; top = storeys(kit, r, top, ['dorm'] * (floors - low_n - rose_n), tall, upper); crown(kit, r, top, 'white', 1.0); kit.blocks.append((r, z, top))
        for i in range(low_n + 3, floors, 3): band(kit, r, z + i * tall - .1, .16, .07, 'stone')
        guards(kit, r, z, floors, tall)
        for f in (Frame(a, b) for a, b in zip(r, r[1:] + r[:1])):
            if f.long < 26: continue
            n = max(1, round(f.long / 34)) * cores
            for i in range(n):
                u = f.long * (i + .5) / n; ring = f.rect(u - 2.6, u + 2.6, -.9, 5); kit.walls(ring, z - 6, top + 3, tower); crown(kit, ring, top + 3, 'white', .4); g = Frame(ring[0], ring[1])
                for k in range(floors): panel(kit, g, 1.7, 3.5, z + k * tall + 1, z + k * tall + 2.7, 'frame', .03); panel(kit, g, 1.8, 3.4, z + k * tall + 1.1, z + k * tall + 2.6, 'glass', .06)
        return top
    return make
