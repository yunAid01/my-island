"""blender -b -t 4 -noaudio -P tools/atelier/monster.py -- [editable .blend path]"""
import base64
import json
import math
import struct
import sys
import zlib
from pathlib import Path

import bpy
import bmesh

# Stations in game space. Height, half-width, rear and breast or chin,
# then optional lateral offset. The left and right cheek planes are broad
# enough for an inset pair of animated eyes at any camera angle.
bpy.ops.wm.read_factory_settings(use_empty=True)
library = {}


def form(name, rings, power=1, sides=10, smooth=True):
    if name in ('plume', 'shield', 'claw'):
        sides = 6
    verts, faces = [], []
    def profile(value):
        return math.copysign(abs(value)**power, value)
    for i, (y, w, rear, front, *offset) in enumerate(rings):
        for j in range(sides):
            a = j * math.tau / sides
            x = w * profile(math.sin(a)) + (offset[0] if offset else 0)
            z = rear + (front - rear) * (.5 + .5 * profile(math.cos(a)))
            verts.append((x, -z, y))
            if i:
                prev = j + (i-1)*sides
                nxt = (j+1) % sides + (i-1)*sides
                faces.append((prev, nxt, nxt+sides, prev+sides))
    faces.extend([tuple(reversed(range(sides))), tuple(range(len(verts)-sides, len(verts)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if smooth:
        mod = obj.modifiers.new('Sculpted transitions', 'SUBSURF')
        mod.levels = mod.render_levels = 1
        mod.subdivision_type = 'CATMULL_CLARK'
    bpy.context.view_layer.update()
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    result = evaluated.to_mesh()
    result.calc_loop_triangles()
    points = [(v.co.x, v.co.z, -v.co.y) for v in result.vertices]
    bounds = [(min(axis),max(axis)) for axis in zip(*points)]
    data = bytearray(struct.pack('<H',len(points)))
    for point in points:
        data.extend(round(254*(f-lo)/(hi-lo)) for f,(lo,hi) in zip(point,bounds))
    for tri in result.loop_triangles:
        data.extend(struct.pack('<3H',*tri.vertices))
    library[name] = base64.b64encode(zlib.compress(data,9)).decode('ascii')
    evaluated.to_mesh_clear()
    index = len(library)-1
    obj.location = ((index%5)*3, (index//5)*3, 0)
    print(name, len(points), 'vertices')


# Distinct centres of mass for each chief, independent of the trim.
form('cinder',[(-1,.34,-.45,.37),(-.83,.76,-.74,.75),(-.38,.98,-.8,1),
               (.12,.88,-.84,.93),(.49,1,-1,.77),(.8,.7,-.48,.62),(1,.4,-.14,.4)],.79)
form('zephyr',[(-1,.46,-.65,.39),(-.69,.97,-.98,.64),(-.36,1,-.83,.87),
               (.07,.94,-.58,1),(.55,.61,-.47,.95),(1,.44,.03,.81)])
form('aurora',[(-1,.34,-.73,.29),(-.6,.85,-.88,.85),(-.13,.74,-.94,.96),
               (.19,1,-1,1),(.52,.88,-.69,.84),(.89,.67,-.22,.83),(1,.39,-.11,.67)])
form('lily',[(-1,.59,-.61,.42),(-.64,.93,-.94,.86),(-.36,1,-1,.6),
             (.13,.69,-.67,1),(.55,.74,-.52,.86),(1,.52,-.4,.66)])
form('reef',[(-1,.14,-.33,.56),(-.64,.77,-.7,.93),(-.1,1,-.94,1),
             (.22,.98,-1,.98),(.72,.78,-.44,.77),(1,.16,-.14,.53)])
form('scarab',[(-1,.51,-.8,.13),(-.87,.78,-.87,.71),(-.54,1,-.71,.89),
               (.07,.78,-1,1),(.47,.96,-.86,.98),(.79,.57,-.61,.79),(1,.4,-.41,.71)],.76)
form('hazel',[(-1,.28,-.7,.05),(-.77,.78,-.91,.53),(-.39,1,-1,.92),
              (.08,.84,-.74,1),(.39,.59,-.52,.88),(1,.36,-.41,.87)])
form('eclipse',[(-1,.54,-.49,.59),(-.62,.97,-.89,.83),(-.07,1,-1,.89),
                (.38,.83,-.58,1),(.8,.66,-.25,.92),(1,.31,-.07,.58)])
form('meadow',[(-1,.48,-.73,.21),(-.82,.88,-.95,.48),(-.53,.91,-1,.89),
               (.08,1,-.91,1),(.51,.67,-.66,.86),(1,.43,-.47,.74)])

# Separate skull, cheek, shoulder, brow, carapace and foot moulds.
form('drake',[(-1,.61,-.55,.55),(-.8,.96,-.83,.88),(-.56,.97,-1,1),
              (-.12,1,-.93,.9),(.53,.91,-.76,.86),(.94,.64,-.52,.61),(1,.08,-.25,.14)],.68,12)
form('cheeks',[(-1,.36,-.42,.44),(-.81,.84,-.74,.83),(-.43,1,-.84,1),
               (.05,.88,-1,.93),(.45,.89,-.89,.86),(.82,.62,-.65,.61),(1,.13,-.31,.25)],.76,12)
form('helm',[(-1,.71,-.64,.75),(-.79,.88,-.93,.87),(.08,1,-1,1),(.45,.92,-.96,1),
             (.71,.87,-.81,.67),(.96,.62,-.64,.54),(1,.23,-.18,.21)],.4,8)
form('rock',[(-1,.56,-.54,.58,.18),(-.59,1,-.89,.88),(.27,.84,-1,1,-.18),
             (.75,.69,-.81,.82,.03),(1,.37,-.47,.31,-.19)],.61,7,False)
form('crystal',[(-1,.42,-.4,.4),(-.54,1,-1,.96),(.54,.79,-.72,.91,.08),
                (1,.032,-.02,.02,.19)],.82,6,False)
form('plume',[(-1,.08,-.16,.16),(-.62,.75,-.71,.77),(-.14,1,-.81,.88),
              (.28,.95,-1,.76,.12),(.75,.53,-.35,.99,.33),(1,.01,.28,.41,.65)])
form('claw',[(-1,.81,-.86,.85),(-.85,1,-1,.99),(-.48,1,-.94,1),
             (.11,.85,-.98,.73),(.79,.68,-.83,.21),(1,.32,-.69,.11)],.62)
form('shield',[(-1,.12,.1,.6),(-.72,.59,-.45,.77),(.04,.91,-.96,1),
               (.43,1,-1,.81),(.87,.82,-.83,.29),(1,.32,-.36,.2)],.69)
out=Path(__file__).resolve().parents[2]/'src/render/monster-data.ts'
out.write_text('// Blender · tools/atelier/monster.py\nexport const moulds='+json.dumps(library,indent=1)+' as const\n',encoding='utf8')
if '--' in sys.argv and len(sys.argv)>sys.argv.index('--')+1:
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1])
