import {ship} from './route.ts'
import {shipAt} from './timetable.ts'

// The furrow a ship leaves: where her stern was over the last seconds and how
// fast she went there. It follows the real course, so it bends with her.
export const trackRows=30,trackAge=17
export type Furrow={x:number,z:number,sideX:number,sideZ:number,speed:number,age:number}
export const furrowAge=(row:number)=>trackAge*(row/(trackRows-1))**1.35
export function furrow(i:number,seconds:number,row:number):Furrow{
 const age=furrowAge(row),s=shipAt(i,seconds-age),k=Math.sin(s.yaw),c=Math.cos(s.yaw),back=ship.length/2-9
 return {x:s.x-k*back,z:s.z-c*back,sideX:c,sideZ:-k,speed:s.speed,age}
}
/** Half the width of the furrow: her own beam at first, then two spreading arms. */
export const furrowWidth=(age:number,speed:number)=>ship.beam*.42+age*(.35+.13*speed)
