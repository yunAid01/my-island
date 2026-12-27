// Surveyed alternative ONLY. No game path imports this plan: a release must
// reconcile all existing saves before moving the old reservation.
import type {Settlement} from '../settlement.ts'
import {stationSize} from '../city.ts'
import {expressApple,expressCorridor} from './west-express.ts'
// Quarter-turn: local +z (front) faces east, local +x faces north.
// Shift 3m south to keep the former apple tree clear of the rotated roof.
export const westStation={x:-50,z:-100,yaw:Math.PI/2,seaExpress:true} as const
export const westStationDoor={x:westStation.x+4.1,z:westStation.z} as const
export const westStationApproach=[
 [-24,-107],[-24,-101],[-38,-100],[westStationDoor.x,westStationDoor.z]
] as const
export const westStationLot={left:westStation.x-5.1,right:westStation.x+5.8,back:westStation.z-9.3,front:westStation.z+9.3} as const
export function westStationBlocked(x:number,z:number){
 const u=westStation.z-z,v=x-westStation.x
 return Math.abs(u)<stationSize.half&&v>=stationSize.back&&v<stationSize.front||expressCorridor(u,v,.3)||Math.hypot(x-expressApple.to[0],z-expressApple.to[1])<.95
}
export const westStationBoarding=(x:number,z:number)=>Math.hypot(x-westStationDoor.x,z-westStationDoor.z)<2.4&&!westStationBlocked(x,z)

export function westStationReserved(x:number,z:number,margin=0){
 if(expressCorridor(westStation.z-z,x-westStation.x,margin)||Math.hypot(x-expressApple.to[0],z-expressApple.to[1])<=1.9+margin)return true
 const b=westStationLot
 if(x>=b.left-margin&&x<=b.right+margin&&z>=b.back-margin&&z<=b.front+margin)return true
 return westStationApproach.slice(1).some(([u,v],i)=>{
  const [a,c]=westStationApproach[i]!,dx=u-a,dz=v-c
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-c-t*dz)<=1.5+margin
 })
}
type Holdings=Pick<Settlement,'decor'|'freePlots'>
// Report positions and indices only; do not mutate or migrate any holdings.
// A clear single profile does not authorize the move in a shared world.
export function westStationConflicts(s:Holdings){
 const decor=(s.decor??[]).flatMap((item,i)=>item.length===4&&westStationReserved(item[1],item[2],2)?[{i,x:item[1],z:item[2]}]:[])
 const plots=(s.freePlots??[]).filter(p=>p.region==='home'&&westStationReserved(p.x,p.z,2)).map(({x,z})=>({x,z}))
 return {decor,plots}
}
