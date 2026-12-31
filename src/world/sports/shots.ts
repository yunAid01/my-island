import {futsal,hoops,tennis} from './courts.ts'
import {ballSize,carry,gravity,type Launch,type Spot} from './flight.ts'
import {attack,launch,type Side} from './rules.ts'

const {abs,hypot,max,min}=Math
const hold=(n:number,most:number)=>max(-most,min(most,n))
export const racketReach=1.75,racketHigh=2.7
/** Best contact is a step to the side at waist height; far or high is worse. */
export const cleanness=(gap:number,h:number)=>max(0,min(1,1.25-max(0,gap-.55)*.85-max(0,abs(h-.95)-.55)*.6))

/** A stroke over the net. Leaning forward plays deep, back plays short, and to
 * the sides aims there. A stretched stroke drifts wide or long. */
export function stroke(from:Spot,side:Side,lean:{u:number,v:number},clean:number,sway=0):Launch{
 const forward=-lean.u*side,miss=(1-clean)
 const depth=forward>.3?6.8:forward<-.3?2.8:5.6
 const to={u:-side*(depth+miss*1.5*(sway<0?-.6:1)),v:hold(lean.v,1)*3+sway*miss*1.7,h:ballSize.tennis}
 const far=abs(to.u-from.u)
 let seconds=max(.62,far/(forward>.3?13.5:forward<-.3?7.4:11.2))
 // Raise it until it clears the cord.
 for(;seconds<2;seconds+=.03){
  const s=carry(from,to,seconds),t=abs(from.u)/abs(s.u||1),h=from.h+s.h*t-gravity*t*t/2
  if(h>tennis.net+.24)break
 }
 return launch(from,carry(from,to,seconds))
}
/** A step behind the line. */
export const serveLine=tennis.long+.15
export const serve=(side:Side,v:number,lean:{u:number,v:number},sway=0)=>stroke({u:side*serveLine,v,h:2.15},side,lean,1,sway)

/** The bar runs up in this time; let go at `sweet` for a clean shot. */
export const sweep=.95,sweet=.6,release=2.25
export const shotError=(at:number,far:number,crowd:number)=>max(0,abs(at-sweet)-.055)*(1.1+far*.16)+crowd*.1+max(0,far-6.4)*.05
/** Early falls short, late flies long; `sway` gives the side it drifts to. */
export function shoot(p:{u:number,v:number},side:Side,at:number,crowd:number,sway:number):Launch{
 const goal=attack(side)*hoops.rim,far=hypot(goal-p.u,p.v)||.01,off=shotError(at,far,crowd)
 const from={u:p.u,v:p.v,h:release},x=(goal-p.u)/far,z=-p.v/far,along=(at<sweet?-1:1)*off,across=sway*off*.55
 const to={u:goal+x*along-z*across,v:z*along+x*across,h:hoops.high}
 return launch(from,carry(from,to,.82+far*.075))
}
/** A tap passes along the floor; a long press drives it, a little off the ground. */
export function kick(p:{u:number,v:number},yaw:number,power:number):Launch{
 const speed=5+9*max(0,min(1,power)),from={u:p.u,v:p.v,h:ballSize.futsal}
 return launch(from,{u:Math.sin(yaw)*speed,v:Math.cos(yaw)*speed,h:power>.35?1.2+3.1*(power-.35)/.65:0})
}
/** A driven ball bends a little towards the goal it nearly points at. */
export function aimed(p:{u:number,v:number},yaw:number,side:Side){
 const u=attack(side)*futsal.long-p.u,far=hypot(u,p.v)
 if(far>8)return yaw
 let best=yaw,least=.42
 for(const v of [-1.12,1.12]){const a=Math.atan2(u,v-p.v),d=abs(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)));if(d<least){least=d;best=yaw+Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))*.8}}
 return best
}
