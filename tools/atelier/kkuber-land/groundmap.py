"""Ground picture for the whole island: paths, plazas, lawns, gardens. Drawn with ../dankook's Sheet."""
import numpy as np
from PIL import Image, ImageFilter
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
import form                                        # noqa: F401
from paint import Sheet
from parkland import ROSE, SEASON
from terrain import cover

WIDE = {'tertiary': 9, 'secondary': 9, 'residential': 7, 'service': 6.5, 'unclassified': 6, 'pedestrian': 7.5, 'footway': 4, 'path': 2.2, 'steps': 4}
STREET = Polygon([(205, 205), (236, 148), (205, 128), (160, 90), (110, 30), (95, 26), (66, 26), (20, 8), (-12, -2), (-20, 34), (-8, 40), (45, 46), (46, 66), (60, 110), (110, 112), (112, 165), (110, 210), (175, 226)])
COURT = Polygon([(205, 205), (240, 145), (232, 100), (300, 100), (318, 150), (268, 235), (215, 262), (175, 240)])
SQUARE = Polygon([(12, -258), (52, -272), (75, -300), (108, -300), (150, -315), (160, -345), (205, -345), (212, -300), (205, -262), (215, -235), (285, -190), (225, -192), (150, -225), (112, -250), (100, -240), (66, -240)])
ZOO = Polygon([(175, -110), (200, -85), (250, -110), (290, -170), (285, -195), (228, -198), (200, -240), (150, -215), (150, -140)])


def wide(w):
    if 'wide' in w: return w['wide']                 # already fitted between walls
    x, y = LineString(w['line']).centroid.coords[0]
    if w['kind'] == 'pedestrian' and y > 118 and x < 45: return 3             # hill garden trail
    if w['kind'] in ('footway', 'pedestrian') and ROSE.contains(Point(x, y)): return 2
    return WIDE.get(w['kind'], 5)


def tone(w):
    x, y = LineString(w['line']).centroid.coords[0]
    if w['kind'] in ('tertiary', 'secondary', 'residential', 'unclassified', 'service'): return '#6b6e72', '#c9c4b6'
    if y > 118 and x < 45: return '#d9c7a0', '#b9a37c'                         # packed sand
    if x < -205 and y > -30 or -215 < x < -140 and y > -20: return '#c08f78', '#e2cfaa'
    if x > 110 and y < 30: return '#cdb48d', '#a48f6c'                         # zoo and valley: beige earth
    if x < -200: return '#c58e7c', '#e8d9bf'                                   # magic zone: rose brick
    return '#8d8f91', '#e6e0d0'


def paint(land, data, path, size=8192):
    s = Sheet(land, size)
    s.fill(land.campus, '#7fa653')
    for ring in data['woods']: s.fill(Polygon(ring).buffer(0).intersection(land.campus), '#668a45')
    s.fill(unary_union([Polygon(r).buffer(26) for r in data['buildings']]).buffer(-14), '#8fb05c')
    ways = [(w, LineString(w['line']), wide(w)) for w in data['ways']]
    ways.sort(key=lambda t: -t[2])
    for w, g, r in ways: s.fill(g.buffer(r / 2 + (.9 if r > 5 else .35)), tone(w)[1])
    for p in data.get('turns', []): s.fill(Point(p).buffer(8.9), '#c9c4b6'); s.fill(Point(p).buffer(8), '#6b6e72'); s.fill(Point(p).buffer(2.4), '#7fa653')
    lot = unary_union([Polygon(q).buffer(1.2, join_style='mitre') for _, _, q in data.get('bays', [])]).buffer(1.5).buffer(-1.5); s.fill(lot, '#c9c4b6'); s.fill(lot.buffer(-.4), '#767a80')
    for w, g, r in ways: s.fill(g.buffer(r / 2), tone(w)[0])
    for shape, base, grid, pitch in ((STREET, '#75787c', '#868a8e', 9), (COURT, '#b98f7d', '#d9c3ac', 8), (SQUARE, '#b0806f', '#c79a86', 7), (ZOO, '#cbb48f', '#d9c6a4', 9)):
        s.tiles(shape.intersection(land.campus), base, grid, pitch, .55)
        s.line(shape.exterior.coords, '#e6ddc8', .7)
    s.fill(Point(-256, 10).buffer(25.6), '#d9c7a0')            # spiral garden walk
    s.fill(box(-231, -350, -92, -236), '#d8c39c')
    s.tiles(box(-231, -366, -100, -344), '#b57f6c', '#caa08c', 6, 0)           # brick lane of the little gabled houses
    s.fill(Point(262, -219).buffer(24), '#a9705f'); s.fill(Point(262, -219).buffer(9), '#5c9a4c')
    for i in range(8):
        a = i * np.pi / 4; s.line([(262 + 10 * np.cos(a), -219 + 10 * np.sin(a)), (262 + 17 * np.cos(a), -219 + 17 * np.sin(a))], '#dcc7a2', 2.2)
    for r in data['buildings']: s.fill(Polygon(r).buffer(1.6, join_style='mitre'), '#c4b8a2')
    im = s.im.resize((s.im.width // 2, s.im.height // 2), Image.LANCZOS)
    im = cover(im, land, *land.core)
    rng = np.random.default_rng(7); speck = rng.normal(0, 1, (im.height, im.width))
    cloud = Image.fromarray(np.uint8(rng.random((im.height // 40, im.width // 40)) * 255)).resize(im.size, 3).filter(ImageFilter.GaussianBlur(14))
    shade = 1 + speck * .02 + (np.asarray(cloud) / 255 - .5) * .22
    Image.fromarray(np.uint8(np.clip(np.asarray(im) * shade[..., None], 0, 255))).save(path, quality=88)
