import {pier} from './pier.ts'
import {callAt,portNames,shipNear,type Place} from './timetable.ts'

// Where people wait for, board and leave the ships.
const site={x:-50,z:-100},top=6.9,hip=.4
/** A bench at the far pier, looking over the empty berth; one seat each. */
export const waitingSeat=(role:number):Place=>({x:site.x+[-16,-16.8,-18,-18.8][role&3]!,y:top+pier.floor+.48-hip,z:site.z-pier.head.u-.28,yaw:Math.PI})
export const waitingPet=(role:number,index:number):Place=>{const s=waitingSeat(role);return {x:s.x+(index%2?.2:-.2),y:top+pier.floor+.01,z:s.z-.8-.55*(index>>1),yaw:Math.PI}}
export const isWaiting=(p:{x:number,y:number,z:number})=>p.y>5.5&&Math.abs(p.z-(site.z-pier.head.u))<pier.head.half&&p.x<-60&&p.x>-104
/** Someone high over the sea near a ship's terrace is a passenger. */
export const passengerOf=(p:{x:number,y:number,z:number},seconds:number)=>p.y>5.5&&!isWaiting(p)?shipNear(p.x,p.z,seconds):undefined
/** Set down in front of the terminal, or on the end of the front pier. */
export const ashore=(port:'hill'|'front',role:number)=>port==='hill'?{x:-43.9,z:-100+(role-1.5)*1.05,yaw:Math.PI/2}:{x:(role-1.5)*.95,z:141,yaw:Math.PI}
export const onFrontPier=(x:number,z:number)=>Math.abs(x)<2.7&&z>138.6&&z<142.5
/** One line about the next ship, for buttons and the boarding board. */
export function callText(port:'hill'|'front',seconds:number){
 const {wait,left}=callAt(port,seconds)
 return wait>0?'약 '+Math.ceil(wait)+'초 뒤 도착':'지금 정박 중 · '+Math.ceil(left)+'초 뒤 출발'
}
export {portNames}
