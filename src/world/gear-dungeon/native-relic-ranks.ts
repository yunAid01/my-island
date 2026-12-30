import {forgeRecipe,forgeTimber,rarePlans,type RareRack} from '../forge/rare-weapons.ts'
import {gearSpec,type Tier} from './gear.ts'
import {lootItems} from '../monsters/monster-bonus-loot.ts'
import type {LootBook} from '../monsters/local-monster-loot.ts'
import type {Settlement} from '../land/settlement.ts'
import type {IslandId} from '../land/islands.ts'
export type RelicRanks=Partial<Record<IslandId,Tier>>
export function readRanks(raw:unknown):RelicRanks{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {}
 return Object.fromEntries(Object.entries(raw).filter(([id,n])=>Object.hasOwn(rarePlans,id)&&Number.isInteger(n)&&n>=2&&n<=10))
}
export function relicRank(book:LootBook,rack:RareRack|undefined,id:IslandId|undefined):Tier{
 return id&&rack?.owned.includes(id)?book.ranks?.[id]??1:1
}
export function relicBonus(rank:number){return Number.isInteger(rank)&&rank>=1&&rank<=10?(rank>=8?2:rank>=4?1:0):0}
export function rankRecipe(id:IslandId,rank:Tier){
 const next=(rank+1) as Tier
 if(next>10)return null
 const spec=gearSpec({island:id,kind:rarePlans[id].type,tier:next})
 const material=Object.values(lootItems).find(i=>i.region===id&&i.kind==='material')!
 const timber=forgeRecipe(id)
 return {next,name:spec.rank,material,quantity:spec.requirement.resource,miles:spec.requirement.miles,wood:1+Math.floor(next/3),timber:1+Math.floor(next/4),materialIndex:timber.materialIndex,timberName:timber.material,wins:timber.wins+Math.floor(next/2)}
}
export function rankReason(home:Settlement,book:LootBook,id:IslandId,wins:number){
 if(!home.relics?.owned.includes(id))return '기존 희귀 무기를 먼저 제작해 줘.'
 const r=rankRecipe(id,relicRank(book,home.relics,id))
 if(!r)return '전설 등급에 도달했어요.'
 if(!Number.isSafeInteger(wins)||wins<r.wins)return '이 섬 던전을 '+r.wins+'번 정복해 줘.'
 if((book.counts[r.material.id]??0)<r.quantity||forgeTimber(home,id)<r.timber||home.wood<r.wood||home.miles<r.miles)return '필요한 재료를 모아 와 줘.'
 return ''
}
// Atomic with same native local homestead save. The exact expected rank prevents a
// repeated final strike or stale button from spending the next upgrade's costs.
export function upgradeRelic(home:Settlement,book:LootBook,id:IslandId,wins:number,expected:Tier,persist:(next:LootBook)=>boolean){
 const rank=relicRank(book,home.relics,id)
 if(rank!==expected)return '이미 강화되었어요. 다시 확인해 줘.'
 const error=rankReason(home,book,id,wins);if(error)return error
 const r=rankRecipe(id,rank)!,before={miles:home.miles,wood:home.wood,timber:home.forage!.timber[r.materialIndex]!}
 home.miles-=r.miles;home.wood-=r.wood;home.forage!.timber[r.materialIndex]!-=r.timber
 const counts={...book.counts,[r.material.id]:book.counts[r.material.id]!-r.quantity}
 if(!counts[r.material.id])delete counts[r.material.id]
 const next={...book,counts,ranks:{...book.ranks,[id]:r.next}}
 if(persist(next))return ''
 home.miles=before.miles;home.wood=before.wood;home.forage!.timber[r.materialIndex]=before.timber
 return '저장하지 못했어요. 재료는 그대로예요.'
}
