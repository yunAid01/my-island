import {isVehicle,type Vehicle} from './garage.ts'
import type {Pose} from './pair.ts'

export type Seat={role:number,token:number}
export type Manifest={seats:Seat[],invite?:Seat}
export type Reply={driver:number,token:number,yes:boolean}
export type CarpoolPacket=Manifest|Reply
export const capacity=(vehicle:Vehicle)=>vehicle==='bike'||vehicle==='motorbike'?2:4
const validRole=(n:number)=>Number.isInteger(n)&&n>=0&&n<4
const ticket=(n:number)=>Number.isSafeInteger(n)&&n>0
function record(value:unknown,keys:string[]){
 return !!value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype&&
  Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k))
}
export function eligible(p:Pose){
 return p.zone!=='room'&&p.zone!=='travel'&&p.action===''&&!p.fishing&&p.jump===undefined&&!p.fall&&!p.snack
}
export function validCarpool(value:unknown,p:Pose):value is CarpoolPacket{
 if(!eligible(p)||!value||typeof value!=='object')return false
 if(!p.vehicle){
  const r=value as Reply
  return record(r,['driver','token','yes'])&&validRole(r.driver)&&r.driver!==p.role&&ticket(r.token)&&typeof r.yes==='boolean'
 }
 const m=value as Manifest
 if(!isVehicle(p.vehicle)||!record(m,m.invite?['seats','invite']:['seats'])||!Array.isArray(m.seats)||
  m.seats.length>=capacity(p.vehicle)||Object.keys(m.seats).length!==m.seats.length)return false
 const slots=m.invite?[...m.seats,m.invite]:[...m.seats]
 return slots.length>0&&slots.length<capacity(p.vehicle)&&
  slots.every(s=>record(s,['role','token'])&&validRole(s.role)&&s.role!==p.role&&ticket(s.token))&&
  new Set(slots.map(s=>s.role)).size===slots.length&&new Set(slots.map(s=>s.token)).size===slots.length
}

function sameRoad(a:Pose,b:Pose){
 return a.zone===b.zone&&(a.zone==='home'||a.seed===b.seed)&&eligible(a)&&eligible(b)
}
export function nearDriver(a:Pose,b:Pose){
 return !!a.vehicle&&!b.vehicle&&a.role!==b.role&&sameRoad(a,b)&&Math.hypot(a.x-b.x,a.z-b.z)<=4.75&&Math.abs(a.y-b.y)<1.75
}
export function manifest(p?:Pose|null){
 const m=p?.carpool
 return m&&'seats' in m?m:undefined
}
export function localOffers(me:Pose,others:Pose[]){
 return me.carpool?[]:others.filter(p=>nearDriver(p,me)&&manifest(p)?.invite?.role===me.role)
}
export function agrees(driver:number,seat:Seat,rider?:Pose|null){
 const r=rider?.carpool
 return !!r&&'driver' in r&&r.driver===driver&&r.token===seat.token&&rider?.role===seat.role&&r.yes
}
// A request or a reply by itself never moves another player. Both sides
// must still publish the same seat token on the same island.
export function accepted(driver:Pose,rider?:Pose|null){
 return !!driver.vehicle&&!!rider&&!rider.vehicle&&sameRoad(driver,rider)&&
  !!manifest(driver)?.seats.some(s=>agrees(driver.role,s,rider))
}

// A driver's manifest is the seat order. A rider keeps echoing the accepted
// token until getting off. Expired presence drops out of both sides' lists.
export function carpoolSession(offline=false){
 let me:Pose,others:Pose[]=[],now=0,deadline=0,serial=0
 let invitee:Seat|undefined,seats:Seat[]=[],reply:Reply|undefined
 let seated=false,offeredVehicle:Vehicle|undefined
 const peer=(role:number)=>others.find(p=>p.role===role)
 function packet():CarpoolPacket|undefined{
  if(reply)return reply
  if(invitee||seats.length)return {seats,...(invitee?{invite:invitee}:{})}
 }
 function clear(){
  seats=[];invitee=undefined;reply=undefined;seated=false;offeredVehicle=undefined
 }
 function candidates(){
  if(!me.vehicle||invitee||seats.length+1>=capacity(me.vehicle))return []
  return others.filter(p=>nearDriver(me,p)&&!p.carpool&&!seats.some(s=>s.role===p.role))
 }
 function invite(role:number){
  if(!candidates().some(p=>p.role===role))return false
  // Monotonic even if several invitations are issued within the same millisecond.
  serial=Math.max(Date.now(),serial+1)
  const seat={role,token:serial}
  if(offline)seats=[...seats,seat]
  else{invitee=seat;deadline=now+15}
  return true
 }
 function offers(){
  return reply||offline?[]:localOffers({...me,carpool:undefined},others)
 }
 function answer(yes:boolean,driver=offers()[0]?.role){
  const host=offers().find(p=>p.role===driver)
  if(!host)return false
  reply={driver:host.role,token:manifest(host)!.invite!.token,yes}
  offeredVehicle=host.vehicle
  deadline=now+16
  return true
 }
 function tick(local:Pose,peers:Pose[],t:number){
  if(me&&(me.role!==local.role||me.vehicle!==local.vehicle||!sameRoad(me,local)))clear()
  me=local;others=peers;now=t
  if(!eligible(local)){clear();return}
  if(local.vehicle){
   seats=seats.filter(s=>{
    const p=peer(s.role)
    return p&&!p.vehicle&&sameRoad(me,p)&&(offline||agrees(me.role,s,p))
   })
   if(invitee){
    const p=peer(invitee.role),reply=p?.carpool
    if(!p||!nearDriver(me,p)||now>=deadline)invitee=undefined
    else if(reply&&'driver' in reply&&reply.driver===me.role&&reply.token===invitee.token){
     if(reply.yes&&seats.length+1<capacity(local.vehicle))seats=[...seats,invitee]
     invitee=undefined
    }
   }
  }else if(reply){
   const host=peer(reply.driver)
   if(!host||host.vehicle!==offeredVehicle||!sameRoad(me,host)){clear();return}
   const waiting=manifest(host)?.invite
   if(accepted(host,{...me,carpool:reply}))seated=true
   else if(seated||!waiting||waiting.role!==me.role||waiting.token!==reply.token||now>=deadline||!nearDriver(host,me))clear()
  }
 }
 function remove(role:number){
  seats=seats.filter(s=>s.role!==role)
  if(invitee?.role===role)invitee=undefined
 }
 return {packet,tick,clear,candidates,invite,offers,answer,remove,riding:()=>seated,driving:()=>!!seats.length}
}
