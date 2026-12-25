"""Editable Blender objects in the game's right handed, Y-up design space."""
import math
from contextlib import contextmanager
import bpy
import bmesh
from mathutils import Matrix, Vector, Euler

# Export applies the inverse once. +Z faces the camera, +Y is vertical.
basis = Matrix.Rotation(math.pi/2, 4, 'X')
_stack = [Matrix.Identity(4)]
_materials = {}
collection = None
# When set, every face is smooth and only edges sharper than this stay crisp.
crease = None

def frame(offset, rot):
    return Matrix.Translation(Vector(offset)) @ Euler(rot, 'XYZ').to_matrix().to_4x4()

@contextmanager
def move(offset=(0,0,0), rot=(0,0,0)):
    _stack.append(_stack[-1] @ frame(offset,rot))
    try:
        yield
    finally:
        _stack.pop()

def paint(c):
    if c not in _materials:
        m = bpy.data.materials.new('Enamel · %06X'%c)
        rgb = [((c>>i)&255)/255 for i in (16,8,0)]
        m.diffuse_color = [s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4 for s in rgb]+[1.]
        m['srgb'] = c
        m.use_nodes = True
        shader = m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = m.diffuse_color
        shader.inputs['Roughness'].default_value = .67
        _materials[c] = m
    return _materials[c]

def mesh(name,color,verts,faces,center=(0,0,0),rot=(0,0,0),smooth=False,bevel=0.):
    data = bpy.data.meshes.new(name)
    data.from_pydata([tuple(v) for v in verts],[],[tuple(f) for f in faces])
    bm = bmesh.new()
    bm.from_mesh(data)
    if all(e.is_manifold for e in bm.edges):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(data)
    bm.free()
    for p in data.polygons:
        p.use_smooth = smooth or crease is not None
    if crease is not None:
        data.set_sharp_from_angle(angle=crease)
    data.materials.append(paint(color))
    obj = bpy.data.objects.new(name,data)
    (collection or bpy.context.collection).objects.link(obj)
    obj.matrix_world = basis @ _stack[-1] @ frame(center,rot)
    if bevel>0:
        mod = obj.modifiers.new('Eased edge','BEVEL')
        mod.width = bevel
        mod.segments = 1
        mod.limit_method='ANGLE'
        mod.angle_limit=.51
        mod.use_clamp_overlap=True
        mod.harden_normals=True
    return obj

def skin(name,color,rows,center=(0,0,0),rot=(0,0,0),smooth=False,caps=True,bevel=0.):
    n = len(rows[0])
    assert n>=3 and len(rows)>=2 and all(len(row)==n for row in rows), name
    verts = [p for row in rows for p in row]
    faces = [(j+i,j+(i+1)%n,j+(i+1)%n+n,j+i+n)
             for j in range(0,len(verts)-n,n) for i in range(n)]
    if caps:
        faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    return mesh(name,color,verts,faces,center,rot,smooth,bevel)

def plaque(name,color,outlineXY,depth,center=(0,0,0),bevel=0.,rot=(0,0,0)):
    return skin(name,color,[[(x,y,z) for x,y in outlineXY] for z in (-depth/2,depth/2)],center,rot,bevel=bevel)

def box(name,color,center,size,bevel=0.,rot=(0,0,0)):
    x,y,z = size
    return plaque(name,color,[(-x/2,-y/2),(x/2,-y/2),(x/2,y/2),(-x/2,y/2)],z,center,bevel,rot)

def rail(name,color,start,end,width,depth=None,bevel=0.):
    a,b=Vector(start),Vector(end)
    rot=Vector((0,1,0)).rotation_difference((b-a).normalized()).to_euler()
    return box(name,color,(a+b)/2,(width,(b-a).length,depth or width),bevel,rot)

def lathe(name,color,profile,center=(0,0,0),sides=12,rot=(0,0,0),smooth=False,caps=True):
    angles = [math.tau*j/sides for j in range(sides)]
    return skin(name,color,[[(math.cos(a)*r,y,-math.sin(a)*r) for a in angles] for y,r in profile],center,rot,smooth,caps)

def tube(name,color,points,radius,sides=6,smooth=True):
    path = [Vector(p) for p in points]
    rows=[]
    tangent=(path[1]-path[0]).normalized()
    u=tangent.orthogonal().normalized()
    for i,p in enumerate(path):
        direction=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
        u=tangent.rotation_difference(direction) @ u
        tangent=direction
        v=direction.cross(u)
        r=radius if isinstance(radius,(float,int)) else radius[i]
        rows.append([p+r*(math.cos(a)*u+math.sin(a)*v) for a in (math.tau*k/sides for k in range(sides))])
    return skin(name,color,rows,smooth=smooth)
