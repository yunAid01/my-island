import type {Pose} from './pair.ts'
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
export function poseInterval(same:boolean,peers:boolean,secondary:boolean,pilot:boolean){
 if(same||!peers)return 4500
 // Extra legacy public channel is for other guests; keep the housemate's
 // private channel smoothly interpolated while reducing duplicate traffic.
 return pilot?500:secondary?1000:500
}