import {worldReach} from '../src/world/homes/home-bounds.js'
import {createHmac} from 'node:crypto'
import {canStrike,isWeapon} from '../src/world/forge/equipment.ts'
import {fieldPower} from '../src/world/forge/workbench.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {monsterMileage} from '../src/world/shops/mileage.ts'
import {perform} from '../src/world/land/settlement.ts'
import {locatedMonster,monsterCatalog} from './shared-monster-catalog.mjs'
const cooldown=780,respawn=50_000,fresh=4_000
const seats={kkuik:4,'gang-park-park-min':4,'hyoseon-hyerin':3}
const safe=n=>Number.isSafeInteger(n)&&n>=0
const nowOK=now=>safe(now)&&now<=Number.MAX_SAFE_INTEGER-respawn
const keyFor=m=>m.region+'/'+m.seed+'/'+m.slot
const result=(error)=>({ok:false,error})
export function validHunter(world,role){return Number.isInteger(role)&&role>=0&&role<(Object.hasOwn(seats,world)?seats[world]:0)}
export function createHuntState(world,profiles){
 if(!Object.hasOwn(seats,world)||!Array.isArray(profiles)||profiles.length!==seats[world])throw Error('invalid world profiles')
 return {world,profiles:structuredClone(profiles),encounters:{},roles:profiles.map(()=>({sequence:0,at:-cooldown,last:null,receipt:null}))}
}
function encounter(state,m,now){
 const old=state.encounters[keyFor(m)]
 if(old&&(!old.deadUntil||now<old.deadUntil))return old
 return {generation:old?old.generation+1:0,hp:m.hp,contributors:[],deadUntil:0}
}
const projection=(m,e)=>({region:m.region,seed:m.seed,slot:m.slot,maxHp:m.hp,hp:e.hp,generation:e.generation,deadUntil:e.deadUntil})
export function huntSnapshot(state,identity,region,seed,now){
 if(!identity||state.world!==identity.world||!validHunter(identity.world,identity.role)||!nowOK(now))return null
 return {monsters:monsterCatalog(region,seed).map(m=>projection(m,encounter(state,m,now))),
  receipt:structuredClone(state.roles[identity.role].receipt),nextSequence:state.roles[identity.role].sequence+1}
}
const requestKey=b=>JSON.stringify([b.generation,b.region,b.seed,b.sequence,b.slot])
const acceptedBody=b=>b&&typeof b==='object'&&!Array.isArray(b)&&Object.keys(b).sort().join(',')==='generation,region,seed,sequence,slot'&&safe(b.generation)&&safe(b.slot)&&safe(b.sequence)&&b.seed===0
function positionOK(p,m,now,role,world){
 // This pose is from the server's authenticated/admitted movement source,
 // not the attack packet, realtime peer broadcast or raw profile spot.
 return p&&p.role===role&&p.world===world&&p.region===m.region&&p.seed===m.seed&&p.mode==='field'&&
  isWeapon(p.tool)&&safe(p.at)&&p.at<=now&&now-p.at<=fresh&&
  [p.x,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<worldReach)&&
  Number.isFinite(walkingGround(m.region,m.seed,p.x,p.z))&&canStrike(p.tool,Math.max(0,Math.hypot(m.x-p.x,m.z-p.z)-m.reach))
}
function reward(secret,state,m,e,role,at){
 const bytes=createHmac('sha256',secret).update(JSON.stringify(['field-loot-v1',state.world,keyFor(m),e.generation,role])).digest()
 const miles=monsterMileage(m.hp,bytes.readUInt32BE(0)/0x100000000)
 const item=bytes[4]<102?bytes[5]%3:3
 const stock=state.profiles[role]
 const bonus=stock?.gear[2]?5:0
 if(!stock||!perform(stock,{type:'loot',i:item,miles},at))throw Error('loot settlement failed')
 return {id:keyFor(m)+'/'+e.generation+'/'+role,miles:miles+bonus,item}
}
// Operates on a private transaction snapshot. Caller publishes only after
// atomic compare-and-swap of the world row AND all changed profile revisions.
export function strikeHunt(state,identity,body,pose,now,secret){
 if(!identity||state.world!==identity.world||!validHunter(identity.world,identity.role)||!nowOK(now)||!acceptedBody(body)||typeof secret!=='string'||secret.length<32)return result('invalid')
 const {role,world}=identity,r=state.roles[role]
 if(body.sequence===r.sequence&&r.last&&requestKey(body)===r.last.request){
  const m=locatedMonster(body.region,body.seed,body.slot,now)
  if(!m)return result('target')
  return {...structuredClone(r.last.reply),replayed:true,monster:projection(m,encounter(state,m,now))}
 }
 if(body.sequence!==r.sequence+1)return result('sequence')
 const m=locatedMonster(body.region,body.seed,body.slot,now)
 if(!m)return result('target')
 const e=encounter(state,m,now)
 if(body.generation!==e.generation||!e.hp)return result('generation')
 if(now-r.at<cooldown)return result('cooldown')
 if(!positionOK(pose,m,now,role,world))return result('position')
 const stock=state.profiles[role]
 if(!stock)return result('profile')
 const power=fieldPower(stock,pose.tool)
 if(!Number.isInteger(power)||power<1||power>4)return result('profile')
 e.hp=Math.max(0,e.hp-power);if(!e.contributors.includes(role))e.contributors.push(role)
 if(!e.hp){
  e.deadUntil=now+respawn
  for(const contributor of e.contributors)state.roles[contributor].receipt=reward(secret,state,m,e,contributor,now)
 }
 state.encounters[keyFor(m)]=e
 const reply={ok:true,monster:projection(m,e),receipt:e.hp?null:structuredClone(r.receipt),nextSequence:body.sequence+1}
 r.sequence=body.sequence;r.at=now;r.last={request:requestKey(body),reply}
 return structuredClone(reply)
}
