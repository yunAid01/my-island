import type {Pose} from './pair.ts'
import {isWeapon} from './equipment.ts'
// Only continuously interpolated values are quantized in the *comparison*,
// not the actual position packets. Preserve start/end of actions immediately.
const q=(n:number,unit:number)=>Math.round(n/unit)
export function poseFingerprint(p:Pose,revision:number){
 const {age,x,y,z,yaw,jump,fishing,snack,...rest}=p
 return JSON.stringify([rest,q(x,.04),q(y,.04),q(z,.04),q(yaw,.035),jump!==undefined,
  fishing&&{...fishing,seconds:q(fishing.seconds,.8),distance:q(fishing.distance,.12)},
  snack&&{kind:snack.kind},revision])
}
export function poseActionKey(p:Pose){
 return JSON.stringify([p.zone,p.seed,p.room,p.park,p.city,p.action,p.wave,p.hammerOff,p.hammerTarget,p.plot,
  p.crop,p.fishing?.phase,p.fishing?.species,p.jump!==undefined,p.fall,p.snack?.kind,p.trip?.stage,p.carpool,p.fair?.start,p.fair?.members])
}
// Friends who cannot see each other only need a pin on the map.
const place=(p:Pose)=>[p.zone,p.zone==='home'?0:p.seed,p.room,!!p.park,!!p.city].join()
export const seesPeer=(p:Pose,peers:readonly Pose[])=>{
 const here=place(p)
 return peers.some(o=>place(o)===here||p.zone==='travel'&&!!o.trip&&o.trip.id===p.trip?.id)
}
export const apartInterval=3000
export function poseInterval(same:boolean,peers:boolean,secondary:boolean,pilot:boolean,together=true){
 if(same||!peers)return 4500
 if(!together)return apartInterval
 // Extra legacy public channel is for other guests; keep the housemate's
 // private channel smoothly interpolated while reducing duplicate traffic.
 return pilot?500:secondary?1000:500
}
// Avoid the full pose serialization before the earliest possible deadline.
export function budgetedPose(p:Pose,revision:number,last:string,lastAction:string,elapsed:number,
 starting:boolean,secondary:boolean,pilot:boolean,peers:()=>readonly Pose[]){
 const action=poseActionKey(p)
 if(last&&!starting){
  if(action!==lastAction){if(elapsed<90)return}
  else{
   if(elapsed<500)return
   const nearby=peers(),together=seesPeer(p,nearby)
   const interval=(same:boolean)=>poseInterval(same,nearby.length>0,secondary,pilot,together)
   if(elapsed<interval(false))return
   const value=poseFingerprint(p,revision)
   if(elapsed<interval(last===value))return
   return {value,action}
  }
 }
 return {value:poseFingerprint(p,revision),action}
}
export function legacyPose(p:Pose,revision:number,last:string,elapsed:number,starting:boolean,pilot:boolean,peers:()=>boolean){
 const value=JSON.stringify(p)+':'+revision
 if(last&&elapsed<(last===value||!peers()?1800:pilot?500:120)&&(!starting||pilot))return
 return {value,action:''}
}
// Immediate short public motions only; the private plot metadata stays private.
export function poseStartsAction(p:Pose,previous:Pose|null,privateRoom:boolean){
 const begins=p.action!==previous?.action||p.age<previous.age
 return (privateRoom&&p.plot!==undefined&&p.action!==''&&
  (p.action!==previous?.action||p.plot!==previous.plot||p.garden!==previous.garden))||
  (begins&&(p.action==='hammer'||isWeapon(p.action)||['dig','plant','water','harvest','chop','build'].includes(p.action)))
}
