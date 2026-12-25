"""blender -b -t 4 -noaudio -P tools/atelier/export.py -- [optional editable .blend path]"""
import base64, json, struct, sys, zlib
from pathlib import Path
import bpy
from mathutils import Matrix, Vector
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
import shapes, festive
from pack import pack
winter='--festive' in sys.argv
garden='--meadow' in sys.argv
plaza='--plaza' in sys.argv
if plaza:
    import solstice
elif garden:
    import meadow
elif not winter:
    import apple, tea, wind, flora, orchard, roof, tackle, gear, implements, arms

gear_names=' '.join(['grip_'+r for r in 'basic river willow ocean coral star comet'.split()]+['reel_'+r for r in 'basic bronze silver master'.split()]+
    ['spool_'+r for r in 'basic clear braid stardust'.split()]+['float_'+r for r in 'basic leaf lantern pearl'.split()]+['bait_'+r for r in 'worm dough shrimp pearl'.split()])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
specs=[(solstice,'spray trunk finial ribbon bauble')] if plaza else [(meadow,'marigold starcup toadstool bellcap')] if garden else [(festive,'fir snowman gifts cane wreath brazier')] if winter else [
    (tea,'bench table'),(wind,'mill rotor light pendant'),(flora,'bloom post posy'),
    (apple,'apple'),(orchard,'cherry'),(roof,'gable'),(tackle,'handle rim lace'),(gear,gear_names),
    (implements,'axe hammer shovel can packet basket'),(arms,'sword spear')
]
sections={}
canopy=('Leafy fan','Blooming bough')
only=next((a.split('=',1)[1].split(',') for a in sys.argv if a.startswith('--only=')),None)
for module,names in specs:
    for name in names.split():
        c=bpy.data.collections.new(name)
        scene.collection.children.link(c)
        sections[name]=shapes.collection=c
        shapes.crease=.8 if not (winter or garden or plaza) and module in (tackle,gear,implements) else None
        getattr(module,name)()
        assert len(c.objects)>0,name

# Deduplicate only vertices with the same split normal and paint. This keeps the
# edges of steel, fabric seams and bevels crisp while sharing soft leaf normals.
bpy.context.view_layer.update()
graph=bpy.context.evaluated_depsgraph_get()
to_game=shapes.basis.inverted()
def encode(label,collection):
    verts={}
    indices=[]
    palette={}
    for obj in collection.objects:
        evaluated=obj.evaluated_get(graph)
        geo=evaluated.to_mesh()
        geo.calc_loop_triangles()
        matrix=to_game @ evaluated.matrix_world
        normal=matrix.to_3x3().inverted().transposed()
        rgb=obj.data.materials[0]['srgb']
        color=palette.setdefault(rgb,len(palette))
        points=[tuple(round(f*4096) for f in (matrix @ v.co)) for v in geo.vertices]
        # Leafy shells self-shade: eight tones from a shadowed underside to a
        # warm sunlit top, so a canopy is not one flat enamel per spray.
        leafy=obj.name.startswith(canopy)
        if leafy:
            heights=[p[1] for p in points]
            low,high=min(heights),max(heights)
            def tone(y,rgb=rgb,low=low,high=high):
                t=round(7*(y-low)/max(high-low,1))/7
                shade,warm=.62+.48*t**.85,.14*t*t
                c=[((rgb>>i)&255)/255 for i in (16,8,0)]
                c=[min(1,max(0,x*shade+(w-x)*warm)) for x,w in zip(c,(1,.93,.62))]
                c[2]=min(1,c[2]*(1+.08*(1-t)))
                return palette.setdefault(int.from_bytes(bytes(round(255*x) for x in c),'big'),len(palette))
        normals=geo.corner_normals
        for tri in geo.loop_triangles:
            if tri.area<1e-10 or len({points[v] for v in tri.vertices})<3:
                continue
            for j in tri.loops:
                pos=points[geo.loops[j].vertex_index]
                n=normal @ normals[j].vector
                if n.length<.001:n=normal @ tri.normal
                key=(*pos,*(round(x*127) for x in n.normalized()),tone(pos[1]) if leafy else color)
                indices.append(verts.setdefault(key,len(verts)))
        evaluated.to_mesh_clear()
    assert 0<len(verts)<65536 and len(palette)<256
    raw=struct.pack('<HIB',len(verts),len(indices),len(palette))
    raw+=b''.join(c.to_bytes(3,'big') for c in palette)
    raw+=b''.join(struct.pack('<hhhbbbB',*row) for row in verts)
    raw+=struct.pack('<%dH'%len(indices),*indices)
    packed=pack(raw)
    print(label,len(collection.objects),'parts',len(indices)//3,'triangles',len(packed),'bytes')
    return packed

assets={name:encode(name,c) for name,c in sections.items()}
file=here.parents[1]/'src/render'/('festive-data.ts' if winter else 'atelier-data.ts')
if plaza:
    file.with_name('plaza-data.ts').write_text('// Blender · tools/atelier/export.py --plaza\nexport const solstice='+json.dumps(assets,indent=1)+' as const\n',encoding='utf8')
elif garden:
    file.with_name('meadow-data.ts').write_text('// Blender · tools/atelier/export.py --meadow\nexport const meadow='+json.dumps(assets,indent=1)+' as const\n',encoding='utf8')
elif winter:
    file.write_text('// Blender · tools/atelier/export.py --festive\nexport const holiday='+json.dumps(assets,indent=1)+' as const\n')
else:
    if only:
        # Replace just the named parts; every other mesh keeps its committed bytes.
        text=file.read_text(encoding='utf8')
        kept=json.loads(text[text.index('{'):text.rindex('}')+1])
        assets={name:(kept[name] if name in kept and name not in only else assets[name]) for name in sections if name in kept or name in only}
    file.write_text('// Blender 4.3 · tools/atelier/export.py. One compressed indexed mesh per moving part.\nexport const enamel='+json.dumps(assets,indent=1)+' as const\n')
if not plaza and not garden and '--' in sys.argv and not sys.argv[sys.argv.index('--')+1].startswith('--'):
    # Place editable parts around a curved path, still grouped by function.
    placements={'apple':(4,0,-2.8),'bench':(-1.3,0,2.7),'table':(.45,0,2.5),'cherry':(-3.1,0,-2.3),
       'bloom':(-.9,0,.8),'post':(-2.35,0,.4),'posy':(-2.56,0,1.52),
       'gable':(.6,0,-2.9),'mill':(2.64,0,.06),'rotor':(2.64,1.42,.643),
       'light':(1.81,0,2.28),'pendant':(2.181,1.861,2.28),
       'handle':(-4.03,.7,3.9),'rim':(-4.03,.7,5.48),'lace':(-4.03,.7,5.48)}
    for k,name in enumerate(gear_names.split()):placements[name]=(-4+k*.36,.3,6.2)
    for k,name in enumerate(['shovel','axe','hammer','can','sword','spear','basket','packet']):
        placements[name]=(-2.3+k*.89,.62,4.35)
    if winter:placements={name:((i%3-1)*2.48,0,i//3*2.72) for i,name in enumerate(['fir','snowman','cane','gifts','brazier','wreath'])}
    for name,c in sections.items():
        marker=bpy.data.objects.new('Anchor · '+name,None)
        marker.empty_display_size=.16
        c.objects.link(marker)
        for obj in c.objects:
            if obj is not marker:obj.parent=marker
        marker.location=shapes.basis @ Vector(placements[name])
    studio=bpy.data.collections.new('Studio lights')
    scene.collection.children.link(studio)
    def point_at(obj,pos):
        obj.rotation_euler=(Vector(pos)-obj.location).to_track_quat('-Z','Y').to_euler()
    for pos,power,warm in [((-4,-6,9),1250,True),((5,-2,6),720,False),((1,6,7),980,True)]:
        data=bpy.data.lights.new('Silk','AREA')
        data.energy=power;data.size=5
        data.color=(1,.83,.72) if warm else (.69,.86,1)
        lamp=bpy.data.objects.new('Softbox',data)
        studio.objects.link(lamp);lamp.location=pos;point_at(lamp,(0,0,1))
    camera=bpy.data.objects.new('Camera',bpy.data.cameras.new('Atelier'))
    studio.objects.link(camera)
    camera.location=(3,-15,10) if winter else (6,-15,10)
    point_at(camera,(0,-1,1.4))
    camera.data.type='ORTHO';camera.data.ortho_scale=8 if winter else 13.7
    scene.camera=camera
    scene.world=bpy.data.worlds.new('Dawn')
    scene.world.color=(.24,.28,.34)
    scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False
    scene.view_settings.view_transform='AgX'
    if winter:
        bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.007))
        bpy.context.object.data.materials.append(shapes.paint(0xbcd8e3))
        scene.cycles.use_denoising=True
    scene.render.resolution_x=1500;scene.render.resolution_y=1200
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.color_type='MATERIAL'
            space.shading.show_cavity=True
            space.overlay.show_overlays=False
            space.region_3d.view_perspective='CAMERA'
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[sys.argv.index('--')+1]).resolve()),compress=True)
