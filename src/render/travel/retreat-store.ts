import type {Tier} from '../../world/gear-dungeon/gear.ts'
import {rollBonusLoot,lootItems} from '../../world/monsters/monster-bonus-loot.ts'
import {islandNow} from '../../island-time.ts'
import {defeat} from '../../world/monsters/monster-book.ts'
import {forgeRare,rarePlans,selectRare} from '../../world/forge/rare-weapons.ts'
import {islandStorage} from '../online/island-storage.ts'
import type {Profile} from '../online/profile.ts'
import type {workshop} from '../workshop/workshop.ts'
import {retreatAct,retreatState,validRetreats,type Retreat,type RetreatAction} from '../../world/travel/retreat.ts'
import type {Region} from '../../world/land/terrain.ts'

type Island=Exclude<Region,'home'>
export type Retreats=Partial<Record<Island,Retreat>>
const key=(role:number)=>'kkuik.retreats.v1.'+role

export function retreatStore(profile:Profile|null,active:()=>number,studio:ReturnType<typeof workshop>){
 const local=new Map<number,Retreats>()
 function load(role:number){
  let records=local.get(role)
  if(!records){
   records={}
   try{
    const raw=JSON.parse(islandStorage.getItem(key(role))??'null')
    if(validRetreats(raw))records=raw
   }catch{ /* Storage can be unavailable in private browsing. */ }
   local.set(role,records)
  }
  return records
 }
 const records=()=>profile?profile.state.retreats:load(active())
 function state(id:Island):Retreat{return records()?.[id]??retreatState()}
 function act(id:Island,action:RetreatAction){
  if(profile?.locked())return '저장 상태를 확인한 뒤 다시 시도해 줘.'
  const s=state(id)
  const error=retreatAct(s,id,action,islandNow(),studio.state())
  if(error)return error
  if(profile)(profile.state.retreats??={})[id]=s
  else{
   const role=active(),entries=load(role)
   entries[id]=s
   try{islandStorage.setItem(key(role),JSON.stringify(entries))}catch{ /* Keep playing in memory. */ }
  }
  studio.save()
  return ''
 }
 const locked=()=>!!profile?.locked()
 function forge(id:Island){
  if(locked())return '저장 상태를 확인해 줘.'
  const error=forgeRare(studio.state(),id,state(id).wins)
  if(!error)studio.save()
  return error
 }
 function wield(id:Island){
  if(locked())return '저장 상태를 확인해 줘.'
  const home=studio.state(),tool=rarePlans[id].type
  if(home.relics?.[tool]===id)return ''
  if(!selectRare(home,tool,id))return '아직 만들지 않은 무기예요.'
  studio.save()
  return ''
 }
 function defeatWave(id:Island,wave:number){
  if(!locked()&&wave>=1&&wave<=3&&defeat(studio.state(),active(),id,wave-1))studio.save()
 }
  function winDungeon(id:Island,token:string){
  if(profile||!studio.adventureLoot())return '로컬 원정에서만 전리품을 지급해요.'
  const home=studio.state(),oldMiles=home.miles,old=state(id),next={...old}
  const error=retreatAct(next,id,'win',islandNow(),home);if(error)return error
  const drop=rollBonusLoot(id,'chief',Math.random(),Math.random())??rollBonusLoot(id,'chief',0,0)
  if(!studio.claimLoot(id,token,drop)){home.miles=oldMiles;return '이미 보상을 받았거나 저장에 실패했어요.'}
  const records=load(active());records[id]=next
  try{islandStorage.setItem(key(active()),JSON.stringify(records))}catch{ /* The reward token is already persisted with the wallet. */ }
  return '던전 정복! 전리품 '+(drop?lootItems[drop.id]!.name+' × '+drop.quantity:'')
 }
 return {rank:studio.relicRank,rankReason:(id:Island)=>studio.relicUpgradeReason(id,state(id).wins),rankLoot:()=>studio.book.loot(active()),rankRelic:(id:Island,expected:Tier)=>studio.rankRelic(id,state(id).wins,expected),state,act,forge,wield,home:studio.state,locked,defeatWave,localAdventure:studio.adventureLoot,winDungeon}
}
