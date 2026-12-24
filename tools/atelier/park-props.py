"""Original park props, baked as two small, vertex-painted Blender meshes.
Run blender -b -t 2 -noaudio -P tools/atelier/park-props.py -- [optional .blend].
"""
import base64, json, math, struct, sys, zlib
from pathlib import Path
import bpy
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
import shapes
from shapes import lathe, box, plaque, tube, move, rail
from math import sin, cos, pi, tau
cream,stone,gold,teal,navy,rose,water=0xffe5b8,0xe6c99f,0xf3b54c,0x1b9695,0x2c4262,0xe97079,0x59c8d8

def star(name,c,x,y,z,r):
    outline=[(sin(i*pi/5)*r*(.45 if i%2 else 1), cos(i*pi/5)*r*(.45 if i%2 else 1)) for i in range(10)]
    plaque(name,c,outline,.13,(x,y,z),.022)

def fountain():
    lathe('Chamfered sandstone base',stone,[(-.12,3.65),(-.08,3.91),(.09,4.08),(.28,4.08),(.32,3.94),(.45,3.97),(.55,4.10),(.66,4.10),(.74,3.98),(.74,3.57),(.53,3.57)],sides=48,smooth=True,caps=False)
    lathe('Water in basin',water,[(.5,3.57),(.52,3.57)],sides=48)
    for j in range(24):
        a=j*tau/24
        with move((3.96*sin(a),.38,3.96*cos(a)),(0,a,0)):
            box('Turquoise mosaic inset',teal,(0,0,0),(.61,.18,.10),.027)
            box('Ivory tile pearl',cream,(0,0,.055),(.18,.14,.036),.03,(0,0,pi/4))
    lathe('Foot and carved pedestal',teal,[(.52,.94),(.62,1.0),(.79,.97),(.9,.76),(1.03,.64),(1.15,.60),(1.6,.36),(1.76,.43),(1.87,.74),(1.94,1.20),(2.03,1.53),(2.16,1.55),(2.22,1.46),(2.22,.35),(2.34,.30),(2.64,.18),(2.77,.22),(2.84,.12)],sides=32,smooth=True)
    for j in range(12):
        a=j*tau/12
        with move((0,0,0),(0,a,0)):
            tube('Moulded pedestal fluting',stone,[(0,.82,.84),(0,1.09,.60),(0,1.42,.43),(0,1.71,.40)],.052,sides=6)
            # A short carved pouring lip; the falling water itself is a live
            # particle stream in the game (park-gardens.ts), not baked geometry.
            tube('Bowl pouring lip',gold,[(0,2.19,1.42),(0,2.2,1.55),(0,2.17,1.64)],.045,sides=6)
            plaque('Carved rim star',gold,[(0,.19),(.13,.07),(.14,-.08),(0,-.16),(-.14,-.08),(-.13,.07)],.06,(0,.43,4.04),.012)
    lathe('Upper brass lip',gold,[(2.09,1.51),(2.11,1.58),(2.19,1.58),(2.22,1.52)],sides=40,smooth=True,caps=False)
    lathe('Star statue footing',stone,[(2.77,.43),(2.85,.47),(2.91,.31)],sides=24,smooth=True)
    star('Radiant happy star',gold,0,3.48,0,.83)
    star('Rear star enamel',rose,0,3.48,-.08,.70)
    for side in [-1,1]:
        lathe('Gentle eye',navy,[(0,.065),(.035,.065)],center=(side*.24,3.55,.09),sides=12,rot=(pi/2,0,0))
    tube('Smile',navy,[(-.13,3.36,.09),(0,3.30,.09),(.13,3.36,.09)],.022,sides=8)
    for j in range(8):
        a=j*tau/8
        # water reflections laid flush over the shallow water
        with move((0,0,0),(0,a,0)):
            tube('Shallow water ripple',0x90eee7,[(r*sin(t),.537,r*cos(t)) for t,r in [(-.19,2.58),(-.09,2.65),(0,2.66),(.09,2.65),(.19,2.58)]],.021,sides=5)

def booth():
    # Pastel enamel photo kiosk, with a real recessed lens and open curtained alcove.
    box('Double rounded plinth',stone,(0,.05,0),(2.64,.19,2.40),.105)
    box('Enamel body',teal,(0,1.53,-.65),(2.18,2.80,.75),.14)
    for s in [-1,1]:
        box('Ivory sidewall',cream,(s*.94,1.5,.15),(.22,2.82,1.34),.085)
        box('Gilded corner trim',gold,(s*1.02,1.62,.86),(.13,2.57,.12),.03)
    box('Inlaid floor',navy,(0,.18,.20),(1.80,.12,1.60),.035)
    box('Recessed pink seat',rose,(0,.64,-.45),(1.45,.25,.57),.09)
    for i in range(7):
        x=-.80+i*.112
        # Draped curtains: broad ridges alternate light/dark folds, never wall off viewing side.
        box('Curtain hem',rose if i%2 else 0xf68f97,(x,1.83,.71),(.141,1.94,.10),.04)
    rail('Curtain rail',gold,(-.93,2.85,.74),(.93,2.85,.74),.065,.065,.018)
    box('Rounded camera fascia',navy,(.48,2.09,.80),(.83,.65,.20),.09)
    for c,r,z in [(gold,.242,.92),(cream,.18,.99),(navy,.129,1.015),(water,.083,1.04)]:
        lathe('Lens recessed ring',c,[(0,r),(.03,r)],center=(.48,2.10,z),sides=24,rot=(pi/2,0,0),smooth=True)
    box('Finder window',water,(.72,2.30,.925),(.18,.095,.04),.021)
    box('Photo-print slot',navy,(.51,1.38,.87),(.50,.08,.08),.015)
    box('Instant photo print',cream,(.51,1.27,.91),(.31,.24,.035),.006,(0,0,-.13))
    box('Printed sky',water,(.51,1.28,.934),(.23,.15,.017),.012,(0,0,-.13))
    box('Awning lower band',gold,(0,2.98,0),(2.57,.17,2.20),.075)
    # Crown-shaped roof: beveled scalloped profile, not a primitive cylinder.
    plaque('Camera crest',rose,[(-1.27,0),(-1.22,.19),(-.74,.30),(-.52,.65),(.52,.65),(.74,.30),(1.22,.19),(1.27,0)],1.95,(0,3.04,0),.068)
    box('Photo marque',navy,(0,3.38,1.00),(1.27,.42,.08),.063)
    star('Photo marquee star',gold,0,3.37,1.07,.19)
    for s in [-1,1]:
        star('Small marquee twinkle',cream,s*.42,3.37,1.06,.10)
        for i in range(3):
            box('Scallop awning stripe',cream if i%2 else teal,(s*(.17+i*.37),3.05,1.02),(.30,.14,.12),.044)
    for s in [-1,1]:
        box('Photo booth side trim',rose,(s*1.07,.57,.13),(.12,.10,1.29),.03)
        box('Side rivet cap',gold,(s*1.15,1.47,.66),(.09,.18,.18),.038)

bpy.ops.wm.read_factory_settings(use_empty=True)
sections={}
for name,fn in [('fountain',fountain),('photoBooth',booth)]:
    c=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    shapes.collection=c
    sections[name]=c
    fn()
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
        normals=geo.corner_normals
        for tri in geo.loop_triangles:
            if tri.area<1e-10 or len({points[v] for v in tri.vertices})<3:
                continue
            for j in tri.loops:
                pos=points[geo.loops[j].vertex_index]
                n=normal @ normals[j].vector
                if n.length<.001:n=normal @ tri.normal
                key=(*pos,*(round(x*127) for x in n.normalized()),color)
                indices.append(verts.setdefault(key,len(verts)))
        evaluated.to_mesh_clear()
    assert 0<len(verts)<65536 and len(palette)<256
    raw=struct.pack('<HIB',len(verts),len(indices),len(palette))
    raw+=b''.join(c.to_bytes(3,'big') for c in palette)
    raw+=b''.join(struct.pack('<hhhbbbB',*row) for row in verts)
    raw+=struct.pack('<%dH'%len(indices),*indices)
    packed=base64.b64encode(zlib.compress(raw,9)).decode()
    print(label,len(collection.objects),'parts',len(indices)//3,'triangles',len(packed),'bytes')
    return packed

assets={name:encode(name,c) for name,c in sections.items()}
file=here.parents[1]/'src/render/park-props-data.ts'
file.write_text('// Blender · tools/atelier/park-props.py\nexport const parkProps='+json.dumps(assets,indent=1)+' as const\n',encoding='utf8')
if '--' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[sys.argv.index('--')+1]).resolve()),compress=True)
