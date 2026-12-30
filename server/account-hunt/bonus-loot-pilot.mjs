import {createHmac} from 'node:crypto'
import {capacities,propose,validActor,validLedger,uuid,safe,nowOK} from './state.mjs'
import {monsterCatalog} from '../shared-monster-catalog.mjs'
import {lootItems,rollBonusLoot} from '../../src/world/monsters/monster-bonus-loot.ts'

const obj=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const exact=(o,keys)=>obj(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
const countsOK=c=>obj(c)&&Object.entries(c).every(([id,n])=>Object.hasOwn(lootItems,id)&&safe(n)&&n>0)
const keyFor=m=>m.region+'/'+m.slot
const emptyActor=()=>({pending:{},owned:{}})
export function emptyBonusBook(world){
 if(!Object.hasOwn(capacities,world))throw Error('unknown world')
 return {version:1,world,awarded:{},actors:{}}
}
export function validBonusBook(book,world){
 if(!Object.hasOwn(capacities,world)||!exact(book,['version','world','awarded','actors'])||book.version!==1||book.world!==world||!obj(book.awarded)||!obj(book.actors)||Object.keys(book.actors).length>capacities[world])return false
 if(!Object.entries(book.actors).every(([id,a])=>uuid(id)&&exact(a,['pending','owned'])&&countsOK(a.pending)&&countsOK(a.owned)))return false
 return Object.entries(book.awarded).every(([key,g])=>{
  const [r,slot,...extra]=key.split('/')
  return !extra.length&&safe(g)&&monsterCatalog(r,0).some(m=>String(m.slot)===slot)
 })
}
function add(counts,id,quantity){
 const next=(counts[id]??0)+quantity
 if(!safe(next))throw Error('bonus overflow')
 counts[id]=next
}
// Actor identity must come from the existing authenticated lease verifier.
// Return only the account's own counts, not other contributors' receipts.
export function bonusView(book,actor,now){
 if(!validActor(actor)||!nowOK(now)||actor.expires<=now||!validBonusBook(book,actor.worldId))return null
 return structuredClone(book.actors[actor.accountId]??emptyActor())
}
function award(book,m,e,secret){
 const key=keyFor(m)
 if(Object.hasOwn(book.awarded,key)&&book.awarded[key]>=e.generation)throw Error('duplicate bonus generation')
 for(const id of Object.keys(e.contributors)){
  const bytes=createHmac('sha256',secret).update(JSON.stringify(['monster-bonus-v1',book.world,key,e.generation,id])).digest()
  const result=rollBonusLoot(m.region,m.tier,bytes.readUInt32BE(0)/0x100000000,bytes.readUInt32BE(4)/0x100000000)
  const a=book.actors[id]??emptyActor()
  if(result)add(a.pending,result.id,result.quantity)
  book.actors[id]=a
 }
 book.awarded[key]=e.generation
}
// LOCAL prototype only. The caller must supply authoritative identity/pose,
// current ledger and current home, and commit all three returned rows or none.
// The existing base hunt remains the sole authority over damage and mileage.
export function proposeBonusHunt(hunt,book,actor,command,home,position,now,secret){
 if(process.env.VERCEL_ENV==='production'||!validActor(actor)||!nowOK(now)||actor.expires<=now||typeof secret!=='string'||secret.length<32||
 !validLedger(hunt,actor.worldId)||!validBonusBook(book,actor.worldId)||Object.keys(book.actors).some(id=>!Object.hasOwn(hunt.actors,id))||Object.entries(book.awarded).some(([key,g])=>!hunt.encounters[key]||hunt.encounters[key].generation<g))return {ok:false,error:'invalid'}
 try{
  const next=structuredClone(hunt),bonus=structuredClone(book),assets=structuredClone(home)
  const reply=propose(next,actor,command,assets,position,now,secret)
  if(!reply.ok)return reply
  if(!reply.replayed){
   if(command.op==='attack'){
    const m=monsterCatalog(command.region,command.seed).find(v=>v.slot===command.slot)
    const e=next.encounters[keyFor(m)]
    if(e.hp===0)award(bonus,m,e,secret)
   }else if(command.op==='redeem'){
    const a=bonus.actors[actor.accountId]
    if(a){for(const [id,n] of Object.entries(a.pending))add(a.owned,id,n);a.pending={}}
   }
  }
  if(!validBonusBook(bonus,actor.worldId))throw Error('invalid bonus')
  return {...reply,hunt:next,bonus,home:assets,view:bonusView(bonus,actor,now)}
 }catch{return {ok:false,error:'rollback'}}
}