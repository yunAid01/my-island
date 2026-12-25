import {harbor} from './harbor.ts'
// The already walkable west lookout is public harbour land, not a home plot.
const port=harbor('home',0)
export const watercraftSite={x:-6.65,z:port.start+19.25} as const
export function nearWatercraft(x:number,z:number){
 return Math.hypot(x-watercraftSite.x,z-watercraftSite.z)<.60
}
// The boat club's own floating dock: open water south of the waterpark, clear
// of the travel ships that berth along the main pier.
export const clubDock={left:-25.4,right:-11.4,z:port.start+26.1,depth:1.1} as const
export const clubBerths={
 raft:{x:-13.1,z:clubDock.z+2.75,yaw:.04},motorboat:{x:-16.4,z:clubDock.z+3.6,yaw:-.03},
 yacht:{x:-20,z:clubDock.z+4.45,yaw:.02},banana:{x:-23.8,z:clubDock.z+4.4,yaw:.03}
} as const
