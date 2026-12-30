// 미래도시 vehicles a visitor can drive: sizes shared with the traffic and the
// models, where each one waits, and where it fits. How it moves is city-physics.ts.
import {cityClear} from './city.ts'
import {cityBounds} from './city-district.ts'
import {cityProps} from './city-props.ts'
import {vehicleSize,type VehicleKind} from './city-traffic.ts'

type Point={x:number,z:number}
export type RideId='mint'|'suv'|'sports'|'moto'|'police'|'fire'|'ambulance'|'tank'
export type JobId='coins'|'delivery'|'tag'|'fire'|'rescue'
type Spec=Point&{id:RideId,kind:VehicleKind,name:string,yaw:number,speed:number,job:JobId,siren?:true}
const {PI,sin,cos,abs,hypot,max}=Math
// Rental cars west of the station plaza, the emergency garage east of it, the
// ambulance on the hospital forecourt and the scooter outside the chicken shop.
export const cityRides:readonly Spec[]=[
 {id:'mint',kind:'compact',name:'민트 소형차',x:-14.9,z:-30,yaw:0,speed:10,job:'coins'},
 {id:'sports',kind:'sports',name:'번개 스포츠카',x:-17.7,z:-30,yaw:0,speed:16,job:'coins'},
 {id:'suv',kind:'suv',name:'든든 SUV',x:-20.6,z:-30,yaw:0,speed:11.5,job:'coins'},
 {id:'moto',kind:'moto',name:'배달 오토바이',x:-31.8,z:-15.1,yaw:PI/2,speed:13,job:'delivery'},
 {id:'police',kind:'police',name:'별빛 순찰차',x:15.2,z:-30,yaw:0,speed:14,job:'tag',siren:true},
 {id:'fire',kind:'fire',name:'꾸익 소방차',x:18.9,z:-30.6,yaw:0,speed:10,job:'fire',siren:true},
 {id:'ambulance',kind:'ambulance',name:'꾸익 구급차',x:30.9,z:-25.9,yaw:-PI/2,speed:12,job:'rescue',siren:true},
 {id:'tank',kind:'tank',name:'폭신 장난감 탱크',x:7,z:10,yaw:PI/2,speed:7.8,job:'coins'}
]
export const rideSpec=(id:RideId)=>cityRides.find(r=>r.id===id)!
// Two jumps on the seaside boardwalk, back to back, each with thirty clear
// metres to fly, land and brake in. `yaw` is the way up.
export const cityRamps=[{x:2,z:45.4,yaw:PI/2},{x:-20,z:45.4,yaw:-PI/2}] as const
export const rampSize={length:3.6,width:3,height:1}
export function rampHeight(x:number,z:number){
 for(const r of cityRamps){
  const dx=x-r.x,dz=z-r.z,f=(dx*sin(r.yaw)+dz*cos(r.yaw))/rampSize.length+.5,s=dx*cos(r.yaw)-dz*sin(r.yaw)
  if(f>=0&&f<=1&&abs(s)<rampSize.width/2)return f*rampSize.height
 }
 return 0
}
// Roads, pavements, squares and the boardwalk; not the garden lawn or the sea.
export function cityDriveArea(x:number,z:number){
 if(x<=cityBounds.minX+1||x>=cityBounds.maxX-1||z<cityBounds.minZ+.4||z>49.3)return false
 return !(x>14&&z>-15&&z<11)&&cityClear(x,z)
}
export type Circle=Point&{r:number}
// Room left between the body outline and a round thing; below nought they touch.
export const roomTo=(x:number,z:number,yaw:number,l:number,w:number,c:Circle)=>{
 const dx=c.x-x,dz=c.z-z,f=abs(dx*sin(yaw)+dz*cos(yaw)),s=abs(dx*cos(yaw)-dz*sin(yaw))
 return hypot(max(0,f-l/2),max(0,s-w/2))-c.r
}
// The body outline against the ground and everything standing on it.
export function cityCarClear(x:number,z:number,yaw:number,kind:VehicleKind='compact',others:readonly Circle[]=[]){
 if(![x,z,yaw].every(Number.isFinite))return false
 const [l,w]=vehicleSize[kind],c=cos(yaw),s=sin(yaw),steps=Math.ceil(l/1.2)
 for(let i=0;i<=steps;i++)for(const side of [-w/2,w/2]){
  const f=(i/steps-.5)*l
  if(!cityDriveArea(x+c*side+s*f,z-s*side+c*f))return false
 }
 return !cityProps.some(p=>roomTo(x,z,yaw,l,w,p)<0)&&!others.some(p=>roomTo(x,z,yaw,l,w,p)<0)
}
// A long body as three round ones, for whoever has to stop in front of it.
export function bodyCircles(p:Point&{yaw:number},kind:VehicleKind):Circle[]{
 const [l,w]=vehicleSize[kind]
 return [-1,0,1].map(i=>({x:p.x+sin(p.yaw)*i*(l-w)/2,z:p.z+cos(p.yaw)*i*(l-w)/2,r:w/2}))
}
