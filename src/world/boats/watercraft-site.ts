import {tideLine} from '../harbor/marina.ts'
import {waterparkDeck,waterparkClubGate,waterparkCabin} from '../waterpark/waterpark.ts'
// The shop door faces the dry promenade, not the adjacent swimming pool.
export const watercraftSite={x:waterparkCabin.x,z:waterparkCabin.back-.48} as const
export const clubGateApproach={x:(waterparkClubGate.left+waterparkClubGate.right)/2,z:waterparkDeck.front-.48} as const
export function nearBoatClubDoor(x:number,z:number){
 return Math.abs(x-watercraftSite.x)<.85&&z>=waterparkCabin.back-.85&&z<waterparkCabin.back
}
export function nearWatercraft(x:number,z:number){
 return nearBoatClubDoor(x,z)||nearClubBerth(x,z)
}
// The boat club's own floating dock: open water south of the waterpark, clear
// of the travel ships that berth along the main pier.
export const clubDock={left:-30.9,right:-16.9,z:waterparkDeck.front+6.4,depth:1.6} as const
export const clubDeckY=tideLine+.375
export const clubGangway={...waterparkClubGate,back:waterparkDeck.front,front:clubDock.z-clubDock.depth/2,top:waterparkDeck.y} as const
export function clubRampHeight(z:number){
 const t=Math.max(0,Math.min(1,(z-clubGangway.back)/(clubGangway.front-clubGangway.back)))
 return clubGangway.top+(clubDeckY-clubGangway.top)*t
}
export function clubWalkGround(x:number,z:number):number|null|undefined{
 const g=clubGangway,d=clubDock
 if(x>=g.left&&x<=g.right&&z>=g.back&&z<g.front+.14)
  return x<g.left+.16||x>g.right-.16?null:clubRampHeight(z)
 if(x>=d.left&&x<=d.right&&Math.abs(z-d.z)<=d.depth/2)
  return x<d.left+.16||Math.abs(z-d.z)>d.depth/2-.14?null:clubDeckY
 return undefined
}
export function nearClubBerth(x:number,z:number){return x>=clubDock.left+.2&&x<=clubDock.right&&Math.abs(z-clubDock.z)<clubDock.depth/2-.14}
export const clubBerths={
 raft:{x:-18.6,z:clubDock.z+2.75,yaw:.04},motorboat:{x:-21.9,z:clubDock.z+3.6,yaw:-.03},
 yacht:{x:-25.5,z:clubDock.z+4.45,yaw:.02},banana:{x:-29.3,z:clubDock.z+4.4,yaw:.03}
} as const
