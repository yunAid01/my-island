type Point={x:number,z:number}
import {stationSite} from './harbor-district.ts'
export const station=stationSite
export const stationDoor={x:station.x,z:station.z+3.6}
type StationService='open'|'construction'
// Flip this service state to reopen; saved locations and the city route stay intact.
export const stationService:StationService='construction'
export const canBoardCity=()=>stationService as StationService==='open'
export const stationWorkBounds={halfWidth:4.15,back:-3.55,front:2.85} as const
export const stationClosedMessage='꾸익역은 안전하게 공사 중이에요. 미래도시행 열차는 잠시 쉬어갑니다.'
export const stationBlocked=(x:number,z:number)=>canBoardCity()
 ?Math.abs(x-station.x)<3.7&&z>=station.z-2.8&&z<station.z+2.4
 :Math.abs(x-station.x)<stationWorkBounds.halfWidth&&z>=station.z+stationWorkBounds.back&&z<station.z+stationWorkBounds.front
export const stationReserved=(x:number,z:number)=>Math.abs(x-station.x)<4.6&&z>station.z-4&&z<station.z+5
export const nearStation=(x:number,z:number)=>Math.hypot(x-stationDoor.x,z-stationDoor.z)<1.9&&!stationBlocked(x,z)
export const cityEntry={x:0,z:15}
export const cityBuildings=[
 {x:-9,z:-10,w:8,d:6,h:10,color:0x68a3b8},{x:8,z:-10,w:8,d:6,h:14,color:0x8eabc8},
 {x:-10,z:8,w:8,d:6,h:7,color:0xd8af86},{x:9,z:9,w:8,d:6,h:9,color:0x77c2c2},
 {x:-18,z:-10,w:5,d:6,h:15,color:0x536c9e},{x:18,z:-10,w:5,d:6,h:17,color:0x5982a9},
 {x:-18,z:9,w:5,d:6,h:10,color:0xd7a89c},{x:18,z:9,w:5,d:6,h:12,color:0x748cae}
] as const
export function cityClear(x:number,z:number){
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<22&&z>-16.2&&z<20&&
  (Math.abs(z)>2.5||Math.abs(x)<1.8||Math.abs(x-15)<1.8||Math.abs(x+15)<1.8)&&
  !cityBuildings.some(b=>Math.abs(x-b.x)<b.w/2+.4&&Math.abs(z-b.z)<b.d/2+.4)
}
export function cityStep(p:Point,dx:number,dz:number,dt:number):Point{
 const s=5.6*Math.min(.05,Math.max(dt,0))/Math.max(1,Math.hypot(dx,dz))
 const nx=p.x+dx*s,nz=p.z+dz*s,x=cityClear(nx,p.z)?nx:p.x
 return {x,z:cityClear(x,nz)?nz:p.z}
}
export function trafficAt(t:number,lane:number){
 const dir=lane%2===0?1:-1
 return {x:dir*(((t*3.8+lane*14)%48+48)%48-24),z:dir*1.3,yaw:dir*Math.PI/2}
}
export const railAt=(t:number)=>((t*4.7+48)%68+68)%68-34
