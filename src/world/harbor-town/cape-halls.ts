import {nearLines,nearPoints} from '../land/near.ts'
import {stallsBlocked,stallsReserved} from '../halls/stalls.ts'
import {longLanes} from '../homestead/long-shore.ts'

// Culture street, 문화의 거리: the road past the photo studio, the glasshouse and the insect hall on the arm east of the
// harbour. It has a forecourt before each door, paved in one piece with the road, and a rope rail along the water
// side of the road with gaps where people step down to the beach. World metres.
export type Court={left:number,right:number,back:number,front:number}
export const hallCourts:readonly Court[]=[
 {left:75,right:94.6,back:119.8,front:124.8},
 {left:72,right:88.6,back:141.8,front:146.8},
 {left:84,right:97.6,back:99.9,front:104.2}
]
// Metres to the edge of a forecourt, negative on it. It starts on the road and
// opens like a trumpet toward it, so the two read as one floor.
export function courtEdge(c:Court,x:number,z:number){
 const t=Math.max(0,Math.min(1,(x-c.left)/6.5)),round=1.2
 const u=Math.abs(x-(c.left+c.right)/2)-(c.right-c.left)/2+round
 const deep=(c.front-c.back)/2+2.6*(1-t*t*(3-2*t)),v=Math.abs(z-(c.back+c.front)/2)-deep+round
 return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-round
}
export const onHallCourt=(x:number,z:number,margin=0)=>x>68&&x<99&&z>96&&z<152&&hallCourts.some(c=>courtEdge(c,x,z)<margin)
// The photo studio's plot, kept clear of trees and other buildings.
export const studioLot={left:87.4,right:98,back:92.5,front:104.5}
// The street's name board, by the end of the friends' lane; it looks at whoever
// comes from the harbour or from the plaza.
export const streetSign={x:87.4,z:107,turn:-2.3,half:1.35}
// Flower tubs on the outer corners of each forecourt, and benches between.
export const hallTubs=hallCourts.flatMap(c=>[[c.left+7,c.front-.9],[c.right-1.1,c.front-1.1]] as const)
export const hallBenches=hallCourts.map(c=>[(c.left+c.right)/2+4,c.front-1.2] as const)
const road=longLanes[1]!.filter(p=>p[1]>103&&p[1]<149),aside=1.95
// The road runs south here, so the water lies on its right-hand side.
const shoreSide=road.slice(1,-1).map((p,i)=>{
 const a=road[i]!,b=road[i+2]!,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
 return [p[0]-(b[1]-a[1])/l*aside,p[1]+(b[0]-a[0])/l*aside] as const
})
// Stretches of rail, by how far south they reach.
const stretches=[[105,113],[116,127],[130.5,141]] as const
export const hallRails=stretches.map(([from,to])=>{
 const line=shoreSide.filter(p=>p[1]>=from&&p[1]<=to),out=[line[0]!]
 for(const p of line)if(Math.hypot(p[0]-out.at(-1)![0],p[1]-out.at(-1)![1])>=1.8)out.push(p)
 return out
})
export const hallLamps=[...hallRails.map(r=>{const [x,z]=r.at(-1)!;return [x,z+.75] as const}),[94.1,120.3],[88.1,142.3],[97.05,100.75]] as const
const nearHallLamp=nearPoints(hallLamps),nearHallRail=nearLines(hallRails)
export function capeHallsBlocked(x:number,z:number){
 if(x<66||x>98||z<99||z>152)return false
 if(stallsBlocked(x,z))return true
 const s=streetSign,cx=x-s.x,cz=z-s.z
 if([-s.half,s.half].some(a=>Math.hypot(cx-a*Math.cos(s.turn),cz+a*Math.sin(s.turn))<.36))return true
 if(hallTubs.some(([a,b])=>Math.hypot(x-a,z-b)<.72)||hallBenches.some(([a,b])=>Math.abs(x-a)<1.05&&Math.abs(z-b)<.5))return true
 return nearHallLamp(x,z,.34)||nearHallRail(x,z,.3)
}
export const capeHallsReserved=(x:number,z:number,margin=0)=>x>66&&z>95&&(stallsReserved(x,z,margin)||onHallCourt(x,z,.3+margin)||
 hallRails.some(line=>line.some(([a,b])=>Math.hypot(x-a,z-b)<1.1+margin))||hallLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.6+margin)||Math.hypot(x-streetSign.x,z-streetSign.z)<1.8+margin)
