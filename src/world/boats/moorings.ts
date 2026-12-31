import {hillPier} from '../homestead/hill-park.ts'
import {from,hulls,toward,type Place} from './hulls.ts'
import type {PersonalCraft} from './personal-fleet.ts'

// Everybody's own boat lies at their own home: four islets with a small jetty
// on the side of the first island, and the fishing pier under the hill for the
// fifth lot. A yaw is the way out to sea, 0 is south and a quarter turn is east.
export type Jetty=Place&{length:number}
export const deckY=-1.02,jettyHalf=.92,hillLot=4
const jetty=(x:number,z:number,turn:number,length:number):Jetty=>({x,z,yaw:turn*Math.PI/180,length})
export const jetties:readonly Jetty[]=[jetty(-179.1,137.7,104,17),jetty(206.1,130.3,-89,18.5),jetty(-194.7,-66.9,49,17),jetty(214.4,-81.1,-105,19.5)]
// The boards start inside the beach, so nobody steps over a gap.
export const jettyBack=-2.4
const hillX=19.2
export function berthOf(role:number,id:PersonalCraft):Place|undefined{
 const h=hulls[id],j=jetties[role]
 if(role===hillLot)return {x:hillX,z:hillPier.front-.45-h.back,yaw:Math.PI}
 return j&&{...from(j,jettyHalf+.3+h.reach,j.length+1.4-Math.max(0,h.front-3)),yaw:j.yaw}
}
/** Where the owner stands to step aboard, and comes back to. */
export function boardingPlace(role:number):Place|undefined{
 if(role===hillLot)return {x:hillX,z:hillPier.front+.8,yaw:Math.PI}
 const j=jetties[role]
 return j&&{...from(j,.2,j.length-1.6),yaw:j.yaw+Math.PI/2}
}
/** The beach end first: a long walk over the island cannot aim at the narrow boards. */
export function mooringWay(role:number):readonly {x:number,z:number}[]{
 const b=boardingPlace(role),j=jetties[role]
 return b?j?[from(j,0,.3),b]:[b]:[]
}
export function atMooring(role:number,x:number,z:number){
 if(role===hillLot)return Math.abs(x-hillX)<1.6&&z<hillPier.front+1.8&&z>hillPier.front
 const j=jetties[role];if(!j)return false
 const {u,v}=toward(j,x,z)
 return Math.abs(u)<=jettyHalf&&v>j.length-5.5&&v<=j.length
}
const over=(j:Jetty,x:number,z:number,side:number,ahead:number,end=side)=>{
 if(Math.abs(x-j.x)>28||Math.abs(z-j.z)>28)return false
 const {u,v}=toward(j,x,z);return Math.abs(u)<=jettyHalf+side&&v>=jettyBack-ahead&&v<=j.length+end
}
/** The boards under a foot, or undefined beside them. One stops a step short of the end, with both feet on the wood. */
export const jettyFloor=(x:number,z:number)=>jetties.some(j=>over(j,x,z,-.24,0,-.7))?deckY:undefined
/** The jetty and the beach in front of it, kept free of anything one builds. */
export const jettyReserved=(x:number,z:number,margin=0)=>jetties.some(j=>over(j,x,z,.5+margin,2.4))
