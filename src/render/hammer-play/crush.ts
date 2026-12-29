import * as T from 'three'

const {smoothstep}=T.MathUtils
export const standing=2.12
/** Even a short charge presses visibly; a full one leaves a pancake. */
export const flatness=(power:number)=>.5+.37*power
/** Seconds after contact when the friend springs back. */
export const popAt=.87
/** How far the friend is pressed down: 1 is flat on the ground, below 0 springs taller. */
export function crushCurve(age:number){
 if(age<popAt)return smoothstep(age,0,.055)*(1-.05*Math.sin(age*26)*Math.exp(-5*age))
 const u=age-popAt
 return Math.exp(-6.5*u)*Math.cos(17*u)*(1-smoothstep(u,.4,.63))
}
export const topOf=(power:number,age:number)=>standing*(1-flatness(power)*crushCurve(age))

export function crushPose(body:T.Group,arms:T.Group[],legs:T.Group[],stars:T.Group,power:number,age:number,t:number){
 const k=crushCurve(age),press=k>0?flatness(power)*k:.3*k,flat=Math.max(0,k)
 const hop=age>.93?Math.sin(Math.PI*Math.min(1,(age-.93)/.34)):0
 // Soles stay on the ground: scale from there, with no lean left to tilt the disc.
 body.position.set(0,.34*hop*power,0)
 body.rotation.set(0,0,0)
 body.scale.set(1+.44*press,1-press,1+.44*press)
 arms.forEach((arm,i)=>arm.rotation.set(-.2*flat-1.9*hop,0,(i?1:-1)*(.2+1.25*flat+.3*hop)))
 legs.forEach((leg,i)=>leg.rotation.set(0,0,(i?1:-1)*(.5*flat+.2*hop)))
 stars.visible=age>.16&&age<1.3
 stars.position.set(0,topOf(power,age)+.3+.34*hop*power,0)
 stars.rotation.y=t*8
 stars.scale.setScalar(.55+.45*smoothstep(age,.16,.4))
}
