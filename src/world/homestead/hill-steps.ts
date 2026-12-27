import {smooth} from '../smooth.ts'

export const stairs={x:22.4,half:1.9,bottom:-48.9,top:-64.4} as const
export const highlandLevel=6.9
const {x,bottom,top}=stairs
const flight=7,half=highlandLevel/2,steps=18
const run=flight/steps,height=half/steps
export const hillSteps=Array.from({length:steps*2+1},(_,i)=>{
 const rest=i===steps
 const start=i<=steps?bottom-i*run:top+(2*steps+1-i)*run
 const length=rest?bottom-top-flight*2:run
 return {z:start-length/2,length,y:(i<steps?i+1:i)*height}
})
// Keep the foot of the stair inside the planted verge. Allow a wider turn above the landing.
export const stepCentre=(z:number)=>x+(.24+.49*smooth(bottom-5,top+5,z))*Math.sin(2*Math.PI*(bottom-z)/(bottom-top))*smooth(bottom,bottom-2,z)*smooth(top,top+2,z)
export const stepGrade=(z:number)=>half*(Math.min(1,Math.max(0,(bottom-z)/flight))+Math.min(1,Math.max(0,(top+flight-z)/flight)))
export const stairY=(z:number)=>Math.ceil(stepGrade(z)/height-1e-8)*height
export function stairBank(u:number,v:number,h:number){
 if(v>bottom||v<top-1.6||u<17.8||u>28.5)return h
 const side=Math.abs(u-stepCentre(v))
 const blend=smooth(5.5+.5*Math.sin(v),2.5,side)*smooth(17.8,19.2,u)*smooth(top-1.6,top,v)
 const soil=stepGrade(v)-.19*smooth(bottom,bottom-1,v)
 return h+(soil/2.8-h)*blend
}
