"""Dankook Island: the campus hill runs down to beaches and sea cliffs, then becomes one textured mesh."""
from pathlib import Path
import bpy
import numpy as np
from PIL import Image, ImageFilter
from shapely.geometry import Point

STEP, DEEP = 5, 7      # grid in metres, how far the sea bed lies under the surface


def shore(land):
    """Outside the campus the ground falls to the sea: low land gets sand, high land gets cliffs."""
    h, rng = land.h, np.random.default_rng(1947)
    ny, nx = h.shape
    wild = np.array([[land.campus.distance(Point(land.x0 + i * STEP, land.y0 + j * STEP)) for i in range(nx)] for j in range(ny)])
    land.sea = float(h[wild <= 0].min()) - 3
    small = Image.fromarray(np.float32(rng.normal(0, 1, (ny // 14 + 2, nx // 14 + 2)))).resize((nx, ny), Image.BICUBIC)
    d = wild + np.asarray(small) * 15 * np.clip(wild / 40, 0, 1)
    e = h - land.sea
    t = np.clip((d - 10) / (42 + .62 * np.clip(e, 0, None)), 0, 1)
    x = -DEEP + (e + DEEP) * (1 - t * t * (3 - 2 * t))
    out = wild > 6
    rough = np.asarray(Image.fromarray(np.float32(rng.normal(0, 1, (ny // 5 + 2, nx // 5 + 2)))).resize((nx, ny), Image.BICUBIC)) * 1.7 + np.asarray(Image.fromarray(np.float32(rng.normal(0, 1, (ny // 11 + 2, nx // 11 + 2)))).resize((nx, ny), Image.BICUBIC)) * 3.2
    x = x + rough * np.clip((wild - 12) / 25, 0, 1) * np.clip((x - 7) / 14, 0, 1)      # gullies and shoulders on the wild slopes
    flat = np.where(x < 0, x, np.where(x < 4, x * .4, np.where(x < 8, 1.6 + (x - 4) * 1.6, x)))
    land.h = land.sea + np.where(out, flat, e)
    land.wild = wild


def cover(im, land, x0, y0, w, h):
    """Paint sand, wet sand and bare rock by height and slope, only outside the campus."""
    size = (im.width, im.height)
    j0, i0 = round((y0 - land.y0) / STEP), round((x0 - land.x0) / STEP)
    part = lambda a: np.asarray(Image.fromarray(np.float32(a[j0:j0 + h // STEP + 1, i0:i0 + w // STEP + 1][::-1])).resize(size, Image.BICUBIC))
    gy, gx = np.gradient(land.h, STEP)
    up, steep, wild = part(land.h) - land.sea, part(np.hypot(gx, gy)), part(land.wild)
    speck = np.asarray(Image.fromarray(np.uint8(np.random.default_rng(5).random((size[1] // 6 + 1, size[0] // 6 + 1)) * 255)).resize(size, Image.BICUBIC)) / 255 - .5
    rgb = np.asarray(im).astype(np.float32)
    for colour, mask in (((166, 140, 110), (steep - .85 + speck * .5) * 5), ((226, 205, 165), 3 - up * 1.1 + speck * 1.6), ((196, 170, 130), .9 - up * 1.6)):
        m = (np.clip(mask, 0, 1) * np.clip((wild - 4) / 5, 0, 1))[..., None]
        rgb = rgb * (1 - m) + np.array(colour, np.float32) * (1 + speck[..., None] * .1) * m
    return Image.fromarray(np.uint8(np.clip(rgb, 0, 255)))


def coast(land, path, size=1536):
    """Low-resolution map for the land around the campus."""
    w, h = [(n - 1) * STEP for n in land.h.shape[::-1]]
    im = Image.new('RGB', (size, round(size * h / w)), '#7f9148')
    cover(im, land, land.x0, land.y0, w, h).filter(ImageFilter.GaussianBlur(.6)).save(path, quality=88)
    return path


def picture(name, path):
    m = bpy.data.materials.new(name); m.use_nodes = True
    t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(str(Path(path).resolve()))
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .95
    m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m


def mesh(land, inner, outer):
    ny, nx = land.h.shape
    cx, cy, cw, ch = land.core
    index, verts, faces, slots = {}, [], [], []

    def vert(i, j):
        if (i, j) not in index:
            index[i, j] = len(verts); verts.append((land.x0 + i * STEP, land.y0 + j * STEP, float(land.h[j, i])))
        return index[i, j]
    for j in range(ny - 1):
        for i in range(nx - 1):
            if land.h[j:j + 2, i:i + 2].max() < land.sea - DEEP + .3: continue
            faces.append((vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1)))
            x, y = land.x0 + (i + .5) * STEP, land.y0 + (j + .5) * STEP
            slots.append(0 if cx < x < cx + cw and cy < y < cy + ch else 1)
    me = bpy.data.meshes.new('campus-ground'); me.from_pydata(verts, [], faces)
    me.materials.append(picture('campus-map', inner)); me.materials.append(picture('coast-map', outer))
    me.polygons.foreach_set('material_index', slots)
    layer, boxes = me.uv_layers.new(name='UVMap').data, (land.core, (land.x0, land.y0, (nx - 1) * STEP, (ny - 1) * STEP))
    for p, s in zip(me.polygons, slots):
        x0, y0, w, h = boxes[s]
        for loop in p.loop_indices:
            x, y, _ = verts[me.loops[loop].vertex_index]; layer[loop].uv = (x - x0) / w, (y - y0) / h
    me.shade_smooth()
    bpy.context.collection.objects.link(bpy.data.objects.new('campus-ground', me))
