"""Run in Blender 4.5 background mode to bake the lightweight crossing meshes."""
import bpy, math, json
from pathlib import Path
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
pieces={}
def model(name,colors):
    global verts,faces,inks
    verts,faces,inks=[],[],[]
    pieces[name]=(colors,verts,faces,inks)

# Creased relief with independent front and reverse facets, like folded enamel.
def fold(loop,peak,ink=0,angle=0,depth=.085):
    off=len(verts)
    cx,cy,cz=peak
    co,si=math.cos(angle),math.sin(angle)
    points=[(cx,cy,cz),(cx,cy,min(p[2] for p in loop)-depth)]+loop
    verts.extend((co*x-si*y,si*x+co*y,z) for x,y,z in points)
    for i in range(len(loop)):
        a,b=off+2+i,off+2+(i+1)%len(loop)
        faces.extend([(off,a,b),(off+1,b,a)])
        inks.extend([ink+i%2,ink+2])

def blade(x,y,w,l,ink,angle=0,z=0,tip=0):
    fold([(x-w,y,z),(x,y-l,z),(x+w,y,z),(x,y+l,z+tip)],(x,y,z+.17),ink,angle)

model('squirrel',[0xde4317,0xff9526,0xac2d13,0xffb636,0xffd37a,0xc0461e])
for side in [-1,1]:
    for i in [1,2]:
        blade(0,.46 if i==1 else .34,.245 if i==1 else .18,.5 if i==1 else .39,0,side*i*.81,0,.15)
blade(0,.48,.26,.66,0,0,.04,.24)
blade(0,-.26,.049,.49,3,-.17,.06)
model('ice',[0x6abaff,0xe6ffff,0x427bce,0xbfffea,0xffffff,0x99b8ff])
for i in range(6):
    a=math.tau*i/6
    blade(0,.49,.127,.54,0,a)
    fold([(-.31,.78,0),(0,.32,0),(.31,.78,0),(0,.57,0)],(0,.49,.14),3,a)
blade(0,0,.26,.26,3,0,.12)
model('sky',[0xfff4d3,0xffffff,0x95cedb,0xf06b66,0xffbc66,0xac4862])
for s in [-1,1]:
    fold([(-.62,0,0),(-.97,s*.85,.32),(.51,s*.21,.05),(.61,0,0)],(-.08,s*.216,.31),0)
    fold([(-.7,0,.06),(-.89,s*.27,.11),(.34,0,.3)],(-.38,s*.084,.28),3)
blade(.1,0,.97,.1,0,0,.13)
model('amazon',[0x00c7cd,0x3674de,0x144973,0xffad35,0xffec93,0xb84d26])
for s in [-1,1]:
    fold([(0,0,0),(s*.91,.09,.29),(s*1.04,.74,.49),(s*.6,.84,.53)],(s*.59,.39,.52),0)
    fold([(0,.04,0),(s*.75,.07,.29),(s*.68,-.47,.33),(s*.36,-.7,.17)],(s*.4,-.28,.46),0)
    blade(s*.7,.55,.145,.17,3,0,.5)
    blade(s*.45,-.29,.13,.1,3,0,.4)
blade(0,0,.087,.53,3)
model('lava',[0xda311b,0xff792a,0xa62823,0xffb72e,0xfff593,0xff6215])
fold([(-.5,-.25,0),(-.24,-.73,0),(.15,-.84,.12),(.53,-.21,0),(.11,.62,.08),(-.29,1.2,0),(-.12,.29,.1)],(0,-.15,.37))
blade(.04,-.21,.23,.59,3,-.19,.29)
model('moon',[0xffbf47,0xfff5a4,0xe97831,0xfffceb,0xffffff,0xffd458])
fold([(math.cos(a)*r,math.sin(a)*r,0) for a,r in [(i*math.pi/5+math.pi/2,1 if i%2==0 else .44) for i in range(10)]],(0,0,.38))
blade(0,0,.15,.31,3,0,.34)
model('desert',[0xbf7123,0xffdc66,0x934415,0x11a5a4,0x77eee5,0x075b75])
for s in [-1,1]:
    for i in range(3):
        y=.42-i*.27
        fold([(s*.13,y-.22,0),(s*(.66-i*.14),y-.15,.13),(s*(1.15-i*.15),y+.36,.22),(s*.15,y+.08,0)],(s*.48,y+.04,.26),0)
blade(0,-.04,.38,.8,0)
blade(0,-.02,.27,.54,3,0,.13)
model('deep',[0x3ea1da,0x8ef7ef,0x235388,0xff9055,0xffe875,0xe25b64,0x113855,0x202741,0x011520])
fold([(-1.12,0,0),(-.36,-.54,0),(.81,0,0),(-.11,.66,0)],(-.28,0,.39))
fold([(.47,0,0),(1.09,-.62,.15),(.92,0,.05),(1.11,.64,.16)],(.82,0,.22),3)
blade(-.2,.42,.25,.58,3,-.32)
blade(-.12,-.34,.21,.49,3,.44)
blade(-.18,0,.15,.46,3,0,.28)
for s in [-1,1]:
    blade(-.69,.06,.091,.093,6,0,.23 if s>0 else -.135)

# Bake from the evaluated Blender meshes, retaining per-face ink assignments.
models={}
for idx,(name,(colors,coords,tris,inks)) in enumerate(pieces.items()):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(coords,[],tris)
    assert not mesh.validate() and len(mesh.polygons)==len(inks)
    for color in colors:
        mat=bpy.data.materials.new(hex(color))
        mat.diffuse_color=tuple((((color>>shift)&255)/255)**2.2 for shift in (16,8,0))+(1,)
        mesh.materials.append(mat)
    for poly,ink in zip(mesh.polygons,inks):
        poly.material_index=ink
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location=((idx%4-1.5)*2.85,(.5-idx//4)*2.7,0)
    bpy.context.view_layer.update()
    actual=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    assert all(p.area>1e-6 for p in actual.polygons)
    models[name]=[colors,[round(v*1000) for p in actual.vertices for v in p.co],
                  [v for p in actual.polygons for v in (*p.vertices,p.material_index)]]
    print(name,len(actual.vertices),len(actual.polygons))
path=root/'src/render/atlas/route-charms.ts'
with path.open('w',encoding='utf8',newline='\n') as f:
    f.write('// Generated from the Blender meshes in tools/voyage-charms.py. Coordinates in thousandths.\n')
    f.write('export const charms={\n')
    for name,data in models.items():
        f.write(' '+name+':'+json.dumps(data,separators=(',',':'))+',\n')
    f.write('} satisfies Record<string,[number[],number[],number[]]>\n')
if '--proof' in __import__('sys').argv:
    bpy.ops.wm.save_as_mainfile(filepath=str(root.parent/'work/charms.blend'))
