"""Original garden roof prototype. Blender 5.3+, local GLB only.
Run: blender -b --python tools/atelier/park-roof-glb.py -- OUTPUT.glb
Roof sits above the existing posts, with the exact legacy 4.76-radius footprint.
"""
import bpy, math, sys
from mathutils import Vector
from math import pi, sin, cos
bpy.ops.wm.read_factory_settings(use_empty=True)

def color(hexcode):
    values=[(hexcode>>i&255)/255 for i in (16,8,0)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in values)+(1,)

def material(name,hexcode,rough=.62,metal=0):
    m=bpy.data.materials.new(name); m.diffuse_color=color(hexcode); m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=color(hexcode);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    return m
teal=material('Glazed enamel deep',0x25666d,.43,.05)
light=material('Glazed enamel sea glass',0x4c9996,.45,.04)
mid=material('Glazed enamel blue jade',0x337f83,.47,.05)
cream=material('Ivory ceramic',0xf0d5a4,.65)
gold=material('Brushed warm brass',0xcaa45d,.34,.26)
wood=material('Carved pale cedar',0xbf915e,.77)

def mesh(name,verts,faces,mats,slots=None,smooth=False):
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    obj=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(obj)
    for mat in mats:m.materials.append(mat)
    for i,p in enumerate(m.polygons):
        p.material_index=slots[i] if slots else 0;p.use_smooth=smooth
    return obj
# Continuous glazed shell: subtly scalloped sixteen folds, smooth curved hip
# and thick underside. The final footprint never exceeds the original eaves.
profile=[(4.69,3.40),(4.48,3.44),(4.10,3.51),(3.70,3.64),(3.23,3.86),(2.75,4.15),(2.20,4.45),(1.63,4.75),(1.02,5.02),(.43,5.19),(.10,5.22)]
N=64

def point(r,h,a,offset=0):
    fold=1-.014*(1-cos(16*a))
    return (r*fold*cos(a),r*fold*sin(a),h+.035*cos(16*a)*min(1,r)+offset)
verts=[]; faces=[]; slots=[]
L=len(profile)
for side in (0,1):
    for r,h in profile:
        for j in range(N):verts.append(point(r,h,j*2*pi/N,-.13*side))
for s in (0,1):
    for k in range(L-1):
        for j in range(N):
            i=s*N*L+k*N+j;n=s*N*L+k*N+((j+1)%N)
            faces.append((i,n,n+N,i+N) if s==0 else (i+N,n+N,n,i))
            slots.append((j//4+k//2)%3 if s==0 else 3)
for j in range(N):
    n=(j+1)%N;faces.append((j,N*L+j,N*L+n,n));slots.append(4)
    i=(L-1)*N+j;ni=(L-1)*N+n
    faces.append((i,ni,N*L+ni,N*L+i));slots.append(4)
mesh('Curved sixteen-fold enamel roof',verts,faces,[teal,mid,light,wood,gold],slots,True)

# Tiny raised glazed tile seams and a soft brass eave with clean tangent tubes.
def tube(name,points,radius,mat,closed=False,sides=6):
    vv=[];ff=[];nn=len(points)
    for i,p in enumerate(points):
        prev=Vector(points[(i-1)%nn] if closed or i else points[0]);nxt=Vector(points[(i+1)%nn] if closed or i<nn-1 else points[-1]);v=Vector(p)
        tangent=(nxt-prev).normalized();a=tangent.cross(Vector((0,0,1)))
        if a.length<.01:a=tangent.cross(Vector((1,0,0)))
        a.normalize();b=tangent.cross(a).normalized()
        for j in range(sides):vv.append(tuple(v+radius*(cos(j*2*pi/sides)*a+sin(j*2*pi/sides)*b)))
    for i in range(nn if closed else nn-1):
        for j in range(sides):ff.append((i*sides+j,i*sides+(j+1)%sides,((i+1)%nn)*sides+(j+1)%sides,((i+1)%nn)*sides+j))
    if not closed:ff.extend([tuple(reversed(range(sides))),tuple((nn-1)*sides+j for j in range(sides))])
    return mesh(name,vv,ff,[mat],smooth=True)
for j,(r,h) in enumerate(profile):
    if j in (0,2,4,6,8):
        tube('Rounded eave' if j==0 else 'Ceramic stepped lip',[point(r,h,a*2*pi/N,.016) for a in range(N)],.042 if j==0 else .018,gold if j==0 else mid,True,6)
for j in range(16):
    a=j*pi/8;tube('Raised standing seam',[point(r,h,a,.029) for r,h in profile],.029,gold if j%2==0 else light,False,6)

# The existing columns reach 3.43. Cedar ties connect them to the underside,
# without adding any obstruction at the player's height.
def beam(name,loc,dim,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);ob=bpy.context.object;ob.name=name;ob.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);ob.data.materials.append(mat)
    mod=ob.modifiers.new('Rounded edges','BEVEL');mod.width=.035;mod.segments=2
    mod=ob.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return ob
for side in (-1,1):
    beam('Structural cross tie',(0,side*2.5,3.42),(5.55,.25,.30),wood)
    beam('Structural cross tie',(side*2.6,0,3.42),(.25,5.20,.30),wood)
# Decorative ivory cap and brass bud-shaped finial.
for r,h,depth,mat in [(0.48,5.18,.14,cream),(.30,5.32,.17,gold)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=depth,location=(0,0,h));ob=bpy.context.object;ob.data.materials.append(mat)
    mod=ob.modifiers.new('Soft cap','BEVEL');mod.width=.025;mod.segments=2
    ob.modifiers.new('Weighted highlights','WEIGHTED_NORMAL')
bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=1,location=(0,0,5.55));ob=bpy.context.object;ob.scale=(.22,.22,.28);ob.data.materials.append(gold)
for p in ob.data.polygons:p.use_smooth=True
out=sys.argv[sys.argv.index('--')+1]
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_apply=True,export_yup=True,export_materials='EXPORT',export_animations=False)