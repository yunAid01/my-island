"""blender --background --factory-startup --python tools/fish-studio.py"""
from pathlib import Path
import sys
from math import tau, sin, cos, hypot
import bpy, bmesh, base64, struct, json

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools/atelier'))
sys.dont_write_bytecode=True
from rings import write_groups
scene=bpy.data.scenes.new('Tidepool • catch studies')
bpy.context.window.scene=scene
bpy.context.preferences.filepaths.save_version=0
# Stations: longitudinal position, centre height, half-height and depth.
# Index one on every specimen is the near edge of the orbital ridge.
studies={
 'trout':[(-62,0,3,3),(-47,3,10,8),(-31,2,15,11),(-12,1,17,12),(12,0,14,10),(30,1,8,6),(38,2,5,4)],
 'eel':[(-62,9,2,2),(-50,10,7,6),(-35,8,8,7),(-18,1,7,7),(-2,-6,7,6),(13,-7,6,5),(28,-3,5,4),(42,6,4,3),(51,8,2,2)],
 'flat':[(-62,0,4,2),(-49,3,13,4),(-26,0,28,7),(-6,-1,31,7),(10,-2,27,6),(28,-1,12,4),(38,0,5,2)],
 'ray':[(-62,0,2,2),(-44,0,17,8),(-26,0,40,10),(-12,0,52,9),(-7,0,36,8),(1,0,21,6),(18,0,6,4),(24,0,3,2),(41,0,2,1),(62,0,1,1)],
 'puffer':[(-62,5,5,4),(-47,6,22,16),(-33,4,30,24),(-12,0,36,28),(6,-1,33,26),(23,2,21,16),(36,5,6,4)],
 'bream':[(-62,-2,4,3),(-46,3,15,8),(-28,3,22,12),(-4,4,26,13),(17,3,19,10),(29,2,10,6),(38,2,5,4)],
 'carp':[(-62,3,4,3),(-48,4,13,9),(-25,2,20,15),(-9,1,21,16),(10,2,16,12),(27,5,8,6),(34,4,6,5)],
 'angler':[(-62,-3,10,7),(-47,6,23,18),(-32,4,29,22),(-11,-1,27,19),(8,-4,19,13),(29,-3,9,7),(38,0,6,5)],
 'catfish':[(-62,-3,5,9),(-47,1,14,17),(-31,1,15,19),(-15,0,13,14),(11,-2,10,9),(30,-1,7,5),(41,1,4,3)],
 'gar':[(-62,3,1,1),(-32,4,4,4),(-20,4,7,6),(2,2,11,8),(19,3,9,7),(34,3,5,4),(42,4,3,2)],
 'horse':[(-51,29,4,4),(-29,32,7,6),(-15,36,13,9),(-3,30,10,8),(-1,17,8,7),
          (-8,4,14,9),(-8,-9,13,9),(3,-21,8,6),(23,-28,5,4),(36,-26,4,3),(41,-17,3,3),(35,-10,2,2),(28,-14,1,1)],
 'guppy':[(-62,3,3,2),(-51,4,10,8),(-35,0,15,10),(-18,0,14,9),(0,5,8,5),(15,7,6,4),(24,6,4,3)]
}
forms={}
n=16
for i,(name,rows) in enumerate(studies.items()):
    verts=[];faces=[]
    for j,(x,y,h,d) in enumerate(rows):
        prev=rows[max(j-1,0)]
        nxt=rows[min(j+1,len(rows)-1)]
        dx,dy=nxt[0]-prev[0],nxt[1]-prev[1]
        length=hypot(dx,dy)
        for k in range(n):
            a=tau*k/n
            r=h*cos(a)
            if name=='horse':
                px,py=x-r*dy/length,y+r*dx/length
            elif name=='ray':
                px,py=x+abs(cos(a))**3*h*.19,y+r
            else:
                px,py=x,y+r
            verts.append((px/100,-d*sin(a)/100,py/100))
            if j:
                p=(j-1)*n+k;q=(j-1)*n+(k+1)%n
                faces.append((p,q,q+n,p+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(edge.is_manifold for edge in bm.edges) and bm.calc_volume()>0
    bm.to_mesh(mesh);bm.free()
    for polygon in mesh.polygons:polygon.use_smooth=True
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.location=(i%4*1.53,0,-(i//4)*1.29)
    packed=b''.join(struct.pack('<hhh',*(round(a*10000) for a in (v.co.x,v.co.z,-v.co.y))) for v in mesh.vertices)
    forms[name]=base64.b64encode(packed).decode()
out=root/'src/render/fishing/fish-forms.ts'
write_groups(out,forms,'fishForms','ring')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'fish-studio.blend'),copy=True)
