import * as T from 'three'
import {sculptPiece,assemble} from '../parts/soft-form.ts'
import type {Bone,Part,Plan} from './plan.ts'

export type Pelt={geometry:T.BufferGeometry,triangles:number}
const reachOf=(b:Bone,x:number,y:number,z:number)=>{
 const dx=b.to[0]-b.at[0],dy=b.to[1]-b.at[1],dz=b.to[2]-b.at[2],l=dx*dx+dy*dy+dz*dz
 const t=l?Math.min(1,Math.max(0,((x-b.at[0])*dx+(y-b.at[1])*dy+(z-b.at[2])*dz)/l)):0
 return Math.hypot(x-b.at[0]-dx*t,y-b.at[1]-dy*t,z-b.at[2]-dz*t)/b.r
}
// Which bones may move a part: everything, one bone, or its left/right twin.
function movers(bones:Bone[],part:Part,x:number,z:number){
 const {bind}=part;if(!bind)return bones.filter(b=>b.name!=='eyes'&&!b.name.startsWith('ear')&&!b.name.startsWith('wing')&&b.name!=='jaw')
 const side=x>0?'L':'R'
 if(bind==='foot'){const feet=bones.filter(b=>/^[FH]?[LR]f$/.test(b.name)&&Math.sign(b.at[0])===Math.sign(x));return [feet.reduce((a,b)=>Math.abs(a.at[2]-z)<Math.abs(b.at[2]-z)?a:b)]}
 const own=bones.filter(b=>b.name===bind||b.name===bind+side)
 return own.length?own:bones.filter(b=>b.name.replace(/\d+$/,'')===bind)
}
/** Sculpts one animal in its standing pose, a part at a time, so a busy page can spread the work over frames. `coarse` makes the small stand-in for far away. */
export function* sculpting(plan:Plan,coarse=1):Generator<undefined,Pelt>{
 const {middle:[mx,my,mz],half}=plan,k=half/1.7,geos:T.BufferGeometry[]=[]
 for(const part of plan.parts){
  if(coarse>1&&part.near)continue
  const cell=(part.cell??plan.cell)*(part.cell&&coarse>1?Math.min(coarse,1.9):coarse)/k
  const skin=sculptPiece({cell,
   form:(x,y,z)=>part.form(x*k+mx,y*k+my,z*k+mz)/k,
   ...(part.within&&{within:(x:number,y:number,z:number)=>part.within!(x*k+mx,y*k+my,z*k+mz)/k}),
   paint:typeof part.paint==='number'?part.paint:(x,y,z)=>(part.paint as (x:number,y:number,z:number)=>number)(x*k+mx,y*k+my,z*k+mz)})
  const g=assemble([skin]),p=g.attributes.position!,n=p.count,plain=new Float32Array(n).fill(part.plain??0)
  for(let i=0;i<n;i++)p.setXYZ(i,p.getX(i)*k+mx,p.getY(i)*k+my,p.getZ(i)*k+mz)
  g.setAttribute('plain',new T.BufferAttribute(plain,1))
  if(coarse===1)weigh(g,plan.bones,part)
  geos.push(g);yield
 }
 const geometry=join(geos),[w,l]=plan.room
 geometry.boundingSphere=new T.Sphere(new T.Vector3(mx,my,mz),half*1.35+w*.2+l*.1)
 return {geometry,triangles:geometry.index!.count/3}
}
export function pelt(plan:Plan,coarse=1){const work=sculpting(plan,coarse);for(;;){const {done,value}=work.next();if(done)return value}}
function weigh(g:T.BufferGeometry,bones:Bone[],part:Part){
 const p=g.attributes.position!,index=new Uint8Array(p.count*4),weight=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),own=movers(bones,part,x,z)
  const best=own.map(b=>({b:bones.indexOf(b),w:1/(reachOf(b,x,y,z)**5+.02)})).sort((a,b)=>b.w-a.w).slice(0,4),sum=best.reduce((s,b)=>s+b.w,0)
  best.forEach((b,j)=>{index[i*4+j]=b.b;weight[i*4+j]=b.w/sum})
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(index,4));g.setAttribute('skinWeight',new T.BufferAttribute(weight,4))
}
function join(list:T.BufferGeometry[]){
 const g=new T.BufferGeometry(),index:number[]=[];let from=0
 for(const a of list){for(const i of a.index!.array)index.push(i+from);from+=a.attributes.position!.count}
 for(const name of Object.keys(list[0]!.attributes)){
  const first=list[0]!.attributes[name]!,size=first.itemSize,Kind=first.array.constructor as new(n:number)=>Float32Array,all=new Kind(from*size);let at=0
  for(const a of list){all.set(a.attributes[name]!.array as Float32Array,at);at+=a.attributes[name]!.array.length}
  g.setAttribute(name,new T.BufferAttribute(all,size))
 }
 g.setIndex(index);return g
}

