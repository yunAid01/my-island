import * as T from 'three'
import {courts,onMap} from '../../world/sports/courts.ts'
import {keeperAt,keeperLine,keeperStand,type Launch} from '../../world/sports/flight.ts'
import {hoop,railJoiner} from '../island-rail/parts.ts'
import {petModel} from '../pets/pet-model.ts'
import {contactShade} from '../sky/daylight.ts'

const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});cloth.name='court-keeper'
function band(color:number){
 const k=railJoiner(661);hoop(k,color,0,.17,-.01,.475,.06,{rx:Math.PI/2-.1});return k.bake('keeper-band')
}
/** 복슬이 minds both goals, a coloured band each. Where they dive follows from
 * the very shot, so every page sees the same save. */
export function goalKeepers(parent:T.Object3D,y:number){
 const nursery=new T.Scene(),c=courts.futsal
 const pair=([-1,1] as const).map(side=>{
  const pet=petModel(nursery,'boksul'),{root}=pet,b=band(side<0?0xd9573f:0x3c7fc0)
  root.removeFromParent();root.name='court-keeper';root.scale.setScalar(1.12);b.traverse(o=>{if(o instanceof T.Mesh)o.material=cloth});pet.rig.head.add(b)
  contactShade(root,1.1);parent.add(root)
  return {side,pet,root,v:0,tilt:0}
 })
 return {spots:()=>pair.map(k=>({u:k.side*keeperLine,v:k.v})),tick(ball:{u:number,v:number},launch:Launch|undefined,age:number,t:number,dt:number,seen:boolean){
  for(const k of pair){
   k.root.visible=seen;if(!seen)continue
   const flying=!!launch&&launch.speed.u*k.side>3&&age<1.6,to=launch&&age<1.6?keeperAt(launch.from,launch.speed,k.side,age):keeperStand(ball.v)
   // Straight to the place while a shot is on, at a walk otherwise.
   const was=k.v,step=flying?9:2.4;k.v+=Math.max(-step*dt,Math.min(step*dt,to-k.v))
   const speed=dt?(k.v-was)/dt:0,p=onMap(c,k.side*keeperLine,k.v)
   k.tilt+=((flying?Math.max(-.5,Math.min(.5,speed*.24)):0)-k.tilt)*(1-Math.exp(-dt*12))
   k.root.position.set(p.x,y+.05+Math.abs(k.tilt)*.32,p.z);k.root.rotation.set(0,-k.side*Math.PI/2,k.side*k.tilt,'YXZ')
   k.pet.move(t+k.side,Math.min(1,Math.abs(speed)*.5),dt)
   const ready=flying?1:.45+.08*Math.sin(t*3+k.side)
   k.pet.rig.arms.forEach((a,i)=>a.rotation.set(-.35,0,(i?1:-1)*(.35+1.5*ready)))
  }
 }}
}
