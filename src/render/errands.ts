import {islandNow} from '../island-time.ts'
import {canStrike,isWeapon,type Tool} from '../world/equipment.ts'
import {fieldMonster} from '../world/field-monsters.ts'
import {rollBonusLoot,lootItems,type LootDrop} from '../world/monster-bonus-loot.ts'
import {lootToken} from '../world/local-monster-loot.ts'
import {bonusLootView} from './monster-loot-view.ts'
import {defeat} from '../world/monster-book.ts'
import {relicBonus} from '../world/gear-dungeon/native-relic-ranks.ts'
import {fieldPower} from '../world/workbench.ts'
import {monsterMileage,monsterMileageRange,bonusMileage} from '../world/mileage.ts'
import * as T from 'three'
import {braceMonster} from './monster.ts'
import {company,local} from './community.ts'
import {travelDialogue} from './travel-dialogue.ts'
import {groupTalk,personalTalk} from './travel-talk-now.ts'
import {tellNews} from '../world/residents/dialogue/island-news.ts'
import {names} from '../world/terrain.ts'
import {healthOf} from './wild-health.ts'
import {clueFor} from '../world/island-tale.ts'
import type {Profile} from './profile.ts'
import {festivalLights} from './festival-lights.ts'
import {taleBook} from './tale-book.ts'
import {group,shape,box,batch} from './toys.ts'
import type {SharedHunt} from './hunt-sync.ts'
import {huntOverlay} from './hunt-overlay.ts'
import {huntContact} from './hunt-contact.ts'
import {impact} from './combat/impact.ts'
import {fight} from './combat/load.ts'
import {ground} from '../world/journey.ts'
import {ids,type Region} from '../world/terrain.ts'
import {landmarkOffer} from './landmark-interaction.ts'
import {crowdTales} from './residents/newcomers/arrive.ts'
import type {workshop} from './workshop.ts'

const gear=['자석 · 줍기 범위 증가','망치 · 공격력 증가','복주머니 · 추가 마일']
export function errands(scene:T.Scene,shop:ReturnType<typeof workshop>,notice:(s:string)=>void,active:()=>number,reset:()=>void,profile:Profile|null,where:()=>Region,hunt?:SharedHunt){
 const lights=festivalLights(scene)
 const book=taleBook(active,reset,{profile,where,home:shop.state,save:shop.save,celebrate:lights.celebrate})
 // Everyday talk on the travel islands shares the round drop with home.
 const chat=travelDialogue(),overheardAt=new Map<string,number>()
 company.voice=chat.now;company.hunt=hunt? huntOverlay(hunt):undefined;const contact=hunt&&huntContact(hunt,notice,record)
 function record(id:Region,slot:number){
  if(profile?.locked()||!defeat(shop.state(),active(),id,slot))return false
  shop.save()
  return true
 }
 const hidden=new Map<T.Group,number>()
 const drops:{model:T.Group,item:number,miles:number,bonus:boolean,expires:number,loot:LootDrop|null,token:string,owner:number}[]=[]
 const removeDrop=(d:typeof drops[number])=>{scene.remove(d.model);d.model.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();if(o.userData.ownGeometry)o.geometry.dispose()}})}
 const coin=new T.CylinderGeometry(.25,.25,.081,16)
 let key='',swing=-10
 function letter(who:number,name:string){
  return shop.quest(who,name)
 }
 function tick(id:Region,seed:number,t:number,actor:T.Group,tool:Tool,combatHint=false){
  const current=id+'/'+seed
  if(key!==current){
   key=current;swing=-10;contact?.cancel()
   if(chat.open())chat.close()
   overheardAt.clear()
   if(id!=='home')tellNews({kind:'travel',island:names[ids.indexOf(id)]!},islandNow())
   for(const model of hidden.keys()){model.visible=true;healthOf(model)?.restore()}
   hidden.clear()
   for(const d of drops)removeDrop(d)
   drops.length=0
  }
  for(const [model,until] of hidden){
   if(t>=until){model.visible=true;healthOf(model)?.restore();hidden.delete(model)}
   else if(t>=until-50+(impact.after?.82:.52))model.visible=false
  }
  contact?.tick(id,seed,actor,tool,t);hunt?.tick(id,!document.hidden&&!contact?.waiting(),local?.fieldSlot!==undefined,combatHint)
  const s=shop.state(),p=actor.position,wild=id!=='home'
  if(wild)fight()
  if(impact.duel?.(wild?{key:current,t,actor,armed:isWeapon(tool)&&!globalThis.document?.querySelector('dialog[open]'),online:!!profile,alone:!hunt,ground:(x,z)=>ground(id,seed,x,z),notice}:undefined)){swing=-10;contact?.cancel()}
  const woozy=impact.dizzy?.()
  for(const d of drops.slice()){
   const q=d.model.position,age=t+45-d.expires
   d.model.visible=age>=.53/2.1
   d.model.rotation.y=t*3
   q.y=d.model.userData.base+.44+Math.max(0,4*age*(1-age))+.08*Math.sin(t*5)
   if(age<.85||t<d.expires&&Math.hypot(p.x-q.x,p.z-q.z)>(s.gear[0]?4:1.75))continue
   if(t<d.expires){
    if(shop.adventureLoot?.()&&d.owner!==active())continue
    const reward=d.miles+(s.gear[2]?5:0)
    const stored=shop.adventureLoot?.()?shop.claimLoot(id,d.token,d.loot,d.item,d.miles):shop.spend('loot',d.item,d.miles)
    if(stored)notice((d.bonus?'대박! ':'')+'+'+reward+'마일'+(d.item<3?' · 펫 '+gear[d.item]:'')+(d.loot?' · '+lootItems[d.loot.id]!.name+' × '+d.loot.quantity:''))
   }
   removeDrop(d);drops.splice(drops.indexOf(d),1)
  }
  const discovery=landmarkOffer(id,seed,()=>actor.position,()=>key===current&&where()===id,book)
  if(discovery)return discovery
  const other=crowdTales()?.(id,seed,p,local,book.heardKeys,chat,reset,()=>key===current&&where()===id,t)
  if(other)return other
  if(woozy)return {label:'어질어질… '+Math.ceil(woozy)+'초',run(){}}
  const npc=local
  if(!npc||!npc.model.visible||hidden.has(npc.model))return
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
  const health=healthOf(npc.model)
  if(!health||!health.hp)return
  if(!canStrike(tool,Math.max(0,Math.hypot(npc.x-p.x,npc.z-p.z)-health.reach)))return {label:'한 발 더 가까이',run:()=>notice('조금만 더 다가가서 공격해 줘!')}
  if(hunt&&(npc.fieldSlot===undefined||!hunt.can(id,seed,npc.fieldSlot,health.maxHp)))return {label:'공동 사냥 연결 확인',run:()=>{void hunt.refresh()}}
  const meter=health.hp+(health.maxHp>3?'/'+health.maxHp:'')
  return {label:npc.name+' 공격 · ♥ '+meter,run:()=>{
   if(where?.()==='home'||key!==current||t-swing<.78||hidden.has(npc.model))return
   swing=t;actor.rotation.y=Math.atan2(npc.x-p.x,npc.z-p.z)
   if(contact){contact.schedule(id,seed,actor,npc,tool,t);return}
   braceMonster(npc.model)
   if(health.hit(fieldPower(s,tool)+relicBonus(shop.equippedRelicRank?.(tool)??0))>0)return
   const added=record(id,npc.fieldSlot!)
   tellNews({kind:'monster'},islandNow())
   // Reserve the defeated target immediately, let it finish the same
   // contact animation, and keep the original respawn and loot timers.
   hidden.set(npc.model,t+50)
   const model=group(scene,npc.x,0,npc.z)
   model.visible=false
   model.userData.base=ground(id,seed,npc.x,npc.z)??p.y
   const item=Math.random()<.4?Math.floor(Math.random()*3):3
   for(let i=-1;i<=1;i++)shape(model,coin,0xffbc28,i*.39,i===0?.28:0,0).rotation.x=Math.PI/2
   if(item<3){
    box(model,[0xeb5343,0x379dad,0x9568d4][item]!,0,.84,0,.6,.5,.55)
    box(model,0xffdf84,0,.84,0,.13,.53,.58)
   }
   const loot=shop.adventureLoot?.()?rollBonusLoot(id,fieldMonster(id,npc.fieldSlot!).tier,Math.random(),Math.random()):null
   if(loot)bonusLootView(model,loot)
   batch(model)
   const miles=monsterMileage(health.maxHp,Math.random())
   if(drops.length>=32){const old=drops.shift();if(old)removeDrop(old)}
   drops.push({model,item,miles,bonus:bonusMileage(monsterMileageRange(health.maxHp),miles),expires:t+45,loot,token:lootToken('field',id,npc.fieldSlot!),owner:active()})
   notice((added?'도감 등록 · '+npc.name+'! ':'')+'가까이 다가가서 전리품을 주워 봐!')
  }}
 }
 return {tick,letter,sway:<D extends Parameters<NonNullable<typeof impact.sway>>[0]>(drift:D)=>impact.sway?.(drift)??drift,chapters:book.step,lights:(visible:boolean,t:number,point:T.Vector3)=>lights.frame(visible,t,book.step(),point),meet:book.meet,harvest:(kind:Parameters<typeof book.harvest>[0],count:number)=>{if(kind==='fish')tellNews({kind:'fish'},islandNow());else if(kind==='flower'||kind==='mushroom')tellNews({kind:'harvest'},islandNow());book.harvest(kind,count)},reading:()=>book.open()||chat.open(),openBook:book.browse,attack:(t:number)=>t-swing<.78?t-swing:-1}
}
