import * as T from 'three'
import {advanceRound,bumperFrame,followFrame,type BumperPacket,bumperRound,bumperStatus,bumperSeconds,boostSeconds} from '../../world/park/bumper.ts'
import type {friend} from '../people/friends.ts'
import {group} from '../pets/toys.ts'
import {cut} from './transport.ts'
import {carve} from '../parts/carvings.ts'
import {dark,gold,paints,sides,pi,mount,seatZ} from './bumper/parts.ts'
import {car} from './bumper/car.ts'
import {rink} from './bumper/rink.ts'
import {flashPool} from './bumper/flash.ts'

type Rider=ReturnType<typeof friend>
export function bumper(parent:T.Group){
 rink(parent)
 const cars=paints.map((c,i)=>car(parent,c,i))
 const marker=group(parent)
 marker.name='bumper-marker'
 marker.rotation.x=-.9
 const arrow:[number,number][]=[[-.384,.173],[0,.076],[.384,.173],[0,-.253]]
 cut(marker,dark,arrow,.078,.051)
 cut(marker,gold,arrow,.055,.016,0,0,.091)
 const flames=cars.map(({cab})=>{
  const effect=group(cab,0,.438,-.919)
  for(const s of sides)carve('flame',effect,gold,.31*s,0,0,.095,.348,.09).rotation.x=-pi/2
  return effect
 })
 const flashes=flashPool(parent)
 let drivers:Rider[]=[],slot=0,game=bumperRound(),held=false
 let input={x:0,z:0,boost:0,follow:false}
 function draw(t:number){
  for(const [i,model] of cars.entries()){
   const c=game.cars[i]!
   model.root.position.set(c.x,0,c.z)
   model.root.rotation.y=c.yaw
   model.wheel.rotation.z=-.36*c.steer
   const rock=Math.sin(c.jolt*26)*c.jolt
   model.cab.rotation.x=.175*rock
   model.cab.rotation.z=-.042*c.steer+.24*rock
   model.flag.rotation.z=.082*Math.sin(4*t+i)+.369*rock
   const actor=drivers[i]
   if(model.bot)model.bot.visible=!actor
   if(actor){
    actor.root.visible=true
    actor.landPose('car',mount,t,c.steer)
   }
   const boost=flames[i]!
   boost.visible=c.recharge>boostSeconds-.36
   boost.scale.z=1+.207*Math.sin(t*32)
  }
  const driver=game.cars[slot]!
  marker.visible=!!drivers.length
  marker.position.set(driver.x,3.257+.098*Math.sin(5*t),driver.z)
 }
 function start(actor:Rider,others:Rider[]=[],seat=0){
  stop()
  drivers=others.slice(0,3)
  slot=Number.isInteger(seat)&&seat>=0&&seat<=drivers.length?seat:0
  drivers.splice(slot,0,actor)
  drivers.forEach(({root},i)=>{
   cars[i]!.cab.add(root)
   root.position.set(0,0,seatZ)
   root.rotation.set(0,0,0)
   root.scale.setScalar(1)
  })
  draw(0)
 }
 function step(dt:number,x:number,z:number,boost:boolean,others:(BumperPacket|undefined)[]=[],view=0){
  if(!drivers.length||!game.remaining)return bumperStatus(game,slot)
  if(slot===0)advanceRound(game,dt,x,z,boost,others,view!==0)
  else{
   const len=Math.max(Math.hypot(x,z),1)
   if(!Number.isFinite(len))x=z=0
   const pressed=boost&&Math.hypot(x,z)>.14
   input={x:x/(len||1),z:z/(len||1),follow:view!==0,boost:input.boost+(pressed&&!held?1:0)}
   held=pressed
   followFrame(game,others[0],dt)
  }
  if(dt>0&&Number.isFinite(dt))flashes(Math.min(dt,.039),game.hits)
  draw(bumperSeconds-game.remaining)
  return bumperStatus(game,slot)
 }
 function packet():BumperPacket|undefined{
  if(drivers.length>1)return slot?input:bumperFrame(game)
 }
 function camera(view:number,eye:T.Vector3,look:T.Vector3){
  const actor=drivers[slot]
  if(!actor)return
  actor.root.visible=view!==1
  marker.visible=view===0
  if(view===0)return
  const car=cars[slot]!.root
  // Keep the camera level as the body rocks on impact. Move just behind the
  // steering wheel for the driver's view, above the antenna for the chase.
  if(view===1){
   eye.set(0,1.58,-.31)
   look.set(0,.79,3.54)
  }else{
   eye.set(0,4.41,-5.35)
   look.set(0,.83,1.08)
  }
  car.localToWorld(eye)
  car.localToWorld(look)
 }
 function stop(){
  for(const rider of drivers){
   const {root}=rider
   root.removeFromParent()
   root.visible=true
   root.position.set(0,0,0)
   root.rotation.set(0,0,0)
   root.scale.setScalar(1)
   rider.animate(0,0,false)
  }
  drivers=[];slot=0;held=false;input={x:0,z:0,boost:0,follow:false}
  game=bumperRound()
  flashes(1,[])
  draw(0)
 }
 function idle(time:number){if(!drivers.length)draw(time)}
 idle(0)
 return {start,step,stop,idle,packet,camera}
}
