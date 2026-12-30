import {readRanks,type RelicRanks} from '../gear-dungeon/native-relic-ranks.ts'
import {perform,type Settlement} from '../land/settlement.ts'
import {lootItems,type LootDrop} from './monster-bonus-loot.ts'
import type {Region} from '../land/terrain.ts'
export type LootBook={counts:Record<string,number>,claims:string[],ranks?:RelicRanks}
const newBook=():LootBook=>({counts:{},claims:[]})
const tokenOk=(v:unknown):v is string=>typeof v==='string'&&/^[a-zA-Z0-9_:-]{1,120}$/.test(v)
export const localAdventure=()=>typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('localContent')==='1'
export function readLoot(raw:unknown):LootBook{
 if(!raw||typeof raw!=='object')return newBook()
 const {counts,claims,ranks}=raw as LootBook
 if(!counts||typeof counts!=='object'||Array.isArray(counts)||!Array.isArray(claims)||claims.some(v=>!tokenOk(v)))return newBook()
 const validated=readRanks(ranks)
 return {counts:Object.fromEntries(Object.entries(counts).filter(([id,n])=>Object.hasOwn(lootItems,id)&&Number.isSafeInteger(n)&&n>0)),claims:[...new Set(claims)].slice(-512),...(Object.keys(validated).length?{ranks:validated}:{})}
}
export function grantLoot(before:LootBook,region:Region,token:string,drop:LootDrop|null):LootBook|null{
 if(region==='home'||!tokenOk(token)||before.claims.includes(token)||!Object.values(lootItems).some(v=>v.region===region))return null
 const counts={...before.counts}
 if(drop){
  const item=Object.hasOwn(lootItems,drop.id)?lootItems[drop.id]:undefined
  if(!item||item.region!==region||!Number.isSafeInteger(drop.quantity)||drop.quantity<1||drop.quantity>(item.kind==='material'?5:1))return null
  const n=(counts[drop.id]??0)+drop.quantity
  if(!Number.isSafeInteger(n))return null
  counts[drop.id]=n
 }
 return {...before,counts,claims:[...before.claims.slice(-511),token]}
}
let seq=0
export function lootToken(kind:'field'|'dungeon',region:Region,slot:number){return kind+':'+region+':'+slot+':'+Date.now().toString(36)+':'+(++seq).toString(36)+':'+Math.floor(Math.random()*0x100000000).toString(36)}

// Commit wallet and local ledger through the same native homestead write. A failed
// write or duplicate token leaves the original purse exactly as it was.
export function claimLocalReward(home:Settlement,before:LootBook,region:Region,token:string,drop:LootDrop|null,now:number,persist:(next:LootBook)=>boolean,item?:number,miles?:number){
 const next=grantLoot(before,region,token,drop)
 if(!next)return false
 const oldMiles=home.miles,oldGear=[...home.gear]
 if(item!==undefined&&!perform(home,{type:'loot',i:item,miles},now))return false
 if(persist(next))return true
 home.miles=oldMiles;home.gear=oldGear;return false
}
