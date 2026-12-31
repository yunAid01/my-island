import {homeward} from './far-water.ts'
import {from,hulls,outline,toward,type Hull,type Place} from './hulls.ts'
import {personalBoats,type PersonalCraft} from './personal-fleet.ts'
import {seaBlocked} from './open-sea.ts'

// One boat under way on the sea of the island itself. Pure numbers: the stick
// gives a direction, the hull turns towards it and slides along what it meets.
/** `back` while the boat turns itself round, too far out at sea. */
export type Sailing=Place&{speed:number,back?:boolean}
/** Another hull on the water: a moored boat, or a ship on its round. */
export type Afloat=Place&Pick<Hull,'half'|'front'|'back'>
const {PI,sin,cos,hypot,min,max}=Math
const clamp=(v:number,a:number,b:number)=>max(a,min(b,v)),finite=(v:number)=>Number.isFinite(v)?v:0
const wrap=(a:number)=>Math.atan2(sin(a),cos(a))
export const within=(o:Afloat,x:number,z:number,margin=0)=>{const {u,v}=toward(o,x,z);return Math.abs(u)<o.half+margin&&v<o.front+margin&&v>-o.back-margin}
/** How many points of the hull are somewhere they cannot be. */
export function aground(p:Place,id:PersonalCraft,others:readonly Afloat[]=[],shut=seaBlocked){
 let n=0
 for(const [u,v] of outline(id)){const q=from(p,u,v);if(shut(q.x,q.z)||others.some(o=>within(o,q.x,q.z,.25)))n++}
 return n
}
const glances=[.45,-.45,.9,-.9,1.3,-1.3]
export function sail(s:Sailing,id:PersonalCraft,dx:number,dz:number,dt:number,others:readonly Afloat[]=[],shut=seaBlocked):Sailing{
 const spec=personalBoats[id],delta=clamp(finite(dt),0,.08),helm=homeward(s,finite(dx),finite(dz)),back=helm.back;dx=helm.x;dz=helm.z
 const power=clamp(hypot(finite(dx),finite(dz)),0,1)
 const now=aground(s,id,others,shut),free=(p:Place)=>{const n=aground(p,id,others,shut);return n===0||n<now}
 let yaw=s.yaw,speed=clamp(finite(s.speed),0,spec.speed)
 const want=Math.atan2(finite(dx),finite(dz)),off=power>.05?wrap(want-yaw):0
 if(power>.05){
  const next=wrap(yaw+clamp(off,-spec.turn*delta,spec.turn*delta))
  if(free({...s,yaw:next}))yaw=next
 }
 // A sharp turn is taken slowly, so a boat goes round nearly on the spot.
 const goal=power*spec.speed*max(.12,cos(min(PI/2,Math.abs(off))))
 speed+=(goal-speed)*(1-Math.exp(-delta*(goal>speed?1.9:1.5)))
 const mx=sin(yaw)*speed*delta,mz=cos(yaw)*speed*delta
 const step=(x:number,z:number)=>{const p={x:s.x+x,z:s.z+z,yaw};return free(p)?{...p,back}:undefined}
 const ahead=step(mx,mz);if(ahead)return {...ahead,speed}
 // Along the shore, and backwards off it when the way out is behind.
 for(const a of glances){const pace=speed*cos(a)*delta,p=step(sin(yaw+a)*pace,cos(yaw+a)*pace);if(p)return {...p,speed:min(speed,spec.speed*.5)}}
 if(Math.abs(off)>.9){const astern=step(sin(want)*1.5*delta,cos(want)*1.5*delta);if(astern)return {...astern,speed:speed*.5}}
 return {...s,yaw,back,speed:speed*.4}
}
/** A great ship does not stop for a dinghy: it is eased out of her way. */
export function giveWay(s:Sailing,id:PersonalCraft,ships:readonly Afloat[],shut=seaBlocked):Sailing{
 for(const o of ships){
  const h=hulls[id],{u,v}=toward(o,s.x,s.z),room=o.half+max(h.half,h.front*.6)+.6
  if(Math.abs(u)>=room||v>o.front+h.front+.6||v<-o.back-h.front-.6)continue
  for(const side of u<0?[-1,1]:[1,-1]){
   const p={...s,...from(o,side*room,v)}
   if(aground(p,id,[],shut)===0)return {...p,speed:s.speed*.5}
  }
 }
 return s
}
export type Shore={x:number,y:number,z:number}
/** The nearest dry spot one step off the boat. */
export function ashore(p:Place,id:PersonalCraft,ground:(x:number,z:number)=>number|null,blocked:(x:number,z:number)=>boolean,reach=5):Shore|undefined{
 let best:Shore|undefined,least=reach
 for(const [u,v] of outline(id)){
  const h=from(p,u,v)
  for(let a=0;a<12;a++)for(let r=.6;r<least;r+=.55){
   const x=h.x+sin(a*PI/6)*r,z=h.z+cos(a*PI/6)*r,y=ground(x,z)
   if(y===null||y>1.1||y<-1.6||blocked(x,z))continue
   least=r;best={x,y,z};break
  }
 }
 return best
}
/** Metres from a point to the hull. */
export function gap(p:Place,id:PersonalCraft,x:number,z:number){
 const {half,front,back}=hulls[id],{u,v}=toward(p,x,z)
 return hypot(max(0,Math.abs(u)-half),max(0,v-front,-back-v))
}
