import {span} from '../land/scale.ts'

// The great lighthouse stands on its own stone island beside the sea end of the
// pier. Boats leave straight out from the pier and the moon train crosses just
// beyond it, so the island keeps to the west and stops short of the rails.
const deck=-.56
export const lighthouse={x:-11,z:22.5*span-7.3,island:4.9,hall:2.95} as const
export const causeway={left:lighthouse.x+4,right:-1.4,back:lighthouse.z-1.15,front:lighthouse.z+1.15} as const
const {x:cx,z:cz}=lighthouse
const crossing=(x:number,z:number,room=0)=>x>=causeway.left-room&&x<=causeway.right+room&&z>=causeway.back-room&&z<=causeway.front+room
// The terrace is open on the pier side and towards the sea. Behind the tower,
// where nobody could be seen, only rocks and railing.
export function lighthouseGround(x:number,z:number):number|null|undefined{
 if(crossing(x,z))return deck
 if(!lighthouseSolid(x,z))return undefined
 const r=Math.hypot(x-cx,z-cz)
 if(r<lighthouse.hall+.3)return null
 return r<lighthouse.island-.5&&z>cz-1.2?deck:null
}
export const lighthouseSolid=(x:number,z:number)=>Math.hypot(x-cx,z-cz)<lighthouse.island+.5||x<-1.9&&crossing(x,z,.3)
