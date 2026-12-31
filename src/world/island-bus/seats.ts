import type {Place} from './lane.ts'

// Places inside the bus in its own metres: x to the left, z to the front.
export const busFloor=.46,cushion=.74
type Seat={x:number,z:number}
export const driverSeat:Seat={x:.38,z:.9}
const seats:readonly Seat[]=[{x:.33,z:-.24},{x:-.33,z:-1.1},{x:-.33,z:-.24},{x:.33,z:-1.1},{x:-.4,z:.76}]
// Everybody has a seat of their own by role, so friends never share one; the
// fifth sits beside the driver. The
// pets take the seats across from their owner, then the one beside the driver.
export const riderSeat=(role:number)=>seats[role]??seats[4]!
const petSeats:readonly Seat[]=[{x:-.42,z:-.3},{x:-.42,z:-1.2},{x:-.4,z:.78},{x:.42,z:-1.2}]
const swapped=[2,3,0,1]
export const petPlace=(role:number,index:number)=>petSeats[role===1?swapped[index%4]!:index%4]!
/** Pets travelling by themselves fill the bus from the front. */
export const guestSeats:readonly Seat[]=[{x:-.4,z:.78},{x:.42,z:-.3},{x:-.42,z:-.3},{x:.42,z:-1.2},{x:-.42,z:-1.2}]
export function inBus(p:Place,q:Seat,y=cushion):Place{
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw),lift=Math.sin(-p.pitch)*q.z
 return {x:p.x+q.x*c+q.z*s,y:p.y+y+lift,z:p.z-q.x*s+q.z*c,yaw:p.yaw,pitch:p.pitch}
}
