import * as T from 'three'
import type {Joiner} from './house-kit.ts'

// Soft shapes for what stands on a home islet: rounded stones, cushioned blocks,
// leaves laid like shingles and petals. Each costs a handful of triangles,
// because a player may set out hundreds of them.
type Turn={rx?:number,ry?:number,rz?:number}
export const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const {abs,sign,sin,cos,PI,max,min}=Math

export function painter(k:Joiner){
 const at:number[]=[],turn:number[]=[],rgb:number[]=[],faces:number[]=[]
 return {
  dot(p:T.Vector3,n:T.Vector3,c:T.Color,s=1){
   const l=n.length()||1
   at.push(p.x,p.y,p.z);turn.push(n.x/l,n.y/l,n.z/l);rgb.push(c.r*s,c.g*s,c.b*s)
   return at.length/3-1
  },
  face(...corners:number[]){faces.push(...corners)},
  done(){
   if(!faces.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(turn,3))
   g.setIndex(faces);k.paintOwn(g,rgb);g.dispose()
  }
 }
}
export type Painter=ReturnType<typeof painter>

// A stone worn round: a cube blown up to a pillow, a little uneven all over.
export function rock(k:Joiner,c:number,x:number,y:number,z:number,w:number,h:number,d:number,{turn,cuts=2,power=4,rough=.05}:{turn?:Turn,cuts?:number,power?:number,rough?:number}={}){
 const at:number[]=[],normal:number[]=[],index:number[]=[],size=[w/2,h/2,d/2],phase=k.roll()*9
 for(let axis=0;axis<3;axis++)for(const s of [-1,1]){
  const first=at.length/3
  for(let i=0;i<=cuts;i++)for(let j=0;j<=cuts;j++){
   const p=[0,0,0];p[axis]=s;p[(axis+1)%3]=i/cuts*2-1;p[(axis+2)%3]=j/cuts*2-1
   const l=(abs(p[0]!)**power+abs(p[1]!)**power+abs(p[2]!)**power)**(1/power)*(1+rough*sin(phase+p[0]!*2.3+p[1]!*4.1+p[2]!*3.2))
   const q=p.map(v=>v/l)
   at.push(...q.map((v,n)=>v*size[n]!));normal.push(...q.map((v,n)=>sign(v)*abs(v)**(power*.6)/size[n]!))
   if(i&&j){const a=first+(i-1)*(cuts+1)+j-1,b=a+cuts+1;index.push(...(s>0?[a,b,b+1,a,b+1,a+1]:[a,b+1,b,a,a+1,b+1]))}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(index);g.normalizeNormals()
 k.put(g,c,x,y,z,turn,.05);g.dispose()
}
// The seen side of a laid block, looking along +z, its rim eased back into the joint.
export function cushion(k:Joiner,c:number,x:number,y:number,z:number,w:number,h:number,deep=.05,ease=.035,vary=.05){
 const at:number[]=[],normal:number[]=[]
 for(const [e,out,n] of [[ease,deep,.22],[0,0,1.3]] as const)for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]] as const){
  at.push(s*(w/2-e),t*(h/2-e),out);const l=Math.hypot(n,n,1);normal.push(s*n/l,t*n/l,1/l)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setIndex([0,1,2,0,2,3,...[0,1,2,3].flatMap(i=>{const j=(i+1)%4;return [i+4,j+4,j,i+4,j,i]})])
 k.put(g,c,x,y,z,undefined,vary);g.dispose()
}
// A bead with a round shade on few faces.
const seeds=[new T.OctahedronGeometry(1),new T.IcosahedronGeometry(1,0),new T.IcosahedronGeometry(1,1)]
for(const g of seeds){g.deleteAttribute('uv');g.setAttribute('normal',g.getAttribute('position').clone())}
export function bead(k:Joiner,c:number,x:number,y:number,z:number,w:number,h=w,d=w,fine:0|1|2=1,turn?:Turn){
 const g=seeds[fine]!.clone();g.scale(w,h,d);g.normalizeNormals();k.put(g,c,x,y,z,turn,.03);g.dispose()
}

// A thin ring on few faces, for ironwork and rope.
export function loop(k:Joiner,c:number,x:number,y:number,z:number,r:number,thick:number,turn?:Turn,round=11){
 const g=new T.TorusGeometry(r,thick,4,round);k.put(g,c,x,y,z,turn,.02);g.dispose()
}
// A flat stone with an uneven outline, its rim rolled over into the grass.
export function pebble(k:Joiner,c:number,x:number,z:number,w:number,d:number,top:number,sides=18){
 const at=[0,top,0],index:number[]=[],a0=k.roll()*6,rows=[[.62,top],[.88,top-.008],[1,top-.045],[.97,top-.2]] as const
 for(const [r,y] of rows)for(let i=0;i<sides;i++){const a=i*2*PI/sides,q=r*(1+.045*sin(a*2+a0)+.04*sin(a*3+a0*2)+.018*sin(a*5));at.push(w/2*q*cos(a),y,d/2*q*sin(a))}
 for(let i=0;i<sides;i++){const j=(i+1)%sides;index.push(0,j+1,i+1);for(let n=0;n<rows.length-1;n++){const a=1+n*sides+i,b=1+n*sides+j;index.push(a,b,b+sides,a,b+sides,a+sides)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
 k.put(g,c,x,0,z,undefined,.03);g.dispose()
}

// One folded leaf. Its light follows the mass it grows on, so the whole stays soft.
const side=vec(0,0,0)
export function leaf(p:Painter,o:T.Vector3,out:T.Vector3,along:T.Vector3,length:number,wide:number,c:T.Color,shade=1){
 side.crossVectors(along,out).normalize()
 const put=(u:number,v:number,h:number,s:number)=>p.dot(
  o.clone().addScaledVector(along,u*length).addScaledVector(side,v*wide).addScaledVector(out,h*length),
  out.clone().addScaledVector(side,v*.8).addScaledVector(along,(u-.4)*.5),c,shade*s)
 const base=put(0,0,-.06,.72),l=put(.4,-.5,.05,.95),r=put(.4,.5,.05,.95),tip=put(1,0,.09,1.12),rib=put(.52,0,.2,1.05)
 p.face(rib,l,base,rib,base,r,rib,tip,l,rib,r,tip)
}
export type Green={low:number,mid:number,high:number}
export const garden:Green={low:0x4c8a3c,mid:0x74b04c,high:0xa3cf63}
export function greens({low,mid,high}:Green){
 const a=new T.Color(low),b=new T.Color(mid),c=new T.Color(high),out=new T.Color()
 return (t:number)=>{const u=min(1,max(0,t));return u<.5?out.lerpColors(a,b,u*2):out.lerpColors(b,c,u*2-1)}
}
// Leaves all over a surface given as points with the way out.
export function leafage(k:Joiner,spots:readonly {o:T.Vector3,out:T.Vector3,t:number}[],size:number,wide:number,green:Green=garden){
 const p=painter(k),tone=greens(green),along=vec(0,0,0)
 for(const {o,out,t} of spots){
  along.set(out.x*.9+(k.roll()-.5)*.9,-.95,out.z*.9+(k.roll()-.5)*.9)
  along.addScaledVector(out,-along.dot(out)).normalize()
  const s=size*(.85+.3*k.roll())
  leaf(p,o.clone().addScaledVector(along,-s*.45),out,along,s,s*wide,tone(t),.88+.24*k.roll())
 }
 p.done()
}
// A clipped ball of leaves.
export function clipped(k:Joiner,x:number,y:number,z:number,r:number,size:number,green:Green=garden,h=r){
 const n=Math.round(15*r*(r+h)/2/(size*size*.8)),spots=[]
 bead(k,new T.Color(green.low).multiplyScalar(.96).getHex(),x,y,z,r*.96,h*.96,r*.96,2)
 for(let i=0;i<n;i++){
  const v=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-v*v)
  spots.push({o:vec(x+q*cos(a)*r,y+v*h,z+q*sin(a)*r),out:vec(q*cos(a)/r,v/h,q*sin(a)/r).normalize(),t:.5+.5*v})
 }
 leafage(k,spots,size,.82,green)
}
// A flat little flower lying on a surface.
export function floret(k:Joiner,c:number,o:T.Vector3,out:T.Vector3,r:number,heart=0xffcf4a,petals=5){
 const p=painter(k),ink=new T.Color(c),core=new T.Color(heart),u=vec(0,1,0).addScaledVector(out,-out.y)
 if(u.lengthSq()<.02)u.set(1,0,0).addScaledVector(out,-out.x)
 u.normalize();const v=vec(0,0,0).crossVectors(out,u),lift=o.clone().addScaledVector(out,r*.12)
 const at=(a:number,d:number,h:number)=>lift.clone().addScaledVector(u,cos(a)*d).addScaledVector(v,sin(a)*d).addScaledVector(out,h)
 for(let i=0;i<petals;i++){
  const a=i*2*PI/petals,w=PI/petals
  const m=p.dot(lift,out,ink,.8),l=p.dot(at(a-w*.86,r*.78,r*.14),out,ink,.96),t=p.dot(at(a,r*1.04,r*.2),out,ink,1.04),e=p.dot(at(a+w*.86,r*.78,r*.14),out,ink,.96)
  p.face(m,l,t,m,t,e)
 }
 const top=p.dot(lift.clone().addScaledVector(out,r*.34),out,core,1.05),rim=Array.from({length:5},(_,i)=>p.dot(at(i*2*PI/5,r*.3,r*.12),at(i*2*PI/5,1,.4).sub(lift),core,.88))
 rim.forEach((a,i)=>p.face(top,a,rim[(i+1)%5]!))
 p.done()
}
