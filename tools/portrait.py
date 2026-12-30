"""Run with Blender in background. Y-up ring data for the runtime and an editable study."""
from pathlib import Path
import sys
from math import sin, cos, tau, exp, pi
import bpy, bmesh, json, struct, base64

base = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'tools/atelier'))
sys.dont_write_bytecode=True
from rings import write_groups
scene = bpy.data.scenes.new("Portrait studies")
bpy.context.window.scene = scene
patterns = {}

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

def surface(name,n,rows,point):
    vertices = []
    faces = []
    for j in range(rows):
        for i in range(n):
            x,y,z = point(i*tau/n,j)
            vertices.append((x,-z,y))
            if j:
                a,b = (j-1)*n+i,(j-1)*n+(i+1)%n
                faces.append((a,b,b+n,a+n))
    faces += [tuple(reversed(range(n))),tuple(range((rows-1)*n,rows*n))]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    assert all(e.is_manifold for e in bm.edges) and bm.calc_volume(signed=True)>0
    bm.free()
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.location = ((len(patterns)%4)*2,0,-(len(patterns)//4)*2)
    for face in mesh.polygons:
        face.use_smooth=True
    raw = b''.join(struct.pack('<hhh',*(round(c*10000) for c in (v.co.x,v.co.z,-v.co.y))) for v in mesh.vertices)
    patterns[name]=[n,base64.b64encode(raw).decode()]

def loft(name,profile,power,n=20):
    def point(a,j):
        y,w,d,offset=profile[j]
        x,z=contour(.25-a/tau,'paw' if name=='shoe' else 'sewn' if power<.6 else 'cheek')
        return (x*w,y,z*d+offset)
    surface(name,n,len(profile),point)

loft('cheeks',[(-.539,.14,.14,.051),(-.52,.39,.36,.053),(-.469,.54,.474,.057),(-.369,.658,.531,.051),(-.2,.719,.581,.024),(-.03,.74,.603,0),(.125,.737,.593,-.015),(.31,.684,.567,-.035),(.474,.54,.47,-.055),(.574,.31,.33,-.05),(.62,.09,.1,-.04)],.78,36)

def fringe(a,j,park):
    x,front=contour(.25-a/tau,'cheek')
    if park:
        cut=.127+.21*exp(-((x+.36)/.08)**2)+.17*exp(-((x-.16)/.078)**2)+.092*x*x
    else:
        cut=.139+.181*exp(-((x+.13)/.24)**2)-.043*x+.084*x*x
    cut-=.52*min(1,max(0,(.59-front)/1.24))
    # Rounded return at the lower edge, broad crown and a soft part.
    t=[0,0,.045,.16,.32,.51,.68,.83,.94,.992][j]
    r=[.82,.986,1,1.018,1.009,.949,.839,.664,.403,.134][j]
    y=cut+(.755-cut)*t
    if front<.5:
        y+=max(0,.5-front)*.095*sin(pi*t)
    return (.778*x*r-.034*t,y,.692*front*r-.037)
for name in ['part','bangs']:
    surface(name,56,10,lambda a,j:fringe(a,j,name=='bangs'))
loft('shirt',[(-.5,.43,.434,0),(-.46,.485,.49,0),(-.34,.5,.5,0),(.19,.459,.46,0),(.365,.424,.432,0),(.49,.274,.301,0),(.5,.23,.26,0)],.76)
loft('pouch',[(-.5,.389,.345,0),(-.43,.48,.46,0),(-.3,.5,.5,0),(.32,.5,.5,0),(.453,.47,.467,0),(.5,.4,.37,0)],.42)
loft('brim',[(-.5,.46,.46,0),(-.27,.5,.5,0),(.26,.5,.5,0),(.5,.456,.456,0)],.78)
loft('shoe',[(-.5,.436,.443,0),(-.38,.5,.5,0),(-.12,.497,.497,0),(.087,.465,.47,-.017),(.22,.416,.366,-.099),(.43,.407,.293,-.18),(.5,.386,.28,-.18)],.69)
loft('cap',[(-.5,.475,.47,0),(-.42,.5,.5,0),(-.156,.479,.479,0),(.08,.428,.428,0),(.297,.325,.325,0),(.45,.188,.188,0),(.5,.05,.05,0)],.94,28)
loft('mitt',[(-.5,.19,.21,.067),(-.42,.39,.424,.038),(-.16,.5,.5,0),(.24,.467,.46,0),(.45,.325,.364,-.046),(.5,.3,.31,-.043)],.64)
loft('ear',[(-.5,.24,.25,0),(-.34,.432,.47,.015),(.063,.5,.5,0),(.347,.462,.42,-.051),(.5,.22,.23,-.097)],.66)
loft('sleeve',[(-.5,.318,.351,.018),(-.43,.442,.452,.018),(-.29,.45,.453,.019),(.19,.5,.5,0),(.38,.47,.459,0),(.5,.33,.336,-.027)],.68)
loft('visor',[(-.5,.244,.271,.014),(-.406,.416,.449,.021),(-.163,.49,.5,.01),(.16,.5,.493,0),(.368,.449,.448,-.014),(.487,.26,.26,-.025),(.5,.127,.142,-.025)],.7,32)
out=base/'src/render/parts/patterns.ts'
write_groups(out,patterns,'patterns','ring')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'portrait-studio.blend'),copy=True)
