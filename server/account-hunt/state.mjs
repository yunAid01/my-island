import {worldReach} from '../../src/world/homes/home-bounds.js'
import {createHmac} from 'node:crypto'
import {canStrike,isWeapon} from '../../src/world/forge/equipment.ts'
import {fieldPower,validForged} from '../../src/world/forge/workbench.ts'
import {validRack} from '../../src/world/forge/rare-weapons.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {monsterMileage} from '../../src/world/shops/mileage.ts'
import {locatedMonster,monsterCatalog} from '../shared-monster-catalog.mjs'

export const capacities=Object.freeze({dkrc:5,janghowon:4,healing:4,boksul:2})
const cooldown=780,respawn=50_000,fresh=4_000
export const safe=v=>Number.isSafeInteger(v)&&v>=0
const obj=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
export const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v)
const exact=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const regionOK=(region,seed)=>seed===0&&typeof region==='string'&&monsterCatalog(region,0).length>0
export const nowOK=now=>safe(now)&&safe(now+respawn)
export const validActor=a=>obj(a)&&uuid(a.accountId)&&uuid(a.nonce)&&Object.hasOwn(capacities,a.worldId)&&
 safe(a.role)&&a.role<capacities[a.worldId]&&safe(a.generation)&&a.generation>0&&safe(a.expires)
export const blank=()=>({sequence:0,at:-cooldown,last:null,pending:{miles:0,gear:[0,0,0],kills:0}})
export const empty=()=>({version:1,encounters:{},actors:{}})
const keyFor=m=>m.region+'/'+m.slot
const gearOK=g=>Array.isArray(g)&&g.length===3&&g.every(safe)
const validPending=p=>exact(p,['miles','gear','kills'])&&safe(p.miles)&&gearOK(p.gear)&&safe(p.kills)
const homeOK=h=>obj(h)&&safe(h.miles)&&gearOK(h.gear)&&(h.forged===undefined||validForged(h.forged))&&(h.relics===undefined||validRack(h.relics))
export function commandOK(c){
 if(!obj(c))return false
 if(c.op==='read')return exact(c,['op','region','seed'])&&regionOK(c.region,c.seed)
 if(c.op==='redeem')return exact(c,['op','sequence'])&&safe(c.sequence)&&c.sequence>0
 return exact(c,['op','region','seed','slot','generation','sequence'])&&c.op==='attack'&&regionOK(c.region,c.seed)&&
 [c.slot,c.generation,c.sequence].every(safe)&&c.sequence>0
}
export function validLedger(s,world){
 if(!exact(s,['version','encounters','actors'])||s.version!==1||!obj(s.encounters)||!obj(s.actors)||
  Object.keys(s.actors).length>capacities[world])return false
 for(const [id,a] of Object.entries(s.actors)){
  if(!uuid(id)||!exact(a,['sequence','at','last','pending'])||!safe(a.sequence)||!(safe(a.at)||a.at===-cooldown)||!validPending(a.pending)||
    (a.last!==null&&(!exact(a.last,['key','op'])||typeof a.last.key!=='string'||!['attack','redeem'].includes(a.last.op)))||
    (a.sequence===0)!==(a.last===null))return false
 }
 for(const [key,e] of Object.entries(s.encounters)){
  const [region,slot,...rest]=key.split('/'),m=rest.length?null:monsterCatalog(region,0).find(m=>String(m.slot)===slot)
  if(!m||!exact(e,['hp','generation','deadUntil','contributors'])||!safe(e.hp)||e.hp>m.hp||!safe(e.generation)||!safe(e.deadUntil)||
    (e.hp===0)!==(e.deadUntil>0)||!obj(e.contributors)||Object.entries(e.contributors).some(([id,bonus])=>!Object.hasOwn(s.actors,id)||typeof bonus!=='boolean'))return false
 }
 return true
}
function encounter(s,m,now){
 const old=s.encounters[keyFor(m)]
 if(old&&(!old.deadUntil||now<old.deadUntil))return structuredClone(old)
 if(old&&!safe(old.generation+1))throw Error('Generation overflow')
 return {generation:old?old.generation+1:0,hp:m.hp,deadUntil:0,contributors:{}}
}
const project=(m,e)=>({region:m.region,seed:m.seed,slot:m.slot,maxHp:m.hp,hp:e.hp,generation:e.generation,deadUntil:e.deadUntil})
export function snapshot(s,a,region,seed,now){
 const actor=s.actors[a.accountId]??blank()
 return {monsters:monsterCatalog(region,seed).map(m=>project(m,encounter(s,m,now))),nextSequence:actor.sequence+1,
  pending:structuredClone(actor.pending)}
}
const requestKey=c=>JSON.stringify(c.op==='attack'?[c.op,c.region,c.seed,c.slot,c.generation,c.sequence]:[c.op,c.sequence])
function trustedPosition(p,a,m,now){
 // Server-admitted position only. Never call this with a client pose packet,
 // local profile spot or unchecked presence broadcast.
 return p&&p.worldId===a.worldId&&p.accountId===a.accountId&&p.role===a.role&&p.nonce===a.nonce&&p.generation===a.generation&&
  p.region===m.region&&p.seed===m.seed&&p.mode==='field'&&isWeapon(p.tool)&&safe(p.at)&&p.at<=now&&now-p.at<=fresh&&
  [p.x,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<worldReach)&&Number.isFinite(walkingGround(m.region,m.seed,p.x,p.z))&&
  canStrike(p.tool,Math.max(0,Math.hypot(m.x-p.x,m.z-p.z)-m.reach))
}
function award(s,world,m,e,secret){
 for(const [id,bonus] of Object.entries(e.contributors)){
  const b=createHmac('sha256',secret).update(JSON.stringify(['account-loot-v1',world,keyFor(m),e.generation,id])).digest()
  const p=s.actors[id].pending,miles=monsterMileage(m.hp,b.readUInt32BE(0)/0x100000000)+(bonus?5:0),kind=b[4]<102?b[5]%3:3
  p.miles+=miles;p.kills++;if(kind<3)p.gear[kind]++
  if(!validPending(p))throw Error('Reward overflow')
 }
}
const denied=error=>({ok:false,error})
// The caller owns private copies of both rows. Commit these together or neither.
export function propose(s,a,c,home,position,now,secret){
 if(!validActor(a)||!nowOK(now)||a.expires<=now||!commandOK(c)||c.op==='read'||!validLedger(s,a.worldId)||!homeOK(home))return denied('invalid')
 let actor=s.actors[a.accountId]??blank(),key=requestKey(c)
 if(c.sequence===actor.sequence&&actor.last?.key===key)return {ok:true,replayed:true}
 if(c.sequence!==actor.sequence+1||!safe(c.sequence+1))return denied('sequence')
 if(!Object.hasOwn(s.actors,a.accountId)&&Object.keys(s.actors).length>=capacities[a.worldId])return denied('capacity')
 if(c.op==='redeem'){
  const p=actor.pending
  if(!p.kills)return denied('empty')
  const miles=home.miles+p.miles,gear=home.gear.map((n,i)=>n+p.gear[i])
  if(!safe(miles)||!gearOK(gear))return denied('capacity')
  home.miles=miles;home.gear=gear;actor.pending=blank().pending
 }else{
  const m=locatedMonster(c.region,c.seed,c.slot,now)
  if(!m)return denied('target')
  const e=encounter(s,m,now)
  if(c.generation!==e.generation||!e.hp)return denied('generation')
  if(now-actor.at<cooldown)return denied('cooldown')
  if(!trustedPosition(position,a,m,now))return denied('position')
  const power=fieldPower(home,position.tool)
  if(!Number.isInteger(power)||power<1||power>4)return denied('gear')
  e.hp=Math.max(0,e.hp-power)
  // Bonus is snapshotted at first contribution from committed equipment.
  if(!Object.hasOwn(e.contributors,a.accountId))e.contributors[a.accountId]=!!home.gear[2]
  s.actors[a.accountId]=actor
  if(!e.hp){e.deadUntil=now+respawn;award(s,a.worldId,m,e,secret)}
  s.encounters[keyFor(m)]=e;actor.at=now
 }
 actor.sequence=c.sequence;actor.last={key,op:c.op};s.actors[a.accountId]=actor
 if(!validLedger(s,a.worldId))throw Error('Invalid proposed hunt ledger')
 return {ok:true,replayed:false}
}
