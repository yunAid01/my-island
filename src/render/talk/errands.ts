import {islandNow} from '../../island-time.ts'
import {isWeapon,type Tool} from '../../world/forge/equipment.ts'
import {defeat} from '../../world/monsters/monster-book.ts'
import * as T from 'three'
import {company,local} from './community.ts'
import {travelDialogue} from '../travel/travel-dialogue.ts'
import {groupTalk,personalTalk} from '../travel/travel-talk-now.ts'
import {tellNews} from '../../world/residents/dialogue/island-news.ts'
import {names} from '../../world/land/terrain.ts'
import {clueFor} from '../../world/quests/island-tale.ts'
import type {Profile} from '../online/profile.ts'
import {festivalLights} from '../plants/festival-lights.ts'
import {taleBook} from '../quests/tale-book.ts'
import type {SharedHunt} from '../monsters/hunt-sync.ts'
import {huntOverlay} from '../monsters/hunt-overlay.ts'
import {fieldStrike} from '../combat/field-strike.ts'
import {impact} from '../combat/impact.ts'
import {fight} from '../combat/load.ts'
import {walkingGround as ground} from '../../world/travel/journey.ts'
import {ids,type Region} from '../../world/land/terrain.ts'
import {landmarkOffer} from '../quests/landmark-interaction.ts'
import {crowdTales} from '../residents/newcomers/arrive.ts'
import type {workshop} from '../workshop/workshop.ts'

export function errands(scene:T.Scene,shop:ReturnType<typeof workshop>,notice:(s:string)=>void,active:()=>number,reset:()=>void,profile:Profile|null,where:()=>Region,hunt?:SharedHunt){
 const lights=festivalLights(scene)
 const book=taleBook(active,reset,{profile,where,home:shop.state,save:shop.save,celebrate:lights.celebrate})
 // Everyday talk on the travel islands shares the round drop with home.
 const chat=travelDialogue(),overheardAt=new Map<string,number>()
 company.voice=chat.now;company.hunt=hunt? huntOverlay(hunt):undefined
 function record(id:Region,slot:number){
  if(profile?.locked()||!defeat(shop.state(),active(),id,slot))return false
  shop.save()
  return true
 }
 const strikes=fieldStrike(scene,shop,notice,record,hunt)
 let key='',at=0,ready=false
 /** Swings whatever weapon is in hand, near a monster or not. A press during a swing follows on. */
 const swing=()=>{if(ready)strikes.arm.press(at)}
 function letter(who:number,name:string){
  return shop.quest(who,name)
 }
 function tick(id:Region,seed:number,t:number,actor:T.Group,tool:Tool,combatHint=false){
  const current=id+'/'+seed
  if(key!==current){
   key=current;strikes.leave()
   if(chat.open())chat.close()
   overheardAt.clear()
   if(id!=='home')tellNews({kind:'travel',island:names[ids.indexOf(id)]!},islandNow())
  }
  ready=isWeapon(tool)&&!impact.dizzy?.();strikes.tick({id,seed,t,actor,tool});at=t
  hunt?.tick(id,!document.hidden&&!strikes.arm.waiting(),local?.fieldSlot!==undefined,combatHint)
  const p=actor.position,wild=id!=='home'
  if(wild||isWeapon(tool))fight()
  if(impact.duel?.(wild?{key:current,t,actor,armed:isWeapon(tool)&&!globalThis.document?.querySelector?.('dialog[open]'),online:!!profile,alone:!hunt,ground:(x,z)=>ground(id,seed,x,z),notice}:undefined))strikes.arm.cancel()
  const woozy=impact.dizzy?.()
  const discovery=landmarkOffer(id,seed,()=>actor.position,()=>key===current&&where()===id,book)
  if(discovery)return discovery
  const other=crowdTales()?.(id,seed,p,local,book.heardKeys,chat,reset,()=>key===current&&where()===id,t)
  if(other)return other
  if(woozy)return {label:'어질어질… '+Math.ceil(woozy)+'초',run(){}}
  const npc=local
  if(!npc||!npc.model.visible||strikes.busy(npc.model))return
  if(npc.fieldSlot===undefined){
   const who=ids.indexOf(id)*10+npc.index
   const clue=clueFor(id,npc.index)
   if(!clue)return letter(who,npc.name)
   const story=()=>book.talk(clue,letter(who,npc.name)),pair=npc.chat
   if(pair&&overheardAt.get(pair.members.join())!==pair.cycle)return {label:pair.members.map(i=>pair.names[i]).join(' · ')+' 대화 살짝 엿듣기',run:()=>{
    const lines=groupTalk(id,pair.members,pair.cycle,t)
    if(!lines.length)return story()
    overheardAt.set(pair.members.join(),pair.cycle)
    chat.start({names:pair.names,members:pair.members,lines,reset})
   }}
   // The island's own story comes first; from then on it is one button away.
   if(!book.heard(clue))return {label:npc.name+' · 이야기 듣기',run:story}
   return {label:npc.name+' · 이야기 나누기',run:()=>{
    const said=personalTalk(id,npc.index,t)
    if(!said)return story()
    const asked=letter(who,npc.name)
    chat.start({names:Array.from({length:4},()=>npc.name),members:[npc.index],lines:said.map(text=>({who:npc.index,text})),reset,leave:'그만 듣기',last:'또 만나!',
     actions:[{text:'섬 이야기',run:story},...(asked?[{text:asked.text,run:asked.run}]:[])]})
   }}
  }
  if(id==='home')return
  if(!isWeapon(tool))return {label:'검이나 창 장착하기',run:()=>document.getElementById('satchel')?.click()}
  const near=strikes.foe()
  if(!near)return
  const {health,close,linked}=near
  if(!close)return {label:'한 발 더 가까이',run:swing,swing:true}
  if(!linked)return {label:'공동 사냥 연결 확인',run:()=>{void hunt?.refresh()}}
  return {label:npc.name+' 공격 · ♥ '+health.hp+(health.maxHp>3?'/'+health.maxHp:''),run:swing,swing:true}
 }
 return {tick,letter,fight:()=>impact.report?.(),sway:<D extends Parameters<NonNullable<typeof impact.sway>>[0]>(drift:D)=>impact.sway?.(drift)??drift,chapters:book.step,lights:(visible:boolean,t:number,point:T.Vector3)=>lights.frame(visible,t,book.step(),point),meet:book.meet,harvest:(kind:Parameters<typeof book.harvest>[0],count:number)=>{if(kind==='fish')tellNews({kind:'fish'},islandNow());else if(kind==='flower'||kind==='mushroom')tellNews({kind:'harvest'},islandNow());book.harvest(kind,count)},reading:()=>book.open()||chat.open(),openBook:book.browse,attack:strikes.arm.age,swing}
}
