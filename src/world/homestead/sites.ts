import {capes} from './capes.ts'
import {span} from '../land/scale.ts'
import {hillHamletHomes} from '../residents/club/hill-footprint.js'

// One big home for each of the four, by role: 윤꾸익, 박꾸익, 효선, 혜린.
// Every plot faces south, with the yard in front and its own beach behind it.
export const homeSites=capes.map(({x,z})=>({x:x+3*Math.sign(x),z:z-(z>0?6.4:5)}))
export const homeAngle=(x:number)=>x<0?.16:-.16
// Where the first two houses stood. Saved flowers count round these walls.
export const oldHomes=[-4*span,4*span] as const
export const yardShift={x:.8,z:6.2} as const
// Middle of the front row of the yard, a little nearer the plaza than the door.
// A fifth member lives up on the hill. That lot has no cape: its yard is the
// lawn behind the house, clear of the little farm beside it.
export const hillLot=4,hillLotSite=hillHamletHomes[0]
const hillYardMiddle={x:44.9,z:-147.5}
export const yardMiddle=(role:number)=>{if(role===hillLot)return hillYardMiddle;const h=homeSites[role]!;return {x:h.x-Math.sign(h.x)*yardShift.x,z:h.z+yardShift.z}}
export function homeSolid(x:number,z:number,grow=0){
 return homeSites.some(h=>{
  const angle=homeAngle(h.x),c=Math.cos(angle),s=Math.sin(angle),u=x-h.x,v=z-h.z
  return Math.abs(u*c-v*s)<4.49+grow&&Math.abs(u*s+v*c-.3)<3.67+grow
 })
}
export const nearHomePlot=(x:number,z:number,margin=0)=>homeSites.some(h=>Math.abs(x-h.x)<10.6+margin&&z>h.z-6.5-margin&&z<h.z+13.6+margin)
