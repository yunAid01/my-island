import * as T from 'three'
import type {Kind} from '../../world/zoo/habits.ts'
import {dice} from '../../world/zoo/habits.ts'
import {beast,type Beast,type Visitor,type Yard} from './beast.ts'
import {coatMaterial} from './coat.ts'
import {kinds,type Look} from './kinds/index.ts'
import type {Plan} from './plan.ts'
import type {Skin} from './rig.ts'
import {shadows} from './shadows.ts'
import {pelt,sculpting} from './skin.ts'

export type Resident={kind:Kind,look?:Look,x:number,z:number,yaw:number,size:number,young?:boolean,yard:Yard}
type One={who:Resident,look:Look,seed:number,x:number,z:number,yaw:number,y:number,live:Beast|undefined,near:boolean}
type Body={plan:Plan,skin?:Skin,work?:ReturnType<typeof sculpting>,far:T.InstancedMesh,material:T.Material}
/** `near`: from how far animals move, in metres. `most`: how many may move at once. `cast`: the scene has a sun that throws real shadows. */
export type Limits={near:number,most:number,cast?:boolean}
const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),k=new T.Vector3()
/**
 * A zoo full of animals. The ones close to the eye are whole and move on their
 * own; the rest stand still as light stand-ins, one draw for each kind. Whole
 * bodies are sculpted when their kind first comes near, a part each frame.
 */
export function herd(list:readonly Resident[],{near,most,cast=false}:Limits){
 const root=new T.Group(),looks=new Map<Look,Body>(),shade=shadows(list.length,cast);root.name='zoo-herd';root.add(shade.mesh)
 const all:One[]=list.map((who,i)=>({who,look:who.look??who.kind,seed:i,x:who.x,z:who.z,yaw:who.yaw,y:who.yard.pool?.level??who.yard.ground(who.x,who.z),live:undefined,near:false}))
 for(const look of new Set(all.map(a=>a.look))){
  const plan=kinds[look](),material=coatMaterial(plan.kind,plan.coat,plan.fuzz),far=new T.InstancedMesh(pelt(plan,2.6).geometry,material,all.filter(a=>a.look===look).length)
  far.name='zoo-far-'+look;far.count=0;far.castShadow=far.receiveShadow=cast;looks.set(look,{plan,far,material});root.add(far)
 }
 let wait=0
 // Nobody walks into anybody: a step is fine when it ends far enough from the others, or takes two that are too close apart.
 const reach=(a:One)=>{const [w,l]=looks.get(a.look)!.plan.room;return (w+2*l)/3*a.who.size+.25}
 const apart=(a:One,x:number,z:number)=>all.every(o=>{if(o===a)return true;const d=Math.hypot(o.x-x,o.z-z);return d>reach(a)+reach(o)||d>Math.hypot(o.x-a.x,o.z-a.z)})
 function wake(a:One){
  const {plan,skin}=looks.get(a.look)!,{who}=a
  a.live=beast(plan,skin!,{x:a.x,z:a.z,yaw:a.yaw,size:who.size,...(who.young&&{young:true})},{...who.yard,open:(x0,z0,x1,z1,wide)=>apart(a,x1,z1)&&apart(a,(x0+x1)/2,(z0+z1)/2)&&who.yard.open(x0,z0,x1,z1,wide)},a.seed);a.live.bones.mesh.castShadow=a.live.bones.mesh.receiveShadow=cast
 }
 function sort(eye:T.Vector3){
  const close=all.map(a=>({a,d:Math.hypot(a.x-eye.x,a.y-eye.y,a.z-eye.z)-(a.near?4:0)})).filter(c=>c.d<near).sort((a,b)=>a.d-b.d).slice(0,most)
  const now=new Set(close.map(c=>c.a))
  for(const {a} of close){const b=looks.get(a.look)!;if(!b.skin)b.work??=sculpting(b.plan)}
  for(const a of all){
   a.near=now.has(a)&&!!looks.get(a.look)!.skin
   if(a.near&&!a.live)wake(a)
   if(a.live&&a.near!==!!a.live.root.parent){if(a.near)root.add(a.live.root);else a.live.root.removeFromParent()}
  }
  for(const [look,{far}] of looks){
   let n=0;for(const a of all)if(a.look===look&&!a.near)far.setMatrixAt(n++,m.compose(p.set(a.x,a.y-(a.who.yard.pool?.3:0),a.z),q.setFromEuler(e.set(0,a.yaw,0)),k.setScalar(a.who.size)))
   far.count=n;far.instanceMatrix.needsUpdate=true;if(n)far.computeBoundingSphere()
  }
 }
 function sculptOne(){for(const b of looks.values())if(b.work){const {done,value}=b.work.next();if(done){b.skin={geometry:value.geometry,material:b.material};delete b.work;wait=0}return}}
 return {root,all,
  step(dt:number,t:number,eye:T.Vector3,me:Visitor){
   sculptOne();if((wait-=dt)<=0){wait=.4;sort(eye)}
   all.forEach((a,i)=>{
    if(a.near&&a.live){a.live.step(dt,t,me);const {x,z,y,yaw}=a.live.body;a.x=x;a.z=z;a.y=y;a.yaw=yaw}
    if(!a.who.yard.pool)shade.lay(i,a,looks.get(a.look)!.plan.room,a.who.size,a.who.yard.ground,a.near)
   });shade.done()
  },
  /** The nearest free spot beside an animal somebody has walked into, or null. */
  beside(x:number,z:number){
   for(const a of all){
    const dx=x-a.x,dz=z-a.z;if(a.who.yard.pool||Math.abs(dx)+Math.abs(dz)>6)continue
    const [w,l]=looks.get(a.look)!.plan.room,s=Math.sin(a.yaw),c=Math.cos(a.yaw),along=Math.max(-1,Math.min(1,(dx*s+dz*c)/(l*a.who.size)))*Math.max(0,l-w)*a.who.size*.8,ox=dx-s*along,oz=dz-c*along,d=Math.hypot(ox,oz),r=w*a.who.size*.85+.4
    if(d<r&&d>.001)return {x:ox/d*(r-d),z:oz/d*(r-d)}
   }
   return null
  },
  /** Animals moving now, and triangles in their bodies. */
  count:()=>({moving:all.filter(a=>a.near).length,all:all.length})
 }
}
/** Spreads sizes, young ones, does and lionesses through a list of places, the same way every time. */
export function mixed(places:readonly {kind:Kind,x:number,z:number,yaw:number,yard:Yard}[]):Resident[]{
 const seen=new Map<Kind,number>(),roll=dice(11),babies:readonly Kind[]=['elephant','giraffe','zebra','deer','rhino','bear','lion','panda']
 return places.map(a=>{
  const n=(seen.get(a.kind)??0)+1;seen.set(a.kind,n);const young=babies.includes(a.kind)&&n%4===3,size=(young?.56:1)*(.94+.12*roll())
  const look:Look=a.kind==='lion'&&(n%3!==1||young)?'lioness':a.kind==='deer'&&(n%2===0||young)?'doe':a.kind
  return {...a,look,size,...(young&&{young})}
 })
}
