"""blender -b --factory-startup -P tools/pet-studio.py"""
import bpy, bmesh, math, json, sys
from pathlib import Path

base = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'tools/atelier'))
sys.dont_write_bytecode=True
from pack import pack_words
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Pet studies"
parts = {}
indices = {}

# Editable cross sections, from right temple via muzzle to the nape.
def contour(f, style):
    sections = {
        'cheek': [(1,0),(.96,.45),(.77,.78),(.41,.946),(0,1),(-.41,.946),(-.77,.78),(-.96,.45),(-1,0),(-.95,-.43),(-.70,-.81),(-.35,-.97),(0,-1),(.35,-.97),(.70,-.81),(.95,-.43)],
        'sewn': [(1,0),(.987,.64),(.87,.91),(.52,.994),(0,1),(-.52,.994),(-.87,.91),(-.987,.64),(-1,0),(-.974,-.59),(-.83,-.89),(-.48,-.974),(0,-1),(.48,-.974),(.83,-.89),(.974,-.59)],
        'paw': [(1,0),(.986,.42),(.84,.83),(.45,.966),(0,.927),(-.45,.966),(-.84,.83),(-.986,.42),(-1,0),(-.865,-.53),(-.58,-.863),(-.284,-.966),(0,-1),(.284,-.966),(.58,-.863),(.865,-.53)]
    }
    points=sections[style]
    step=(f%1)*16
    k=int(step)
    t=step-k
    def smooth(a,b,c,d):
        return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
    return tuple(smooth(*(points[(k+i)%16][axis] for i in (-1,0,1,2))) for axis in (0,1))

# Profiles from chin to crown. Dimensions are in thousandths of a world unit.
def sculpt(name, profile, tint, n=16, wave=0):
    portrait = name in ('pajamas','tiger','curl','wawa')
    if portrait:
        # Round the profile without adding a second sphere for the muzzle.
        n = 32
        profile = [tuple(a*t+b*(1-t) for a,b in zip(p,q))
                   for p,q in zip(profile,profile[1:]) for t in (.75,.25)]
    bm = bmesh.new()
    rings = []
    for y, w, d, offset in profile:
        ring = []
        for i in range(n):
            a = math.tau*i/n
            side,front=contour(i/n,'paw' if name=='paw' else 'sewn' if name=='belly' else 'cheek')
            r = 1 + wave*math.cos(8*a)
            if portrait and front>0:
                x = w*side
                snout = 55*math.exp(-(x/172)**2-((y+97)/120)**2)
                cheek = 22*math.exp(-((abs(x)-227)/139)**2-((y+125)/120)**2)
                relief = (snout+cheek)*front**2
            else:
                relief = 0
            height = y
            if name == 'curl':
                theta = math.atan2(y, w*side)
                falloff = min(1, (side**2+(y/390)**2)**2)
                tuft = falloff*(.031+.038*math.cos(theta*12))
                height *= 1+tuft
                r += tuft
            ring.append(bm.verts.new((w*r*side/1000,
                                      -(offset+d*r*front+relief)/1000,height/1000)))
        if rings:
            prev = rings[-1]
            for i in range(n):
                bm.faces.new((prev[i-1],prev[i],ring[i],ring[i-1]))
        rings.append(ring)
    for ring in (rings[0], rings[-1]):
        bm.faces.new(ring)
    bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='FIXED')
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges) and bm.calc_volume()>0
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for f in mesh.polygons:
        f.use_smooth = True
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.location = ((len(parts)%4)*1.34,0,-(len(parts)//4)*1.24)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*tint,1)
    mesh.materials.append(mat)
    faces = [i for f in mesh.polygons for i in f.vertices]
    key = next((k for k,v in indices.items() if v==faces),str(len(indices)))
    indices[key] = faces
    parts[name] = [key,[round(c*1000) for v in mesh.vertices for c in (v.co.x,v.co.z,-v.co.y)]]

ivory = (1,.94,.83)
# Broad cheeks, a rounded dome, a scalloped brow and a smaller tapered chin.
sculpt('tiger',[(-395,85,70,14),(-340,290,241,12),(-220,445,342,4),
 (-112,486,385,0),(0,482,402,0),(110,465,385,0),(210,414,342,0),
 (304,337,265,-6),(378,214,160,-8),(410,72,54,-8)],(1,.51,.04))
sculpt('pajamas',[(-406,96,80,18),(-370,269,208,22),(-291,420,291,27),
 (-139,494,373,6),(0,482,402,0),(110,450,384,0),(212,401,348,-6),
 (326,309,260,-12),(399,170,140,-15),(420,54,42,-15)],ivory)
sculpt('curl',[(-390,92,64,20),(-340,295,222,16),(-235,433,317,10),
 (-120,469,370,0),(0,467,389,0),(110,452,373,0),(221,425,332,-8),
 (310,355,257,-10),(385,242,173,-12),(414,88,70,-11)],(.46,.43,.48),wave=.012)
sculpt('wawa',[(-380,72,63,34),(-325,227,210,40),(-220,356,301,24),
 (-105,448,365,14),(0,482,402,0),(110,462,384,0),(213,411,331,-4),
 (310,320,248,-12),(381,182,141,-20),(400,62,52,-22)],(1,.35,.04))
sculpt('belly',[(-311,80,75,0),(-277,205,187,0),(-203,292,248,4),
 (-95,335,285,1),(0,327,290,0),(90,299,270,0),(163,263,219,-6),
 (227,221,178,-10),(286,151,123,-9),(311,65,54,-5)],(.98,.46,.53))
sculpt('prick',[(-228,44,34,0),(-168,131,75,2),(-60,177,118,0),
 (33,151,103,-4),(127,108,76,-15),(207,58,42,-30),(242,18,19,-48)],(1,.42,.06),12)
sculpt('flop',[(-180,32,27,48),(-153,90,65,41),(-90,121,95,19),
 (-20,116,106,0),(65,86,94,-11),(135,59,77,-8),(167,25,29,0)],ivory,12)
sculpt('paw',[(-103,65,79,9),(-88,106,132,10),(-53,125,154,15),
 (-3,126,152,10),(49,108,124,-4),(86,76,87,-11),(101,31,42,-11)],ivory,12)

sculpt('sleeve',[(-155,43,47,18),(-137,78,75,20),(-80,98,97,14),(26,91,108,0),(104,72,78,-9),(143,36,47,-14)],ivory)
sculpt('tigerEar',[(-118,45,32,0),(-67,116,75,-5),(15,137,82,0),(85,118,70,11),(137,69,51,8),(146,38,31,7)],(1,.52,.04))
sculpt('tail',[(-93,45,58,0),(-66,83,76,-28),(12,104,98,-94),(93,86,69,-147),(162,71,63,-141),(208,34,31,-105)],ivory)
sculpt('ruff',[(-85,30,26,0),(-42,106,74,3),(18,122,95,0),(67,73,57,0),(87,27,31,4)],ivory,wave=.09)

def compact(value):
    return json.dumps(value,separators=(',',':'))

out = base/'src/render/pets/pet-meshes.ts'
def packed(words):
    return 'unpackWords("'+pack_words(words)+'")'

out.write_text('// Generated by tools/pet-studio.py. Coordinates in millimetres.\n'
               +"import {unpackWords} from '../atelier/studio-mesh-binary.ts'\n"
               +'export const triangles:Record<string,number[]> = {'+','.join(compact(k)+':'+packed(v) for k,v in indices.items())+'}'
               +'\nexport const parts = {\n'+''.join(' '+k+':['+compact(v[0])+','+packed(v[1])+'] as [string,number[]],\n' for k,v in parts.items())+'}\n')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'pet-atelier.blend'),copy=True,compress=True)
