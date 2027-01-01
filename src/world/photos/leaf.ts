import type {HungPhoto} from './album.js'
/** The next photo in either direction; past the last one the first follows. */
export const turned=(at:number,step:number,count:number)=>count?((at+step)%count+count)%count:0
/** Everybody with a photo on the wall, in the order of their seats. */
export const hangers=(wall:readonly Pick<HungPhoto,'seat'>[])=>[...new Set(wall.map(h=>h.seat))].sort((a,b)=>a-b)
/** A sideways sweep of the finger: 1 for the next photo, -1 for the one before, 0 for a tap or a scroll. */
export const sweep=(dx:number,dy:number)=>Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.5?0:dx<0?1:-1
