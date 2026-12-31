import type {Pose} from './talk/pair.ts'
import {fightKey,fightStill} from './combat/fight-pose.ts'
import {isWeapon} from './forge/equipment.ts'
import type {WalkForecast} from './social/walk-forecast.ts'
// Only continuously interpolated values are quantized in the *comparison*,
// not the actual position packets. Preserve start/end of actions immediately.
const q=(n:number,unit:number)=>Math.round(n/unit)
export function poseFingerprint(p:Pose,revision:number){
 const {age,x,y,z,yaw,jump,fishing,snack,fight,...rest}=p
 return JSON.stringify([rest,fightStill(fight),q(x,.04),q(y,.04),q(z,.04),q(yaw,.035),jump!==undefined,
  fishing&&{...fishing,seconds:q(fishing.seconds,.8),distance:q(fishing.distance,.12)},
  snack&&{kind:snack.kind},revision])
}
export function poseActionKey(p:Pose){
 return JSON.stringify([p.zone,p.seed,p.room,p.park,p.city,p.action,p.wave,p.hammerOff,p.hammerTarget,p.game,p.plot,
  p.crop,p.fishing?.phase,p.fishing?.species,p.jump!==undefined,p.fall,p.snack?.kind,p.trip?.stage,p.carpool,p.fair?.start,p.fair?.members,p.fair?.bonk,p.boat?.on,fightKey(p.fight)])
}
// Friends who cannot see each other only need a pin on the map.
const place=(p:Pose)=>[p.zone,p.zone==='home'?0:p.seed,p.room,!!p.park,!!p.city].join()
export const seesPeer=(p:Pose,peers:readonly Pose[])=>{
 const here=place(p)
 return peers.some(o=>place(o)===here||p.zone==='travel'&&!!o.trip&&o.trip.id===p.trip?.id)
}
// Legacy public and private rooms duplicate the partner's movement. The
// public room remains discoverable and carries actions/chat/visibility hints,
// but a private-pair partner alone does not require frequent public positions.
const onFastRoute=(p:Pose)=>p.zone==='room'||p.zone==='travel'||!!p.vehicle||!!p.rail||!!p.boat?.on||!!p.tubes||!!p.carpool
// 'four' is the public room of the four worlds, where up to five people share
// one free monthly allowance: full rate near a friend, map pins otherwise.
export type Budget=boolean|'four'
export const onFoot=(p:Pose)=>!onFastRoute(p)&&!p.jump&&!p.game
// Everything but the place, which friends' phones carry on by themselves.
const standing=(p:Pose,revision:number)=>poseFingerprint({...p,x:0,y:0,z:0,yaw:0},revision)
export function motionInterest(p:Pose,peers:readonly Pose[],secondary:boolean,pilot:Budget){
 if(pilot===true)return {peers:peers.length>0,together:seesPeer(p,peers)}
 const publicPeers=secondary?peers.filter(o=>o.role!==(p.role^1)):peers
 // Ordinary walkers far apart on a large outdoor island need up-to-date map
 // pins, not frame-like updates. 72m leaves margin for 3s of mutual approach.
 const here=place(p),together=publicPeers.some(o=>place(o)===here&&
  (onFastRoute(p)||onFastRoute(o)||Math.hypot(p.x-o.x,p.z-o.z)<=72)||
  p.zone==='travel'&&!!o.trip&&o.trip.id===p.trip?.id)
 return {peers:publicPeers.length>0,together}
}
// A turn right beside a friend is told quickly, one across the square is not,
// and a full crowd shares the monthly allowance between them.
export function turningPace(p:Pose,peers:readonly Pose[]){
 const here=place(p),beside=peers.filter(o=>place(o)===here&&Math.hypot(p.x-o.x,p.z-o.z)<=14).length
 return beside?beside>2?700:500:1000
}
export const apartInterval=3000
// Peers forget a silent friend after 8.5 seconds, so 4 seconds may lose one packet.
// Nobody hears a lone player: an arrival is answered at once in any case.
export const farInterval=4000,aloneInterval=10000
export function poseInterval(same:boolean,peers:boolean,secondary:boolean,pilot:Budget,together=true){
 if(pilot==='four'){if(!peers)return aloneInterval;if(!same)return together?500:farInterval}
 if(same||!peers)return 4500
 if(!together)return apartInterval
 // Extra legacy public channel is for other guests; keep the housemate's
 // private channel smoothly interpolated while reducing duplicate traffic.
 return pilot?500:secondary?1000:500
}
// Avoid the full pose serialization before the earliest possible deadline.
export function budgetedPose(p:Pose,revision:number,last:string,lastAction:string,elapsed:number,
 starting:boolean,secondary:boolean,pilot:Budget,peers:()=>readonly Pose[],walk?:WalkForecast,now=0,told?:Pose){
 const action=poseActionKey(p)
 if(last&&!starting){
  if(action!==lastAction){if(elapsed<90)return}
  else{
   if(walk&&told&&pilot==='four'&&onFoot(p)){
    if(elapsed<250)return
    const others=peers()
    if(motionInterest(p,others,secondary,pilot).together){
     const due=walk.due(p,now,turningPace(p,others))
     if(!due&&(elapsed<500||elapsed<4500&&standing(p,revision)===standing(told,revision)))return
     return {value:poseFingerprint(p,revision),action}
    }
   }
   if(elapsed<500)return
   const interest=motionInterest(p,peers(),secondary,pilot)
   const interval=(same:boolean)=>poseInterval(same,interest.peers,secondary,pilot,interest.together)
   if(elapsed<interval(false))return
   const value=poseFingerprint(p,revision)
   if(elapsed<interval(last===value))return
   return {value,action}
  }
 }
 return {value:poseFingerprint(p,revision),action}
}
export function legacyPose(p:Pose,revision:number,last:string,elapsed:number,starting:boolean,pilot:Budget,peers:()=>boolean){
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
