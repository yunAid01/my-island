import {pier} from './pier.ts'
import {quay,quaySeats,quayBenchZ} from './quay.ts'
import {railClock} from '../island-rail/footing.ts'
import {westStationLayout} from '../homestead/station-layout.ts'
import {callAt,portNames,shipNear,type Place,type Port} from './timetable.ts'

// Where people wait for, board and leave the ships.
const site={x:-50,z:-100},top=6.9,hip=.4,hillSeats=[-15.9,-16.9,-17.9,-18.9,-14.4]
/** A bench looking over the empty berth, at either harbour; one seat each. */
export const waitingSeat=(port:Port,role:number):Place=>port==='front'?{x:quaySeats[role]??quaySeats[4],y:quay.y+.48-hip,z:quayBenchZ,yaw:0}:{x:site.x+(hillSeats[role]??hillSeats[4]!),y:top+pier.floor+.48-hip,z:site.z-pier.head.u-.28,yaw:Math.PI}
export const waitingPet=(port:Port,role:number,index:number):Place=>{const s=waitingSeat(port,role);return port==='front'?{x:s.x+(index%2?.2:-.2),y:quay.y+.01,z:s.z+.62+.5*(index>>1),yaw:0}: {x:s.x+(index%2?.2:-.2),y:top+pier.floor+.01,z:s.z-.8-.55*(index>>1),yaw:Math.PI}}
const onQuay=(p:{x:number,y:number,z:number})=>p.y<1&&p.x>quay.left&&p.x<quay.right-.05&&Math.abs(p.z-quayBenchZ)<.5
const onPier=(p:{x:number,y:number,z:number})=>p.y>5.5&&Math.abs(p.z-(site.z-pier.head.u))<pier.head.half&&p.x<-60&&p.x>-104
/** The harbour where someone sits and waits, if they do. */
export const waitingAt=(p:{x:number,y:number,z:number}):Port|undefined=>onPier(p)?'hill':onQuay(p)?'front':undefined
/** The harbour of somebody on foot; the two lie at opposite ends of the island. */
export const harbourOf=(p:{z:number}):Port=>p.z<0?'hill':'front'
/** Someone high over the sea near a ship's terrace is a passenger. */
export const passengerOf=(p:{x:number,y:number,z:number},seconds:number)=>p.y>5.5&&!waitingAt(p)?shipNear(p.x,p.z,seconds):undefined
/** Set down in front of the terminal, or on the end of the front pier. */
export const ashore=(port:'hill'|'front',role:number)=>port==='hill'?{x:-44.3,z:-100+(role-1.5)*.85,yaw:Math.PI/2}:role>3?{x:0,z:139.9,yaw:Math.PI}:{x:(role-1.5)*.95,z:141,yaw:Math.PI}
export const onFrontPier=(x:number,z:number)=>Math.abs(x)<2.7&&z>138.6&&z<142.5
/** One line about the next ship, for buttons and the boarding board. */
export function callText(port:'hill'|'front',seconds:number){
 const {wait,left}=callAt(port,seconds)
 return wait>0?'약 '+Math.ceil(wait)+'초 뒤 도착':'지금 정박 중 · '+Math.ceil(left)+'초 뒤 출발'
}
/** The ships' clock; none where the old terminal without the high pier still stands. */
export const shipClock=()=>westStationLayout()?railClock():undefined
export {portNames}
