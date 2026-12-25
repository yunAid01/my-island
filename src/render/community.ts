import {clueFor} from '../world/island-tale.ts'
import {fieldMonster,fieldFooting} from '../world/field-monsters.ts'
import {fieldSpawns} from '../world/field-spawns.ts'
import {resident} from './residents/visual/residents.ts'
import {islandFolk} from './island-folk.ts'
import type {Act} from './residents/life/folk-acts.ts'
import {angler} from './residents/life/folk-rod.ts'
import {murmurs} from './residents/dialogue/murmur.ts'
import {islandLife,type Moment} from '../world/residents/life/island-life.ts'
import {doing,steps} from './residents/life/island-steps.ts'
import {islandCalendar} from '../world/life-calendar.js'
import type {Voice} from './residents/dialogue/eavesdrop.ts'
import {monster} from './monster.ts'
import {wildHealth} from './wild-health.ts'
import {villageHome} from './residents/home/village-home.ts'
import {rareAnimal} from './rare.ts'
import * as T from 'three'
import {group,batch} from './toys.ts'
import {span,rise,ground} from '../world/journey.ts'
import {settle} from '../world/community.ts'
import {pond} from '../world/waters.ts'
import {type Region} from '../world/terrain.ts'

export type Chat={members:readonly [number,number],names:readonly string[],cycle:number}
export type Local={name:string,x:number,z:number,index:number,model:T.Group,chat?:Chat,doing?:Moment['kind']}
export let local:Local|undefined
// Whoever is in a dialogue stands still for it and moves with the words.
export const company:{voice?:()=>Voice|undefined}={}
export function community(parent:T.Object3D,id:Region,seed:number){
 const {residents}=settle(id,seed)
 const encounters=fieldSpawns(id,seed)
 const water=pond(id)
 const daily=id==='home'?undefined:islandLife(id,seed)

 const houses=group(parent),spills=new T.Group()
 spills.name='window-spills'
 const floorAt=(x:number,z:number)=>ground(id,seed,x,z)
 const actors=[...residents,...encounters].map((p,i)=>{
  const model=new T.Group()
  const rare='rare' in p&&p.rare
  let perform:ReturnType<typeof resident>|undefined,rod:ReturnType<typeof angler>|undefined
  if(i<residents.length){
   villageHome(houses,spills,id,seed,p,i)
   // Home residents use the interactive human rigs in neighbors.ts.
   if(id==='home')return null
   perform=islandFolk(model,id,i)??resident(model,id,i)
   rod=angler(model,id==='ice')
  }else if(rare){
   rareAnimal(model,id)
  }
  parent.add(model)
  const rank=i>=residents.length&&!rare?fieldMonster(id,i-residents.length):null
  const move=rank?monster(model,id,rank.variant,rank.tempo):null
  const health=rank?wildHealth(model,rank.variant===1,rank.hp,rank.reach):null
  if(!move&&!perform)batch(model)
  model.scale.set(1/span,1/rise,1/span).multiplyScalar(rank?.size??1)
  return {model,p,rare,move,perform,health,rank,rod}
 })
 batch(houses)
 // After batching, so the light on the lawn never becomes a shadow caster.
 houses.add(spills)
 // The clouds over a listener are drawn in the island's own stretched units.
 const air=daily&&new T.Group()
 if(air){air.scale.set(1/span,1/rise,1/span);parent.add(air)}
 const whisper=air&&murmurs(air)
 const live=daily&&steps(daily,residents.length)
 let last=-1
 return (t:number,player?:T.Vector3)=>{
  const dt=t-last,last0=last
  last=t
  if(player)local=undefined
  let range=3.15
  let indicator='',nearest=6
  const voice=daily&&player?company.voice?.():undefined,hearers:T.Vector3[]=[]
  const talks=daily?.talks(t)??[],night=!!daily&&!!islandCalendar(Date.now())?.night
  actors.forEach((actor,i)=>{
   if(!actor)return
   const {model,p,rare,move,perform,rank}=actor
   const neighbor=i<residents.length
   const a=t*.55*(rank?.tempo??1)+i*2.4
   const patrol='patrol' in p&&typeof p.patrol==='number'?p.patrol:1
   const now=neighbor&&live?live(i,t,dt,last0<0,night,player,voice):undefined
   const x=now?now.x:p.x+1.74*patrol*Math.cos(a)
   const z=now?now.z:p.z+1.41*patrol*Math.sin(a)
   const floor=fieldFooting(floorAt,x,z,rank?.radius??0)
   const u=floor===null?p.x:x,v=floor===null?p.z:z
   const y=floor??ground(id,seed,u,v)!
   const flies=rare?['sky','deep','lava'].includes(id):(i-residents.length)%2
   const float=move?move(t,a):neighbor?0:flies?1.15+.32*Math.sin(3*a):.14*Math.abs(Math.sin(4*a))
   const distance=player?Math.hypot(u-player.x,v-player.z):999
   const dist=Math.max(0,distance-(rank?.reach??0))
   const face=dist<4?Math.atan2(player!.x-u,player!.z-v):0
   if(perform&&now){
    const dx=u-model.position.x*span,dz=v-model.position.z*span
    const d=Math.hypot(dx,dz)
    const moving=dt>0&&dt<=.3&&d<.65
    const speed=moving?Math.min(1,d/dt):0
    const speaking=voice?.members.includes(i),pairTalk=now.friend!==undefined&&now.kind!=='walk'
    // Friends keep their eyes on each other; a loner looks up at a visitor.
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
   model.position.set(u/span,(y+float)/rise,v/span)
   actor.health?.sample(t,dist,!!player)
   if(!model.visible||actor.health?.hp===0)return
   if(!rare&&dist<range){
    range=dist
    const g=neighbor?talks.find(g=>g.members.includes(i)):undefined
    local={name:p.name,x:u,z:v,index:i,model,doing:now?.kind,chat:g&&{members:g.members,names:residents.map(r=>r.name),cycle:g.cycle}}
   }
   if(dist<nearest){
    nearest=dist
    indicator=neighbor?p.name+'  ·  '+(now?doing[now.kind](now.friend===undefined?'':residents[now.friend]!.name):clueFor(id,i)?.line??'우리 마을에 온 걸 환영해!'):(rare?'★ 희귀종 발견  ':'야생 몬스터  ')+p.name
   }
  })
  whisper?.(t,player?hearers.filter(h=>Math.hypot(h.x-player.x,h.z-player.z)<30):[])
  return indicator
 }
}
