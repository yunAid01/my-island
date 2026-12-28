import * as T from 'three'
import type {Leg,P3,Plan} from './plan.ts'
import type {Pose} from './pose.ts'

const v=new T.Vector3(),h=new T.Vector3(),inverse=new T.Matrix4(),clamp=T.MathUtils.clamp
// A long neck bends most where it leaves the shoulders.
const share=(i:number,n:number)=>n===1?1:n>3?[.55,.2,.15,.1][i]!:i?.3/(n-1):.7
const angle=(y:number,z:number)=>Math.atan2(-z,-y)
type Limb={leg:Leg,upper:T.Bone,lower:T.Bone,foot:T.Bone,parent:T.Bone,at:T.Vector3,l1:number,l2:number,a1:number,a2:number}
export type Skin={geometry:T.BufferGeometry,material:T.Material}
/** One animal's bones, and the way a pose and four planted feet bend them. */
export function rig(plan:Plan,{geometry,material}:Skin){
 const bones=plan.bones.map(b=>{const o=new T.Bone();o.name=b.name;return o}),by=(name:string)=>bones[plan.bones.findIndex(b=>b.name===name)]
 const spot=(name:string|null):P3=>plan.bones.find(b=>b.name===name)?.at??[0,0,0]
 plan.bones.forEach((b,i)=>{const p=spot(b.parent);bones[i]!.position.set(b.at[0]-p[0],b.at[1]-p[1],b.at[2]-p[2]);if(b.parent)by(b.parent)!.add(bones[i]!)})
 const mesh=new T.SkinnedMesh(geometry,material);mesh.add(bones[0]!);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.boundingSphere=geometry.boundingSphere!
 const hips=by('hips')!,chest=by('chest')!,necks=bones.filter(b=>b.name.startsWith('neck')),head=by('head')!,eyes=by('eyes')!,tails=bones.filter(b=>b.name.startsWith('tail')),trunks=bones.filter(b=>b.name.startsWith('trunk'))
 const pair=(n:string)=>[by(n+'L'),by(n+'R')],ears=pair('ear'),wings=pair('wing'),base=hips.position.clone()
 const limbs:Limb[]=plan.legs.map(leg=>{
  const upper=by(leg.name+'u')!,lower=by(leg.name+'l')!,foot=by(leg.name+'f')!,[,hy,hz]=leg.hip,[,ky,kz]=leg.knee,[,fy,fz]=leg.foot
  upper.rotation.order='ZXY'
  return {leg,upper,lower,foot,parent:upper.parent as T.Bone,at:upper.position.clone(),l1:Math.hypot(ky-hy,kz-hz),l2:Math.hypot(fy-ky,fz-kz),a1:angle(ky-hy,kz-hz),a2:angle(fy-ky,fz-kz)}
 })
 const chestAt=new T.Matrix4(),frames=new Map<T.Bone,T.Matrix4>([[hips,hips.matrix],[chest,chestAt]])
 return {mesh,limbs,head,
  /** `feet`: where each ankle must be, in the animal's own space; `toes`: how far each foot tips. */
  bend(p:Pose,feet:T.Vector3[],toes:number[]){
   hips.position.set(base.x,base.y-p.drop,base.z+p.ahead);hips.rotation.set(p.pitch,0,p.roll);chest.rotation.set(p.arch,p.spine,0)
   const n=necks.length;necks.forEach((b,i)=>b.rotation.set(p.neck*share(i,n),p.neckYaw/n,0,'YXZ'))
   head.rotation.set(p.head,p.headYaw,p.headRoll,'YXZ');eyes.scale.y=1-.93*clamp(p.lids,0,1)
   ears.forEach((b,i)=>b?.rotation.set(0,(i?-1:1)*p.ear,0));wings.forEach((b,i)=>b?.rotation.set(p.wing*.25,(i?1:-1)*p.wing*.25,(i?-1:1)*p.wing))
   tails.forEach((b,i)=>b.rotation.set(-p.tailUp*(i?-.35:1),p.tail*(1-i*.2),0));trunks.forEach((b,i)=>b.rotation.x=p.trunk[i]!)
   hips.updateMatrix();chest.updateMatrix();chestAt.multiplyMatrices(hips.matrix,chest.matrix)
   limbs.forEach((l,i)=>{
    const m=frames.get(l.parent)!;h.copy(l.at).applyMatrix4(m);v.copy(feet[i]!).sub(h).transformDirection(inverse.copy(m).invert()).multiplyScalar(h.distanceTo(feet[i]!))
    const rx=l.leg.foot[0]-l.leg.hip[0],out=clamp(Math.atan2(v.x-rx,Math.max((l.l1+l.l2)*.25,-v.y)),-.75,.75),y=v.y*Math.cos(out)-(v.x-rx)*Math.sin(out),z=v.z
    const d=clamp(Math.hypot(y,z),Math.abs(l.l1-l.l2)+.02*l.l1,(l.l1+l.l2)*.999),way=angle(y,z),bend=l.leg.bend
    const up=way-bend*Math.acos(clamp((l.l1**2+d*d-l.l2**2)/(2*l.l1*d),-1,1)),low=way+bend*Math.acos(clamp((l.l2**2+d*d-l.l1**2)/(2*l.l2*d),-1,1))
    l.upper.rotation.set(up-l.a1,0,out);l.lower.rotation.x=low-l.a2-(up-l.a1);l.foot.rotation.x=toes[i]!-(low-l.a2)-(p.pitch+(l.parent===chest?p.arch:0))
   })
  },
  /** Where the mouth is when the body is held like this, in the animal's own space. */
  mouth(out:T.Vector3){mesh.updateMatrixWorld(true);const at=spot('head');return mesh.worldToLocal(out.set(plan.mouth[0]-at[0],plan.mouth[1]-at[1],plan.mouth[2]-at[2]).applyMatrix4(head.matrixWorld))}
 }
}
export type Rig=ReturnType<typeof rig>
/** How far the neck must tip for the mouth to touch `level`; `nod` is how much of it the head gives back. */
export function reachDown(r:Rig,pose:Pose,nod:number,level:number){
 const feet=r.limbs.map(l=>new T.Vector3(...l.leg.foot)),at=new T.Vector3();let best=0,low=9
 for(let m=0;m<2.9;m+=.03){r.bend({...pose,neck:m,head:m*nod},feet,feet.map(()=>0));const {y}=r.mouth(at);if(y<low){low=y;best=m}if(y<=level)break}
 return best
}
