"""Run with Blender in background. Y-up ring data for the runtime and an editable study."""
from pathlib import Path
from math import sin, cos, tau, exp, pi
import bpy, bmesh, json, struct, base64

base = Path(__file__).resolve().parents[1]
scene = bpy.data.scenes.new("Portrait studies")
bpy.context.window.scene = scene
patterns = {}

def signed(x, exponent):
    return (-1 if x<0 else 1)*abs(x)**exponent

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
        return (signed(sin(a),power)*w,y,signed(cos(a),power)*d+offset)
    surface(name,n,len(profile),point)

loft('cheeks',[(-.539,.14,.14,.051),(-.52,.39,.36,.053),(-.469,.54,.474,.057),(-.369,.658,.531,.051),(-.2,.719,.581,.024),(-.03,.74,.603,0),(.125,.737,.593,-.015),(.31,.684,.567,-.035),(.474,.54,.47,-.055),(.574,.31,.33,-.05),(.62,.09,.1,-.04)],.78,36)

def fringe(a,j,park):
    x=sin(a)
    front=cos(a)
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
    return (.778*signed(x,.86)*r-.034*t,y,.692*signed(front,.86)*r-.037)
for name in ['part','bangs']:
    surface(name,56,10,lambda a,j:fringe(a,j,name=='bangs'))
loft('shirt',[(-.5,.43,.434,0),(-.46,.485,.49,0),(-.34,.5,.5,0),(.19,.459,.46,0),(.365,.424,.432,0),(.49,.274,.301,0),(.5,.23,.26,0)],.76)
loft('pouch',[(-.5,.389,.345,0),(-.43,.48,.46,0),(-.3,.5,.5,0),(.32,.5,.5,0),(.453,.47,.467,0),(.5,.4,.37,0)],.42)
loft('brim',[(-.5,.46,.46,0),(-.27,.5,.5,0),(.26,.5,.5,0),(.5,.456,.456,0)],.78)
loft('shoe',[(-.5,.436,.443,0),(-.38,.5,.5,0),(-.12,.497,.497,0),(.087,.465,.47,-.017),(.22,.416,.366,-.099),(.43,.407,.293,-.18),(.5,.386,.28,-.18)],.69)
loft('cap',[(-.5,.475,.47,0),(-.42,.5,.5,0),(-.156,.479,.479,0),(.08,.428,.428,0),(.297,.325,.325,0),(.45,.188,.188,0),(.5,.05,.05,0)],.94,28)
out=base/'src/render/patterns.ts'
out.write_text('// Generated from tools/portrait.py. Signed 16-bit XYZ rings.\nexport const patterns = '+json.dumps(patterns,indent=1)+' as const\n')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'portrait-studio.blend'),copy=True)
