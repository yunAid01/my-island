import * as T from 'three'
import {laneAt,type Place,type Way} from '../../world/island-bus/lane.ts'
import {besideBus,schoolRoad,type SchoolRoad} from '../../world/pet-home/school-road.ts'
import {again,busDuring,busOn,driveFrom,leave,runAt,schoolDay,type Drive} from '../../world/pet-home/school-run.ts'
import {bridgeBusy,holdBridge,setCoach} from '../../world/island-bus/lines/traffic.ts'
import {driverSeat,inBus} from '../../world/island-bus/seats.ts'
import {busDriver,driverHop,type BusDriver} from '../island-bus/driver.ts'
import {islandBus,type IslandBus} from '../island-bus/model.ts'
import {busStop} from '../island-bus/sign.ts'
type Point={x:number,z:number}
export type Run={k:number,start:number,out:Drive,back:Drive}
type Coach={road:SchoolRoad,run?:Run,lag:number,bus?:IslandBus,driver?:BusDriver,sign?:T.Object3D,place:Place,way:Way,driving:boolean,aboard:boolean,open:boolean,looked:number,seated:number,d:number,on:boolean,seen:boolean}
const sight=150
/** The school buses, one for each home whose pets run free. The clock drives
 * them; somebody in the way holds one up, and it makes up for it afterwards. */
export function schoolBuses(parent:T.Object3D,taken:(x:number,z:number)=>boolean){
 const coaches=new Map<number,Coach>()
 holdBridge(i=>{const c=coaches.get(i);if(!c?.on||!c.driving)return false;const s=laneAt(c.road,c.way,c.d).s;return s>c.road.shared[0]&&s<c.road.shared[1]})
 function coach(role:number):Coach|undefined{
  const road=schoolRoad(role)
  if(!road)return
  let c=coaches.get(role)
  if(!c){c={road,lag:0,place:busOn(road,-1,0),way:-1,driving:false,aboard:false,open:true,looked:-99,seated:0,d:0,on:false,seen:false};coaches.set(role,c)}
  return c
 }
 /** Whether the lawn it turns on is empty: a home owner may have built there. */
 function turnable(c:Coach,t:number){
  if(Math.abs(t-c.looked)<5)return c.open
  c.looked=t
  const {line,island,length}=c.road
  c.open=line.slice(island+1,length+1).every(([x,z])=>[-.9,0,.9].every(d=>!taken(x+d,z)&&!taken(x,z+d)))
  return c.open
 }
 /** Free road, seen from the nose of the bus. */
 const ahead=(p:Place,people:readonly Point[])=>people.some(q=>{const dx=q.x-p.x,dz=q.z-p.z,v=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw),u=dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw);return v>.6&&v<4.4&&Math.abs(u)<1.35})
 function draw(c:Coach,role:number,t:number,dt:number,eye:Point){
  const far=Math.hypot(c.place.x-eye.x,c.place.z-eye.z);c.seen=c.on&&far<sight
  if(c.seen&&!c.bus){c.bus=islandBus('복슬이 유치원');parent.add(c.bus.root)}
  if(c.bus)c.bus.root.visible=c.seen
  const close=c.seen&&far<60
  if(close&&!c.driver){c.driver=busDriver();parent.add(c.driver.root)}
  if(c.driver)c.driver.root.visible=close
  const s=besideBus(c.road,-1,-2.75,3.95)
  if(close&&!c.sign){c.sign=busStop('복슬이 유치원 버스',20+role);c.sign.position.set(s.x,s.y,s.z);c.sign.rotation.y=s.yaw+Math.PI/2;parent.add(c.sign)}
  if(c.sign)c.sign.visible=c.on&&Math.hypot(s.x-eye.x,s.z-eye.z)<sight
  if(!c.seen||!c.bus)return
  const {place:p}=c
  c.bus.root.position.set(p.x,p.y,p.z);c.bus.root.rotation.set(p.pitch,p.yaw,0,'YXZ');c.bus.roll(c.d,t,c.driving?5:0,0)
  c.seated+=Math.max(-dt/.8,Math.min(dt/.8,(c.aboard?1:0)-c.seated))
  if(!close||!c.driver)return
  const at=besideBus(c.road,c.way,2.75,2.35),q=inBus(p,driverSeat,.6),u=T.MathUtils.smoothstep(c.seated,0,1),hop=Math.sin(Math.PI*u)*driverHop,r=c.driver.root
  r.position.set(at.x+(q.x-at.x)*u,at.y+(q.y-at.y)*u+hop,at.z+(q.z-at.z)*u);r.rotation.y=u>.5?p.yaw:at.yaw
  c.driver.tick(t,dt,Math.max(0,1-far/9),u>.9?1:0)
 }
 return {
  /** `since` is when the pets were let loose, or nothing while they walk with their owner. */
  tick(role:number,since:number|undefined,seconds:number,t:number,dt:number,people:readonly Point[],eye:Point):{e:number,run:Run,coach:Coach}|undefined{
   const c=coach(role)
   if(!c)return
   const {k,start,u}=runAt(role,seconds)
   if(c.run&&c.run.k!==k){c.run=undefined;c.lag=0}
   if(!c.run&&!turnable(c,t))since=undefined
   if(!c.run&&since!==undefined&&schoolDay(role,k,since)){
    const out=driveFrom(role,c.road,-1,start+leave),back=driveFrom(role,c.road,1,start+again)
    c.run={k,start,out,back}
   }
   // Nobody sees a bus vanish: it stays until its last viewer has left.
   const wanted=since!==undefined||!!c.run&&c.seen
   if(!wanted){setCoach('school'+role);c.on=false;c.run=undefined;draw(c,role,t,dt,eye);return}
   c.on=true
   const e=u-c.lag,at=c.run?busDuring(c.run.out,c.run.back,e):{way:-1 as Way,d:0,driving:false}
   const setsOut=c.run&&(e>=leave&&e<leave+.3||e>=again+c.run.back.time*.42&&e<again+c.run.back.time*.42+.3)
   const held=at.driving&&(ahead(c.place,people)||!!setsOut&&bridgeBusy(role))
   c.lag=held?Math.min(9,c.lag+dt):Math.max(0,c.lag-dt*.4)
   c.way=at.way;c.driving=at.driving&&!(held&&c.lag<9);c.aboard=at.driving||!!c.run&&[leave,again].some(s=>e>s-1&&e<=s);c.d=at.d;c.place=busOn(c.road,at.way,at.d)
   setCoach('school'+role,at.driving?c.place:undefined)
   draw(c,role,t,dt,eye)
   return c.run&&since!==undefined?{e,run:c.run,coach:c}:undefined
  },
  rest(){for(const [role,c] of coaches){setCoach('school'+role);c.on=false;for(const o of [c.bus?.root,c.driver?.root,c.sign])if(o)o.visible=false}},
  blocked(x:number,z:number){
   for(const c of coaches.values()){
    if(!c.on)continue
    const {place:p}=c,dx=x-p.x,dz=z-p.z
    if(Math.abs(dx)<6&&Math.abs(dz)<6&&!c.driving&&Math.abs(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))<1.2&&Math.abs(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))<2.1)return true
   }
   return false
  },
  /** A walker the bus would touch steps out of its way. */
  push(p:Point,free:(x:number,z:number)=>boolean){
   for(const c of coaches.values()){
    if(!c.on||!c.driving)continue
    const q=c.place,s=Math.sin(q.yaw),k=Math.cos(q.yaw),dx=p.x-q.x,dz=p.z-q.z,u=dx*k-dz*s,v=dx*s+dz*k
    if(Math.abs(u)>=1.32||Math.abs(v)>=2.2)continue
    for(const side of u<0?[-1,1]:[1,-1]){const to={x:q.x+side*1.34*k+v*s,z:q.z-side*1.34*s+v*k};if(free(to.x,to.z))return to}
   }
   return undefined
  },
 }
}
