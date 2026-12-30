import {homePondBank} from '../land/basins.ts'
import {stairBank} from '../homestead/hill-steps.ts'
import {railStairBed} from '../homestead/rail-stairs.ts'
export const coast=(a:number)=>15.52+.65*Math.sin(3*a)+.7*Math.cos(5*a)+.42*Math.sin(8*a)+.88*Math.cos(4*a)
export const river=(z:number)=>-11.5-1.24*Math.sin(z*.34)
export {smooth} from '../smooth.ts'
import {smooth} from '../smooth.ts'
import {meadowShore} from '../homestead/meadows.ts'
import {longShore} from '../homestead/long-shore.ts'
import {withCapes} from '../homestead/capes.ts'
import {hamletGrade,terrace} from '../homestead/hamlet.ts'
import {greenGrade} from '../homestead/harbor-green.ts'
import {highlandLevel,highlandShape} from '../homestead/highland.ts'
import {railGrade} from '../island-rail/grade.ts'
import {districtGrade,mineSite} from '../harbor/harbor-district.ts'
import {span} from '../land/scale.ts'
export function naturalHomeHeight(x:number,z:number){
 const r=Math.hypot(x,z),d=r-coast(Math.atan2(z,x))
 const n=Math.sin(.77*x+.62*z)*.17+Math.sin(x*1.63-z*.54)*.095
 const beach=-.42*smooth(-3.65,-2.3,d)-.28*smooth(-2.3,.12,d)-2.3*smooth(0,3.3,d)
 const ridge=Math.min(-z-9.9+.64*Math.sin(x*.51)+n,9.4-Math.abs(x)+n,-d-2)
 const bluff=2.25*smooth(0,.85,ridge)+2.1*smooth(2.8,3.67,ridge)+n*.55*smooth(0,1,ridge)
 const hills=smooth(8.65,12,r)*smooth(-3.2,-6,d)*(
  1.58*Math.exp(-((x-12)**2+(z-2)**2)/23)+.84*Math.exp(-((x+7)**2+(z-11)**2)/11)+.13*(1+Math.sin(x*.78+z*.49)))
 const channel=Math.abs(x-river(z))
 const stream=1.67*smooth(2.26,1.03,channel)*smooth(-13,-10,z)
 return Math.max(-3,beach+bluff+hills-stream)
}
function widerGround(x:number,z:number){
 const h=naturalHomeHeight(x,z)
 // Use a shallow, blended level foundation, not a new artificial island.
 const u=x*span,v=z*span,first=longShore(u,v,meadowShore(u,v,withCapes(h*(1-districtGrade(u,v)),u,v))),lot=hamletGrade(u,v)
 const grade=(first+(terrace.y/2.8-first)*lot)*(1-greenGrade(u,v))
 const hill=highlandShape(u,v,grade,highlandLevel/2.8)||0
 // Cut a level threshold beneath the rails and timber frame.
 const dz=v-mineSite.z,dx=Math.abs(u-mineSite.x)
 if(dz>0&&dz<7&&dx<3.7)return hill*(1-smooth(0,1,dz)*smooth(7,5,dz)*smooth(3.7,2.6,dx))
 return hill
}
let line:ReturnType<typeof railGrade>|undefined
export function homeHeight(x:number,z:number){
 const h=(line??=railGrade(widerGround)).shape(x,z,widerGround(x,z))||0
 return homePondBank(x*span,z*span,stairBank(x*span,z*span,railStairBed(x*span,z*span,h)))
}
// Metres above the sea datum of the sleepers, `s` metres along the loop.
export const railLevel=(s:number)=>(line??=railGrade(widerGround)).profile(s)*2.8
// The first rope bridge is gone; saved flowers still count along its planks.
export const bridge=(x:number,z:number)=>Math.abs(x+11.5)<3.5&&Math.abs(z)<.22
export const footY=(x:number,z:number,natural=false)=>natural?bridge(x,z)?.165+.16*Math.cos((x+11.5)*.45):naturalHomeHeight(x,z):homeHeight(x,z)
// Roots need soil: every grove stands on the lawn, clear of the sand, the wash
// and the stream bed. Indices still pick the species in grovePlanting.
export const groves=[[10.51,-2.77],[11.23,-2.06],[10,1],[11.85,2.77],[9.33,4.9],[6.76,10.44],[-6.17,8.54],[-8.12,6.36],[-9.33,3.95],[-7.88,-.48],[-5,-7.6],[5.45,-8.22]] as const
// The habitat seed once sampled around these first positions, and saved forage
// slots still count in that order. Only seeding may read them; nothing grows here.
export const seededGroves=[[11,-7],[13,-4],[10,1],[13,4],[9,8],[6,11],[-7,11],[-9,7],[-14,5],[-15,-3],[-6,-8],[7,-8]] as const
export const coastGap=(x:number,z:number)=>coast(Math.atan2(z,x))-Math.hypot(x,z)
