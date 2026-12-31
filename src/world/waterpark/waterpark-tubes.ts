import {waterparkDeck as deck,waterparkReserved} from './waterpark.ts'
import {lazyRiver,riverLane} from './waterpark-west.ts'
// Places round the lazy river, four for the pets of each of five friends and one
// for 시루, who lives with a single friend in a world. All of them follow the shared clock, so every screen shows a pet in the same ring.
export const tubeSlots=21,idleTubes=[0,4,8,12,16] as const
export const tubeSlot=(role:number,index:number)=>index>3?tubeSlots-1:Math.max(0,Math.min(4,role))*4+Math.max(0,index)
export function tubeAt(slot:number,seconds:number){
 const u=seconds*.021+slot/tubeSlots,p=riverLane(u),q=riverLane(u+.004)
 return {
  x:p.x+.13*Math.sin(seconds*.4+slot*2),y:deck.y-.05+.03*Math.sin(seconds*1.7+slot),z:p.z+.13*Math.cos(seconds*.33+slot),
  yaw:Math.atan2(q.x-p.x,q.z-p.z),
  pitch:.05*Math.sin(seconds*1.3+slot),roll:.05*Math.cos(seconds*1.1+slot)
 }
}
export const nearTubes=(x:number,z:number)=>waterparkReserved(x,z)&&x<lazyRiver.right+1.4
// A hop onto the ring, or back beside a friend.
export const hopSeconds=.75
export function hop(from:{x:number,y:number,z:number},to:{x:number,y:number,z:number},seconds:number){
 const u=Math.max(0,Math.min(1,seconds/hopSeconds)),k=u*u*(3-2*u)
 return {x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k+Math.sin(Math.PI*u)*(.55+.09*Math.hypot(to.x-from.x,to.z-from.z)),z:from.z+(to.z-from.z)*k,done:u===1}
}
