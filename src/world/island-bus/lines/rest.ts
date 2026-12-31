import type {Place} from '../lane.ts'
import {depotLines,lines} from './plan.ts'
import {bayPlace} from './course.ts'

// What the drivers do while nobody wants to ride: sit on the bench of their
// platform, stretch, look their bus over, and call on the driver next door for
// a chat. The clock decides, so everybody sees the same break. They only ever
// cross the way of their own bus, which stands as long as they are out of it.
export type Act='stand'|'sit'|'stretch'|'look'|'chat'
type Local={u:number,v:number}
export type Rest={act:Act,at:Local,via:readonly Local[],yaw:number,lift:number}
const slot=14,nose=2.55,front:Local={u:1.7,v:nose}
const post:Rest={act:'stand',at:{u:1.8,v:1.4},via:[],yaw:0,lift:0}
const sit:Rest={act:'sit',at:{u:2.36,v:.05},via:[{u:1.25,v:.95},{u:1.3,v:.05}],yaw:-Math.PI/2,lift:.4}
const look:Rest={act:'look',at:{u:.1,v:nose},via:[front],yaw:Math.PI,lift:0}
const visit:Rest={act:'chat',at:{u:-1.95,v:nose},via:[front],yaw:Math.PI,lift:0}
const stretch:Rest={...post,act:'stretch'},host:Rest={...post,act:'chat'}
const days:readonly (readonly Rest[])[]=[[sit,stretch,visit,visit,look,sit],[stretch,sit,host,host,visit,visit],[sit,look,sit,stretch,host,host]]
// 59 waits on the hill by itself: its driver strolls along the bus.
const lawn:Rest={act:'stand',at:{u:-1.8,v:.1},via:[],yaw:Math.PI/2,lift:0},stroll:Rest={...lawn,at:{u:-1.8,v:-1.8},act:'look'}
const alone:readonly Rest[]=[lawn,{...lawn,act:'stretch'},stroll,lawn,stroll,{...lawn,act:'stretch'}]
export const postOf=(line:number)=>lines[line]!.base==='terminal'?post:lawn
export function restAt(line:number,seconds:number):Rest{
 const day=days[depotLines.indexOf(line)]??alone,n=Math.floor(seconds/slot)
 return day[((n%day.length)+day.length)%day.length]!
}
/** From the metres of a bay to the island's; u to the left of the bus, v ahead. */
export function atBay(line:number,{u,v}:Local):Place{
 const p=bayPlace(line),s=Math.sin(p.yaw),c=Math.cos(p.yaw)
 return {...p,x:p.x+u*c+v*s,z:p.z-u*s+v*c}
}
/** The steps from his place beside the bus to a pastime. */
export const wayTo=(line:number,rest:Rest):Place[]=>rest.at===postOf(line).at?[]:[...rest.via,rest.at].map(q=>atBay(line,q))
