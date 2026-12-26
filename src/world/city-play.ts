import {cityClear,cityStep} from './city.ts'

import {bumps} from './city-props.ts'
import {bodyCircles,cityRides,driveRide,parked,rideSpec,type RideId,type RidePose} from './city-rides.ts'
import {CityJobs} from './city-jobs.ts'

type Point={x:number,z:number}
export const policeHome={x:12.3,z:-27}
export const toyCrates=[{x:-15,z:-20},{x:11,z:14},{x:-11,z:14},{x:0,z:28}] as const
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v))
const stepTime=(t:number)=>Number.isFinite(t)?clamp(t,0,.05):0
const maxStars=5
const welcome='마음에 드는 차에 다가가면 탈 수 있어요. 다치거나 잃는 것은 없어요.'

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
 readonly cars:RidePose[]=cityRides.map(parked)
 readonly jobs=new CityJobs()
 readonly sirens=new Set<RideId>()
 police={...policeHome};policeYaw=0
 readonly boxes=toyCrates.map(p=>({...p,broken:0}))
 riding:RideId|undefined;stars=0;quiet=0;stun=0;bonk=0;clock=0;captured=false
 message=welcome
 private route:Point[]=[];private routeIn=0;private caughtIn=0
 reset(){
  cityRides.forEach((p,i)=>Object.assign(this.cars[i]!,parked(p)));this.sirens.clear();this.jobs.reset()
  this.police={...policeHome};this.policeYaw=0
  for(const b of this.boxes)b.broken=0
  this.riding=undefined;this.stars=this.quiet=this.stun=this.bonk=this.clock=this.routeIn=this.caughtIn=0;this.captured=false;this.route=[]
  this.message=welcome
 }
 car(){return this.cars.find(c=>c.id===this.riding)}
 private side(p:Point,c:RidePose){return Math.min(...bodyCircles(c,rideSpec(c.id).kind).map(b=>gap(p,b)-b.r))}
 nearCar(p:Point){return this.cars.filter(c=>this.side(p,c)<1.7&&lineClear(p,c)).sort((a,b)=>this.side(p,a)-this.side(p,b))[0]}
 canBonk(p:Point){return !this.riding&&this.stun<=0&&this.bonk<=0&&gap(p,this.police)<2.65&&lineClear(p,this.police)}
 private heat(n:number){this.stars=clamp(this.stars+n,0,maxStars);this.quiet=0;this.routeIn=0}
 bonkPolice(p:Point){
  if(!this.canBonk(p))return false
  this.stun=2.35;this.bonk=.72;this.heat(1);this.message='뿅! 순찰대장이 별을 빙빙 돌려요. 장난 별 +1'
  return true
 }
 private solid(p:Point,except?:RideId){return !cityClear(p.x,p.z)||bumps(p.x,p.z,.32)||this.cars.some(c=>c.id!==except&&this.side(p,c)<.3)}
 walk(p:Point,dx:number,dz:number,dt:number){
  const n=cityStep(p,dx,dz,dt)
  // Something already on top of a visitor lets them walk out of it.
  if(this.solid(p))return n
  const x=this.solid({x:n.x,z:p.z})?p.x:n.x
  return {x,z:this.solid({x,z:n.z})?p.z:n.z}
 }
 enter(p:Point){
  if(this.riding)return
  const c=this.nearCar(p);if(!c)return
  this.riding=c.id;c.speed=0
  this.message=rideSpec(c.id).name+' 출발!'+(this.jobs.job?'':' 옆 단추로 일을 시작해요.')
  return {x:c.x,z:c.z}
 }
 exit(){
  const c=this.car();if(!c||c.y>.3)return
  const {kind}=rideSpec(c.id)
  for(const reach of [1.3,2.2])for(const body of bodyCircles(c,kind))for(const d of [Math.PI/2,-Math.PI/2,Math.PI,0]){
   const l=body.r+reach-.4,p={x:body.x+l*Math.sin(c.yaw+d),z:body.z+l*Math.cos(c.yaw+d)}
   if(this.solid(p)||!lineClear(c,p))continue
   this.riding=undefined;c.speed=c.accel=c.curve=0;this.message='안전하게 내렸어요. 다른 차도 타 볼까요?';return p
  }
 }
 siren(){
  if(!this.riding||!rideSpec(this.riding).siren)return false
  if(!this.sirens.delete(this.riding))this.sirens.add(this.riding)
  return true
 }
 work(){
  const {jobs}=this
  if(jobs.job){jobs.stop();this.message='일을 마쳤어요. 천천히 드라이브해요.'}
  else if(this.riding){jobs.start(this.riding,this.car()!);this.message=jobs.note;if(rideSpec(this.riding).siren)this.sirens.add(this.riding)}
 }
 drive(dx:number,dz:number,dt:number,others:readonly (Point&{r?:number})[]=[]){
  const car=this.car();if(!car)return
  const around=[...others.map(o=>({...o,r:o.r??.4})),...this.cars.flatMap(c=>c===car?[]:bodyCircles(c,rideSpec(c.id).kind))]
  const at=driveRide(car,dx,dz,stepTime(dt),around)
  // Toy crates are bits of scenery, not buildings or people. They pop back.
  if(car.id==='tank')for(const b of this.boxes)if(!b.broken&&gap(b,car)<2.1){b.broken=12;this.heat(1);this.message='퐁! 종이 모형 건물이 색종이로 흩어졌어요. 장난 별 +1'}
  return at
 }
 tick(p:Point,dt:number){
  if(this.captured)return
  const t=stepTime(dt),car=this.car(),note=this.jobs.note;this.clock+=t;
  this.jobs.tick(car??p,this.riding,car?.speed??0,t)
  if(this.jobs.note!==note)this.message=this.jobs.note
  this.stun=Math.max(0,this.stun-t);this.bonk=Math.max(0,this.bonk-t)
  for(const b of this.boxes)b.broken=Math.max(0,b.broken-t)
  const d=gap(p,this.police)
  if(this.stars){
   if(d>12&&this.stun<=0){this.quiet+=t;if(this.quiet>=7){this.stars--;this.quiet=0;this.message=this.stars?'한 별이 사라졌어요. 조금만 더!':'별 0! 순찰대장도 다시 산책해요.';this.routeIn=0}}
   else this.quiet=0
   this.caughtIn=d<1.6&&this.stun<=0?this.caughtIn+t:0
   if(this.caughtIn>=.85){
    // Five full stars is the grand prank: a train ride home. Otherwise the
    // chief tickles the stars away and the visit simply goes on.
    this.captured=this.stars>=maxStars;this.stars=this.quiet=this.caughtIn=0
    this.message=this.captured?'잡았다! 꾸익역행 열차로 돌아가요. 물건과 기록은 그대로!':'잡았다! 간질간질 벌칙 끝. 장난 별이 모두 사라졌어요.';return
   }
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
