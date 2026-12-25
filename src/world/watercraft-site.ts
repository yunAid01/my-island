import {harbor} from './harbor.ts'
// The already walkable west lookout is public harbour land, not a home plot.
const port=harbor('home',0)
export const watercraftSite={x:-6.65,z:port.start+19.25} as const
export function nearWatercraft(x:number,z:number){
 return Math.hypot(x-watercraftSite.x,z-watercraftSite.z)<.60
}
