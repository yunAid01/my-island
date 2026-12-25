"""Local Blender procedural wood swatch pilot. Run from project root.
No addon, external image, or account needed. The grayscale albedo is a
subtle tint multiplier, not a new palette. Bake is CPU-only and reproducible.
"""
import bpy
import os
import sys

size = 128
out = os.path.join(os.getcwd(), ".local-only", "material-pilot")
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 1
scene.render.bake.margin = 2
bpy.ops.mesh.primitive_plane_add(size=2)
plane = bpy.context.object
mat = bpy.data.materials.new("MAT_wood_grain_pilot")
mat.use_nodes = True
plane.data.materials.append(mat)
nodes, links = mat.node_tree.nodes, mat.node_tree.links
nodes.clear()
def node(kind, name):
    n = nodes.new(kind)
    n.name = name
    return n
uv = node('ShaderNodeTexCoord', 'UV')
stretch = node('ShaderNodeVectorMath', 'Elongated grain')
stretch.operation = 'MULTIPLY'
stretch.inputs[1].default_value = (1.8, 13.0, 1.0)
links.new(uv.outputs['UV'], stretch.inputs[0])
noise = node('ShaderNodeTexNoise', 'Soft grain strands')
noise.inputs['Scale'].default_value = 2.0
noise.inputs['Detail'].default_value = 2.0
noise.inputs['Roughness'].default_value = 0.4
links.new(stretch.outputs[0], noise.inputs['Vector'])
ramp = node('ShaderNodeValToRGB', 'Gentle light-to-dark')
for element, pos, tone in zip(ramp.color_ramp.elements, (0.16, .84), (.55, .91)):
    element.position = pos
    element.color = (tone, tone, tone, 1)
ramp.color_ramp.interpolation = 'EASE'
links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
emit = node('ShaderNodeEmission', 'Bake albedo only')
links.new(ramp.outputs['Color'], emit.inputs['Color'])
output = node('ShaderNodeOutputMaterial', 'Output')
links.new(emit.outputs[0], output.inputs['Surface'])
image = bpy.data.images.new('wood-grain-128', width=size, height=size, alpha=False)
image.colorspace_settings.name = 'sRGB'
target = node('ShaderNodeTexImage', 'Bake target')
target.image = image
nodes.active = target
bpy.ops.object.bake(type='EMIT')
image.filepath_raw = os.path.join(out, 'wood-grain-128.png')
image.file_format = 'PNG'
image.save()
print('WOOD_PILOT', image.filepath_raw, os.path.getsize(image.filepath_raw))
