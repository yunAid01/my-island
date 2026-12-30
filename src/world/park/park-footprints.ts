import {solidCircle,solidRect} from './park-contact.ts'
import {gardenBridge} from './park-garden-district.ts'
export const promenadePlanters=[-1,1].flatMap(s=>[
 {x:13.35*s,z:-15.29,w:5.86,d:1.026},
 {x:5.358*s,z:15.478,w:4.286,d:1.133},
 {x:21.34*s,z:-7.118,w:.571,d:6.914},
 {x:19.832*s,z:7.91,w:.978,d:6.822}
])
export const buntingPosts=[-19.24,-11.75,-5.875,5.875,11.75,19.24].map(x=>({x,z:-15.78,w:.144,d:.144}))
const promenadeSolids=[...promenadePlanters,...buntingPosts]
export function promenadeBlocked(x:number,z:number){
 return promenadeSolids.some(p=>solidRect(x,z,p.x,p.z,p.w,p.d))
}
export const emptyPotRadius=.68
export const emptyPotCenters=Array.from({length:8},(_,i)=>({x:Math.sin(i*Math.PI/4)*2.64,z:Math.cos(i*Math.PI/4)*2.64}))
export const emptySign={x:0,z:.11,w:2.17,d:.17} as const
export function emptyPlotBlocked(x:number,z:number){
 return solidRect(x,z,emptySign.x,emptySign.z,emptySign.w,emptySign.d)||emptyPotCenters.some(p=>solidCircle(x,z,p.x,p.z,emptyPotRadius))
}
// The original active-ride restricted area is retained until moving parts
// have a measured sweep envelope. It also prevents building under a visitor.
export function activePlotBlocked(dx:number,dz:number){
 dx=Math.abs(dx);dz=Math.abs(dz)
 return !(dx>5.02||dz>5.12||dx>4.16&&dz>4.16)
}
export const sideFenceX=64.28
export const fencePostStep=2.025
export const sideFenceCenter=-28
export function sideFencePostZ(j:number){return sideFenceCenter-j*fencePostStep}
// Both endpoint posts and any intervening rails must avoid the visible gate.
export function sideFenceGateOpen(side:number,j:number){return side>0&&Math.abs(sideFencePostZ(j)-gardenBridge.z)<gardenBridge.half+.35}
export function sideFenceRailOpen(side:number,j:number){return sideFenceGateOpen(side,j)||sideFenceGateOpen(side,j+1)}