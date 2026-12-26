// 미래도시 vehicles a visitor can drive: sizes shared with the traffic and the
// models, where each one waits, and how it handles. Arcade driving: the stick
// points where to go and the car swings its nose round to follow.
import {cityClear} from './city.ts'
import {cityBounds} from './city-district.ts'
import {cityProps} from './city-props.ts'
import {vehicleSize,type VehicleKind} from './city-traffic.ts'

type Point={x:number,z:number}
export type RideId='mint'|'suv'|'sports'|'moto'|'police'|'fire'|'ambulance'|'tank'
export type JobId='coins'|'delivery'|'tag'|'fire'|'rescue'
type Spec=Point&{id:RideId,kind:VehicleKind,name:string,yaw:number,speed:number,accel:number,turn:number,job:JobId,siren?:true}
const {PI,sin,cos,abs,hypot,min,max}=Math
// Rental cars west of the station plaza, the emergency garage east of it, the
// ambulance on the hospital forecourt and the scooter outside the chicken shop.
export const cityRides:readonly Spec[]=[
 {id:'mint',kind:'compact',name:'민트 소형차',x:-14.9,z:-30,yaw:0,speed:10,accel:9,turn:3.4,job:'coins'},
 {id:'sports',kind:'sports',name:'번개 스포츠카',x:-17.7,z:-30,yaw:0,speed:16,accel:13,turn:3,job:'coins'},
 {id:'suv',kind:'suv',name:'든든 SUV',x:-20.6,z:-30,yaw:0,speed:11.5,accel:8,turn:2.6,job:'coins'},
 {id:'moto',kind:'moto',name:'배달 오토바이',x:-31.8,z:-15.1,yaw:PI/2,speed:13,accel:12,turn:4.2,job:'delivery'},
 {id:'police',kind:'police',name:'별빛 순찰차',x:15.2,z:-30,yaw:0,speed:14,accel:11,turn:3,job:'tag',siren:true},
 {id:'fire',kind:'fire',name:'꾸익 소방차',x:18.9,z:-30.6,yaw:0,speed:10,accel:6,turn:1.7,job:'fire',siren:true},
 {id:'ambulance',kind:'ambulance',name:'꾸익 구급차',x:30.9,z:-25.9,yaw:-PI/2,speed:12,accel:8.5,turn:2.4,job:'rescue',siren:true},
 {id:'tank',kind:'tank',name:'폭신 장난감 탱크',x:7,z:10,yaw:PI/2,speed:7.8,accel:7,turn:3,job:'coins'}
]
export const rideSpec=(id:RideId)=>cityRides.find(r=>r.id===id)!
// Two jumps on the seaside boardwalk, one each way. `yaw` is the way up.
export const cityRamps=[{x:16,z:44.6,yaw:PI/2},{x:-26,z:44.6,yaw:-PI/2}] as const
export const rampSize={length:3.6,width:3,height:1}
const wrap=(a:number)=>Math.atan2(sin(a),cos(a))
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
type Circle=Point&{r:number}
const touches=(x:number,z:number,yaw:number,l:number,w:number,c:Circle)=>{
 const dx=c.x-x,dz=c.z-z,f=abs(dx*sin(yaw)+dz*cos(yaw)),s=abs(dx*cos(yaw)-dz*sin(yaw))
 return hypot(max(0,f-l/2),max(0,s-w/2))<c.r
}
// The body outline against the ground and everything standing on it.
export function cityCarClear(x:number,z:number,yaw:number,kind:VehicleKind='compact',others:readonly Circle[]=[]){
 if(![x,z,yaw].every(Number.isFinite))return false
 const [l,w]=vehicleSize[kind],c=cos(yaw),s=sin(yaw),steps=Math.ceil(l/1.2)
 for(let i=0;i<=steps;i++)for(const side of [-w/2,w/2]){
  const f=(i/steps-.5)*l
  if(!cityDriveArea(x+c*side+s*f,z-s*side+c*f))return false
 }
 return !cityProps.some(p=>touches(x,z,yaw,l,w,p))&&!others.some(p=>touches(x,z,yaw,l,w,p))
}
// A long body as three round ones, for whoever has to stop in front of it.
export function bodyCircles(p:Point&{yaw:number},kind:VehicleKind):Circle[]{
 const [l,w]=vehicleSize[kind]
 return [-1,0,1].map(i=>({x:p.x+sin(p.yaw)*i*(l-w)/2,z:p.z+cos(p.yaw)*i*(l-w)/2,r:w/2}))
}
export type RidePose=Point&{id:RideId,yaw:number,speed:number,s:number,y:number,rise:number,accel:number,curve:number}
export const parked=({id,x,z,yaw}:Spec):RidePose=>({id,x,z,yaw,speed:0,s:0,y:0,rise:0,accel:0,curve:0})
const nudges=[0,1,2,3,4,5,6,7].map(i=>[sin(i*PI/4),cos(i*PI/4)] as const)
export function driveRide(car:RidePose,dx:number,dz:number,t:number,others:readonly Circle[]=[]){
 const spec=rideSpec(car.id),[l,w]=vehicleSize[spec.kind],push=hypot(dx,dz)
 // Whoever already touches the car cannot pin it in place.
 const near=others.filter(c=>hypot(c.x-car.x,c.z-car.z)<l+3&&!touches(car.x,car.z,car.yaw,l,w,c))
 const air=car.y>rampHeight(car.x,car.z)+.05
 const can=(x:number,z:number,yaw:number)=>rampHeight(x,z)-car.y<.4&&cityCarClear(x,z,yaw,spec.kind,near)
 let yaw=car.yaw,want=0
 if(Number.isFinite(push)&&push>.05){
  const off=wrap(Math.atan2(dx,dz)-car.yaw),swing=spec.turn*(.4+.6*min(1,car.speed/4))*t*(air?.25:1)
  yaw=wrap(car.yaw+max(-swing,min(swing,off)))
  want=spec.speed*min(1,push)*(abs(off)>1.3?.3:abs(off)>.5?.7:1)
 }
 const before=car.speed,gain=(want>before?spec.accel:want?spec.accel*1.3:spec.accel*.8)*t
 let speed=air?before:before+max(-gain,min(gain,want-before))
 const step=speed*t,turned=wrap(yaw-car.yaw)
 const go=(x:number,z:number,a:number)=>{if(!can(x,z,a))return false;car.x=x;car.z=z;car.yaw=a;return true}
 if(!go(car.x+sin(yaw)*step,car.z+cos(yaw)*step,yaw)){
  // Slide along a wall, or shuffle clear of it while turning on the spot.
  const slid=abs(sin(yaw))>.3&&go(car.x+sin(yaw)*step*.6,car.z,yaw)||abs(cos(yaw))>.3&&go(car.x,car.z+cos(yaw)*step*.6,yaw)
  if(!slid&&push>.05&&!go(car.x,car.z,yaw))nudges.some(([a,b])=>go(car.x+a*3*t,car.z+b*3*t,yaw))
  speed=slid?max(speed*.94,min(speed,2)):0
 }
 car.accel=(speed-before)/max(t,.001);car.curve=speed>.5?turned/max(speed*t,.01):0;car.speed=speed;car.s+=speed*t
 // Wheels follow the ramp; off its lip the car flies until the boards catch it.
 const ground=rampHeight(car.x,car.z)
 if(car.y>ground+.02||car.rise>1&&ground<car.y){car.rise-=15*t;car.y+=car.rise*t}
 if(car.y<=ground){const climb=(ground-car.y)/max(t,.001);car.rise=min(7,climb);car.y=ground}
 return {x:car.x,z:car.z}
}
