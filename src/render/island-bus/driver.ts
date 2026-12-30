import * as T from 'three'
import {hoop,railJoiner,turned} from '../island-rail/parts.ts'
import {petModel} from '../pets/pet-model.ts'

// Paint of his own: the island's house paint opens a window in whatever stands
// before a walker, and he often does.
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.75});cloth.name='bus-driver'
const wear=(m:T.Mesh)=>{m.material=cloth;return m}
const navy=0x2f5d73,gold=0xffc83d,milk=0xfff6e0
export const driverSize=1.12
/** How high he hops on his way to the wheel: his cap stays under the roof. */
export const driverHop=.3
function cap(){
 const k=railJoiner(655)
 k.within(0,.27,-.02,{rx:-.1},()=>{
  // A soft crown over a stiff band, a peak and a badge.
  turned(k,navy,0,0,0,[[.47,0],[.475,.13],[.56,.24],[.55,.31],[.4,.37],[0,.4]],32)
  hoop(k,gold,0,.05,0,.474,.022,{rx:Math.PI/2})
  const peak=new T.CylinderGeometry(.6,.62,.035,24,1,false,-.95,1.9);peak.scale(1,1,1.05);k.put(peak,0x24444f,0,.015,.02,{rx:.2},0);peak.dispose()
  k.ball(gold,0,.17,.505,.085,.085,.03);k.ball(milk,0,.17,.53,.045,.045,.02)
 })
 return k.bake('bus-driver-cap')
}
function scarf(){
 const k=railJoiner(656),g=new T.TorusGeometry(.225,.055,8,22);g.rotateX(Math.PI/2);k.put(g,gold,0,.17,.02,{rx:.1},0);g.dispose()
 k.ball(gold,0,.12,.27,.06);for(const s of [-1,1])k.cone(gold,s*.055,.03,.29,.06,.17,{rz:s*.35})
 return k.bake('bus-driver-scarf')
}
// 복슬이 at work: the very model that walks the island, with a cap and a scarf.
export function busDriver(){
 const nursery=new T.Scene(),pet=petModel(nursery,'boksul'),{head,body,arms}=pet.rig,root=pet.root
 root.removeFromParent();root.name='bus-driver';root.scale.setScalar(driverSize)
 for(const [part,piece] of [[head,cap()],[body,scarf()]] as const){piece.traverse(o=>{if(o instanceof T.Mesh)wear(o)});part.add(piece)}
 return {root,
  // `wave` lifts a paw to somebody close by; `drive` keeps both on the wheel.
  tick(t:number,dt:number,wave=0,drive=0){
   pet.move(t,0,dt)
   if(drive)arms.forEach((a,i)=>{a.rotation.set(-1.25,0,(i?-1:1)*.1+.05*Math.sin(t*3+i))})
   else if(wave>.01)arms[1]!.rotation.set(0,0,wave*(2.35+.32*Math.sin(t*9)))
  }}
}
export type BusDriver=ReturnType<typeof busDriver>
