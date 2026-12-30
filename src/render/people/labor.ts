import * as T from 'three'
import {farmContact as contact,workBeats,workDuration} from '../../world/farming/farm-motion.ts'
import {harvestAnimation,type Harvest} from '../online/harvest.ts'
import {group,shape} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'
import {handTools,sowingPacket,harvestBasket} from './labor-tools.ts'
import {wateringContact} from '../farming/watering-contact.ts'

export {handTools}
const bedZ=1.34,soilY=.18,beats=[.53,.92,1.31]
const seed=new T.OctahedronGeometry(1),dirt=new T.DodecahedronGeometry(1)
const chip=new T.TetrahedronGeometry(1)
const bead=new T.LatheGeometry([[0,-1],[.71,-.75],[.93,-.29],[.86,.1],[0,1.3]]
 .map(([r,y])=>new T.Vector2(r,y)),7)
const smooth=T.MathUtils.smoothstep
import {mitten,pose} from './labor-pose.ts'
function launches(){
 const body=new T.Group(),right=new T.Group(),left=new T.Group(),anchor=new T.Group()
 right.position.set(-.377,.795,0)
 left.position.set(.377,.795,0)
 function start(action:string,t:number,x:number,y:number,z:number){
  pose(action,t,body,right,left,anchor)
  return new T.Vector3(x,y,z).applyMatrix4(anchor.matrix)
 }
 return {
  chips:start('chop',contact,0,-.33,.91),
  hammer:beats.map(t=>start('build',t,0,-.238,.622)),
  drops:Array.from({length:21},(_,i)=>{
   const time=i<14?.6+i*.032:1.43+(i-14)*.032
   return {time,point:start('water',time,0,-.045,.784)}
  }),
  seeds:Array.from({length:3},(_,i)=>start('plant',.6+i*.032,0,0,.085))
 }
}
const origin=launches()
export function labor(actor:T.Group,body:T.Group,head:T.Group,arms:T.Group[],legs:T.Group[]){
 const set=group(actor),anchor=group(set),tools=handTools(anchor)
 tools.dig.position.z=-.11
 tools.dig.name='working-shovel'
 const right=arms[0]!,left=arms[1]!
 const pod=group(set),packet=sowingPacket(set),basket=harvestBasket(pod)
 const picking=harvestAnimation(set,pod)
 const contactSplash=wateringContact(set,origin.drops)
 anchor.name='farm-grip'
 pod.name='farm-pod'
 const drops=origin.drops.map(()=>{
  const d=shape(set,bead,0x8ef0fa,0,0,0,.027,.057,.027)
  d.name='watering-drop'
  return d
 })
 const seeds=origin.seeds.map((_,i)=>{
  const p=shape(i?set:pod,seed,0xffc256,0,0,0,.051,.061,.034)
  p.name='sowing-seed'
  return p
 })
 const clods=Array.from({length:6},(_,i)=>{
  const m=shape(set,dirt,i%2?0x975534:0x643528,0,0,0)
  m.name='soil-clod'
  return m
 })
 const chips=Array.from({length:7},(_,i)=>{
  const m=shape(set,chip,[0xffcf80,0xb35f29,0xf99b50][i%3]!,0,0,0)
  m.name='wood-splinter'
  return m
 })
 const glints=Array.from({length:4},()=>{
  const m=carve('spark',set,0xffda66,0,0,0,1)
  m.name='hammer-glint'
  return m
 })
 const palm=new T.Vector3(),inverse=new T.Quaternion()
 set.visible=false
 return (action:string,t:number,crop?:Harvest)=>{
  set.visible=!!action
  contactSplash(action==='water',t)
  if(!action)return
   // A pickaxe goes on swinging until the vein breaks.
  const mining=action==='mine',pick=actor.userData.pick as T.Object3D|undefined
  if(mining&&pick&&pick.parent!==anchor)anchor.add(pick)
  if(pick)pick.visible=mining
  const ready=pose(action,t,body,right,left,anchor,mining)
  head.rotation.set(-.22+.35*ready-.42*body.rotation.x,-body.rotation.y*.78,-.56*body.rotation.z)
  inverse.copy(body.quaternion).invert()
  legs.forEach((leg,i)=>{
   leg.position.set((i?.18:-.18)-body.position.x,.4-body.position.y,-body.position.z).applyQuaternion(inverse)
   leg.quaternion.copy(inverse)
  })
  const plant=action==='plant',harvest=action==='harvest',dig=action==='dig'
  tools.chop.visible=action==='chop'
  tools.build.visible=action==='build'
  tools.dig.visible=dig
  tools.water.visible=action==='water'
  pod.visible=plant||harvest
  basket.visible=harvest
  packet.visible=plant
  if(plant||harvest)mitten(palm,left,body)
  if(plant){
   packet.position.copy(palm)
   packet.position.x+=.079*ready
   packet.position.z+=.111*ready
   packet.position.y-=.043*ready
   packet.rotation.set(.21+.21*Math.sin(6*t),-.31,.36)
   packet.scale.setScalar(ready)
   pod.rotation.set(0,0,0)
   pod.scale.setScalar(ready*(1-smooth(t,contact,.968)))
   pod.position.copy(anchor.position)
  }
  seeds.forEach((m,i)=>{
   const u=(t-.6-i*.032)/.3
   m.visible=plant&&u>=-1e-6&&u<=1.000001
   if(!m.visible)return
   const start=origin.seeds[i]!
   const p=i?m.position:pod.position
   p.set((i===1?.414:i===2?-.414:0),soilY,bedZ+.11*i).lerp(start,1-u)
   p.y+=.54*u*(1-u)
   m.rotation.z=7*u+i
  })
  if(harvest){
   const lift=smooth(t,contact,1.236)
   pod.position.set(0,soilY+.141,bedZ).lerp(palm,lift)
   pod.position.y+=.51*lift*(1-lift)-.137*lift
   pod.position.z+=.241*lift
   pod.scale.setScalar(ready*smooth(t,.857,contact))
   pod.rotation.z=.214*Math.sin(8*lift)*lift
  }
  picking(harvest,t,crop)
  drops.forEach((drop,i)=>{
   const {point:start,time}=origin.drops[i]!
   const u=(t-time)/.3
   drop.visible=tools.water.visible&&u>=-1e-6&&u<=1.000001
   if(!drop.visible)return
   const spread=i===0?0:.401
   const dx=spread*Math.sin(i*3.82)-start.x,dz=bedZ+spread*Math.cos(i*2.4)-start.z
   const dy=soilY-start.y
   drop.position.set(start.x+dx*u,start.y+dy*u+.44*u*(1-u),start.z+dz*u)
   drop.rotation.set(-Math.atan2(Math.hypot(dx,dz),.88*u-.44-dy),Math.atan2(dx,dz),0,'YXZ')
  })
  const stroke=t>=workBeats[2]!?2:t>=workBeats[1]!?1:0
  clods.forEach((clod,i)=>{
   const u=(t-workBeats[stroke]!)/(.323+.014*i)
   clod.visible=(dig||harvest)&&u>=0&&u<1
   if(!clod.visible)return
   const a=i*2.4+stroke,offset=stroke===0?0:stroke===1?1:-1
   clod.position.set((dig?.158:-.416)*offset+.53*u*Math.sin(a),soilY+u*(1-u)*(1.23+.13*i),bedZ+.46*u*Math.cos(a))
   clod.scale.setScalar((dig?.071:.042)*(1-u*u))
   clod.rotation.set(i+9*u,3*u,i)
  })
  chips.forEach((m,i)=>{
   const u=(t-contact)/(.443+.025*i)
   m.visible=(tools.chop.visible||mining)&&u>=0&&u<1
   if(!m.visible)return
   const size=1-u*u,start=origin.chips
   m.position.set(start.x+u*(i%2?-1:1)*(.54+.099*i),
    start.y*(1-u)+(1.03+.142*i)*u*(1-u),start.z-u*(.33+.24*Math.sin(i*1.55)))
   m.rotation.set(6*u+i,11*u,4*u-i)
   m.scale.set(.121*size,.034*size,.047*size)
  })
  const beat=t>=1.31?2:t>=.92?1:0
  glints.forEach((m,i)=>{
   const u=(t-beats[beat]!)/.212
   m.visible=tools.build.visible&&u>=0&&u<1
   if(!m.visible)return
   const a=i*2.4+beat,r=.1+.296*u
   m.position.copy(origin.hammer[beat]!)
   m.position.x+=r*Math.sin(a)
   m.position.y+=r*Math.cos(a)+.14*u
   m.rotation.z=a+u
   m.scale.set(.054,.105,.049).multiplyScalar(1-u*u)
  })
 }
}
