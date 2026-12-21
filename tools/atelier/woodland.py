"""blender -b --factory-startup --python tools/atelier/woodland.py"""
import base64, json, struct, sys, zlib
from math import sin, cos, tau
from pathlib import Path
import bpy
from mathutils import Vector

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
sys.dont_write_bytecode = True
import shapes as art

# Bands follow each woody axis. The taper and fluting continue through a fork.
def limb(points, color, n=7):
    path = [Vector(p[:3]) for p in points]
    rows = []
    for i, point in enumerate(path):
        v = (path[min(i+1,len(path)-1)] - path[max(i-1,0)]).normalized()
        if not i:
            x = v.orthogonal().normalized()
        z = x.cross(v).normalized()
        x = v.cross(z).normalized()
        rows.append([point + (cos(a)*x+sin(a)*z)*points[i][3]*(1+.075*sin(3*a)) for a in [tau*j/n for j in range(n)]])
    art.skin("Cambium",color,rows)

def base(color):
    limb([(0,-.52,0,.95),(.04,.53,0,.65),(-.18,1.7,.1,.5),(.16,3.2,0,.41),(.1,5,0,.24)],color,10)
    for i in range(6):
        a=i*2.4
        limb([(0,1,0,.39),(.73*cos(a),.25,.73*sin(a),.3),
              ((1.7+.22*sin(i))*cos(a),-.21,1.65*sin(a),.085)],color,5)

def crown(p,r,h,color,seed,fir=False):
    # Stagger the notched hem and top of each bough, with gaps between skirts.
    rows=[]
    for level,(y,width) in enumerate([(-.78,.35),(-.63,1),(-.18,.81),(1,.025)] if fir
                                    else [(-.81,.35),(-.42,.88),(.13,1),(.75,.68),(1,.19)]):
        row=[]
        for j in range(16):
            a=tau*j/16+.08*level+seed
            d=width*r*(1+.12*sin(3*a+seed)+.07*cos(5*a)-(.19 if fir else .085)*(j%2))
            lift=(.29*(j%2)-.16 if fir and level==1 else .08*sin(4*a+seed))
            row.append((d*cos(a)+.12*r*y,h*(y+lift),d*sin(a)*(.94 if fir else .85)))
        rows.append(row)
    art.skin("Needle fans" if fir else "Leaf sprays",color,rows,p)

def maple():
    bark=0x794532
    base(bark)
    for i in range(8):
        a=i*2.4
        d=2.62-i*.19
        x,z,y=d*cos(a),d*sin(a),4.25+.42*i+.24*cos(i*3)
        limb([(0,1.45+.38*i,0,.31),(x*.66,y-1.46,z*.43,.23),(x,y,z,.103)],bark)
        crown((x,y,z),1.85,1.2,[0xb83139,0xdd4834,0xf56839,0xf59545][i//2],a)
        crown((x*1.22,y-.55,z*1.2),.98,.58,[0xc3372e,0xe75531,0xff8039][i%3],a)
    crown((0,7.35,0),1.74,1.17,0xffa546,.4)

def willow():
    base(0x725136)
    crown((0,6.4,0),2.45,1.53,0x9fc95a,.5)
    for i in range(8):
        a=i*tau/8
        x,z=2.24*cos(a),2.24*sin(a)
        limb([(0,2.3,0,.34),(x*.51,4.9,z*.51,.24),(x,5.32,z,.115)],0x725136)
        crown((x,5.6+.2*sin(i),z),1.64,1.4,[0x81be56,0x67a952][i%2],a)
        for j in range(6):
            b=a+.124*(j-2.5)
            length=3.48+1.24*sin(j*2.8+i)
            rows=[]
            for k,w in enumerate([.13,.32,.31,.25,.025]):
                t=k/4
                d=2.64+sin(1.74*t)*.76+.27*cos(11*b)
                y=5.84-length*t
                rows.append([((d+r)*cos(b)-l*sin(b),y,(d+r)*sin(b)+l*cos(b))
                             for l,r in [(-w,0),(0,w*.5),(w,0),(0,-w*.32)]])
            art.skin("Hanging fronds",[0x4f9a52,0x72ba58,0x91c850][(i+j)%3],rows)

def pine():
    base(0x814d35)
    for x,z,h,scale in [(0,0,10.25,1),(-1.88,.8,7.75,.74),(1.75,.23,6.46,.64)]:
        limb([(0,1.6,0,.41),(x*.85,3.28,z,.31),(x,h-.36,z,.08)],0x71422e)
        for j,c in enumerate([0x166152,0x22785c,0x338c67,0x53a470]):
            crown((x,h-(5.7-j*1.37)*scale,z),(3.19-.53*j)*scale,2.22*scale,c,j,True)

def birch():
    for i,(x,z,h) in enumerate([(-1.65,.45,7.3),(.37,-.8,9.42),(1.51,.55,6.21)]):
        path=[(x*t+.13*sin(6*t),h*t,z*t,.34-.19*t) for t in [-.08,.05,.28,.63,.91]]
        limb(path,0xf1dfbb,9)
        for j in range(8):
            t=.08+.057*j
            a=2.4*j+i
            p=(x*t+.13*sin(6*t),h*t,z*t)
            scar=[(p[0]+.34*cos(a+b),p[1]+dy,p[2]+.34*sin(a+b)) for b,dy in [(-.85,0),(-.22,.079),(.88,0),(0,-.073)]]
            art.mesh("Bark seam",0x654839,scar,[(0,1,2,3)])
        for j in range(4):
            d=1.36 if j<3 else 0
            a=j*2.4+i
            p=(x+d*cos(a),h-2.51+.78*j,z+d*sin(a))
            limb([(x*.51,h*.48,z*.51,.115),(*p,.047)],0xcab18a,5)
            crown(p,1.23 if j<3 else 1.47,1.45,[0x689939,0x90b638,0xc7cd43,0xf5d35d][j],a)

def export(draw):
    col=bpy.data.collections.new(draw.__name__)
    bpy.context.scene.collection.children.link(col)
    art.collection=col
    draw()
    bpy.context.view_layer.update()
    vertices,indices=[],[]
    for obj in col.objects:
        m=art.basis.inverted() @ obj.matrix_world
        geo=obj.data
        geo.calc_loop_triangles()
        offset=len(vertices)
        rgb=geo.materials[0]['srgb'].to_bytes(3,'big')
        for v in geo.vertices:
            vertices.append(struct.pack('<hhh',*(round(x*1024) for x in m @ v.co))+rgb)
        for tri in geo.loop_triangles:
            indices.extend(offset+i for i in tri.vertices)
    raw=struct.pack('<H',len(vertices))+b''.join(vertices)+struct.pack('<%dH'%len(indices),*indices)
    print(draw.__name__,len(indices)//3,'triangles')
    return base64.b64encode(zlib.compress(raw,9)).decode()

data={draw.__name__:export(draw) for draw in (maple,willow,pine,birch)}
(here.parents[1]/'src/render/woodland-data.ts').write_text(
    '// Generated by tools/atelier/woodland.py\nexport const woodlandData='+json.dumps(data,indent=1)+' as const\n',encoding='utf8')
