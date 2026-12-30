import {rolled} from '../../world/land/chance.ts'
import * as T from 'three'

// Hand tools for growing a tree out of one mesh: fluted bark, a dark inner
// crown and overlapping leaves laid over it like shingles. Everything is in
// metres, stands on y=0 and comes from a fixed seed, so every device grows the
// same tree. plantPart: 0 bark, 1 inner crown, 2 leaves, 3 fruit and its stalk.
export type Ring=readonly [x:number,y:number,z:number,r:number]
export type Blob=readonly [x:number,y:number,z:number,r:number,ry?:number]
export type Foliage={low:number,mid:number,high:number,leaf:number,wide:number,density:number,point?:number,lift?:number}
const {sin,cos,PI,hypot,max,min}=Math
const up=new T.Vector3(0,1,0)

export function sculptor(seed:number){
 const at:number[]=[],turn:number[]=[],rgb:number[]=[],part:number[]=[],faces:number[]=[]
 const roll=rolled(seed)
 function vertex(x:number,y:number,z:number,nx:number,ny:number,nz:number,c:T.Color,k:number,p:number){
  at.push(x,y,z)
  const l=hypot(nx,ny,nz)||1
  turn.push(nx/l,ny/l,nz/l)
  rgb.push(min(1,c.r*k),min(1,c.g*k),min(1,c.b*k));part.push(p)
  return part.length-1
 }
 // A limb through the given rings. `flute` folds the bark and splays the roots.
 function limb(rings:readonly Ring[],sides:number,paint:(t:number,a:number)=>readonly [T.Color,number],p=0,flute=0){
  const axis=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),first=part.length
  rings.forEach(([x,y,z,r],i)=>{
   const a=rings[max(0,i-1)]!,b=rings[min(rings.length-1,i+1)]!
   axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   u.set(1,0,0).addScaledVector(axis,-axis.x)
   if(u.lengthSq()<.05)u.set(0,0,1).addScaledVector(axis,-axis.z)
   u.normalize();v.crossVectors(u,axis)
   for(let j=0;j<sides;j++){
    const w=j*2*PI/sides,root=flute*max(0,1-i/2.2),k=r*(1+root*max(0,cos(w*5+.6))+.05*flute*sin(w*3+y))
    const nx=cos(w)*u.x+sin(w)*v.x,ny=cos(w)*u.y+sin(w)*v.y,nz=cos(w)*u.z+sin(w)*v.z
    const [c,shade]=paint(i/(rings.length-1),w)
    vertex(x+nx*k,y+ny*k,z+nz*k,nx,ny+root*.5,nz,c,shade,p)
   }
  })
  for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){
   const a=first+(i-1)*sides+j,b=first+(i-1)*sides+(j+1)%sides
   faces.push(a,a+sides,b,b,a+sides,b+sides)
  }
  const [x,y,z]=rings.at(-1)!,[c,shade]=paint(1,0),tip=vertex(x,y,z,axis.x,axis.y,axis.z,c,shade,p),last=first+(rings.length-1)*sides
  for(let j=0;j<sides;j++)faces.push(last+j,tip,last+(j+1)%sides)
 }
 // One folded blade. The midrib rises, the edges fall, and the light on it
 // follows the crown so the whole mass still turns like one soft volume.
 const side=new T.Vector3()
 function blade(o:T.Vector3,out:T.Vector3,along:T.Vector3,len:number,wide:number,c:T.Color,k:number,{lift=.2,point=.5,p=2}={}){
  side.crossVectors(along,out).normalize()
  const put=(u:number,v:number,h:number,s:number)=>vertex(
   o.x+along.x*u*len+side.x*v*wide+out.x*h*len,o.y+along.y*u*len+side.y*v*wide+out.y*h*len,o.z+along.z*u*len+side.z*v*wide+out.z*h*len,
   out.x+side.x*v*.75+along.x*(u-.4)*.55,out.y+side.y*v*.75+along.y*(u-.4)*.55,out.z+side.z*v*.75+along.z*(u-.4)*.55,c,k*s,p)
  const base=put(0,0,-.05,.62),l1=put(.36,-.5,lift*.45,.9),r1=put(.36,.5,lift*.45,.9),l2=put(.72,-.5*point-.1,lift*.8,1.02),r2=put(.72,.5*point+.1,lift*.8,1.02)
  const tip=put(1,0,lift*.7,1.13),rib=put(.5,0,lift+.03,1.07)
  faces.push(rib,l1,base,rib,base,r1,rib,l2,l1,rib,r1,r2,rib,tip,l2,rib,r2,tip)
 }
 const inside=(blobs:readonly Blob[],self:number,x:number,y:number,z:number)=>blobs.some(([a,b,c,r,ry=r],i)=>i!==self&&hypot((x-a)/r,(y-b)/ry,(z-c)/r)<.9)
 const ball=new T.IcosahedronGeometry(1,1)
 function crown(blobs:readonly Blob[],f:Foliage){
  const low=new T.Color(f.low),mid=new T.Color(f.mid),high=new T.Color(f.high),c=new T.Color()
  const floor=min(...blobs.map(([,y,,r,ry=r])=>y-ry)),top=max(...blobs.map(([,y,,r,ry=r])=>y+ry))
  const o=new T.Vector3(),out=new T.Vector3(),along=new T.Vector3()
  const tone=(y:number,ny:number)=>{
   const t=(y-floor)/(top-floor)*.62+(ny*.5+.5)*.38
   return t<.5?c.lerpColors(low,mid,t*2):c.lerpColors(mid,high,t*2-1)
  }
  const mesh=ball.getAttribute('position')
  blobs.forEach(([x,y,z,r,ry=r],i)=>{
   const first=part.length
   for(let j=0;j<mesh.count;j++){
    const a=mesh.getX(j),b=mesh.getY(j),d=mesh.getZ(j)
    tone(y+b*ry,b);vertex(x+a*r*.93,y+b*ry*.93,z+d*r*.93,a,b,d,c,.42+.22*(b*.5+.5),1)
   }
   for(let j=0;j<mesh.count;j+=3)faces.push(first+j,first+j+1,first+j+2)
   const count=Math.round(f.density*4*PI*r*(r+ry)/2/(f.leaf**2*f.wide))
   for(let j=0;j<count;j++){
    const h=1-2*(j+.5)/count,w=j*2.39996+i,q=Math.sqrt(1-h*h)
    if(h<-.62)continue
    const px=x+q*cos(w)*r,py=y+h*ry,pz=z+q*sin(w)*r
    if(inside(blobs,i,px,py,pz))continue
    out.set(q*cos(w)/r,h/ry,q*sin(w)/r).normalize()
    along.set(out.x*.9+(roll()-.5)*.75,-.95,out.z*.9+(roll()-.5)*.75)
    along.addScaledVector(out,-along.dot(out)).normalize()
    const len=f.leaf*(.86+.32*roll())
    o.set(px,py,pz).addScaledVector(along,-len*.42).addScaledVector(out,-.09*r)
    tone(py,h)
    blade(o,out,along,len,len*f.wide,c,.86+.3*roll(),{lift:f.lift??.16,point:f.point??.5})
   }
  })
 }
 // Where the crown ends when you walk out from the trunk at this height.
 function edge(blobs:readonly Blob[],a:number,y:number){
  let far=0
  for(const [x,b,z,r,ry=r] of blobs){
   const s=r*r*(1-((y-b)/ry)**2)
   if(s<=0)continue
   const along=x*sin(a)+z*cos(a),off=x*x+z*z-along*along
   if(s>off)far=max(far,along+Math.sqrt(s-off))
  }
  return far
 }
 function bake(name:string){
  const g=new T.BufferGeometry();g.name=name
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  g.setAttribute('normal',new T.Int8BufferAttribute(turn.map(v=>Math.round(v*127)),3,true))
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb.map(v=>Math.round(v*255)),3,true))
  g.setAttribute('plantPart',new T.Uint8BufferAttribute(part,1))
  g.setIndex(faces);g.computeBoundingBox();g.computeBoundingSphere()
  return g
 }
 return {vertex,limb,blade,crown,edge,bake,roll,up,mark:()=>faces.length}
}
export type Sculptor=ReturnType<typeof sculptor>
// Bark that is darker near the ground and in its folds.
export const bark=(hex:number,dark=.62)=>{
 const c=new T.Color(hex)
 return (t:number,a:number)=>[c,dark+(1.02-dark)*Math.min(1,t*1.7+.2)+.1*Math.sin(a*5+t*9)] as const
}
