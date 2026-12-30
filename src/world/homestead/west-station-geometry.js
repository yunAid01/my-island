import {harbourDressBlocked} from './harbour-dress.js'
import {expressApple,northApple,expressCorridor} from './west-express-geometry.js'
export const stationSize={half:8.7,back:-4.5,front:2.9}
// Quarter-turn: local +z (front) faces east, local +x faces north.
// Shift 3m south to keep the former apple tree clear of the rotated roof.
export const westStation={x:-50,z:-100,yaw:Math.PI/2,seaExpress:true}
export const westStationDoor={x:westStation.x+4.1,z:westStation.z}
export const westStationApproach=[
 [-24,-107],[-24,-101],[-38,-100],[westStationDoor.x,westStationDoor.z]
]
export const westStationLot={left:westStation.x-5.1,right:westStation.x+5.8,back:westStation.z-9.3,front:westStation.z+9.3}
const apples=[expressApple,northApple]
const treeNear=(x,z,r)=>apples.some(a=>Math.hypot(x-a.to[0],z-a.to[1])<=r)
export function westStationBlocked(x,z){
 const u=westStation.z-z,v=x-westStation.x
 return Math.abs(u)<stationSize.half&&v>=stationSize.back&&v<stationSize.front||expressCorridor(u,v,.3)||treeNear(x,z,.95)||harbourDressBlocked(x,z)
}
/** The garden gate of the pier: out to the round-trip ships without the hall. */
const gate={x:-50,z:-109.6}
export const atPierGate=(x,z)=>Math.hypot(x-gate.x,z-gate.z)<1.7&&!westStationBlocked(x,z)
export const westStationBoarding=(x,z)=>Math.hypot(x-westStationDoor.x,z-westStationDoor.z)<2.4&&!westStationBlocked(x,z)

export function westStationReserved(x,z,margin=0){
 if(expressCorridor(westStation.z-z,x-westStation.x,margin)||treeNear(x,z,1.9+margin))return true
 const b=westStationLot
 if(x>=b.left-margin&&x<=b.right+margin&&z>=b.back-margin&&z<=b.front+margin)return true
 return westStationApproach.slice(1).some(([u,v],i)=>{
  const [a,c]=westStationApproach[i],dx=u-a,dz=v-c
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-c-t*dz)<=1.5+margin
 })
}
// The same clearance applies to the centre of a new placement and a saved one.
export const westStationPlacementReserved=(x,z)=>westStationReserved(x,z,2)
// Report positions and indices only; do not mutate or migrate any holdings.
// A clear single profile does not authorize the move in a shared world.
export function westStationConflicts(s){
 const decor=(s.decor??[]).flatMap((item,i)=>item.length===4&&westStationPlacementReserved(item[1],item[2])?[{i,x:item[1],z:item[2]}]:[])
 const plots=(s.freePlots??[]).filter(p=>p.region==='home'&&westStationPlacementReserved(p.x,p.z)).map(({x,z})=>({x,z}))
 return {decor,plots}
}
