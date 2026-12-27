"""Original campus hall hero, inspired by supplied public exterior photo.
Blender coordinates use local x, y-depth, z-up; export authored geometry only.
This is a compressed fictional game building, no measured real floor plan.
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT=Path(sys.argv[sys.argv.index('--')+1])
PALE=0xf1eae5; STONE=0xe2dad7; BRIGHT=0xf7f0eb; SHADE=0xc8c9c1
GLASS=0x6c9da5; GLASS2=0x8fb6b8; DARK=0x49666a; ROOF=0x4c555b
groups={}
def paint(rgb):
    m=bpy.data.materials.new('Campus %06X'%rgb)
    m['srgb']=rgb
    m.diffuse_color=tuple((v/255/12.92 if v/255<.04045 else ((v/255+.055)/1.055)**2.4) for v in ((rgb>>16)&255,(rgb>>8)&255,rgb&255))+(1,)
    return m
def add(rgb,verts,faces,bevel=False):
    key=(rgb,bevel);vv,ff=groups.setdefault(key,([],[]));n=len(vv)
    vv.extend(verts);ff.extend([tuple(n+i for i in f) for f in faces])
def box(rgb,x,y,z,w,d,h,bev=False):
    v=[(x+a*w/2,y+b*d/2,z+c*h/2) for c in (-1,1) for b in (-1,1) for a in (-1,1)]
    add(rgb,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],bev)
def prism(rgb,x,y,w,d,bottom,top,r=.26,steps=4):
    ring=[]
    # True rounded outer massing; no giant cube with painted-on windows.
    for sx,sy,a in [(1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,3*pi/2)]:
        for i in range(steps+1):
            angle=a+i*pi/(2*steps);ring.append((x+sx*(w/2-r)+cos(angle)*r,y+sy*(d/2-r)+sin(angle)*r))
    n=len(ring);v=[(p[0],p[1],z) for z in (bottom,top) for p in ring]
    add(rgb,v,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
def poly_rings(rgb,center,rings,segments=12):
    cx,cy=center
    v=[(cx+r*cos(2*pi*i/segments+pi/segments),cy+r*sin(2*pi*i/segments+pi/segments),z) for r,z in rings for i in range(segments)]
    n=segments;L=len(rings)
    f=[tuple(reversed(range(n))),tuple(range((L-1)*n,L*n))]
    f += [(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(L-1) for i in range(n)]
    add(rgb,v,f)
# Stone podium with horizontal courses and hard-supported base.
prism(SHADE,0,0,35,15,-.28,.0,.55)
prism(STONE,0,0,35.15,15.08,-.12,.11,.53)
# Recessed gallery behind free-standing tall columns. Front = negative Blender y.
box(SHADE,0,.6,1.65,27.9,10.9,3.3,True)
for j in range(17):
    x=(j-8)*1.64
    box(DARK,x,-5.11,1.72,1.39,.10,2.76)
    box(GLASS if j%3 else GLASS2,x,-5.18,1.72,1.18,.035,2.52)
    box(STONE,x,-5.22,.36,1.4,.12,.20)
    box(PALE,x,-5.14,1.72,.09,.17,2.80)
for j in range(9):
    x=(j-4)*3.18
    box(STONE,x,-6.97,.13,.64,.65,.26,True)
    box(BRIGHT,x,-6.97,1.64,.53,.53,3.0,True)
    box(PALE,x,-6.97,3.12,.61,.63,.13,True)
box(STONE,0,-6.55,3.21,28.8,1.87,.32,True)
box(BRIGHT,0,-6.55,3.38,28.9,1.92,.15,True)
# Upper facade is structural: actual vertical recessed window bays and
# horizontal masonry spandrels, not coloured squares on a flat solid wall.
box(STONE,0,0,6.2,28.5,12.7,5.65,True)
for sy in (-1,1):
    front=sy*7.12; back=sy*6.86
    for floor in range(3):
        y=4.33+floor*1.78
        # Lower two long bands, upper wings stop at the forward clock drum.
        for px,width in ([(0,28.5)] if floor<2 or sy==1 else [(-9.35,9.8),(9.35,9.8)]):
            box(PALE,px,sy*7.01,y-.70,width,.33,.40,True)
            box(BRIGHT,px,sy*7.12,y+.71,width+.06,.22,.12,True)
        for j in range(23):
            x=(j-11)*1.19
            if floor==2 and sy==-1 and abs(x)<4.65:continue
            box(DARK,x,back,y,.85,.10,1.33)
            box(GLASS2 if (j+2*floor)%6==0 else GLASS,x,back+sy*.065,y,.71,.035,1.20)
            box(0xb4cecc,x,back+sy*.089,y+.37,.70,.02,.065)
            box(PALE,x+.02,back+sy*.12,y,.047,.10,1.20)
            box(STONE,x,front-sy*.045,y-.68,.94,.24,.085,True)
            box(PALE,x+.595,sy*6.99,y,.395,.28,1.45,True)
    for px,width in ([(0,28.9)] if sy==1 else [(-9.35,9.8),(9.35,9.8)]):
        box(BRIGHT,px,sy*7.08,9.02,width,.38,.35,True)
# Rounded stone end towers, higher and distinct from the central wings.
for side in (-1,1):
    x=side*15.25
    prism(PALE,x,0,4.35,15.1,0,9.78,1.02,6)
    prism(STONE,x,0,4.47,15.2,9.65,9.91,1.03,6)
    prism(BRIGHT,x,0,4.51,15.22,9.89,10.06,1.05,6)
    for j in range(4):
        y=1.67+j*2.00
        for px in (x+side*.12,):
            box(DARK,px,-7.55,y,.39,.10,1.27)
            box(GLASS,px,-7.62,y,.29,.036,1.16)
            box(BRIGHT,px,-7.66,y-.66,.51,.13,.08,True)
        box(SHADE,x,-7.52,y+.89,3.13,.018,.065)
# Side/back wings still have fully modeled repeating recessed fenestration.
for side in (-1,1):
    for j in range(6):
        z=(j-2.5)*2.06
        for i in range(4):
            y=1.68+i*1.88; x=side*17.43
            box(DARK,x,z,y,.10,.93,1.14)
            box(GLASS,x+side*.064,z,y,.038,.78,1.01)
            box(BRIGHT,x+side*.08,z,y-.60,.19,1.08,.13)
# Actual parapet and set-back roof. Large drum is prominent and faceted.
prism(STONE,0,0,28.9,14.4,9.28,9.58,.27)
prism(0xaeb3ad,0,0,27.8,13.6,9.56,9.68,.25)
poly_rings(PALE,(0,-2.65),[(4.15,7.66),(4.15,12.2)],12)
poly_rings(BRIGHT,(0,-2.65),[(4.28,12.1),(4.28,12.28)],12)
poly_rings(ROOF,(0,-2.65),[(4.73,12.27),(4.55,12.45),(1.38,13.47),(1.08,13.58)],12)
poly_rings(SHADE,(0,-2.65),[(4.7,12.23),(4.7,12.30)],12)
# Readable drum glazing on planar sides. All native geometry, no photo texture.
for i in range(12):
    a=i*pi/6;x=4.08*cos(a);y=-2.65+4.08*sin(a)
    t=(-sin(a),cos(a))
    for dx in (-.43,.43):
        cx=x+dx*t[0];cy=y+dx*t[1];w=.45;dd=.10
        vs=[(cx+t[0]*u*w/2+cos(a)*v*dd/2,cy+t[1]*u*w/2+sin(a)*v*dd/2,10.21+h*.77) for h in (-1,1) for v in (-1,1) for u in (-1,1)]
        add(GLASS if i%3 else GLASS2,vs,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])
# The clock is separately built in the runtime from this exact authored drum.
for (rgb,bevel),(verts,faces) in groups.items():
    mesh=bpy.data.meshes.new('Hall material %06X'%rgb);mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new('Hero hall %06X'%rgb,mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(paint(rgb))
    if bevel:
        mod=ob.modifiers.new('Cut limestone bevel','BEVEL');mod.width=.035;mod.segments=1;mod.limit_method='ANGLE'
        wn=ob.modifiers.new('Weighted normals','WEIGHTED_NORMAL');wn.keep_sharp=True
if len(sys.argv)>sys.argv.index('--')+2:
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+2])
import struct
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from pack import pack
bpy.context.view_layer.update()
graph=bpy.context.evaluated_depsgraph_get()
verts={};ix=[];colors={}
for obj in bpy.context.collection.objects:
    ev=obj.evaluated_get(graph);geo=ev.to_mesh();geo.calc_loop_triangles()
    rgb=obj.data.materials[0]['srgb'];slot=colors.setdefault(rgb,len(colors))
    points=[tuple(round(v*1024) for v in (p.co.x,p.co.z,-p.co.y)) for p in geo.vertices]
    normals=geo.corner_normals
    for tri in geo.loop_triangles:
        if tri.area<1e-9 or len({points[v] for v in tri.vertices})<3:continue
        for j in tri.loops:
            n=normals[j].vector
            key=(*points[geo.loops[j].vertex_index],*(round(v*127) for v in (n.x,n.z,-n.y)),slot)
            ix.append(verts.setdefault(key,len(verts)))
    ev.to_mesh_clear()
assert len(verts)<65536,(len(verts),len(ix)/3)
raw=struct.pack('<HIB',len(verts),len(ix),len(colors))+b''.join(c.to_bytes(3,'big') for c in colors)
raw+=b''.join(struct.pack('<hhhbbbB',*key) for key in verts)+struct.pack('<%dH'%len(ix),*ix)
encoded=pack(raw)
OUT.write_text('// Original Blender hero hall, generated by tools/atelier/campus/hall.py.\nexport const campusHallData='+repr(encoded)+'\n')
print('CAMPUS HERO:',len(verts),'vertices',len(ix)//3,'triangles',len(encoded),'packed characters')
