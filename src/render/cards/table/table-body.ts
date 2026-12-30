import * as T from 'three'

// Anything that lies on or flies over the table, and how it travels.
export type Pose={p:T.Vector3,q:T.Quaternion,s:number}
export type Body={mesh:T.Object3D,from:Pose,to:Pose,start:number,time:number,hop:number,held:boolean,slap?:boolean,
 // Where it goes on to after this stop, and when.
 next?:{to:Pose,at:number}}
export const pose=():Pose=>({p:new T.Vector3(),q:new T.Quaternion(),s:1})
export const same=(a:Pose,b:Pose)=>a.p.distanceToSquared(b.p)<1e-8&&Math.abs(a.q.dot(b.q))>.99999&&Math.abs(a.s-b.s)<1e-5
const ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
export function current(b:Body,now:number,out:Pose){
 const t=b.time?Math.min(1,Math.max(0,(now-b.start)/b.time)):1,e=ease(t)
 out.p.lerpVectors(b.from.p,b.to.p,e);out.p.y+=b.hop*4*t*(1-t)
 out.q.slerpQuaternions(b.from.q,b.to.q,e);out.s=b.from.s+(b.to.s-b.from.s)*e
 return t
}
export type Flight={quick?:boolean,delay?:number,calm?:boolean,
 // Seconds of a slow glide with a low arc, instead of a toss.
 laid?:number}
export function launch(b:Body,to:Pose,now:number,{quick,delay=0,calm,laid}:Flight={}){
 if(same(b.next?.to??b.to,to))return false
 b.next=undefined
 const from=pose();current(b,now,from);b.from=from;b.to=to
 const far=from.p.distanceTo(to.p)
 // Flight time follows the height a card is tossed to, as gravity would have it.
 b.hop=laid?Math.min(.16,far*.07):quick||far<.35?0:Math.min(.55,.1+far*.11);b.start=now+delay
 b.time=calm?0:laid??(quick?.16:far<.35?.22:Math.min(.8,Math.max(.34,2*Math.sqrt(2*b.hop/9.8)+far*.045)))
 return true
}
