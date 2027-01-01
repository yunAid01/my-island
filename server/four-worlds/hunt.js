// Shared monsters for one four-world village. The caller supplies an atomic
// multi-document store; every decision below is made from the documents of a
// single attempt, so a conflict simply replays the rule on fresh data.
import {chainMost,huntCommandFor} from '../hunt-preview.js'
import huntCatalog from './monsters.json' with {type:'json'}
import {backIn,likelySpots,livesOn} from '../../src/world/monsters/roaming.js'
import {seatsOf} from '../../src/world/accounts/four-worlds.js'
import {validProfile} from '../profile-state.js'
export const cooldownMs=300 // A swing takes 440 ms on screen; the rest is slack for an uneven connection.
export {huntCatalog}
export const huntCommand=huntCommandFor(huntCatalog)
const name=m=>m.region+'/'+m.slot
const catalog=new Map(huntCatalog.map(m=>[name(m),m]))
const safe=n=>Number.isSafeInteger(n)&&n>=0
const reply=(status,data)=>({status,data})
const none=()=>[0,0,0,0]
// Only monsters somebody has touched are stored: key -> [hp, generation,
// deadUntil, contributors, bonus]. Of a beaten one the last number says how many
// lives further it returns, which decides where. Seat records hold the last accepted strike.
const empty=()=>({version:1,monsters:{},seats:{}})
function open(doc,capacity){
 if(doc.state===null)return empty()
 const s=doc.state
 if(s?.version!==1||!s.monsters||!s.seats||
  Object.values(s.monsters).some(m=>!Array.isArray(m)||m.length!==5||!m.every(safe)||(m[0]===0)!==(m[2]>0))||
  Object.entries(s.seats).some(([i,a])=>!/^[0-4]$/.test(i)||Number(i)>=capacity||!safe(a.sequence)||!safe(a.at)||a.pending?.length!==4||!a.pending.every(safe)))
  throw Error('Invalid hunt record')
 return structuredClone(s)
}
// A fallen monster returns by itself when read; the next strike stores it.
function field(state,id,now){
 const m=state.monsters[id]
 if(!m)return [catalog.get(id).hp,0,0,0,0]
 return m[2]&&m[2]<=now?[catalog.get(id).hp,m[1]+Math.max(1,m[4]),0,0,0]:m
}
const seatOf=(state,role)=>state.seats[role]??{sequence:0,at:0,target:'',generation:0,pending:none()}
function view(state,revision,role,profileRevision,now){
 const {sequence,pending}=seatOf(state,role)
 return {now,revision,availableAt:0,chain:chainMost,sequence,pending,profileRevision,monsters:huntCatalog.map(m=>{
  const [hp,generation,deadUntil]=field(state,name(m),now)
  return {region:m.region,slot:m.slot,maxHp:m.hp,hp,generation,deadUntil}
 })}
}
// The monster moves about the island by a shared clock, so the hunter must stand by one of its places of this moment.
function gearAndReach({tool,home,spot},m,generation,now){
 const r=tool==='spear'?3.04:tool==='sword'?2.34:0
 if(!r||spot?.zone!==m.region||spot.seed!==0||!likelySpots(m.region,m.slot,generation,now/1000).some(p=>Math.hypot(spot.x-p.x,spot.z-p.z)<=r+m.reach+p.patrol*1.74))return null
 const chosen=home.relics?.[tool],relic=chosen&&home.relics.owned.includes(chosen)
 return {power:1+Number(!!home.gear[1])+Number(!!home.forged?.includes(tool))+Number(!!relic),bonus:!!home.gear[2]}
}
// Everybody who hit this life of the monster is paid, whoever struck last.
function pay(state,worth,[,,,contributors,bonus],capacity,random){
 const low=12+(worth-3)*3,high=26+(worth-3)*5,curve=worth>=10?1.55:worth>=6?1.25:1
 for(let role=0;role<capacity;role++){
  if(!(contributors&1<<role))continue
  const seat=structuredClone(seatOf(state,role))
  seat.pending[0]+=low+Math.min(high-low,Math.floor((1-(1-random())**curve)*(high-low+1)))+(bonus&1<<role?5:0)
  if(random()<102/256)seat.pending[1+Math.min(2,Math.floor(random()*3))]++
  state.seats[role]=seat
 }
}
function strike(state,role,command,gear,capacity,now,random,from){
 const id=name(command),me=seatOf(state,role),{sequence,generation,hits=1}=command
 // A lost reply is asked again, perhaps from another place: answer, never repeat.
 if(sequence===me.sequence&&me.target===id&&me.generation===generation)return {replayed:true}
 if(!gear)return {error:'position'}
 if(sequence!==me.sequence+1)return {error:'sequence'}
 // The saved time may come from a server whose clock is slightly ahead.
 if(Math.abs(now-me.at)<cooldownMs*hits)return {error:'cooldown'}
 const m=[...field(state,id,now)],bit=1<<role
 if(m[1]!==generation||m[0]===0)return {error:'generation'}
 if(gear.bonus&&!(m[3]&bit))m[4]|=bit
 m[3]|=bit;m[0]=Math.max(0,m[0]-gear.power*hits)
 state.seats[role]={...me,sequence,at:now,target:id,generation}
 if(m[0]===0){
  const {worth}=catalog.get(id),wait=backIn(worth)
  pay(state,worth,m,capacity,random)
  m[2]=now+wait*1000;m[4]=livesOn(command.region,command.slot,generation,now/1000+wait,from,random)
 }
 state.monsters[id]=m
 return {}
}
export async function fourHunt(key,member,command,{transact,now=Date.now,random=Math.random}){
 const capacity=seatsOf(member?.world),role=member?.role
 if(!Number.isInteger(role)||role<0||role>=capacity)return reply(403)
 if(!huntCommand(command))return reply(400)
 if(command.op==='read')return transact(key,member,{read:['hunt'],peek:['save']},docs=>({
  result:reply(200,view(open(docs.hunt,capacity),docs.hunt.revision,role,docs.save.revision,now()))
 }))
 if(command.op==='attack')return transact(key,member,{read:['hunt','save']},({hunt,save})=>{
  // The first login writes the save; without one there is nobody to strike.
  if(!save.state)return {result:reply(409)}
  const state=open(hunt,capacity),time=now(),gear=gearAndReach(save.state,catalog.get(name(command)),command.generation,time)
  const done=strike(state,role,command,gear,capacity,time,random,save.state.spot)
  if(done.error)return {result:reply(409,done)}
  const replayed=!!done.replayed,revision=hunt.revision+(replayed?0:1)
  return {...(replayed?{}:{write:{hunt:state}}),result:reply(200,{...view(state,revision,role,save.revision,time),replayed})}
 })
 return transact(key,member,{read:['hunt','save']},({hunt,save})=>{
  if(!save.state)return {result:reply(409)}
  const state=open(hunt,capacity),time=now(),profile=save.state
  if(!validProfile(profile,role%2))throw Error('Invalid save')
  const {pending}=seatOf(state,role)
  if(!pending.some(Boolean))return {result:reply(200,{...view(state,hunt.revision,role,save.revision,time),home:profile.home,changed:false})}
  const home=structuredClone(profile.home)
  home.miles+=pending[0]
  for(let i=0;i<3;i++)home.gear[i]+=pending[i+1]
  if(!safe(home.miles)||!home.gear.every(safe))return {result:reply(409,{error:'capacity'})}
  state.seats[role]={...seatOf(state,role),pending:none()}
  return {write:{hunt:state,save:{...profile,home}},
   result:reply(200,{...view(state,hunt.revision+1,role,save.revision+1,time),home,changed:true})}
 })
}
