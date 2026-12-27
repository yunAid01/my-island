"""Brick halls, each read from the owner's reference photographs."""
from facade import band
from mass import Frame, block, glass_box, lantern, panel, plant
from shapes import offset


def humanities(kit, r, z, floors):          # 인문관: tan brick, grey stone base, pyramid stair tower to the west
    top = block(kit, r, z, ['small'] + ['pane'] * (floors - 1), 'brick-tan', faces=None)
    band(kit, r, z + 3.75, .3, .15, 'granite')
    f = Frame(r[3], r[4]); lantern(kit, f, f.long / 2, 3.6, 13, z, floors)
    g = Frame(r[4], r[5]); plant(kit, g, 50, 12, top, 11, 8, 3.6, 'brick-tan')


def education(kit, r, z, floors):           # 사범관
    top = block(kit, r, z, ['small'] + ['pane'] * (floors - 1), 'brick-tan')
    band(kit, r, z + 3.75, .3, .15, 'granite')
    f = Frame(r[1], r[2]); lantern(kit, f, f.long / 2, 3.6, 12.5, z, floors)
    g = Frame(r[2], r[3]); plant(kit, g, 34, 9, top, 10, 7, 3.4, 'brick-tan')


def commerce(kit, r, z, floors):            # 상경관: symmetric, tower on the axis, white glazed wings
    wings = {1: ['whiteglass'] * floors, 5: ['whiteglass'] * floors}
    top = block(kit, r, z, ['small'] + ['pane'] * (floors - 1), 'brick-tan', faces=wings)
    f = Frame(r[3], r[4]); lantern(kit, f, f.long / 2, 4.2, 14, z, floors)
    plant(kit, f, f.long / 2, 50, top, 14, 10, 3.6, 'brick-tan')


def social(kit, r, z, floors):              # 사회과학관: hung green glass box, glazed corner by the stairs
    top = block(kit, r, z, ['pane'] * floors, 'brick-orange')
    f = Frame(r[1], r[2])
    glass_box(kit, f, 30, 49, -3, 0, z + 4.4, top + .4, 'glass')
    for u in (32, 47): kit.drum(*f.at(u, -2.2), z - 6, .4, .4, 10.4, 'granite', 10)
    panel(kit, f, 25.5, 28, z, top, 'glass', .1)
    glass_box(kit, f, -.4, 3.4, -.4, 3.4, z, top + 1.6, 'glass-light', 1.9)
    plant(kit, f, 62, 8, top, 9, 7, 3.4, 'brick-orange')


def engineering(wall):                      # 제1·2 (red) and 제3 (dark) engineering halls
    def make(kit, r, z, floors):
        top = block(kit, r, z, ['triple'] * floors, wall, foot='granite')
        for i, (a, b) in enumerate(zip(r, r[1:] + r[:1])):
            f = Frame(a, b)
            if f.long < 20: continue
            for k in range(int(f.long / 5.2 + .45) + 1):          # brick pilasters between the bays
                u = min(f.long - .35, max(.35, k * f.long / int(f.long / 5.2 + .45)))
                kit.box(*f.at(u, -.12), z - 1, .7, .3, top - z + 1.9, wall, f.turn)
            if f.long < 30: glass_box(kit, f, f.long / 2 - 1.5, f.long / 2 + 1.5, -.9, 0, z + 1, top + 1.8, 'glass-light', 1.5)
        long = max((Frame(a, b) for a, b in zip(r, r[1:] + r[:1])), key=lambda f: f.long)
        plant(kit, long, long.long * .3, 8, top, 10, 7, 3.4, wall)
        for u in range(int(long.long * .5), int(long.long * .9), 5): kit.box(*long.at(u, 8), top, 3.4, 2.2, 1.7, 'white', long.turn)
    return make


def software(kit, r, z, floors):            # 소프트웨어 ICT관: white balcony bands, glazed stair at the end
    top = block(kit, r, z, ['small'] + ['pane'] * (floors - 1), 'brick-orange')
    f = Frame(r[0], r[1])
    for i in range(1, floors):
        y = z + i * 3.9
        kit.prism(f.rect(16, 45, -1.8, 0), y - .25, y + .95, 'white')
        kit.cap(f.rect(16, 45, -1.8, 0), y - .25, 'white', False)
        panel(kit, f, 16, 45, y + .95, y + 3.3, 'glass', .06)
    kit.prism(f.rect(15.5, 45.5, -2, 0), top - .1, top + .4, 'white')
    glass_box(kit, f, f.long - 6.5, f.long + .6, -.6, 6, z, top + 1.5, 'glass', 2.2)
    for i in range(floors + 1): kit.prism(f.rect(f.long - 7, f.long + 1, -1, 6.4), z + i * 3.9 - .4, z + i * 3.9 + .5, 'white')
    plant(kit, f, 9, 9, top, 12, 9, 3.6, 'white')


def media(kit, r, z, floors):               # 미디어센터
    top = block(kit, r, z, ['pane'] * floors, 'brick-orange')
    f = Frame(r[2], r[3]) if len(r) < 4 else Frame(r[1], r[2])
    plant(kit, f, 10, 8, top, 8, 7, 3, 'brick-orange')


def student(kit, r, z, floors):             # 혜당관: terraces of red brick with white window grids; 4F meets the plaza behind
    f, t = Frame(r[0], r[1]), 3.9
    w, d, y = f.long, Frame(r[1], r[2]).long, z + 3 * t
    grid = ['whitegrid'] * 3
    block(kit, f.rect(0, w, 0, d), z, ['pane'] * 3, 'brick-red', faces={0: ['whitegrid', 'whitegrid', 'pane'], 1: grid, 3: grid})
    block(kit, f.rect(2.5, w * .4, 3, d - 3), y, ['pane'] * 2, 'brick-red', faces={0: ['whitegrid', 'pane'], 3: ['whitegrid', 'pane']})
    block(kit, f.rect(6, w * .4, 9, d - 8), y + 2 * t, ['pane'], 'brick-red')
    block(kit, f.rect(w * .4, w - 8, 9, d - 3), y, ['pane'], 'brick-red', faces={0: ['whitegrid']})
    block(kit, f.rect(w * .46, w - 15, 15, d - 6), y + t, ['pane'], 'brick-red')
    block(kit, f.rect(w * .5, w - 24, 21, d - 9), y + 2 * t, ['pane'], 'brick-red')
    block(kit, f.rect(w * .38, w * .5, 6, 20), y, grid + ['blank'], 'brick-red')
    block(kit, f.rect(10, 23, 24, 38), y + 3 * t, ['blank'], 'brick-red')
    for u0, u1, v, h in ((2.5, w * .4, 3, 2 * t), (w * .4, w - 8, 9, t), (w * .46, w - 15, 15, 2 * t), (0, w, 0, 0)):
        band(kit, f.rect(u0, u1, v, v + .4), y + h - .5, .4, .25, 'white')          # white copings on each terrace
    for i in range(48):                     # broad outdoor stair from the forecourt to the second terrace
        kit.prism(f.rect(w - 26, w - 7, -i * .34 - .34, .2), z - 3, z + 2 * t - i * .165, 'granite')
    for u in (w - 26.5, w - 7):
        for i in range(8): kit.prism(f.rect(u, u + .5, -(i + 1) * 2.05, -i * 2.05), z - 3, z + 2 * t + .9 - i * .98, 'brick-red', 'white')


def music(kit, r, z, floors):               # 난파음악관: tan brick, small square windows, blank end tower
    top = block(kit, r, z, ['small'] * floors, 'brick-tan')
    f = Frame(r[15], r[16])
    block(kit, f.rect(f.long - 13, f.long + .4, -.5, 13), z, ['blank'] * floors + ['blank'], 'brick-tan')
    kit.prism(f.rect(8, 18, -4, 0), z + 3.3, z + 4, 'white'); kit.cap(f.rect(8, 18, -4, 0), z + 3.3, 'white', False)
    for u in (8.5, 17.5): kit.drum(*f.at(u, -3.5), z - 2, .3, .3, 5.3, 'white', 8)


def art(kit, r, z, floors):                 # 미술관
    top = block(kit, r, z, ['pane'] + ['small'] * (floors - 1), 'brick-tan')
    f = Frame(r[0], r[1]); plant(kit, f, 30, 10, top, 8, 8, 3.6, 'brick-tan'); plant(kit, f, 45, 10, top, 10, 6, 2.4, 'steel')


def rotc(kit, r, z, floors):                # 학군단: tan brick behind a concrete frame on two storeys
    top = block(kit, r, z, ['pane'] * floors, 'brick-tan')
    for a, b in zip(r, r[1:] + r[:1]):
        f = Frame(a, b)
        if f.long < 20: continue
        n = round(f.long / 4.4)
        for i in range(n + 1): kit.box(*f.at(f.long * i / n, -1.2), z - 3, .5, .6, 10.6, 'concrete', f.turn)
        kit.prism(f.rect(0, f.long, -1.6, 0), z + 7.5, z + 8.1, 'concrete'); kit.cap(f.rect(0, f.long, -1.6, 0), z + 7.5, 'concrete', False)
        plant(kit, f, f.long * .5, 8, top, 11, 6, 3, 'brick-tan')
        break
