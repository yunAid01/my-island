import {relicBonus} from '../gear-dungeon/native-relic-ranks.ts'
import {nativeDungeonPace} from '../gear-dungeon/native-route.ts'
import {fits} from '../forge/rare-weapons.ts'
import {attackMark,inMark,tiers,threats,type Level} from './attack-marks.ts'
import {contact,evade,recovery,roster,type Blade} from './hollow.ts'
import type {IslandId} from '../land/islands.ts'

type Point={x:number,z:number}
const norm=(p:Point,q:Point)=>Math.hypot(q.x-p.x,q.z-p.z)
function confine(p:Point){
 const scale=19.1/Math.hypot(p.x,p.z)
 if(scale<1){p.x*=scale;p.z*=scale}
}
export function fieldDuel(id:IslandId,weapon:Blade,level:Level='중',relic?:IslandId,advanced=false,rank=1){
 const rare=fits(relic,weapon)?relic:undefined
 const legacy=tiers[level],native=advanced?nativeDungeonPace(id,level):{extraHp:0,pace:1,span:1,windup:1}
 const base=legacy.life,endurance=legacy.endurance.map((v,i)=>v+Math.round(native.extraHp*(i===2?1:.6))),pace=legacy.pace*native.pace,span=legacy.span*native.span,windup=legacy.windup*native.windup
 const life=base+(rare==='squirrel'?2:0)
 const hero={x:0,z:5},foe={x:2.35,z:-3},mark={...hero}
 const pose={hero,foe,mark,reach:(weapon==='spear'?3.85:2.95)+(rare==='deep'?.6:0),radius:2*span,zone:attackMark(id,hero,foe,2*span),windup:0,strike:-Infinity,walk:0,distance:0,yaw:Math.PI}
 let clock=0,start=0,wave=0,hp:number=life,health:number=endurance[0]!,result:'play'|'win'|'lose'='play'
 let slash=-Infinity,impact=Infinity,dash=-Infinity,hurt=-Infinity,knock=-Infinity,parry=-Infinity,bonus=false
 let incoming=Infinity,rest=.6,dx=0,dz=0,evadeX=0,evadeZ=0
 function move(x:number,z:number){
  if(!Number.isFinite(x)||!Number.isFinite(z))return
  const length=Math.max(1,Math.hypot(x,z))
  dx=x/length;dz=z/length
 }
 function attack(){
  if(!health||result!=='play'||clock-slash<recovery||clock-dash<.43)return false
  slash=clock;impact=clock+contact
  bonus=clock-parry<.9;parry=-Infinity
  return true
 }
 function dodge(){
  if(!health||result!=='play'||clock-dash<(rare==='desert'?.6:.8))return false
  dash=clock;slash=-Infinity;impact=Infinity
  const d=Math.hypot(dx,dz)
  evadeX=d?dx/d:Math.cos(pose.yaw);evadeZ=d?dz/d:-Math.sin(pose.yaw)
  return true
 }
 function step(dt:number){
  clock+=dt
  if(result!=='play')return
  const n=Math.hypot(dx,dz),rolling=clock-dash<.32,slow=clock-slash<.38
  const speed=(slow?2.25:6.8)*(rare==='sky'?1.12:1)
  const vx=rolling?evadeX*10.4:dx*speed,vz=rolling?evadeZ*10.4:dz*speed
  hero.x+=vx*dt;hero.z+=vz*dt
  confine(hero)
  pose.walk=n;pose.distance+=Math.hypot(vx,vz)*dt
  const gap=Math.max(.001,norm(hero,foe))
  pose.yaw=n>.05&&!slow?Math.atan2(dx,dz):Math.atan2(foe.x-hero.x,foe.z-hero.z)
  if(!health){
   if(clock-knock<1.1)return
   if(rare==='amazon')hp=Math.min(life,hp+1)
   wave++;start=clock;health=endurance[wave]!
   rest=clock+.5;pose.radius=(wave===2?2.55:2)*span
   knock=parry=-Infinity
   const dir=Math.atan2(-hero.x,-hero.z)+(wave===1?.48:-.48)
   foe.x=hero.x+Math.sin(dir)*8;foe.z=hero.z+Math.cos(dir)*8;confine(foe)
   return
  }
  if(clock>=impact){
   impact=Infinity
   if(gap<=pose.reach){
    const damage=2+Number(!!rare)+(advanced&&rare?relicBonus(rank):0)+(bonus?(rare==='lava'?2:1):0)
    health=Math.max(0,health-damage)
    if(!health){
     knock=clock;incoming=Infinity
     if(wave===2)result='win'
     return
    }
   }
  }
  if(!Number.isFinite(incoming)){
   if(gap>1.95){
    const distance=Math.min(gap-1.95,dt*pace*[3.55,4.55,4.18][wave]!)/gap
    foe.x+=(hero.x-foe.x)*distance;foe.z+=(hero.z-foe.z)*distance
   }
   if(gap<3.95&&clock>=rest){
    Object.assign(mark,hero)
    pose.zone=attackMark(id,mark,foe,pose.radius)
    pose.windup=(wave===2?.77:.95)*windup+(rare==='ice'?.2:0)
    incoming=clock+pose.windup
   }
  }else if(clock>=incoming){
   pose.strike=clock
   if(inMark(pose.zone,hero)){
    if(clock-dash<=evade+(rare==='moon'?.15:0))parry=clock
    else{
     hurt=clock;hp=Math.max(0,hp-(wave===2?2:1))
     if(!hp){result='lose';slash=-Infinity}
    }
   }else if(clock-dash<=evade+(rare==='moon'?.15:0))parry=clock
   rest=clock+(wave===2?.91:1.14)/pace;incoming=Infinity
  }else if(incoming-clock<.27){
   const k=Math.max(0,Math.min(dt*4.9,1-1.84/Math.max(.001,norm(foe,mark))))
   foe.x+=(mark.x-foe.x)*k;foe.z+=(mark.z-foe.z)*k
  }
  const d=norm(foe,hero)
  // Circle into the open side before contact. From the fixed camera a
  // straight approach along z would hide a small opponent behind the head.
  if(d<4.2){
   const offset=foe.x-hero.x,depth=foe.z-hero.z,r=Math.max(1.76,d)
   const side=Math.abs(hero.x)>17.4?-Math.sign(hero.x):Math.sign(offset)||1
   const angle=Math.atan2(offset*side,Math.abs(depth))
   const target=Math.asin(1.61/r)
   const turn=angle+Math.min(Math.max(0,target-angle),dt*4.3)
   foe.x=hero.x+side*r*Math.sin(turn)
   foe.z=hero.z+Math.sign(depth||1)*r*Math.cos(turn)
   confine(foe)
  }
 }
 function advance(t:number){
  if(!Number.isFinite(t)||t<=clock)return
  const end=Math.min(t,clock+60)
  while(end-clock>1e-8)step(Math.min(end-clock,1/90))
 }
 function status(){
  const gap=norm(hero,foe)
  const tip=result==='win'?'던전 정복 성공!':result==='lose'?'다시 도전해 봐요!':
   !health?'다음 상대가 다가와요':clock-parry<.9?'회피 성공! 반격 피해 +'+(rare==='lava'?2:1):
   Number.isFinite(incoming)?threats[id]+(inMark(pose.zone,hero)?' · 빛나는 바닥을 피해요!':' · 지금 자리는 안전해요'):
   gap>pose.reach?'상대까지 '+Math.ceil(gap)+'m · 가까이 다가가세요':'사거리 안이에요! 공격하세요'
  return {hp,maxHp:life,foe:health,maxFoe:endurance[wave]!,wave:wave+1,name:roster[id][wave]!,tip,result}
 }
 function sample(){
  return {time:clock,until:incoming-clock,waveAge:clock-start,assault:clock-slash,evasion:clock-dash,
   hurt:clock-hurt,knock:clock-knock,counter:clock-parry}
 }
 return {advance,attack,dodge,status,sample,move,pose}
}
