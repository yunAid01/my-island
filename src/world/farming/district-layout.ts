import {laneStop} from '../plaza/high-street.ts'

// New, connected entrances within the existing farm/orchard reservations.
export const farmWalks=[
 {line:[[-12.6,34.35],[-12.6,37.05]],half:.72},
 {line:[[9.4,34.35],[9.4,37.05]],half:.72},
 {line:[[-24.08,-6],[-38.8,-6]],half:.62},
 {line:[[-29,-6],[-29,6],[-38.8,6]],half:.62}
] as const
export const farmSigns=[
 {id:'farm-windmill-sign',text:'공동밭\n풍차밭',x:-19.3,z:16.55},
 {id:'farm-pond-sign',text:'연못밭',x:21.7,z:18.05},
 {id:'farm-orchard-bed-sign',text:'과수원밭',x:-38.3,z:22.55},
 {id:'farm-west-meadow-sign',text:'서쪽 들판',x:-17.1,z:36.05},
 {id:'farm-east-meadow-sign',text:'동쪽 들판',x:16.9,z:36.05},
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
