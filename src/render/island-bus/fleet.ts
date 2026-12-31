import type * as T from 'three'
import {driverSeat,inBus} from '../../world/island-bus/seats.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {courseBy,courseCount} from '../../world/island-bus/lines/course.ts'
import {hall,yardLevel,yardSign} from '../../world/island-bus/lines/depot.ts'
import {depotLines,lines} from '../../world/island-bus/lines/plan.ts'
import {stopName,stopPosts} from '../../world/island-bus/lines/stops.ts'
import {shelters} from '../../world/island-bus/lines/shelters.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import type {Pose} from './crew.ts'
import {busDriver,type BusDriver} from './driver.ts'
import {murmur} from './murmur.ts'
import {islandBus,type IslandBus} from './model.ts'
import {busPlatforms} from './platforms.ts'
import {busMarks} from './road-marks.ts'
import {busShelter} from './shelter.ts'
import {stopSign} from './stop-sign.ts'
import {busTerminal,clerkAt} from './terminal.ts'

type Spot={x:number,y:number,z:number}
export type Look={line:number,at:Place,metres:number,speed:number,push:number,wave:number,/** Which doors, left and right, somebody needs. */doors:readonly[boolean,boolean],/** Without one he simply sits at the wheel. */driver?:Pose}
type Slot={line:number,bus:IslandBus,driver?:BusDriver,words?:ReturnType<typeof murmur>}
const busSight=170,driverSight=60,postSight=95
// What is drawn: the four buses of the lines and one more for each company of
// friends on the road. Models are made when somebody first comes near.
export function busFleet(root:T.Object3D){
 let clerk:BusDriver|undefined,depot:T.Object3D|undefined
 const slots:(Slot|undefined)[]=[],jobs:(()=>void)[]=[],signs:T.Object3D[]=[]
 for(let k=0;k<courseCount;k++)jobs.push(()=>{courseBy(k)})
 jobs.push(()=>{stopPosts()})
 // Every stop has its sign by the kerb and its shelter, both gone when far away.
 const put=(o:T.Object3D,x:number,y:number,z:number,yaw:number)=>{o.position.set(x,y,z);o.rotation.y=yaw;signs.push(o);root.add(o)}
 jobs.push(()=>{stopPosts().forEach((p,i)=>{
  jobs.push(()=>put(stopSign(stopName(p.id),i,p.lines,p.away),p.x,p.y,p.z,p.yaw))
  const s=shelters.find(s=>s.id===p.id);if(s)jobs.push(()=>put(busShelter(i,p.lines),s.x,s.y??p.y,s.z,s.yaw))
 })})
 jobs.push(()=>{root.add(busMarks());put(stopSign(stopName('terminal'),20,depotLines,-1),yardSign.x,yardLevel(yardSign.x,yardSign.z),yardSign.z,0)})
 jobs.push(()=>{lines.forEach((_,i)=>{slot(i,i).bus.root.visible=false})})
 jobs.push(()=>{depot=busTerminal();depot.position.set(hall.x,walkingGround('home',0,hall.x+2,hall.z)??0,hall.z);root.add(depot)})
 jobs.push(()=>{root.add(busPlatforms())})
 function slot(k:number,line:number):Slot{
  const old=slots[k];if(old?.line===line)return old
  if(old){old.bus.root.removeFromParent();old.driver?.root.removeFromParent()}
  const bus=islandBus('복슬 '+lines[line]!.num+'번',lines[line]);root.add(bus.root)
  return slots[k]={line,bus,...(old?.driver?{driver:old.driver}:{})}
 }
 return {
  // 복슬이 behind the counter, made when somebody comes near.
  counter(t:number,dt:number,eye:Spot){
   for(const s of signs)s.visible=Math.hypot(s.position.x-eye.x,s.position.z-eye.z)<postSight
   const close=!!depot&&Math.hypot(eye.x-hall.x,eye.z-hall.z)<driverSight
   if(close&&!clerk){clerk=busDriver();clerk.root.position.set(...clerkAt);depot!.add(clerk.root)}
   if(clerk&&(clerk.root.visible=close))clerk.tick(t,dt,Math.sin(t*.37)>.8?1:0)
  },
  build(){const next=jobs.shift();next?.();return !!next},
  draw(k:number,look:Look|undefined,t:number,dt:number,eye:Spot){
   const far=look?Math.hypot(look.at.x-eye.x,look.at.z-eye.z):Infinity,seen=far<busSight&&!jobs.length,close=far<driverSight&&seen
   const s=seen&&look?slot(k,look.line):slots[k]
   if(!s)return
   s.bus.root.visible=seen
   if(close&&!s.driver)s.driver=busDriver()
   if(s.driver){if(close&&!s.driver.root.parent)root.add(s.driver.root);s.driver.root.visible=close}
   if(!seen||!look)return
   const {at,driver:him}=look,{bus,driver}=s
   bus.root.position.set(at.x,at.y,at.z);bus.root.rotation.set(at.pitch,at.yaw,0,'YXZ');bus.roll(look.metres,t,look.speed,look.push);bus.doors.tick(...look.doors,dt)
   if(!close||!driver){s.words?.tick(at,undefined,eye);return}
   const q=him??inBus(at,driverSeat,.6),drive=!him||him.drive
   driver.root.position.set(q.x,q.y,q.z);driver.root.rotation.y=q.yaw
   driver.tick(t,dt,look.wave,drive?1:0,him?.walked??0,him?.act,him?.glance);(s.words??=murmur(root)).tick(q,him?.says,eye)
  }
 }
}
