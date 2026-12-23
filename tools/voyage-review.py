"""blender --background --factory-startup --python-exit-code 1 --python tools/voyage-review.py -- sample.json review.jpg"""
import bpy, sys, json, math
from pathlib import Path
from mathutils import Vector

src, destination = (Path(arg).resolve() for arg in sys.argv[sys.argv.index('--')+1:])
routes=json.loads(src.read_text(encoding='utf-8-sig'))
assert len(routes)==8 and all(len(row)==4 for row in routes.values())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
mat=bpy.data.materials.new('Island enamel')
mat.use_nodes=True
nodes=mat.node_tree.nodes
pigment=nodes.new('ShaderNodeVertexColor')
pigment.layer_name='Paint'
shader=nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.49
mat.node_tree.links.new(pigment.outputs[0],shader.inputs['Base Color'])
names=set()
for column,(region,exhibits) in enumerate(routes.items()):
    for row,model in enumerate(exhibits):
        name=model['name']
        assert name and name not in names
        names.add(name)
        raw=model['vertices']
        assert len(raw)==len(model['paint']) and all(math.isfinite(v) for p in raw for v in p)
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(raw,[],model['triangles'])
        assert len(mesh.polygons)==len(model['triangles']) and not mesh.validate()
        paint=mesh.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
        for v,c in zip(paint.data,model['paint']):
            v.color=(*c,1.)
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(name,mesh)
        scene.collection.objects.link(obj)
        low,high=(Vector(f(d) for d in zip(*raw)) for f in (min,max))
        extent=high-low
        assert min(extent)>.05
        scale=(2.8 if row==3 else 4.45)/max(extent)
        obj.scale=(scale,)*3
        obj.rotation_euler=(.18,0,.15)
        obj.location=Vector(((column-3.5)*5.25,0,(1.5-row)*5.1))-obj.rotation_euler.to_matrix()@((low+high)*(.5*scale))
        print(region,name,len(mesh.polygons))
bpy.ops.object.camera_add(location=(0,-48,0),rotation=(math.pi/2,0,0))
scene.camera=bpy.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=42.7
for origin,power,angle,tone in [((-7,-7,12),2.45,.24,(1,.86,.69)),((5,1,6),2.6,.31,(.67,.92,1)),((4,-7,2),.79,.31,(1,.91,.89))]:
    bpy.ops.object.light_add(type='SUN',location=origin)
    lamp=bpy.context.object
    lamp.data.energy=power
    lamp.data.angle=angle
    lamp.data.color=tone
    lamp.rotation_euler=(-Vector(origin)).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Dusk')
scene.world.color=(.042,.103,.132)
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.render.resolution_x=1792
scene.render.resolution_y=896
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=92
scene.render.filepath=str(destination)
scene.view_settings.view_transform='AgX'
bpy.ops.wm.save_as_mainfile(filepath=str(destination.with_suffix('.blend')))
bpy.ops.render.render(write_still=True)
assert destination.stat().st_size>10000
print('Verified 24 dioramas and 8 Blender charms.')
