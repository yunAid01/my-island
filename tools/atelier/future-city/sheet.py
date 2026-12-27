"""Painted ground: lawns, sand, banks, paths, paving, gravel. Roads are real geometry on top of this."""
import numpy as np
import shapely
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from land import NX, NY, STEP, X0, Y0
from town import CITY, VILLAGE, parts

WIDE = 4096


class Paint:
    def __init__(self):
        self.k = WIDE / ((NX - 1) * STEP); self.im = Image.new('RGB', (WIDE, round((NY - 1) * STEP * self.k)), '#a3ac5e'); self.d = ImageDraw.Draw(self.im)
        self.top = Y0 + (NY - 1) * STEP

    def to(self, r): return [((p[0] - X0) * self.k, (self.top - p[1]) * self.k) for p in r]

    def fill(self, shape, colour):
        for g in parts(shape):
            if g.geom_type != 'Polygon': continue
            if not g.interiors: self.d.polygon(self.to(g.exterior.coords), fill=colour); continue
            m = Image.new('1', self.im.size); d = ImageDraw.Draw(m); d.polygon(self.to(g.exterior.coords), fill=1)
            for i in g.interiors: d.polygon(self.to(i.coords), fill=0)
            self.im.paste(colour, mask=m)


def zones(town):
    """Ground that is paved because people or cars use it."""
    b = [(p, Polygon(p['ring'])) for p in town.buildings]
    shops = unary_union([g.buffer(9, join_style='mitre') for p, g in b if not p['home']] + [box(12, 285, 111, 545)])
    return shops.intersection(town.isle.buffer(-9)).difference(town.water.buffer(22)), unary_union([g.buffer(8) for p, g in b if p['home']])


def paint(town, land, path):
    s = Paint(); shops, homes = zones(town)
    s.fill(town.isle.intersection(box(-300, 29, -10, 545)), '#a9b163'); s.fill(VILLAGE.buffer(4), '#a5a865')
    s.fill(homes, '#c9bfac'); s.fill(shops, '#d1c6b2'); s.fill(town.yard.buffer(1), '#b3a692')
    s.fill(box(-460, -130, -372, 28).intersection(town.isle.buffer(-8)), '#d9cdb4')
    for line in town.path: s.fill(line.buffer(1.7), '#c8b08b')
    im = np.asarray(s.im).astype(np.float32); size = s.im.size
    grow = lambda a: np.asarray(Image.fromarray(np.float32(a[::-1])).resize(size, Image.BICUBIC))
    rng = np.random.default_rng(5); speck = np.asarray(Image.fromarray(np.float32(rng.normal(0, 1, (size[1] // 5 + 1, size[0] // 5 + 1)))).resize(size, Image.BICUBIC))
    gy, gx = np.gradient(land.h, STEP)
    up, wet, out, steep, hill = grow(land.h), grow(land.wet), grow(land.out), grow(np.hypot(gx, gy)), grow(np.float32(land.hill & (land.h > CITY + .6)))

    def lay(colour, mask, rough=.03):
        nonlocal im
        m = np.clip(mask, 0, 1)[..., None]; im = im * (1 - m) + np.array(colour, np.float32) * (1 + speck[..., None] * rough) * m
    lay((122, 136, 74), hill * 1.6, .06)
    bank = np.clip((23.5 - wet) / 2, 0, 1) * np.clip((CITY - .2 - up) * 2, 0, 1)
    lay((152, 161, 90), bank, .05)
    lay((178, 114, 93), np.minimum((wet - 7.6) * 1.5, (11.2 - wet) * 1.5) * bank, .03)      # cycle path, brick red as today
    lay((208, 199, 181), np.minimum((wet - 3.6) * 1.5, (7.2 - wet) * 1.5) * bank, .03)      # walking path
    lay((188, 180, 163), (3.4 - wet) * 1.2, .05)                                             # stone edge
    shore = np.clip((out - 5.5) / 2, 0, 1) * np.clip((wet - 4) / 4, 0, 1)
    lay((226, 205, 165), shore * (4.6 - up + speck * .3), .035); lay((199, 174, 136), shore * (1.0 - up * 1.4), .03)
    lay((162, 142, 116), (steep - .95 + speck * .1) * 4 * hill, .06)
    s.im = Image.fromarray(np.uint8(np.clip(im, 0, 255))); s.d = ImageDraw.Draw(s.im)
    s.fill(town.road.buffer(.3).difference(town.water.buffer(9)), '#8b8782')
    big = np.asarray(Image.fromarray(np.uint8(rng.random((44, 38)) * 255)).resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(9))) / 255 - .5
    fine = rng.normal(0, .012, (size[1], size[0])) + big * .07
    Image.fromarray(np.uint8(np.clip(np.asarray(s.im) * (1 + fine)[..., None], 0, 255))).filter(ImageFilter.GaussianBlur(.5)).save(path, quality=84)
    return path
