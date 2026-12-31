import {impact} from '../combat/impact.ts'
import {islandNow} from '../../island-time.ts'
import {cover} from '../people/walker-window.ts'
import {clueFor} from '../../world/quests/island-tale.ts'
import {strolling,wildField} from '../../world/monsters/wild-field.ts'
import {villageHouse} from './village-house.ts'
import {townsfolk} from '../residents/townsfolk/townsfolk.ts'
import {islandFolk} from '../people/island-folk.ts'
import type {Act} from '../people/folk-acts.ts'
import {angler} from '../people/folk-rod.ts'
import {murmurs} from '../residents/dialogue/murmur.ts'
import {islandLife,type Moment} from '../../world/quests/island-life.ts'
import {travelWalk} from '../travel/travel-walk.ts'
import {islandCalendar} from '../../world/quests/life-calendar.js'
import type {Voice} from '../travel/travel-dialogue.ts'
import {fieldRig} from '../monsters/monster.ts'
import {wildHealth} from '../wildlife/wild-health.ts'
import {cottageLot} from '../homes/cottage-lot.ts'
import {rareAnimal} from '../forge/rare.ts'
import * as T from 'three'
import {finish,type Slow} from '../../world/slow-work.ts'
import {group,batch} from '../pets/toys.ts'
import {span,rise,walkingGround} from '../../world/travel/journey.ts'
import {addresses} from '../../world/residents/roster/isle-homes.ts'
import {pond} from '../../world/waterpark/waters.ts'
import {type Region} from '../../world/land/terrain.ts'
export type Chat={members:readonly [number,number],names:readonly string[],cycle:number}
export type Local={fieldSlot?:number,name:string,x:number,z:number,index:number,model:T.Group,chat?:Chat,doing?:Moment['kind']}
export let local:Local|undefined
/** The nearest wild monster, also when somebody to talk to stands nearer. */
export let beast:Local|undefined
export const company:{voice?:()=>Voice|undefined,hunt?:ReturnType<typeof import('../monsters/hunt-overlay.ts').huntOverlay>}={}
import {doing} from '../travel/travel-doing.ts'
import {benches,rafts} from '../expedition/late-scenery.ts'
import {supportingCommunity} from '../people/supporting-community.ts'
export const community=(parent:T.Object3D,id:Region,seed:number)=>finish(settling(parent,id,seed))
/** The same village in small steps, for an island that is built between frames. */
export function* settling(parent:T.Object3D,id:Region,seed:number):Slow<(t:number,player?:T.Vector3)=>string>{
 const residents=addresses(id,seed)
 const encounters=wildField(id,seed)
 const water=pond(id)
 const daily=id==='home'?undefined:islandLife(id,seed)
 const houses=group(parent),spills=new T.Group()
 spills.name='window-spills'
 const floorAt=(x:number,z:number)=>walkingGround(id,seed,x,z)
 yield
 const arrive=(p:(typeof residents)[number]|(typeof encounters)[number],i:number)=>{
  const model=new T.Group()
  const rare='rare' in p&&p.rare
  let perform:ReturnType<typeof islandFolk>,rod:ReturnType<typeof angler>|undefined
  if(i<residents.length){
   const x=p.x,z=p.z-1.45
   if(id==='home'){cottageLot(houses,spills,seed,i,x,z);return null}
   villageHouse(houses,id,seed,i,x,z)
   perform=islandFolk(model,id,i)??townsfolk(model,id,i)
   rod=angler(model,id==='ice')
  }else if(rare)rareAnimal(model,id)
  parent.add(model)
  const wild=i>=residents.length?encounters[i-residents.length]!:undefined,rank=wild?.rank??null
  const move=rank?fieldRig(model,id,rank):null
  const health=rank?wildHealth(model,rank.variant===1,rank.hp,rank.reach,rank.worth,{slot:i-residents.length,style:rank.style,flies:rank.variant===1,boss:rank.tier==='chief',stout:rank.tier!=='normal'}):null
  if(!move&&!perform)batch(model)
  model.scale.set(1/span,1/rise,1/span).multiplyScalar(rank?.size??1)
  return {model,p,rare,move,perform,health,rank,rod,wild,float:0,life:0,born:-Infinity}
 }
 const actors:ReturnType<typeof arrive>[]=[]
 for(const [i,p] of [...residents,...encounters].entries()){actors.push(arrive(p,i));yield}
 batch(houses);if(id!=='home')benches(parent,id,seed)
 if(id==='home')cover(houses);houses.add(spills)
 yield
 const air=daily&&new T.Group()
 if(air){air.scale.set(1/span,1/rise,1/span);parent.add(air)}
 const whisper=air&&murmurs(air),supporters=air&&id!=='home'?supportingCommunity(air,id,seed):undefined,river=id==='amazon'?rafts(parent,seed):undefined
 const walkers=residents.map(()=>({x:0,z:0,path:[] as {x:number,z:number}[],off:false,patience:0}))
 let last=-1,frame=0
 return (t:number,player?:T.Vector3)=>{
  const dt=t-last;last=t;frame++
  if(player)local=beast=undefined
  let range=3.15,prey=3.15,indicator='',nearest=6
  const voice=daily&&player?company.voice?.():undefined,hearers:T.Vector3[]=[]
  const talks=daily?.talks(t)??[],night=!!daily&&!!islandCalendar(islandNow())?.night
  const live=daily&&travelWalk(walkers,daily,t,last,dt,night,voice||undefined,player)
  actors.forEach((actor,i)=>{
   if(!actor)return
   const {model,p,rare,move,perform,rank,wild,health}=actor
   const neighbor=i<residents.length
   const a=t*.55*(rank?.tempo??1)+i*2.4
   // What is far off moves in fewer steps and keeps its pose: nobody can tell from there.
   const far=!!wild&&!!player&&actor.born>-Infinity&&Math.hypot(model.position.x*span-player.x,model.position.z*span-player.z)>48
   if(far&&(frame+i)%6)return
   const shared=wild&&health&&company.hunt?company.hunt(id,seed,i-residents.length,model,health):true
   const now=neighbor&&live?live(i):undefined
   let u=p.x,v=p.z,y=0,sunk=0
   if(wild){
    const life=health?.life??0,shift=wild.shift(t)
    ;({x:u,z:v,y}=strolling(id,seed,rank,wild.at(life,t),a))
    // It digs itself in before it changes places and comes up out of the ground at the new one.
    if(life!==actor.life){actor.life=life;actor.born=t}else if(actor.born===-Infinity)actor.born=t-9
    sunk=1-T.MathUtils.smoothstep(Math.min(shift.past,shift.left,t<actor.born?9:t-actor.born),0,.7)
   }else{
    const x=now?now.x:p.x+1.74*Math.cos(a),z=now?now.z:p.z+1.41*Math.sin(a),floor=floorAt(x,z);if(floor!==null){u=x;v=z}
    y=floor??floorAt(u,v)!
   }
   const flies=rare?['sky','deep','lava'].includes(id):(i-residents.length)%2
   const float=move?far&&model.children.length>1?actor.float:actor.float=move(t,a):neighbor?0:flies?1.15+.32*Math.sin(3*a):.14*Math.abs(Math.sin(4*a))
   const distance=player?Math.hypot(u-player.x,v-player.z):999
   const dist=Math.max(0,distance-(rank?.reach??0))
   const face=dist<4?Math.atan2(player!.x-u,player!.z-v):0
   if(perform&&now){
    const dx=u-model.position.x*span,dz=v-model.position.z*span
    const d=Math.hypot(dx,dz)
    const moving=dt>0&&dt<=.3&&d<.65
    const speed=moving?Math.min(1,d/dt):0
    const speaking=voice?.members.includes(i),pairTalk=now.friend!==undefined&&now.kind!=='walk'
    const greet=!pairTalk&&dist<2.9&&now.kind!=='nap'&&!(speaking&&voice!.members.length>1)
    const alone=speaking&&voice!.members.length===1
    const direction=alone?face:speed>.12?Math.atan2(dx,dz):greet&&now.kind!=='fish'?face:now.yaw
    const turn=direction-model.rotation.y
    model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(dt>0&&dt<=.3?1-Math.exp(-dt*9):1)
    const aim=face-model.rotation.y
    const look=T.MathUtils.clamp(Math.atan2(Math.sin(aim),Math.cos(aim)),-.68,.68)
    const said=speaking&&voice!.who===i&&voice!.speaking
    const act:Act|undefined=speaking?said?'talk':voice!.who===i&&voice!.mood==='laugh'?'laugh':'hear':
     now.kind==='walk'||now.kind==='wave'||greet&&now.kind!=='fish'?undefined:now.kind
    perform(t,u,v,model.rotation.y,speed,greet&&!speaking,greet?look:0,floorAt,y,act)
    actor.rod?.(act==='fish',t,water?water.y-y:0)
    if(speaking?voice!.who!==i&&voice!.members.length>1:act==='hear')hearers.push(new T.Vector3(u,y+2.1,v))
   }else model.rotation.y=dist<4?face:Math.atan2(-1.74*Math.sin(a),1.41*Math.cos(a))
   model.position.set(u/span,(y+float-sunk*2.9*(rank?.size??1))/rise,v/span)
   if(rank)impact.after?.(model)
   health?.sample(t,dist,!!player&&shared)
   if(!model.visible||health?.hp===0||sunk>.5)return
   if(!rare&&dist<(rank?prey:range)){
    const g=neighbor?talks.find(g=>g.members.includes(i)):undefined
    const found:Local={fieldSlot:rank?i-residents.length:undefined,name:p.name,x:u,z:v,index:i,model,doing:now?.kind,chat:g&&{members:g.members,names:residents.map(r=>r.name),cycle:g.cycle}}
    if(rank){prey=dist;beast=found}
    if(dist<range){range=dist;local=found}
   }
   if(dist<nearest){
    nearest=dist
    indicator=neighbor?p.name+'  ·  '+(now?doing[now.kind](now.friend===undefined?'':residents[now.friend]!.name):clueFor(id,i)?.line??'우리 마을에 온 걸 환영해!'):(rare?'★ 희귀종 발견  ':'야생 몬스터  ')+p.name
   }
  })
  const guest=supporters?.(t,player,voice||undefined,night)
  if(guest&&guest.distance<nearest)indicator=guest.label
  indicator||=river?.(t,player)??''
  whisper?.(t,player?hearers.filter(h=>Math.hypot(h.x-player.x,h.z-player.z)<30):[])
  return indicator
 }
}
