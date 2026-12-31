import {laneStop} from '../plaza/high-street.ts'

// New, connected entrances within the existing farm/orchard reservations.
export const farmWalks=[
 {line:[[-24.08,-6],[-38.8,-6]],half:.62},
 {line:[[-29,-6],[-29,6],[-38.8,6]],half:.62},
 // Through the orchard's front gate to the farm.
 {line:[[-29,6],[-29.6,12.5]],half:.62}
] as const
export const farmSigns=[
 {id:'farm-mine-sign',text:'꾸익 농장\n함께 밭',x:-25.4,z:12.35},
 {id:'farm-shared-sign',text:'꾸익 농장\n함께 밭',x:-13.4,z:12.35},
 {id:'farm-orchard-sign',text:'과수원',x:-27.8,z:-7.8}
] as const

// A narrow, contiguous crescent lies on the southern verge of the crossroads.
// Reject even an intermediate radial sample that would overlap the paving.
export function marketVerge(field:(x:number,z:number)=>number){
 const sections:{a:number,inner:number,outer:number}[]=[]
 const safe=(a:number,r:number)=>field(laneStop.x+r*Math.cos(a),laneStop.z+r*Math.sin(a))>.32
 for(let i=0;i<=15;i++){
  const a=1.52+i*.052,outer=2.94
  let inner=2
  while(inner<2.48&&![inner,(inner+outer)/2,outer].every(r=>[a-.026,a,a+.026].every(b=>safe(b,r))))inner+=.04
  if(inner>=2.48||![inner,(inner+outer)/2,outer].every(r=>[a-.026,a,a+.026].every(b=>safe(b,r)))){
   if(sections.length)break
   continue
  }
  sections.push({a,inner,outer})
 }
 return sections
}
