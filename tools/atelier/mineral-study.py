"""Original, low-poly mineral samples for the local art review.
Run: blender --background --factory-startup --python tools/atelier/mineral-study.py -- --out .local-only/mineral-study
The generated .blend and GLB are review assets, not game pickups or new save IDs.
"""
import argparse
import math
import os
import sys
from pathlib import Path
import bpy
from mathutils import Vector

args = argparse.ArgumentParser()
args.add_argument("--out", required=True)
out = Path(args.parse_args(sys.argv[sys.argv.index("--")+1:]).out).resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, rgb, roughness, metallic=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Roughness'].default_value = roughness
    p.inputs['Metallic'].default_value = metallic
    return m

coal = material("Coal / matte fractured planes", (.055,.05,.065), .9)
coal_lip = material("Coal / slate-grey fracture", (.16,.15,.17), .82)
ironrock = material("Iron / oxide host", (.32,.18,.125), .87)
iron = material("Iron / exposed cleavage", (.45,.51,.55), .49,.45)
quartz = material("Gold / grey quartz host", (.37,.34,.29), .89)
gold = material("Gold / nugget", (.95,.55,.055), .3,.68)
amethyst = material("Amethyst / lavender", (.44,.23,.71), .31,.08)
diamond = material("Decorative clear crystal / blue-white", (.56,.8,.91), .27,.15)
ruby = material("Ruby / red crown", (.73,.035,.135), .28,.1)
plinth = material("Dark cave plinth", (.105,.095,.12), .92)
specimens = bpy.data.collections.new("Mineral silhouettes")
bpy.context.scene.collection.children.link(specimens)

def mesh_rings(name, rings, n, position, mat, phase=0, jitter=.1, tilt=0):
    vertices, faces = [], []
    for j,(h,r) in enumerate(rings):
        for i in range(n):
            a = (i + j*.13)*2*math.pi/n+phase
            k = 1+jitter*math.sin(2.9*i+phase+j*.7)
            vertices.append((r*k*math.cos(a),r*k*math.sin(a),h+jitter*r*.16*math.cos(i*3.6+j)))
            if j:
                p=(j-1)*n+i; q=(j-1)*n+(i+1)%n
                faces.extend([(p,q,p+n),(q,q+n,p+n)])
    for i in range(1,n-1):
        top=(len(rings)-1)*n
        faces.extend([(0,i+1,i),(top,top+i,top+i+1)])
    m=bpy.data.meshes.new(name)
    m.from_pydata(vertices, [], faces)
    m.update()
    obj=bpy.data.objects.new(name,m)
    specimens.objects.link(obj)
    obj.location=position
    obj.rotation_euler.y=tilt
    obj.data.materials.append(mat)
    return obj

def rock(name,x,y,z,s,mat,phase=0,flatten=1):
    return mesh_rings(name,[(0,.3*s),(.25*s*flatten,.65*s),(.57*s*flatten,.52*s),(.7*s*flatten,.23*s)],7,(x,y,z),mat,phase,.22)

def prism(name,x,y,z,s,mat,phase=0,tilt=0):
    return mesh_rings(name,[(0,.23*s),(.26*s,.34*s),(.99*s,.3*s),(1.35*s,.015*s)],6,(x,y,z),mat,phase,.035,tilt)

# Each sample is independent and readable at thumbnail scale.
for j in range(3):
    rock("Coal seam "+str(j),-3.4+j*.18,.85, .07+j*.18,1-j*.19,coal if j%2==0 else coal_lip,.3+j,.42)
rock("Iron oxide host",0,.85,.08,1.05,ironrock,.1,.82)
for j in range(4):
    rock("Silver-grey ore "+str(j),.43*math.cos(j*1.7),.85+.37*math.sin(j*1.7),.42,.42,iron,j,.52)
rock("Gold quartz host",3.4,.85,.08,1,quartz,.7,.72)
for j in range(3):
    rock("Gold nugget "+str(j),3.4+.32*math.cos(j*2.1),.85+.24*math.sin(j*2.1),.43,.48-j*.055,gold,j,.94)
rock("Amethyst bed",-3.4,-1.55,.07,.75,quartz,.32,.4)
for j in range(3):
    prism("Amethyst point "+str(j),-3.4+(j-1)*.29,-1.55,.24,.7-j*.1,amethyst,j,.43*(j-1))
rock("Decorative crystal bed",0,-1.55,.07,.75,ironrock,.5,.42)
for j in range(3):
    mesh_rings("Decorative clear crystal "+str(j),[(0,.045),(.32,.263),(.68,.015)],4,((j-1)*.29,-1.55,.26),diamond,j,.025,(j-1)*.22)
rock("Ruby bed",3.4,-1.55,.07,.95,quartz,.9,.39)
mesh_rings("Ruby faceted crown",[(0,.02),(.25,.36),(.49,.55),(.72,.36)],8,(3.4,-1.55,.26),ruby,.16,.025,.17)

# Plinth and camera for optional lightweight contact-sheet preview.
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-.35,-.09))
base=bpy.context.object;base.name="Preview plinth";base.dimensions=(10.25,4.9,.16)
base.data.materials.append(plinth)
bpy.ops.object.camera_add(location=(7.8,-10.5,8.5))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,-.35,.32))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=12.6
scene=bpy.context.scene;scene.camera=cam
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.type='SOLID'
scene.display.shading.light='STUDIO'
scene.display.shading.color_type='MATERIAL'
scene.display.shading.show_shadows=True
scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='BOTH'
scene.display.shading.background_type='WORLD'
scene.world.color=(.09,.09,.11)
scene.render.resolution_x=880
scene.render.resolution_y=530
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(out/"mineral-study.png")
bpy.ops.wm.save_as_mainfile(filepath=str(out/"mineral-study.blend"))
bpy.ops.object.select_all(action='DESELECT')
for obj in specimens.objects: obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/"mineral-study.glb"),export_format='GLB',use_selection=True,export_cameras=False,export_lights=False)
bpy.ops.render.render(write_still=True)
print("MINERAL_STUDY",len(specimens.objects),"objects",sum(len(obj.data.polygons) for obj in specimens.objects),"faces")
