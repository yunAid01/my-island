import * as T from 'three'
import {dice,habits,nextAct,type Act} from '../../world/zoo/habits.ts'
import {BOW,NOD,STOOP,play} from './acts.ts'
import {bamboo} from './bamboo.ts'
import {feet,type Body} from './feet.ts'
import type {Plan} from './plan.ts'
import {ease,rest} from './pose.ts'
import {reachDown,rig,type Skin} from './rig.ts'

/** What the animals may ask about the place they live in. */
export type Yard={ground:(x:number,z:number)=>number,open:(x0:number,z0:number,x1:number,z1:number,wide:number)=>boolean,
 /** How far to stray from home here, when the yard is a small one. They also change what they do more often there. */
 roam?:number,
 /** Water to swim in: an oval round (x, z). */
 pool?:{x:number,z:number,rx:number,rz:number,level:number}}
export type Visitor={x:number,z:number}|null
const turned=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from)),{clamp}=T.MathUtils,calm:readonly Act[]=['stand','graze','browse','lie','sit','feed','filter','oneleg','wave','walk']
const solved=new Map<string,number>()
export function beast(plan:Plan,skin:Skin,at:{x:number,z:number,yaw:number,size:number,young?:boolean},yard:Yard,seed:number){
 const bones=rig(plan,skin),root=new T.Group(),now=rest(plan),roll=dice(seed+3),{gait,kind}=plan,habit=habits[kind],far=yard.roam??habit.roam,body:Body={x:at.x,z:at.z,yaw:at.yaw,y:0,size:at.size,speed:0,spin:0}
 root.name='zoo-'+kind;root.add(bones.mesh)
 const walk=feet(plan,yard.ground),place=plan.legs.map(()=>new T.Vector3()),toes=plan.legs.map(()=>0),home={x:at.x,z:at.z},hipZ=plan.bones[0]!.at[2],frontZ=plan.legs[0]?.foot[2]??0,hindZ=plan.legs[2]?.foot[2]??0
 if(!solved.has(kind)&&plan.legs.length)solved.set(kind,reachDown(bones,{...rest(plan),arch:STOOP,pitch:BOW[kind]??0,drop:kind==='giraffe'?.16:0},NOD[kind]??-.3,kind==='flamingo'?.25:.05))
 const graze=solved.get(kind)??0,snack=kind==='panda'?bamboo():undefined;if(snack)bones.mesh.skeleton.bones.find(b=>b.name==='FLf')!.add(snack)
 let act:Act='stand',s=roll()*5,left=2+roll()*6,goal:{x:number,z:number}|null=null,slope=0,notice=0,met=0,haste=1,peek=0,pace=0,lap=roll()*6.28
 // A baby has a big head and short steps.
 if(at.young)bones.head.scale.setScalar(1.24)
 const start=(next:Act,time:number)=>{act=next;s=0;left=time}
 function wander(away?:number){
  for(let k=0;k<40;k++){
   const a=away===undefined?roll()*6.283:away+(roll()-.5)*1.8,r=far*(.35+.65*roll()),x=away===undefined?home.x+Math.sin(a)*r:body.x+Math.sin(a)*(2.5+r*.4),z=away===undefined?home.z+Math.cos(a)*r:body.z+Math.cos(a)*(2.5+r*.4)
   if(Math.hypot(x-body.x,z-body.z)>1.6*body.size&&Math.hypot(x-home.x,z-home.z)<far*1.3&&yard.open(body.x,body.z,x,z,plan.room[0]*body.size)){goal={x,z};start('walk',40);return}
  }
  start('stand',3)
 }
 function decide(dt:number,me:Visitor){
  const near=me?Math.hypot(me.x-body.x,me.z-body.z):99;met-=dt
  if(near<habit.shy&&!goal&&met<0){haste=habit.bolts?1:0;wander(Math.atan2(body.x-me!.x,body.z-me!.z));met=5;return}
  if(near<7+plan.room[1]*body.size&&near>=habit.shy&&met<0&&!goal&&calm.includes(act)){if(act!==habit.near)start(habit.near,7);met=24+roll()*16;return}
  if((left-=dt)>0&&(act!=='walk'||goal))return
  goal=null;haste=0;const next=nextAct(kind,act,roll);if(next.act==='walk')wander();else start(next.act,next.time*(yard.roam?.55:1))
 }
 function move(dt:number){
  const free=now.feet.every(f=>f.w<.12)&&Math.abs(now.pitch)<.2&&Math.abs(now.roll)<.2;let want=0;body.spin=0
  if(goal&&free){
   const dx=goal.x-body.x,dz=goal.z-body.z,off=turned(body.yaw,Math.atan2(dx,dz)),fast=haste&&gait.run?gait.run*.62:gait.pace*(at.young?1.25:1)
   if((peek-=dt)<0&&Math.abs(off)<.5){peek=.25;const ahead=Math.min(Math.hypot(dx,dz),1.4*body.size);if(!yard.open(body.x,body.z,body.x+Math.sin(body.yaw)*ahead,body.z+Math.cos(body.yaw)*ahead,.1))goal=null}
   if(!goal||Math.hypot(dx,dz)<.45*body.size+.2){goal=null;left=0}
   else{want=fast*body.size*clamp(1.25-Math.abs(off),.16,1);body.spin=clamp(off*1.6,-1,1)*(kind==='elephant'||kind==='rhino'||kind==='giraffe'?.55:.95)*(haste?1.9:1)}
  }
  body.speed+=(want-body.speed)*(1-Math.exp(-dt*(haste?4:2.2)));if(body.speed<.02&&!want)body.speed=0
  body.yaw+=body.spin*dt*Math.min(1,body.speed/(gait.pace*body.size*.3)+.25);body.x+=Math.sin(body.yaw)*body.speed*dt;body.z+=Math.cos(body.yaw)*body.speed*dt
 }
 // Round and round the pool: the back shows, dips under, and a face comes up to look.
 function swim(dt:number,t:number){
  const w=yard.pool!,fast=1.25+.35*Math.sin(t*.4+seed),dive=Math.sin(t*.55+seed*2.1);lap+=dt*fast/Math.max(w.rx,w.rz)
  const k=.8-.16*(seed%3),x=w.x+Math.cos(lap)*w.rx*k,z=w.z+Math.sin(lap)*w.rz*k;body.yaw+=turned(body.yaw,Math.atan2(-Math.sin(lap)*w.rx,Math.cos(lap)*w.rz))*(1-Math.exp(-dt*5));body.x=x;body.z=z
  body.y=w.level-(.36+.32*Math.max(0,dive))*body.size;now.pitch=.22*Math.cos(t*.55+seed*2.1)*(dive>-.2?1:.2)-.05;now.arch=.09*Math.sin(t*3.6);now.tailUp=.32*Math.sin(t*3.6-1.1);now.wing=.35+.25*Math.sin(t*1.8);now.neck=-.32-.2*Math.max(0,-dive);now.head=.12;now.lids=Math.max(0,Math.sin(t*1.1+seed)-.97)*30
  bones.bend(now,place,toes)
 }
 function look(want:ReturnType<typeof rest>,dt:number,me:Visitor){
  const dx=(me?.x??0)-body.x,dz=(me?.z??0)-body.z,far=me?Math.hypot(dx,dz):99,off=turned(body.yaw,Math.atan2(dx,dz)),care=far<11&&Math.abs(off)<2.2&&calm.includes(act)&&act!=='graze'&&act!=='filter'&&act!=='feed'?1:0
  notice+=(care-notice)*(1-Math.exp(-dt*3));if(notice<.02)return
  const side=clamp(off,-1.25,1.25),eye=plan.bones.find(b=>b.name==='head')!.at[1]*body.size,down=clamp(Math.atan2(eye-1.5,Math.max(far,2)),-.3,.7),mix=T.MathUtils.lerp
  want.neckYaw=mix(want.neckYaw,side*.62,notice);want.headYaw=mix(want.headYaw,side*.34,notice);want.neck+=down*.55*notice;want.head+=down*.45*notice;want.headRoll+=.1*Math.sin(s*.8+seed)*notice;want.ear*=1-.5*notice
 }
 function step(dt:number,t:number,me:Visitor){
  if(yard.pool&&kind==='seal'){swim(dt,t);root.position.set(body.x,body.y,body.z);root.rotation.y=body.yaw;root.scale.setScalar(body.size);return}
  decide(dt,me);move(dt);s+=dt
  const want=rest(plan);play(act,want,plan,{s,t,i:seed,graze});look(want,dt,me);if(at.young)want.tail*=1.7
  pace+=(Math.min(1,body.speed/(gait.pace*body.size))-pace)*(1-Math.exp(-dt*6))
  const four=plan.legs.length===4,beat=walk.phase*Math.PI*2,mean=(a:number,b:number)=>(walk.steps[a]!.ground+walk.steps[b]!.ground)/2,hind=four?mean(2,3):mean(0,1),lead=four?mean(0,1):hind
  walk.step(body,dt,now.feet.some(f=>f.w>.3))
  want.neckYaw+=body.spin*.4*pace;want.spine+=body.spin*.16*pace;ease(now,want,dt,act==='walk'?1.5:1)
  body.y+=(hind-body.y)*(1-Math.exp(-dt*9));const tilt=four?-Math.atan2(lead-hind,(frontZ-hindZ)*body.size):0;slope+=(tilt-slope)*(1-Math.exp(-dt*6))
  root.position.set(body.x,body.y,body.z);root.rotation.y=body.yaw;root.scale.setScalar(body.size);if(snack)snack.visible=act==='eat'&&now.feet[0]!.w>.6
  const long=plan.legs[0]!.hip[1],posed={...now,drop:now.drop+long*(.014+.022*pace)+gait.bob*pace*Math.cos(beat*2),pitch:now.pitch+slope,roll:now.roll+.022*pace*Math.sin(beat),neck:now.neck+(kind==='giraffe'?.075:.045)*pace*Math.sin(beat*2+.6),spine:now.spine+.03*pace*Math.sin(beat)}
  const c=Math.cos(body.yaw),n=Math.sin(body.yaw)
  walk.steps.forEach((f,i)=>{
   const dx=(f.at.x-body.x)/body.size,dz=(f.at.z-body.z)/body.size,h=now.feet[i]!,ankle=plan.legs[i]!.foot[1],air=f.u<1?Math.sin(Math.PI*f.u):0
   place[i]!.set(dx*c-dz*n,(f.at.y-body.y)/body.size+ankle,dx*n+dz*c)
   if(h.w>.001)place[i]!.lerp(hold.set(h.x,h.y-(h.z-hipZ)*Math.tan(slope)*(act==='sit'||act==='lie'||act==='sleep'?1:0),h.z),h.w)
   toes[i]=slope*(1-h.w)+air*(f.u<.55?.55:-.15)*(1-h.w)+(h.y>ankle*1.6?now.pitch*h.w:0)
  })
  bones.bend(posed,place,toes)
 }
 const hold=new T.Vector3()
 body.y=yard.pool?yard.pool.level:yard.ground(at.x,at.z);if(plan.legs.length)walk.plant(body)
 return {root,body,plan,step,get act(){return act},
  /** Do this now; for pictures and checks. */
  set(next:Act,time=30){goal=null;start(next,time);met=1e3},go(x:number,z:number,run=false){goal={x,z};haste=run?1:0;start('walk',60);met=1e3},bones,feet:walk}
}
export type Beast=ReturnType<typeof beast>
