import {ahead,along,railNear} from '../../island-rail/line.ts'
import {inTunnel} from '../../island-rail/grade.ts'
import {railCrossings} from '../../island-rail/route.ts'
import {railScale} from '../../island-rail/size.ts'

const gates=railCrossings.map(along)
// The buried line is not a wall on the hill. In the open, leave space
// beside the ballast for a person lying down or standing to chat.
export function residentCanRest(x:number,z:number){
 return inTunnel(z)||(railNear(x,z)?.d??Infinity)>2*railScale
}
// Scheduled wanderers cross at the marked boards, not wherever a path
// happens to cut through the running line; journey() times those gates.
export function residentRailPass(x:number,z:number){
 if(inTunnel(z))return true
 const near=railNear(x,z)
 return !near||near.d>2*railScale||gates.some(g=>Math.abs(ahead(g,near.s))<2*railScale)
}
