"""blender -b -t 3 -noaudio -P tools/atelier/fauna.py"""

import base64
import math
from pathlib import Path

import bmesh
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
collection = bpy.context.scene.collection
output = Path(__file__).resolve().parents[2] / 'src/render/fauna-data.ts'
library = {}


def sculpt(name, axis, stations, sides=10):
    # Each ring controls its own centre of curvature. Keep the planes of
    # the shoulders independent of the ridge along the back or leading edge.
    verts, faces = [], []
    for i, (level, width, lo, hi) in enumerate(stations):
        for j in range(sides):
            theta = j * math.tau / sides
            u = width * math.cos(theta)
            v = (lo + hi + (hi-lo)*math.sin(theta))/2
            if axis == 'y':
                x, y, z = u, level, v
                if name == 'rabbitCheeks':
                    # A little fullness under each cheek, below the eye line.
                    z += .14 * math.sin(theta) * abs(u) * max(0, 1-abs(y+.25)*1.6)
                if name == 'lop' and v > 0:
                    z -= .21 * max(0, math.sin(theta))**5
            elif axis == 'z':
                x, y, z = u, v, level
            else:
                # Carpal bend and a slight washout towards the wing tips.
                x, y, z = level, u+.19*(1-level**2)+.11*v*level, v
            verts.append((x, -z, y))
            if i:
                a = i*sides+j
                b = i*sides+(j+1)%sides
                faces.append((a-sides, b-sides, b, a))
    faces.append(tuple(reversed(range(sides))))
    faces.append(tuple(range(len(verts)-sides, len(verts))))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    modifier = obj.modifiers.new('Soft contours', 'SUBSURF')
    modifier.levels = modifier.render_levels = 1
    modifier.subdivision_type = 'CATMULL_CLARK'
    bpy.context.view_layer.update()
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    surface = evaluated.to_mesh()
    surface.calc_loop_triangles()
    coords = [(v.co.x, v.co.z, -v.co.y) for v in surface.vertices]
    bounds = [(min(v), max(v)) for v in zip(*coords)]
    # Separate per-axis scale is applied by each wildlife instance.
    pos = bytes(round(254*(x-lo)/(hi-lo)) for point in coords
                for x, (lo, hi) in zip(point, bounds))
    for side in (('Right', 'Left') if axis == 'x' else ('',)):
        data = bytearray(pos)
        left = side == 'Left'
        if left:
            data[::3] = bytes(254-x for x in data[::3])
        for face in surface.loop_triangles:
            a, b, c = face.vertices
            data.extend((a, c, b) if left else (a, b, c))
        packed = bytes([len(coords)]) + data
        library[name+side] = base64.b64encode(packed).decode('ascii')
    print(name, len(coords), 'vertices', len(surface.loop_triangles), 'triangles')
    evaluated.to_mesh_clear()


sculpt('hare', 'y', [
    (-1, .42, -.64, .28), (-.78, .92, -.96, .68), (-.31, 1.06, -1.06, .93),
    (.24, .89, -.9, 1), (.79, .61, -.33, .88), (1, .36, .06, .63)])
sculpt('rabbitCheeks', 'y', [
    (-1, .29, -.21, .52), (-.77, .83, -.75, .91), (-.35, 1.12, -1, 1.05),
    (.22, .98, -1.06, .97), (.79, .71, -.74, .62), (1, .26, -.32, .18)])
sculpt('lop', 'y', [
    (-1, .39, -.38, .28), (-.54, .76, -.61, .89), (.09, 1.08, -.73, 1),
    (.69, .86, -.98, .34), (1, .25, -.9, -.44)])
sculpt('haunch', 'y', [
    (-1, .37, -.57, .54), (-.61, .99, -1, .77), (-.03, 1, -.98, 1),
    (.71, .73, -.65, .83), (1, .29, -.3, .57)], 8)
sculpt('paw', 'z', [
    (-1, .25, -.59, .35), (-.55, .79, -.97, 1), (.09, .93, -1, .97),
    (.69, 1, -.96, .78), (1, .43, -.61, .38)], 8)
sculpt('muzzle', 'y', [
    (-1, .31, -.25, .25), (-.62, .86, -.84, .92), (.11, 1.08, -1, 1),
    (.67, .79, -.84, .7), (1, .25, -.42, .1)], 8)
sculpt('finch', 'z', [
    (-1, .22, .04, .59), (-.53, .69, -.58, .88), (-.02, 1, -.98, .99),
    (.47, 1, -1.02, .94), (.85, .68, -.77, .56), (1, .23, -.37, .18)])
sculpt('chick', 'y', [
    (-1, .3, -.54, .29), (-.68, .83, -.92, .77), (-.18, 1.04, -1, 1.01),
    (.38, .93, -.91, .94), (.84, .62, -.7, .53), (1, .19, -.44, -.08)])
sculpt('primary', 'x', [
    (-1, .49, -.38, .44), (-.69, 1, -.76, .9), (-.26, .91, -.97, 1),
    (.26, .61, -1, .83), (.79, .38, -.94, .12), (1, .12, -.89, -.54)])
sculpt('plume', 'z', [
    (-1, .25, -.46, .12), (-.77, .91, -.78, .53), (-.06, 1, -.81, 1),
    (.73, .53, -.58, 1), (1, .32, -.11, .66)], 8)
sculpt('bill', 'z', [
    (-1, .66, -.59, .51), (-.53, 1, -.71, .95), (.16, .86, -.71, .76),
    (.76, .45, -.86, .21), (1, .11, -.99, -.56)], 8)

output.write_text('// Generated in Blender by tools/atelier/fauna.py\nexport const faunaData={\n' +
                  ''.join(f" {k}:'{v}',\n" for k, v in library.items()) + '}\n',
                  encoding='utf-8', newline='\n')
