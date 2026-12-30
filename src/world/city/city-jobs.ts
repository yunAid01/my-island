// Short jobs that belong to each vehicle: a chicken delivery, a toy-smoke fire,
// a game of tag with a runaway robot, a ride to the hospital and a star run.
// Medals last for one visit only: nothing here is money and nothing is saved.
import {rideSpec,type JobId,type RideId} from './city-rides.ts'
type Point={x:number,z:number}
type Spot=Point&{name:string,y?:number}
export type JobTarget=Spot&{kind:'pickup'|'door'|'smoke'|'robot'|'patient'|'hospital'|'coin',done?:boolean,heat?:number}
export const jobText:Record<JobId,{name:string,brief:string}>={
 delivery:{name:'바삭치킨 배달',brief:'치킨을 받아서 반짝이는 문 앞 세 곳에 식기 전에!'},
 fire:{name:'연기 출동',brief:'몽글몽글 장난감 연기에 다가가 H로 물을 뿌려요.'},
 tag:{name:'도망 로봇 술래잡기',brief:'까불이 로봇을 세 번 따라잡으면 이겨요.'},
 rescue:{name:'구급차 출동',brief:'배탈 난 친구 둘을 태워 꾸익 병원으로!'},
 coins:{name:'별 코인 드라이브',brief:'도시 한 바퀴! 점프대 위의 별도 놓치지 말아요.'}
}
export const chickenShop:Spot={x:-30,z:-16.4,name:'바삭치킨'}
export const jobDoors:readonly Spot[]=[
 {x:14,z:35.8,name:'햇살 아파트'},{x:46,z:-24,name:'구름 타워'},{x:-46,z:-24,name:'하늘빛 타워'},{x:47,z:18,name:'바다 호텔'},
 {x:-50,z:35.8,name:'바람 아파트'},{x:8.5,z:.2,name:'미래 시청'},{x:-28,z:36.8,name:'중앙 기록관'},{x:30,z:35.8,name:'별빛 아파트'}
]
export const smokeSpots:readonly Spot[]=[
 {x:-52,z:-15,name:'로봇 베이커리 오븐'},{x:47,z:19.2,name:'호텔 바비큐'},{x:-41,z:9.2,name:'우체국 굴뚝'},{x:14,z:19.2,name:'햇살 아파트 군고구마'},{x:-46,z:-24.6,name:'타워 솜사탕 기계'},{x:-11,z:29.2,name:'노을 카페 토스터'}
]
export const patientSpots:readonly Spot[]=[
 {x:-45,z:37,name:'아이스크림을 많이 먹은 곰돌이'},{x:52,z:18,name:'회전문에 어지러운 토끼'},{x:-20,z:18,name:'딸꾹질하는 병아리'},{x:22,z:37,name:'배탈 난 고양이'},{x:-52,z:-23.6,name:'졸린 너구리'}
]
export const hospitalBay:Spot={x:27.5,z:-25.8,name:'꾸익 병원'}
export const coinSpots:readonly Spot[]=[
 [-24,-20],[24,-20],[48,-20],[0,-10],[0,4],[24,14],[48,14],[38,25],[38,36],[8,45.4,2],[26,43.4],[-26,45.4,2],[-41,30],[-26,14]
].map(([x,z,y])=>({x:x!,z:z!,name:'별 코인',...(y?{y}:{})}))
// The robot scampers between street corners, always away from whoever is "it".
export const robotCorners:readonly Point[]=[[-52,-20],[-26,-20],[0,-20],[26,-20],[52,-20],[0,-3],[0,14],[-52,14],[-26,14],[26,14],[52,14],[0,30],[0,43],[-26,43],[-52,43],[26,43],[52,43]].map(([x,z])=>({x:x!,z:z!}))
export const robotWays:readonly (readonly [number,number])[]=[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[7,8],[8,6],[6,9],[9,10],[6,11],[11,12],[14,13],[13,12],[12,15],[15,16]]
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z),walk=(a:Point,b:Point)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z)
// A chase begins a fair way off. Near the edge of town fewer corners qualify.
function robotStart(at:Point,round:number){
 const far=(i:number)=>gap(at,robotCorners[i]!),all=[...robotCorners.keys()],fair=all.filter(i=>far(i)>24&&far(i)<60)
 return fair[round%Math.min(5,fair.length)]??all.sort((a,b)=>far(b)-far(a))[0]!
}
export const sprayReach=11
const medal=(used:number)=>used<.6?3:used<.82?2:1

export class CityJobs{
 job:JobId|undefined;ride:RideId|undefined;targets:JobTarget[]=[];stage=0;time=0;limit=1;aboard='';spraying=0;note='';result=0
 // Score of this visit: the best medal of each job.
 readonly best=new Map<JobId,number>()
 robot={x:0,z:0,yaw:0,tags:0,dizzy:0,at:6,to:6}
 private round=0
 score(){return [...this.best.values()].reduce((a,b)=>a+b,0)}
 reset(){this.stop();this.best.clear();this.note='';this.round=0}
 stop(){this.job=this.ride=undefined;this.targets=[];this.aboard='';this.spraying=0}
 // The one place the arrow points at.
 target(from:Point):JobTarget|undefined{
  if(this.job==='tag')return {kind:'robot',x:this.robot.x,z:this.robot.z,name:'까불이 로봇'}
  if(this.job==='coins'||this.job==='fire')return this.targets.filter(t=>!t.done).sort((a,b)=>gap(from,a)-gap(from,b))[0]
  return this.targets[this.stage]
 }
 private pick(list:readonly Spot[],n:number,far:Point){
  const start=this.round*3%list.length,order=list.map((_,i)=>list[(start+i)%list.length]!)
  return order.filter(p=>gap(p,far)>14).slice(0,n)
 }
 start(ride:RideId,at:Point){
  const {job,speed}=rideSpec(ride);this.stop();this.job=job;this.ride=ride;this.time=this.stage=this.result=0
  if(job==='delivery')this.targets=[{...chickenShop,kind:'pickup'},...this.pick(jobDoors,3,chickenShop).map(p=>({...p,kind:'door' as const}))]
  if(job==='fire')this.targets=this.pick(smokeSpots,3,at).map(p=>({...p,kind:'smoke' as const,heat:1}))
  if(job==='rescue')this.targets=this.pick(patientSpots,2,hospitalBay).flatMap(p=>[{...p,kind:'patient' as const},{...hospitalBay,kind:'hospital' as const}])
  if(job==='coins')this.targets=coinSpots.map(p=>({...p,kind:'coin' as const}))
  if(job==='tag'){const to=robotStart(at,this.round);Object.assign(this.robot,robotCorners[to],{tags:0,dizzy:0,at:to,to})}
  let road=0,from=at;for(const t of this.targets){road+=walk(from,t);from=t}
  this.limit=job==='tag'?90:Math.round(18+this.targets.length*3+road/(speed*.55))
  this.round++;this.note=jobText[job].brief
 }
 // One press is a second and a half of water, so a tap and a held key both work.
 spray(){if(this.job==='fire')this.spraying=1.5}
 private finish(stars:number){
  const {job}=this;if(!job)return
  this.result=stars;this.best.set(job,Math.max(stars,this.best.get(job)??0))
  this.note=stars?jobText[job].name+' 성공! '+'★'.repeat(stars)+'☆'.repeat(3-stars):'시간이 다 됐어요. 괜찮아요, 언제든 다시!'
  this.stop()
 }
 tick(at:Point&{y?:number},riding:RideId|undefined,speed:number,dt:number){
  const {job}=this;if(!job)return
  const t=Math.min(.05,Math.max(0,dt));this.time+=t;this.spraying=Math.max(0,this.spraying-t)
  if(this.time>=this.limit){
   const got=this.targets.filter(q=>q.done).length/(this.targets.length||1)
   this.finish(job==='coins'?got>=.75?2:got>=.4?1:0:0);return
  }
  if(job==='tag'){this.runRobot(at,t);if(!this.job)return}
  if(riding!==this.ride||!riding){this.note=rideSpec(this.ride!).name+'에 다시 타면 이어서 할 수 있어요.';return}
  if(job==='coins'){
   for(const c of this.targets)if(!c.done&&gap(at,c)<2.6&&(!c.y||(at.y??0)>.5)){c.done=true;this.note='반짝! 별 코인 '+this.targets.filter(q=>q.done).length+'/'+this.targets.length}
   if(this.targets.every(c=>c.done))this.finish(3)
  }else if(job==='fire'){
   const s=this.target(at)
   if(s&&this.spraying&&gap(at,s)<sprayReach){
    s.heat=Math.max(0,s.heat!-t*.5)
    if(!s.heat){s.done=true;const left=this.targets.filter(q=>!q.done).length;this.note='치익— '+s.name+' 연기 끝! '+(left?left+'곳 남았어요.':'');if(!left)this.finish(medal(this.time/this.limit))}
   }
  }else if(job!=='tag'){
   const s=this.targets[this.stage]!
   if(gap(at,s)<4.2&&speed<5.5){
    s.done=true;this.stage++
    if(s.kind==='pickup'){this.aboard='치킨 3상자';this.note='따끈한 치킨을 받았어요. 문 앞까지 부릉!'}
    if(s.kind==='door'){const left=this.targets.length-this.stage;this.aboard=left?'치킨 '+left+'상자':'';this.note=s.name+' 배달 완료! "잘 먹을게요!"'}
    if(s.kind==='patient'){this.aboard=s.name;this.note=s.name+'를 태웠어요. 병원으로 살살!'}
    if(s.kind==='hospital'){this.aboard='';this.note='의사 선생님이 따뜻한 차를 드렸어요.'}
    if(this.stage>=this.targets.length)this.finish(medal(this.time/this.limit))
   }
  }
 }
 private runRobot(at:Point,t:number){
  const r=this.robot
  if(r.dizzy>0){r.dizzy-=t;return}
  if(gap(at,r)<3){
   r.tags++;r.dizzy=1.6;this.note='잡았다! '+r.tags+'/3 · 로봇이 까르르 웃어요.'
   if(r.tags>=3)this.finish(medal(this.time/this.limit))
   return
  }
  const goal=robotCorners[r.to]!,l=gap(r,goal),s=Math.min(l,t*(6.6+r.tags*.9))
  if(l<.05){
   const next=robotWays.flatMap(([a,b])=>a===r.to?[b]:b===r.to?[a]:[]),away=(i:number)=>gap(robotCorners[i]!,at)-(i===r.at?9:0)
   r.at=r.to;r.to=next.sort((a,b)=>away(b)-away(a))[0]!
   return
  }
  r.yaw=Math.atan2(goal.x-r.x,goal.z-r.z);r.x+=Math.sin(r.yaw)*s;r.z+=Math.cos(r.yaw)*s
 }
}
