import {harbor} from './harbor.ts'
import {tideLine} from './marina.ts'
// The already walkable west lookout is public harbour land, not a home plot.
const port=harbor('home',0)
export const watercraftSite={x:-6.65,z:port.start+19.25} as const
export function nearWatercraft(x:number,z:number){
 return Math.hypot(x-watercraftSite.x,z-watercraftSite.z)<1.05||nearClubBerth(x,z)
}
// The boat club's own floating dock: open water south of the waterpark, clear
// of the travel ships that berth along the main pier.
export const clubDock={left:-25.4,right:-11.4,z:port.start+26.1,depth:1.6} as const
export const clubDeckY=tideLine+.375
export const clubGangway={left:-8.3,right:-5.7,back:port.start+19.44,front:clubDock.z,top:port.y+.84} as const
export const clubElbow={left:clubDock.right-.20,right:clubGangway.right,back:clubDock.z-clubDock.depth/2,front:clubDock.z+clubDock.depth/2} as const
export function clubRampHeight(z:number){
 const t=Math.max(0,Math.min(1,(z-clubGangway.back)/(clubGangway.front-clubGangway.back)))
 return clubGangway.top+(clubDeckY-clubGangway.top)*t
}
export function clubWalkGround(x:number,z:number):number|null|undefined{
 const g=clubGangway,d=clubDock,e=clubElbow
 if(x>=g.left&&x<=g.right&&z>=g.back&&z<=e.front){
  if(x<g.left+.17&&z<e.back||x>g.right-.17||z>e.front-.14)return null
  return clubRampHeight(z)
 }
 if(x>=e.left&&x<=e.right&&z>=e.back&&z<=e.front)
  return z<e.back+.14||z>e.front-.14?null:clubDeckY
 if(x>=d.left&&x<=d.right&&Math.abs(z-d.z)<=d.depth/2)
  return x<d.left+.16||Math.abs(z-d.z)>d.depth/2-.14?null:clubDeckY
 return undefined
}
export function nearClubBerth(x:number,z:number){return x>=clubDock.left+.2&&x<=clubDock.right&&Math.abs(z-clubDock.z)<clubDock.depth/2-.14}
export const clubBerths={
 raft:{x:-13.1,z:clubDock.z+2.75,yaw:.04},motorboat:{x:-16.4,z:clubDock.z+3.6,yaw:-.03},
 yacht:{x:-20,z:clubDock.z+4.45,yaw:.02},banana:{x:-23.8,z:clubDock.z+4.4,yaw:.03}
} as const
