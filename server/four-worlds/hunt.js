// Shared monsters for one four-world village. The caller supplies an atomic
// multi-document store; every decision below is made from the documents of a
// single attempt, so a conflict simply replays the rule on fresh data.
import {huntCatalog,huntCommand} from '../hunt-preview.js'
import {seatsOf} from '../../src/world/four-worlds.js'
import {joinSave as join,splitSave as split} from './save.js'
export const respawnMs=50000,cooldownMs=780
const name=m=>m.region+'/'+m.slot
const catalog=new Map(huntCatalog.map(m=>[name(m),m]))
const safe=n=>Number.isSafeInteger(n)&&n>=0
const reply=(status,data)=>({status,data})
const none=()=>[0,0,0,0]
// Only monsters somebody has touched are stored: key -> [hp, generation,
// deadUntil, contributors, bonus]. Seat records hold the last accepted strike.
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
 return m[2]&&m[2]<=now?[catalog.get(id).hp,m[1]+1,0,0,0]:m
}
const seatOf=(state,role)=>state.seats[role]??{sequence:0,at:0,target:'',generation:0,pending:none()}
function view(state,revision,role,profileRevision,now){
 const {sequence,pending}=seatOf(state,role)
 return {now,revision,availableAt:0,sequence,pending,profileRevision,monsters:huntCatalog.map(m=>{
  const [hp,generation,deadUntil]=field(state,name(m),now)
  return {region:m.region,slot:m.slot,maxHp:m.hp,hp,generation,deadUntil}
 })}
}
// Tool, gear and relics belong to the account; only the spot is in the estate.
function gearAndReach({tool,home},spot,m){
 const r=tool==='spear'?3.04:tool==='sword'?2.34:0
 if(!r||spot?.zone!==m.region||spot.seed!==0||Math.hypot(spot.x-m.x,spot.z-m.z)>r+m.reach+m.patrol*1.74)return null
 const chosen=home.relics?.[tool],relic=chosen&&home.relics.owned.includes(chosen)
 return {power:1+Number(!!home.gear[1])+Number(!!home.forged?.includes(tool))+Number(!!relic),bonus:!!home.gear[2]}
}
// Everybody who hit this life of the monster is paid, whoever struck last.
function pay(state,max,[,,,contributors,bonus],capacity,random){
 const low=12+(max-3)*3,high=26+(max-3)*5,curve=max>=10?1.55:max>=6?1.25:1
 for(let role=0;role<capacity;role++){
  if(!(contributors&1<<role))continue
  const seat=structuredClone(seatOf(state,role))
  seat.pending[0]+=low+Math.min(high-low,Math.floor((1-(1-random())**curve)*(high-low+1)))+(bonus&1<<role?5:0)
  if(random()<102/256)seat.pending[1+Math.min(2,Math.floor(random()*3))]++
  state.seats[role]=seat
 }
}
function strike(state,role,command,gear,capacity,now,random){
 const id=name(command),me=seatOf(state,role),{sequence,generation}=command
 // A lost reply is asked again, perhaps from another place: answer, never repeat.
 if(sequence===me.sequence&&me.target===id&&me.generation===generation)return {replayed:true}
 if(!gear)return {error:'position'}
 if(sequence!==me.sequence+1)return {error:'sequence'}
 // The saved time may come from a server whose clock is slightly ahead.
 if(Math.abs(now-me.at)<cooldownMs)return {error:'cooldown'}
 const m=[...field(state,id,now)],bit=1<<role,max=catalog.get(id).hp
 if(m[1]!==generation||m[0]===0)return {error:'generation'}
 if(gear.bonus&&!(m[3]&bit))m[4]|=bit
 m[3]|=bit;m[0]=Math.max(0,m[0]-gear.power)
 state.seats[role]={...me,sequence,at:now,target:id,generation}
 if(m[0]===0){m[2]=now+respawnMs;pay(state,max,m,capacity,random)}
 state.monsters[id]=m
 return {}
}
export async function fourHunt(key,member,command,{transact,now=Date.now,random=Math.random,joinSave=join,splitSave=split}){
 const capacity=seatsOf(member?.world),role=member?.role
 if(!Number.isInteger(role)||role<0||role>=capacity)return reply(403)
 if(!huntCommand(command))return reply(400)
 if(command.op==='read')return transact(key,member,{read:['hunt'],peek:['account']},docs=>({
  result:reply(200,view(open(docs.hunt,capacity),docs.hunt.revision,role,docs.account.revision,now()))
 }))
 if(command.op==='attack')return transact(key,member,{read:['hunt','account',{name:'estate',path:['spot']}]},({hunt,account,estate})=>{
  // The first login writes the save; without one there is nobody to strike.
  if(!account.state||!estate.state)return {result:reply(409)}
  const state=open(hunt,capacity),time=now(),gear=gearAndReach(account.state,estate.state,catalog.get(name(command)))
  const done=strike(state,role,command,gear,capacity,time,random)
  if(done.error)return {result:reply(409,done)}
  const replayed=!!done.replayed,revision=hunt.revision+(replayed?0:1)
  return {...(replayed?{}:{write:{hunt:state}}),result:reply(200,{...view(state,revision,role,account.revision,time),replayed})}
 })
 return transact(key,member,{read:['hunt','account','estate']},docs=>{
  const {hunt,account}=docs
  if(!account.state||!docs.estate.state)return {result:reply(409)}
  const state=open(hunt,capacity),time=now(),profile=joinSave(docs,role)
  if(!profile)throw Error('Invalid save')
  const {pending}=seatOf(state,role)
  if(!pending.some(Boolean))return {result:reply(200,{...view(state,hunt.revision,role,account.revision,time),home:profile.home,changed:false})}
  const home=structuredClone(profile.home)
  home.miles+=pending[0]
  for(let i=0;i<3;i++)home.gear[i]+=pending[i+1]
  const saved=safe(home.miles)&&home.gear.every(safe)&&splitSave({...profile,home})
  if(!saved)return {result:reply(409,{error:'capacity'})}
  state.seats[role]={...seatOf(state,role),pending:none()}
  return {write:{hunt:state,account:saved.account,estate:saved.estate},
   result:reply(200,{...view(state,hunt.revision+1,role,account.revision+1,time),home,changed:true})}
 })
}
