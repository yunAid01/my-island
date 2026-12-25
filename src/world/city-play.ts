import {cityClear,cityStep} from './city.ts'
import {cityRoads,cityBounds} from './city-district.ts'

type Point={x:number,z:number}
export type CityToyCar='mint'|'police'|'tank'
export type CityCarPose=Point&{id:CityToyCar,yaw:number}
export const cityToyCars=[
 {id:'mint',name:'민트 꼬마차',x:-7,z:-24,yaw:Math.PI/2,speed:9.2},
 {id:'police',name:'별빛 순찰차',x:7,z:-16,yaw:-Math.PI/2,speed:11.3},
 {id:'tank',name:'폭신 장난감 탱크',x:7,z:10,yaw:Math.PI/2,speed:7.8}
] as const
export const policeHome={x:7,z:-13.1}
export const toyCrates=[{x:-15,z:-20},{x:11,z:14},{x:-11,z:14},{x:0,z:28}] as const
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v))
const stepTime=(t:number)=>Number.isFinite(t)?clamp(t,0,.05):0
const maxStars=5
export function cityDriveArea(x:number,z:number){
 if(x<=cityBounds.minX+1||x>=cityBounds.maxX-1)return false
 const bay=cityToyCars.some(p=>Math.abs(x-p.x)<3.1&&Math.abs(z-p.z)<3.3)
 const a=Math.abs(z-cityRoads.avenue)<cityRoads.half,s=Math.abs(z-cityRoads.street)<2,
  spine=Math.abs(x-cityRoads.spine)<cityRoads.half&&z>=cityRoads.avenue-2.9&&z<38
 return (a||s||spine||bay)&&cityClear(x,z)
}

// The model footprint and its rotated corners use the same road/building test.
export function cityCarClear(x:number,z:number,yaw:number){
 if(![x,z,yaw].every(Number.isFinite)||!cityDriveArea(x,z))return false
 const c=Math.cos(yaw),s=Math.sin(yaw)
 return [-.84,.84].every(u=>[-1.43,1.43].every(v=>cityDriveArea(x+c*u+s*v,z-s*u+c*v)))
}

const grid=2,columns=61,rows=45,origin={x:-60,z:-37}
const gridPoint=(id:number)=>({x:origin.x+id%columns*grid,z:origin.z+Math.floor(id/columns)*grid})
const gridId=(x:number,z:number)=>x>=0&&x<columns&&z>=0&&z<rows?z*columns+x:-1
const walkable=Array.from({length:columns*rows},(_,id)=>{const p=gridPoint(id);return cityClear(p.x,p.z)})
function nearestGrid(p:Point){
 const cx=Math.round((p.x-origin.x)/grid),cz=Math.round((p.z-origin.z)/grid)
 let best=-1,d=Infinity
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const id=gridId(cx+i,cz+j);if(id<0||!walkable[id])continue
  const q=gridPoint(id),dist=gap(p,q);if(dist<d&&lineClear(p,q)){d=dist;best=id}
 }
 return best
}
function lineClear(a:Point,b:Point){
 const n=Math.max(1,Math.ceil(gap(a,b)/.6))
 for(let i=1;i<=n;i++)if(!cityClear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
// One small walkable grid, used at most twice per second. No physics engine.
function policeRoute(from:Point,to:Point):Point[]{
 if(lineClear(from,to))return [to]
 const start=nearestGrid(from),end=nearestGrid(to);if(start<0||end<0)return []
 const prev=new Int32Array(walkable.length).fill(-1),queue=[start];prev[start]=start
 for(let head=0;head<queue.length&&prev[end]===-1;head++){
  const id=queue[head]!,x=id%columns,z=Math.floor(id/columns),a=gridPoint(id)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]] as const){
   const n=gridId(x+dx,z+dz)
   if(n<0||!walkable[n]||prev[n]!==-1||!lineClear(a,gridPoint(n)))continue
   prev[n]=id;queue.push(n)
  }
 }
 if(prev[end]===-1)return []
 const path:Point[]=[];let i=end
 while(i!==start){path.push(gridPoint(i));i=prev[i]!}
 path.push(gridPoint(start));path.reverse();path.push(to);return path
}

export class CityPlay{
 readonly cars:CityCarPose[]=cityToyCars.map(({id,x,z,yaw})=>({id,x,z,yaw}))
 police={...policeHome};policeYaw=Math.PI
 readonly boxes=toyCrates.map(p=>({...p,broken:0}))
 riding:CityToyCar|undefined;stars=0;quiet=0;stun=0;bonk=0;clock=0;captured=false
 message='차 타기 · 놀이터 규칙: 다치거나 잃는 것은 없어요.'
 private route:Point[]=[];private routeIn=0;private caughtIn=0
 reset(){
  cityToyCars.forEach((p,i)=>Object.assign(this.cars[i]!,p));this.police={...policeHome};this.policeYaw=Math.PI
  for(const b of this.boxes)b.broken=0
  this.riding=undefined;this.stars=this.quiet=this.stun=this.bonk=this.clock=this.routeIn=this.caughtIn=0;this.captured=false;this.route=[]
  this.message='차 타기 · 놀이터 규칙: 다치거나 잃는 것은 없어요.'
 }
 car(){return this.cars.find(c=>c.id===this.riding)}
 nearCar(p:Point){return this.cars.filter(c=>gap(p,c)<2.7&&lineClear(p,c)).sort((a,b)=>gap(p,a)-gap(p,b))[0]}
 canBonk(p:Point){return !this.riding&&this.stun<=0&&this.bonk<=0&&gap(p,this.police)<2.65&&lineClear(p,this.police)}
 private heat(n:number){this.stars=clamp(this.stars+n,0,maxStars);this.quiet=0;this.routeIn=0}
 bonkPolice(p:Point){
  if(!this.canBonk(p))return false
  this.stun=2.35;this.bonk=.72;this.heat(1);this.message='뿅! 순찰대장이 별을 빙빙 돌려요. 장난 별 +1'
  return true
 }
 private footClear(p:Point,except?:CityToyCar){return cityClear(p.x,p.z)&&!this.cars.some(c=>c.id!==except&&gap(p,c)<1.65)}
 walk(p:Point,dx:number,dz:number,dt:number){
  const n=cityStep(p,dx,dz,dt),x=this.footClear({x:n.x,z:p.z})?n.x:p.x
  return {x,z:this.footClear({x,z:n.z})?n.z:p.z}
 }
 enter(p:Point){
  if(this.riding)return
  const c=this.nearCar(p);if(!c)return
  this.riding=c.id;this.heat(c.id==='police'?2:1)
  this.message=c.id==='police'?'순찰차를 몰래 탔어! 장난 별 +2':'꼬마차를 탔어! 장난 별 +1'
  return {x:c.x,z:c.z}
 }
 exit(){
  const c=this.car();if(!c)return
  for(const d of [Math.PI/2,-Math.PI/2,Math.PI,0]){
   const p={x:c.x+2.1*Math.sin(c.yaw+d),z:c.z+2.1*Math.cos(c.yaw+d)}
   if(!this.footClear(p,c.id)||!lineClear(c,p))continue
   this.riding=undefined;this.message='안전하게 내렸어요. 멀리 산책하면 별이 사라져요.';return p
  }
 }
 drive(dx:number,dz:number,dt:number,traffic:readonly Point[]=[]){
  const car=this.car();if(!car)return
  const n=Math.hypot(dx,dz);if(!Number.isFinite(n)||n<.01)return {x:car.x,z:car.z}
  const yaw=Math.atan2(dx,dz),speed=cityToyCars.find(c=>c.id===car.id)!.speed*stepTime(dt)/Math.max(1,n)
  const can=(p:Point,a:number)=>cityCarClear(p.x,p.z,a)&&!this.cars.some(c=>c!==car&&gap(p,c)<2.35)&&!traffic.some(c=>gap(p,c)<2.05)
  const next={x:car.x+dx*speed,z:car.z+dz*speed}
  if(can(next,yaw)){car.x=next.x;car.z=next.z;car.yaw=yaw}
  // Toy crates are bits of scenery, not buildings or people. They pop back.
  if(car.id==='tank')for(const b of this.boxes)if(!b.broken&&gap(b,car)<2.1){b.broken=12;this.heat(1);this.message='퐁! 종이 모형 건물이 색종이로 흩어졌어요. 장난 별 +1'}
  return {x:car.x,z:car.z}
 }
 tick(p:Point,dt:number){
  if(this.captured)return
  const t=stepTime(dt);this.clock+=t;this.stun=Math.max(0,this.stun-t);this.bonk=Math.max(0,this.bonk-t)
  for(const b of this.boxes)b.broken=Math.max(0,b.broken-t)
  const d=gap(p,this.police)
  if(this.stars){
   if(d>12&&this.stun<=0){this.quiet+=t;if(this.quiet>=7){this.stars--;this.quiet=0;this.message=this.stars?'한 별이 사라졌어요. 조금만 더!':'별 0! 순찰대장도 다시 산책해요.';this.routeIn=0}}
   else this.quiet=0
   this.caughtIn=d<1.6&&this.stun<=0?this.caughtIn+t:0
   if(this.caughtIn>=.85){this.captured=true;this.message='잡았다! 꾸익역행 열차로 돌아가요. 물건과 기록은 그대로!';return}
  }
  if(this.stun>0)return
  const goal=this.stars?p:policeHome
  this.routeIn-=t
  if(this.routeIn<=0){this.route=policeRoute(this.police,goal);this.routeIn=.65}
  let target=this.route[0]
  if(!target)return
  if(gap(this.police,target)<.25){this.route.shift();target=this.route[0];if(!target)return}
  const dx=target.x-this.police.x,dz=target.z-this.police.z,l=Math.hypot(dx,dz)
  if(l<.01||this.stars&&d<1.1)return
  const s=Math.min(l,t*(this.stars?2.9+.44*this.stars:2.5))
  const q={x:this.police.x+dx*s/l,z:this.police.z+dz*s/l}
  if(cityClear(q.x,q.z)){this.police=q;this.policeYaw=Math.atan2(dx,dz)}
 }
}
