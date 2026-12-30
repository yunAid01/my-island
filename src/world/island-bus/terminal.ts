import type {ParkSeat} from '../homestead/park-seats.ts'
import type {Spot} from '../homestead/wild-shore.ts'

// The little bus terminal: in one line with 깜깜끝역, at the same angle, with a
// paved square before both and the stops of two buses opposite each other. A ticket booth on one side, on the other a waiting
// room that is open to the front. Metres, x along the front, z out of the door.
export const terminal={x:-65.97,z:-50.02,yaw:.602,wide:2.9,deep:1.65,booth:-.55} as const
const {wide,deep,booth}=terminal
export type Local=readonly [x:number,z:number]
const s=Math.sin(terminal.yaw),c=Math.cos(terminal.yaw)
export const fromTerminal=([x,z]:Local):Spot=>[terminal.x+x*c+z*s,terminal.z-x*s+z*c]
const local=(x:number,z:number)=>{const u=x-terminal.x,v=z-terminal.z;return {x:u*c-v*s,z:u*s+v*c}}
/** Two lanterns, one at either end of the front. */
export const terminalLamps:readonly Local[]=[-3.4,3.4].map(x=>[x,deep+.5])
export const terminalBench={x:1.1,z:-1.02,half:1.15} as const
// Walls, booth and bench; whoever comes to sit is a step in front of it.
const walls:readonly (readonly [number,number,number,number])[]=[
 [-wide-.1,wide+.1,-deep-.1,-deep+.3],[-wide-.1,booth+.1,-deep,deep-.45],[wide-.2,wide+.1,-deep,deep-.45],
 [terminalBench.x-terminalBench.half-.1,terminalBench.x+terminalBench.half+.1,-deep,-.72],
 [wide-.2,wide+.1,deep-.1,deep+.15],[booth-.1,booth+.1,deep-.1,deep+.15],[-wide-.1,-wide+.2,deep-.1,deep+.15]
]
export function terminalBlocked(x:number,z:number){
 if(Math.abs(x-terminal.x)>4||Math.abs(z-terminal.z)>4)return false
 const p=local(x,z)
 return terminalLamps.some(([a,b])=>Math.hypot(p.x-a,p.z-b)<.42)||walls.some(([a,b,d,e])=>p.x>a-.22&&p.x<b+.22&&p.z>d-.22&&p.z<e+.22)
}
export function terminalReserved(x:number,z:number,margin=0){
 if(Math.abs(x-terminal.x)>9||Math.abs(z-terminal.z)>9)return false
 const p=local(x,z)
 return Math.abs(p.x)<wide+.7+margin&&p.z>-deep-.7-margin&&p.z<deep+2.4
}
export const terminalSeats:readonly ParkSeat[]=[-.62,0,.62].map(d=>{
 const [x,z]=fromTerminal([terminalBench.x+d,terminalBench.z+.06]);return {x,z,yaw:terminal.yaw,y:.1}
})
// The square: from the steps of the platform past the front of the waiting room
// to the bus road, and a walk before the station to the stop of the buses.
const row=deep+1.55,street=[7.4,8.6,9.9,9.2,8.6,8.6] as const
export const squareLanes:readonly (readonly Spot[])[]=[
 [fromTerminal([-10,row]),fromTerminal([2.4,row])],
 ...[-9.1,-6.8,-4.55,-2.2,.1,2.4].map((x,i)=>[fromTerminal([x,i===2?-2.2:row]),fromTerminal([x,street[i]!])])
]
