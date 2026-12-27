import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {huntSync} from '../../src/render/hunt-sync.ts'
import {huntOverlay} from '../../src/render/hunt-overlay.ts'
import {huntContact} from '../../src/render/hunt-contact.ts'
import {wildHealth} from '../../src/render/wild-health.ts'
import {openProfile} from '../../src/render/profile.ts'
import {settlement} from '../../src/world/settlement.ts'
import {monsterCatalog,locatedMonster} from '../../server/shared-monster-catalog.mjs'
const region='lava',seed=0,slot=monsterCatalog(region,seed).find(m=>m.hp===12).slot,maximum=12,now0=Date.now()
const position=()=>{const m=locatedMonster(region,seed,slot,now0);return {x:m.x,z:m.z,yaw:0}}
function fixture(){
 let now=now0,revision=0,hp=maximum,generation=0,deadUntil=0
 const sequences=[0,0,0,0],pending=Array.from({length:4},()=>[0,0,0,0]),participants=new Set(),calls=[],notices=[]
 const records=Array.from({length:4},(_,role)=>({revision:1,state:{version:1,role:role%2,home:settlement(null),fish:{},gifts:[],tool:'sword',spot:{zone:region,seed,...position()}}}))
 let loseHit=-1,loseCredit=-1,failRead=false
 const at=()=>now
 const snapshot=role=>({now,availableAt:now0,revision,sequence:sequences[role],pending:[...pending[role]],profileRevision:records[role].revision,monsters:[{region,slot,hp,maxHp:maximum,generation,deadUntil}]})
 async function open(role){
  const memory=new Map()
  const profile=await openProfile(role%2,async body=>{
   const r=records[role]
   if(body.op==='load')return structuredClone(r)
   if(body.revision!==r.revision)return {conflict:true,revision:r.revision}
   r.state=structuredClone(body.state);r.revision++;return {revision:r.revision}
  },{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},()=>{})
  const sync=huntSync(profile,async cmd=>{
   calls.push([role,cmd.op])
   if(cmd.op==='read'){if(failRead)throw Error('offline');return snapshot(role)}
   if(cmd.op==='attack'){
    if(cmd.generation!==generation||cmd.sequence!==sequences[role]+1||!hp)return undefined
    participants.add(role);sequences[role]++;hp=Math.max(0,hp-3);revision++
    if(!hp){deadUntil=now+50000;for(const member of participants)pending[member]=[27,1,0,0]}
    if(loseHit===role){loseHit=-1;throw Error('lost hit response')}
    return snapshot(role)
   }
   const earned=pending[role],changed=earned.some(Boolean)
   if(changed){const r=records[role];r.state.home.miles+=earned[0];for(let i=0;i<3;i++)r.state.home.gear[i]+=earned[i+1];r.revision++;pending[role]=[0,0,0,0];revision++}
   if(loseCredit===role){loseCredit=-1;throw Error('lost credit response')}
   return {...snapshot(role),changed,home:structuredClone(records[role].state.home)}
  },m=>notices.push(m),at)
  return {profile,sync}
 }
 return {open,records,calls,notices,pending,at,advance:n=>now+=n,loseAttack:r=>loseHit=r,loseRedeem:r=>loseCredit=r,offline:v=>failRead=v,
  respawn(){hp=maximum;generation++;deadUntil=0;participants.clear();revision++}}
}
const strike=s=>s.attack(region,seed,slot,maximum,position())
test('공동 사냥에서 본인이 성공시킨 마지막 일격만 도감에 기록한다',async()=>{
 const x=fixture(),players=await Promise.all([0,1].map(x.open)),marks=[]
 for(let i=0;i<4;i++){
  const role=i%2,p=players[role].sync
  await p.refresh()
  assert.ok(await p.attack(region,seed,slot,maximum,position(),()=>marks.push(role)))
 }
 await players[0].sync.refresh()
 assert.deepEqual(marks,[1])
})
test('four authenticated account clients observe shared HP, private pending/CAS credit and respawn without local optimistic inventory',async()=>{
 const x=fixture(),players=await Promise.all([0,1,2,3].map(x.open))
 await Promise.all(players.map(p=>p.sync.refresh()))
 for(let role=0;role<4;role++){
  assert.ok(await strike(players[role].sync));await Promise.all(players.map(p=>p.sync.refresh()))
  for(const player of players)assert.equal(player.sync.entry(region,seed,slot,maximum).hp,maximum-3*(role+1))
 }
 for(const {profile} of players){assert.equal(profile.state.home.miles,157);assert.equal(profile.state.home.gear[0],1);assert.equal(profile.locked(),false)}
 assert.ok(x.pending.every(p=>!p.some(Boolean)))
 await Promise.all(players.map(p=>p.sync.refresh()));assert.ok(players.every(p=>p.profile.state.home.miles===157))
 assert.equal(players[0].sync.can(region,seed,slot,maximum),false)
 x.advance(50000);x.respawn();await players[0].sync.refresh()
 assert.equal(players[0].sync.entry(region,seed,slot,maximum).generation,1);assert.equal(players[0].sync.entry(region,seed,slot,maximum).hp,maximum)
})
test('lost attack reply reconciles through read without repeated damage; stale/offline state fails closed',async()=>{
 const x=fixture(),p=await x.open(0)
 await p.sync.refresh();x.loseAttack(0)
 assert.equal(await strike(p.sync),false);assert.equal(p.profile.locked(),false);assert.equal(p.profile.state.home.miles,130)
 assert.equal(p.sync.can(region,seed,slot,maximum),false)
 await p.sync.refresh();assert.equal(p.sync.entry(region,seed,slot,maximum).hp,9)
 assert.equal(x.calls.filter(([,op])=>op==='attack').length,1)
 x.offline(true);x.advance(13000);await p.sync.refresh()
 assert.equal(p.sync.can(region,seed,slot,maximum),false);assert.equal(await strike(p.sync),false)
 assert.equal(x.calls.filter(([,op])=>op==='attack').length,1)
})
test('lost redemption locks stale profile; fresh reconnect reads exactly one persisted award',async()=>{
 const x=fixture(),p=await x.open(0);await p.sync.refresh()
 for(let i=0;i<3;i++)assert.ok(await strike(p.sync))
 x.loseRedeem(0);assert.ok(await strike(p.sync));assert.equal(p.profile.locked(),true)
 assert.equal(x.records[0].state.home.miles,157);assert.equal(p.profile.state.home.miles,130)
 const resumed=await x.open(0);await resumed.sync.refresh()
 assert.equal(resumed.profile.state.home.miles,157);assert.equal(resumed.profile.locked(),false)
 assert.equal(x.calls.filter(([,op])=>op==='redeem').length,1)
})
test('overlay follows server damage/death/reappearance and contact submits only after hit frame, never across travel',async()=>{
 const x=fixture(),p=await x.open(0),model=new Group(),actor=new Group(),h=wildHealth(model,false,maximum)
 const point=position();actor.position.set(point.x,0,point.z);model.position.set(point.x,0,point.z)
 const overlay=huntOverlay(p.sync),queued=huntContact(p.sync,()=>{}),npc={name:'monster',fieldSlot:slot,index:7,x:point.x,z:point.z,model}
 assert.equal(overlay(region,seed,slot,model,h),false);assert.equal(model.visible,false)
 await p.sync.refresh();assert.equal(overlay(region,seed,slot,model,h),true);assert.equal(model.visible,true)
 queued.schedule(region,seed,actor,npc,'sword',1);queued.tick(region,seed,actor,'sword',1.1)
 assert.equal(x.calls.filter(([,op])=>op==='attack').length,0)
 queued.tick('home',0,actor,'sword',1.3);assert.equal(x.calls.filter(([,op])=>op==='attack').length,0)
 queued.schedule(region,seed,actor,npc,'sword',2);queued.tick(region,seed,actor,'sword',2.4)
 await new Promise(resolve=>setTimeout(resolve,20));assert.equal(x.calls.filter(([,op])=>op==='attack').length,1)
 overlay(region,seed,slot,model,h);assert.equal(h.hp,9)
 for(let i=0;i<3;i++)await strike(p.sync)
 overlay(region,seed,slot,model,h);assert.equal(h.hp,0);assert.equal(model.visible,false)
 x.advance(50000);x.respawn();await p.sync.refresh()
 overlay(region,seed,slot,model,h);assert.equal(h.hp,maximum);assert.equal(model.visible,true)
})

test('two clients racing a final hit receive only one accepted result and no spectator duplicate receipt',async()=>{
 const x=fixture(),players=await Promise.all([0,1,2,3].map(x.open))
 await Promise.all(players.map(p=>p.sync.refresh()))
 for(let i=0;i<3;i++)await strike(players[0].sync)
 await Promise.all(players.map(p=>p.sync.refresh()))
 const winners=await Promise.all([strike(players[1].sync),strike(players[2].sync)])
 assert.equal(winners.filter(Boolean).length,1)
 await Promise.all(players.map(p=>p.sync.refresh()))
 assert.equal(players[0].profile.state.home.miles,157)
 assert.equal(players[1].profile.state.home.miles+players[2].profile.state.home.miles,287)
 assert.equal(players[3].profile.state.home.miles,130)
 assert.ok(players.every(p=>p.sync.entry(region,seed,slot,maximum).hp===0))
})

test('distant observer reads bounded server result after a peer combat hint',async()=>{
 const x=fixture(),[attacker,observer]=await Promise.all([0,1].map(x.open))
 await Promise.all([attacker.sync.refresh(),observer.sync.refresh()])
 observer.sync.tick(region,true,false);await new Promise(resolve=>setImmediate(resolve))
 x.advance(1000);assert.ok(await strike(attacker.sync))
 const reads=()=>x.calls.filter(([role,op])=>role===1&&op==='read').length,before=reads()
 observer.sync.tick(region,true,false,true)
 assert.equal(observer.sync.entry(region,seed,slot,maximum).hp,maximum)
 for(let i=0;i<20;i++)observer.sync.tick(region,true,false,true)
 assert.equal(reads(),before)
 x.advance(1999);observer.sync.tick(region,true,false,true);assert.equal(reads(),before)
 x.advance(1);observer.sync.tick(region,true,false,true);await new Promise(resolve=>setImmediate(resolve))
 assert.equal(reads(),before+1);assert.equal(observer.sync.entry(region,seed,slot,maximum).hp,maximum-3)
 assert.equal(observer.profile.state.home.miles,130)
})

test('entering an expedition immediately refreshes instead of inheriting the 30-second home poll deadline',async()=>{
 const x=fixture(),p=await x.open(0),reads=()=>x.calls.filter(([role,op])=>role===0&&op==='read').length
 p.sync.tick('home',true,false);await new Promise(resolve=>setImmediate(resolve));assert.equal(reads(),1)
 x.advance(1000);p.sync.tick(region,true,false);await new Promise(resolve=>setImmediate(resolve));assert.equal(reads(),2)
 for(let i=0;i<30;i++)p.sync.tick(region,true,false)
 assert.equal(reads(),2)
})
