import type {Weapon} from '../../forge/equipment.ts'
import type {IslandId} from '../../land/islands.ts'
import {contact} from '../beat.ts'
/** One key of a move. Angles are radians in the fighter's own space: the blade
 *  points along +z, `pitch` lowers it, `yaw` turns it to the fighter's left and `roll` turns the edge about its own length.
 *  `press` flattens the body like dough, `kick` lifts the leading boot, `flip` is a somersault about the hips,
 *  and `cut` marks a further stroke through the air that is heard as well. */
export type Key={t:number,pitch:number,yaw:number,roll?:number,lean?:number,twist?:number,tilt?:number,dip?:number,shift?:number,
 arm?:readonly [number,number],off?:readonly [number,number],spin?:number,hop?:number,press?:number,kick?:number,flip?:number,cut?:true}
/** Whose move it is: the plain sword or spear, or the weapon forged on one of the islands. */
export type Style=Weapon|IslandId
export type Move={id:string,name:string,weapon:Weapon,style:Style,both:boolean,shove:number,lift:number,keys:readonly Key[]}
export type Row=Omit<Move,'weapon'|'style'>
export const tau=Math.PI*2,c=contact
export const set=(weapon:Weapon,style:Style,rows:readonly Row[]):readonly Move[]=>rows.map(r=>({...r,weapon,style}))
