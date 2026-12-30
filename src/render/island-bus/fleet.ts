import type * as T from 'three'
import {driverSeat,inBus} from '../../world/island-bus/seats.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {busRoads} from '../../world/island-bus/road.ts'
import {callPlace} from '../../world/island-bus/call.ts'
import {busName,ends,signPlace,stationNames} from '../../world/island-bus/stand.ts'
import {busDriver,driverHop,type BusDriver} from './driver.ts'
import {islandBus,type IslandBus} from './model.ts'
import {terminal} from '../../world/island-bus/terminal.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {busStop} from './sign.ts'
import {busTerminal,clerkAt} from './terminal.ts'

type Spot={x:number,z:number}
export type Look={at:Place,metres:number,speed:number,push:number,post:Place,aboard:number,wave:number}
const busSight=170,driverSight=60
// What is drawn: a bus for each bridge and one to spare for a friend who is
// driven the other way. Models are made when somebody first comes near.
export function busFleet(root:T.Object3D){
 let clerk:BusDriver|undefined,hall:T.Object3D|undefined
 const buses:IslandBus[]=[],drivers:BusDriver[]=[],jobs=busRoads().flatMap((_,i)=>ends.map(way=>()=>{
  const p=signPlace(i,way),sign=busStop(way>0?busName(i)+' 방면':stationNames[i]!+' 방면',i*2+(way>0?0:1))
  sign.position.set(p.x,p.y,p.z);sign.rotation.y=p.yaw+Math.PI/2;root.add(sign)
 }))
 busRoads().forEach((r,i)=>{if(r.call)for(const way of ends)jobs.push(()=>{
  const p=callPlace(r,way),sign=busStop((way>0?busName(i):stationNames[i]!)+' 방면',9+(way>0?0:1))
  sign.position.set(p.x,p.y,p.z);sign.rotation.y=p.yaw+Math.PI/2;root.add(sign)
 })})
 jobs.push(()=>{for(let i=0;i<busRoads().length;i++){const b=buses[i]=islandBus();b.root.visible=false;root.add(b.root)}})
 jobs.push(()=>{hall=busTerminal();hall.position.set(terminal.x,walkingGround('home',0,terminal.x+2,terminal.z+4)??0,terminal.z);hall.rotation.y=terminal.yaw;root.add(hall)})
 return {
  // 복슬이 behind the counter, made when somebody comes near.
  counter(t:number,dt:number,eye:Spot){
   const close=!!hall&&Math.hypot(eye.x-terminal.x,eye.z-terminal.z)<driverSight
   if(close&&!clerk){clerk=busDriver();clerk.root.position.set(...clerkAt);hall!.add(clerk.root)}
   if(clerk&&(clerk.root.visible=close))clerk.tick(t,dt,Math.sin(t*.37)>.8?1:0)
  },
  build(){const next=jobs.shift();next?.();return !!next},
  draw(i:number,look:Look|undefined,t:number,dt:number,eye:Spot){
   const far=look?Math.hypot(look.at.x-eye.x,look.at.z-eye.z):Infinity,seen=far<busSight
   if(seen&&!buses[i]&&!jobs.length){buses[i]=islandBus();root.add(buses[i]!.root)}
   const bus=buses[i],close=far<driverSight
   if(bus)bus.root.visible=seen
   if(close&&!drivers[i]&&bus){drivers[i]=busDriver();root.add(drivers[i]!.root)}
   const driver=drivers[i];if(driver)driver.root.visible=close
   if(!seen||!look||!bus)return
   const {at,post,aboard}=look
   bus.root.position.set(at.x,at.y,at.z);bus.root.rotation.set(at.pitch,at.yaw,0,'YXZ');bus.roll(look.metres,t,look.speed,look.push)
   if(!close||!driver)return
   // He hops from his place beside the bus into the seat and back again.
   const q=inBus(at,driverSeat,.6),u=aboard*aboard*(3-2*aboard),hop=Math.sin(Math.PI*u)*driverHop
   driver.root.position.set(post.x+(q.x-post.x)*u,post.y+(q.y-post.y)*u+hop,post.z+(q.z-post.z)*u)
   driver.root.rotation.y=aboard>.5?at.yaw:post.yaw
   driver.tick(t,dt,look.wave,aboard>.9?1:0)
  }
 }
}
