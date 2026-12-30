import * as T from 'three'
import type {Region} from '../../../world/land/terrain.ts'
import {ground} from '../../../world/travel/journey.ts'
import {lifeCycle} from '../../../world/quests/day-plan.ts'
import {islandLife} from '../../../world/quests/island-life.ts'
import {newcomersDay} from '../../../world/residents/newcomers/day.ts'
import {fieldFooting} from '../../../world/monsters/field-monsters.ts'
import {travelWalk,type Walker} from '../../travel/travel-walk.ts'
import {doing} from '../../travel/travel-doing.ts'
import type {Voice} from '../../travel/travel-dialogue.ts'
import type {Act} from '../../people/folk-acts.ts'
import {murmurs} from '../dialogue/murmur.ts'
import {cast} from './cast.ts'
import {newcomer} from './newcomer.ts'
import {greeting,crewVoice} from './greeting.ts'
import {sightRules,inSight} from './sight.ts'
import type {Guest} from './arrive.ts'

type Person={model:T.Group,perform:ReturnType<typeof newcomer>['perform'],size:number}
const turnTo=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
// Six people who live among the first four. Only those close enough to see are
// built and moved, one new face per frame, so walking ashore never stutters.
export function crowd(parent:T.Object3D,id:Exclude<Region,'home'>,seed:number){
 const people=cast[id],names=people.map(p=>p.name),day=newcomersDay(id,seed),town=islandLife(id,seed)
 const here:(Person|undefined)[]=people.map(()=>undefined),shown=people.map(()=>false)
 const walkers:Walker[]=people.map(()=>({x:0,z:0,path:[],off:false,patience:0}))
 const whisper=murmurs(parent),floorAt=(x:number,z:number)=>ground(id,seed,x,z)
 let last=-1,known=0,ahead=0
 return (t:number,night:boolean,said?:Voice,player?:T.Vector3):Guest|undefined=>{
  const dt=t-last,smooth=dt>0&&dt<=.3,cycle=Math.floor(t/lifeCycle),rules=sightRules()
  const jump=last<0||!smooth&&Math.abs(dt)>.6
  // Walks are worked out one person at a time, also those of the next round.
  if(known<people.length)day.life(known++,t,night)
  else if(ahead<=cycle*people.length+people.length-1&&t%lifeCycle>20){ahead=Math.max(ahead,cycle*people.length);day.life(ahead%people.length,(cycle+1)*lifeCycle,night);ahead++}
  if(known<people.length)return
  const voice=crewVoice(said),live=travelWalk(walkers,day,t,last,dt,night,voice,player)
  last=t
  const now=people.map((_,i)=>live(i)),others=[0,1,2,3].map(i=>town.life(i,t,night))
  // Someone standing in the way is walked around, never through.
  const at=now.map((p,i)=>{
   let x=p.x,z=p.z
   for(const [j,q] of [...others,...now].entries()){
    if(j-4===i)continue
    const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),near=1.15-d
    if(near<=0)continue
    const a=d>.05?Math.atan2(dx,dz):i*2.1
    x+=Math.sin(a)*near*.75;z+=Math.cos(a)*near*.75
   }
   return day.clear(x,z)?{x,z}:{x:p.x,z:p.z}
  })
  const far=at.map(p=>player?Math.hypot(p.x-player.x,p.z-player.z):0)
  inSight(far,shown,rules,!!player)
  let fresh=false,guest:Guest|undefined
  const hearers:T.Vector3[]=[],talks=day.talks(t)
  for(const [i,person] of people.entries()){
   let one=here[i]
   if(!one){
    if(!shown[i]||fresh)continue
    fresh=true
    const model=new T.Group()
    one=here[i]={model,perform:newcomer(model,person,i*1.7+seed%9+5).perform,size:jump?1:.01}
    parent.add(model)
   }
   const {model}=one
   one.size=jump?Number(shown[i]):T.MathUtils.clamp(one.size+(shown[i]?1:-1)*Math.max(0,dt)*3.5,0,1)
   model.visible=one.size>.02
   if(!model.visible)continue
   const p=now[i]!,{x,z}=at[i]!,dist=player?far[i]!:999
   const y=fieldFooting(floorAt,x,z,0)??ground(id,seed,p.x,p.z)??model.position.y
   const dx=x-model.position.x,dz=z-model.position.z,moved=Math.hypot(dx,dz),speed=smooth&&moved<.65?Math.min(1,moved/dt):0
   const speaking=!!voice?.members.includes(i),pair=p.friend!==undefined&&p.kind!=='walk'
   const greet=!pair&&dist<2.9&&p.kind!=='nap'&&!(speaking&&voice!.members.length>1)
   const face=dist<4?Math.atan2(player!.x-x,player!.z-z):0
   const want=speaking&&voice!.members.length===1?face:speed>.12&&p.kind==='walk'?Math.atan2(dx,dz):greet?face:p.yaw
   model.rotation.y+=turnTo(model.rotation.y,want)*(smooth?1-Math.exp(-dt*9):1)
   const look=T.MathUtils.clamp(turnTo(model.rotation.y,face),-.68,.68)
   const act:Act|undefined=speaking?voice!.who===i?voice!.speaking?'talk':voice!.mood==='laugh'?'laugh':'hear':'hear':
    p.kind==='walk'||p.kind==='wave'||greet?undefined:p.kind
   one.perform(t,x,z,model.rotation.y,speed,greet&&!speaking,greet?look:0,floorAt,y,act)
   model.position.set(x,y,z);model.scale.setScalar(one.size)
   if(speaking?voice!.who!==i&&voice!.members.length>1:act==='hear')hearers.push(new T.Vector3(x,y+2.1,z))
   if(player&&dist<(guest?.dist??6))guest={dist,line:person.name+'  ·  '+doing[p.kind](p.friend===undefined?'':names[p.friend]!),
    local:{name:person.name,x,z,index:10+i,model,doing:p.kind,greet:greeting(id,i,names,talks.find(g=>g.members.includes(i)&&g.members.every(j=>shown[j]&&far[j]!<6)))}}
  }
  whisper(t,hearers)
  return guest
 }
}
