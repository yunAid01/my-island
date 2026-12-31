import { relicRank as readRelicRank,rankReason,upgradeRelic } from '../../world/gear-dungeon/native-relic-ranks.ts'
import { bagOf } from '../../world/forge/mine.ts'
import { chosenRare } from '../../world/forge/rare-weapons.ts'
import type { IslandId } from '../../world/land/islands.ts'
import type { Tier } from '../../world/gear-dungeon/gear.ts'
import { nativeEquippedSpecialty } from '../../app/local-specialty.ts'
import { extraWood } from '../../world/gear-dungeon/native-tools.ts'
import { islandSky } from '../../island-time.ts'
import { localAdventure,claimLocalReward } from '../../world/monsters/local-monster-loot.ts'
import { lootItems,type LootDrop } from '../../world/monsters/monster-bonus-loot.ts'
import type { Region } from '../../world/land/terrain.ts'
import { islandNow } from '../../island-time.ts'
import type { Tool } from '../../world/forge/equipment.ts'
import { yardBook } from '../homes/yard-book.ts'
import { yardStudio } from '../homes/yard-studio.ts'
import { villageDecor } from '../plaza/village-decor.ts'
import { propPhoto } from '../icons/prop-photo.ts'
import { perform,settlement } from '../../world/land/settlement.ts'
import type { Host } from './contracts.ts'
export function workshopRewards(ctx:Host,s:ReturnType<typeof settlement>,book:ReturnType<typeof yardBook>,save:()=>boolean,yard:ReturnType<typeof yardStudio>,decor:ReturnType<typeof villageDecor>){
 const adventureLoot=()=>!ctx.profile&&!ctx.resources&&localAdventure()
 function specialtyWood(){
  if(!adventureLoot())return false
  const c=nativeEquippedSpecialty(ctx.active(),'axe',true),hour=(new Date(islandNow()).getUTCHours()+9)%24
  return extraWood(s,c,{region:ctx.region(),weather:islandSky().rain>0?'rain':'clear',hour},Math.random())
 }
 const relicRank=(id:IslandId|undefined,owner=ctx.active())=>adventureLoot()&&[0,1].includes(owner)?readRelicRank(book.loot(owner),s.relics,id):1 as Tier
 const equippedRelicRank=(tool:Tool,owner=ctx.active())=>tool==='pick'?bagOf(s).pick+1:relicRank(chosenRare(s,tool),owner)
 const relicUpgradeReason=(id:IslandId,wins:number)=>!adventureLoot()?'로컬 모드에서만 강화할 수 있어요.':rankReason(s,book.loot(ctx.active()),id,wins)
 function rankRelic(id:IslandId,wins:number,expected:Tier){
  if(!adventureLoot()||ctx.region()!==id||![0,1].includes(ctx.active()))return '이 섬 제작소에서만 강화할 수 있어요.'
  const owner=ctx.active(),old=book.loot(owner)
  return upgradeRelic(s,old,id,wins,expected,next=>{
   book.setLoot(owner,next);if(save())return true;book.setLoot(owner,old);return false
  })
 }
 function claimLoot(region:Region,token:string,drop:LootDrop|null,item?:number,miles?:number){
  if(!adventureLoot()||ctx.region()!==region||region==='home')return false
  const owner=ctx.active(),old=book.loot(owner)
  return claimLocalReward(s,old,region,token,drop,islandNow(),next=>{
   book.setLoot(owner,next);if(save())return true;book.setLoot(owner,old);return false
  },item,miles)
 }
 function lootJournal(host:HTMLElement){
  if(!adventureLoot())return
  const card=document.createElement('section');card.className='warehouse';card.id='monsterLootJournal'
  const title=document.createElement('h3');title.textContent='섬 전리품 수첩';card.append(title)
  const counts=book.loot(ctx.active()).counts,rows=Object.entries(counts)
  if(!rows.length){const tip=document.createElement('p');tip.textContent='외부 섬 수호자와 몬스터가 드물게 여러 전리품을 남겨요.';card.append(tip)}
  for(const [id,n] of rows){const item=lootItems[id];if(!item)continue;const row=document.createElement('p');row.dataset.loot=id;row.textContent=item.name+' × '+n+' · '+({material:'재료',decoration:'장식품 수집',blueprint:'설계도 수집',pet:'펫 장식 수집'}[item.kind]);card.append(row)}
  host.append(card)
 }
 function yardButton(host:HTMLElement){
  lootJournal(host)
  if(!ctx.onHome())return
  const entry=document.createElement('button')
  entry.id='openYard'
  entry.innerHTML=propPhoto('bloom')+'내 집 꾸미기'
  entry.onclick=()=>{host.closest('dialog')?.close();yard.show()}
  const village=document.createElement('button')
  village.id='openDecor'
  village.innerHTML=propPhoto('fir')+'마을 꾸미기'
  village.onclick=()=>{host.closest('dialog')?.close();decor.show()}
  host.querySelector('h3')!.after(entry,village)
 }
 function spend(type:'cast'|'loot'|'letter',i=0,miles?:number){
  if(type==='cast'&&ctx.profile?.locked())return false
  const before=type==='cast'?{worms:s.worms,bait:s.bait?structuredClone(s.bait):undefined}:undefined
  if(!perform(s,{type,i,miles},islandNow()))return false
  if(!save()&&before){
   // Do not start a cast whose bait could not be stored for this device.
   s.worms=before.worms
   if(before.bait)s.bait=before.bait
   else delete s.bait
   return false
  }
  return true
 }
 function recordCatch(){perform(s,{type:'catch',i:0},islandNow());save()}
 function inventory(){return s}
 return {adventureLoot,specialtyWood,relicRank,equippedRelicRank,relicUpgradeReason,rankRelic,claimLoot,yardButton,spend,recordCatch,inventory}
}
