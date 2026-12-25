"""Run in Blender background. Editable local rig studies and packed ring meshes."""
import bpy, bmesh, base64, json, sys
from math import sin, cos, tau
from pathlib import Path

base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'tools/atelier'))
sys.dont_write_bytecode=True
from pack import compact_deflate, pack_resident
packed=bytearray()
scene=bpy.data.scenes.new("Neighbors")
bpy.context.window.scene=scene
bpy.context.preferences.filepaths.save_version=0
# Species, profile, fur, jacket, build, chin height, cheek width, face height, ear length, profession
cast="""
otter drop a46544 3b997f 48 94 66 95 24 baker
hare sail fff2df d75c6a 35 108 56 110 68 post
collie flop cc803f 31599f 41 102 62 108 37 scout
kitten tip f5bf97 8873c4 39 83 65 94 36 florist
boar tusk 713d44 f97e31 57 91 78 102 33 smith
firefox tip cb4934 ffc851 38 116 61 92 46 courier
salamander fan f38d43 54456e 46 79 74 84 27 forge
ibex curl a5857e 272c54 52 117 59 113 47 miner
swallow plume 5687ba f8e1a0 34 94 54 94 33 pilot
alpaca drop fbf0da 86bae2 43 138 55 101 35 weaver
crane plume fed9cf bc5866 30 127 47 90 49 bell
barnowl fan f1d0a8 5c628d 54 80 75 119 29 keeper
reindeer fork 99664b 417881 44 117 57 106 58 guide
seal fin b7d4e8 e67a63 53 78 67 101 12 fisher
polar-bear drop f9f2e6 4078b5 60 106 72 113 32 ranger
puffin plume 353754 d34944 36 86 52 99 18 sailor
macaw plume ec5840 1da490 36 96 50 119 43 botanist
treefrog fan 88c758 3b5989 42 72 79 79 20 healer
tapir flop 775752 f7bc57 58 108 63 91 27 grocer
lemur sail d8c4ab 8566a2 33 106 64 108 34 drummer
seahorse crest 59cbc2 49468f 32 130 44 115 39 diver
axolotl fan f98aa2 34648c 43 81 76 83 45 coral
nautilus curl b695cd ee9451 50 79 68 112 40 diver
wrasse fin 58a3d4 68e0ba 44 91 62 99 46 kelp
fennec sail eeb861 248f8a 32 103 57 89 83 scout
camel flop ca8049 a14d65 46 139 59 93 24 spice
jerboa drop ebcb90 927054 30 76 56 90 48 potter
caracal tip b8724c 594475 41 119 64 103 52 guard
chipmunk drop a84e31 6d9946 38 87 64 95 27 acorn
dormouse curl e4b784 af6247 45 81 68 88 39 tea
flying-squirrel tip 967a6c 518eb2 33 86 69 106 27 glider
marmot flop ca944d 388566 55 94 73 102 21 woods
moon-hare sail fff6ed 6078a7 39 98 64 92 76 star
crater-bunny flop d6c4ec 49658e 45 89 67 98 49 orbit
eclipse-hare tip 929eb7 f7d594 34 117 58 102 67 lunar
star-pika drop fae2cb 8b85bc 46 76 70 89 38 telescope
"""
records=[]
materials={}
def material(code):
    if code not in materials:
        m=bpy.data.materials.new(code)
        m.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(code)]+[1]
        materials[code]=m
    return materials[code]

def part(label,color,n,stations,power=.79):
    pts=[];faces=[]
    for j,(x,y,z,w,d) in enumerate(stations):
        for i in range(n):
            a=tau*i/n
            def curve(v):return (1 if v>0 else -1)*abs(v)**power
            pts.append(((x+w*curve(cos(a)))/100,-(z+d*curve(sin(a)))/100,y/100))
            if j:
                k=(j-1)*n+i;l=(j-1)*n+(i+1)%n
                faces.append((k,l,l+n,k+n))
    faces.extend([tuple(range(n)),tuple(range(len(pts)-n,len(pts)))])
    mesh=bpy.data.meshes.new(label)
    mesh.from_pydata(pts,[],faces)
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges) and bm.calc_volume()>0
    bm.to_mesh(mesh);bm.free()
    for f in mesh.polygons:f.use_smooth=True
    item=bpy.data.objects.new(label,mesh)
    family.objects.link(item)
    item.location=(index%4*3.7,index//4*3.8,0)
    mesh.materials.append(material(color))
    data.extend((n,len(stations),palette.index(color)))
    for v in mesh.vertices:
        data.extend(round(q*68) for q in (v.co.x+1.7,v.co.z,1.7-v.co.y))

for index,line in enumerate(cast.strip().splitlines()):
    species,style,fur,coat,*values,job=line.split()
    family=bpy.data.collections.new(species)
    scene.collection.children.link(family)
    w,h,b,l,e=map(int,values)
    data=bytearray()
    bird=style=="plume" or species=="barnowl"
    accent="ffb634" if bird else "ffebc4"
    palette=[fur,coat,accent,"392633","eb8073"]
    # Shape stations in centimetres. Variation in muzzle projection, jaw
    # width and crown comes from anatomical groups, not random scale.
    d=b*.82
    jaw=.88 if style in ("drop","fan","flop","tusk") else .59
    chin=14 if species in ("otter","collie","camel","ibex","tapir") else 5
    part("skull",fur,12,[(0,h-6,chin,b*.41,d*.57),(0,h+l*.21,chin,b*jaw,d*.94),
        (0,h+l*.51,2,b,d),(0,h+l*.82,-2,b*(.76 if jaw>.7 else .94),d*.86),
        (0,h+l,0,b*.39,d*.48)],.68 if bird else .81)
    hem=1 if job in ("weaver","grocer","bell","baker","florist") else .77
    part("coat",coat,10,[(0,19,-3,w*hem,w*.65),(0,31,0,w,w*.84),
        (0,h*.61,0,w*.89,w*.79),(0,h*.83,0,w*.87,w*.71),(0,h+7,0,w*.53,w*.45)])
    for side in (-1,1):
        def rim(sequence):return [(side*x,y,z,u,v) for x,y,z,u,v in sequence]
        part("shoe","392633",8,rim([(w*.47,0,8,14,21),(w*.47,7,9,16,23),(w*.47,26,1,11,13)]))
        part("sleeve",fur,6,rim([(w+7,25,12,7,8),(w+8,39,6,13,16),(w*.74,h*.86,0,10,13)]))
        y=h+l*.76
        x=b*.61
        if style in ("fin","fan"):
            ears=[(b*.69,y-28,0,8,7),(b*.96,y-17,-8,18,13),(b+e*.61,y+5,-7,12,8),(b+e,y+14,-8,3,3)]
        elif style=="flop":
            ears=[(b+5,y-e*1.37,9,7,6),(b,y-e,6,17,20),(b*.85,y-4,0,14,16),(x,y+11,1,8,7)]
        elif style in ("plume","crest"):
            ears=[(8,y,-6,8,8),(14,y+13,-8,13,18),(17,y+e*.8,-18,10,15),(21,y+e+10,-32,3,4)]
        else:
            broad=style in ("drop","curl")
            ears=[(x,y-11,0,12,10),(x+5,y+8,0,18,15),(x+12,y+e*.74+7,-3,18 if broad else 11,10),
                  (x+(4 if style=="curl" else 16),y+e+11,-5,10 if broad else 3,4)]
        part("ears",accent if style in ("crest","fork","curl") else fur,8,rim(ears))
        if style=="fork":
            part("tine",accent,6,rim([(x+8,y+24,0,5,5),(x+29,y+39,0,6,6),(x+33,y+52,0,2,2)]))
        eye=h+l*.52
        r=10 if species in ("barnowl","treefrog","dormouse") else 6
        part("eye","392633",8,rim([(b*.35,eye-9,d,3,3),(b*.35,eye,d,r,6),(b*.35,eye+10,d,4,3)]))
    snout=32 if bird or species in ("tapir","seahorse") else 16
    part("muzzle",accent,8,[(0,h+l*.18,d+3,8,8),(0,h+l*.31,d+6,19,snout),(0,h+l*.4,d+2,10,9)])
    if index>=28 or species in ("firefox","lemur","fennec","caracal","kitten"):
        part("brush",fur,8,[(12,28,-9,12,11),(37,47,-33,19,22),(60,87,-47,27,28),(46,124,-53,13,16)])
    start=len(packed)
    packed+=pack_resident(data)
    records.append([species,job,palette,w,h,b,l,[start,len(packed)]])
out=base/"src/render/resident-meshes.ts"
out.write_text("// Generated by tools/resident-studio.py\nexport const residentPacked=\""+base64.b64encode(compact_deflate(packed)).decode()+"\"\nexport const neighbors="+json.dumps(records,separators=(',',':'))+" as const\n")
bpy.ops.wm.save_as_mainfile(filepath=str(base/"resident-studio.blend"),copy=True)
