import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {Group} from 'three'
import {huntHandler} from '../../api/hunt.js'
import {huntCatalog,huntTransaction} from '../../server/hunt-preview.js'
import {issueProfile} from '../../server/profile-token.js'
import {issueVisitor} from '../../server/guest-ticket.js'
import {pack,unpack} from '../../server/village-rows.js'
import {validProfile} from '../../server/profile-state.js'
import {huntSync} from '../../src/render/monsters/hunt-sync.ts'
import {huntOverlay} from '../../src/render/monsters/hunt-overlay.ts'
import {wildHealth} from '../../src/render/wildlife/wild-health.ts'
import {openProfile} from '../../src/render/online/profile.ts'
import {settlement} from '../../src/world/land/settlement.ts'

const key=randomBytes(32).toString('hex')
Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_HUNT_PREVIEW:'1',ISLAND_SAVE_PREVIEW_KEY:key,ISLAND_SAVE_KEY:randomBytes(32).toString('hex'),ISLAND_PASS:'synthetic-api-hunt-only',ISLAND_GUEST_PASS:'synthetic-guest-hunt-only'})
const target=huntCatalog.find(m=>m.hp===12),{region,slot}=target,position={x:target.x,z:target.z,yaw:0}
const command=(sequence,generation=0)=>({op:'attack',region,slot,sequence,generation})
const tokens=[issueProfile('0'),issueProfile('1'),issueVisitor('2'),issueVisitor('3')]
function fixture(){
 let now=Date.now(),revision=0,cooldown=[0,0,0,0],loseReply=-1,conflicts=0
 const monsters=huntCatalog.map(m=>({region:m.region,slot:m.slot,maxHp:m.hp,hp:m.hp,generation:0,deadUntil:0}))
 const pending=Array.from({length:4},()=>[0,0,0,0]),sequence=[0,0,0,0],last=[],contributors=new Set()
 const state=role=>{
  const home=settlement(null);home.gear[1]=1;home.forged=['sword']
  // A pre-existing pre-route-version save is valid; client flush upgrades spot.
  return {version:1,role,home,fish:{},gifts:[],tool:'sword',spot:{zone:region,seed:0,...position}}
 }
 const rows=[0,1].map(i=>({revision:1,state:pack(i,{owner:{revision:1,state:state(i)},visitor:{revision:1,state:state(i)},letters:[],farm:null},1)}))
 const archive=role=>unpack(role%2,rows[role%2])
 const record=(data,role)=>role<2?data.owner:data.visitor
 const snapshot=role=>structuredClone({now,revision,availableAt:now-1,sequence:sequence[role],pending:pending[role],monsters,profile_revision:rows[role%2].revision,profile_state:rows[role%2].state})
 // The only faked boundary is storage RPC. Simulate the documented migration
 // 008 CAS/receipt contract; this is not a SQL execution test.
 async function rpc(k,role,c){
  assert.equal(k,key)
  const row=rows[role%2]
  if(c.op==='read')return snapshot(role)
  if(c.expected_profile_revision!==row.revision){conflicts++;return {conflict:true}}
  if(c.op==='redeem'){
   if(JSON.stringify(c.expected_pending)!==JSON.stringify(pending[role]))return {conflict:true}
   assert.ok(pending[role].some(Boolean))
   const data=unpack(role%2,{revision:row.revision+1,state:c.new_profile_state})
   const old=archive(role),mine=record(data,role),prior=record(old,role)
   assert.equal(mine.revision,prior.revision+1)
   assert.equal(mine.state.home.miles,prior.state.home.miles+pending[role][0])
   assert.deepEqual(record(data,role<2?role+2:role-2),record(old,role<2?role+2:role-2))
   assert.ok(validProfile(mine.state,role%2))
   row.state=structuredClone(c.new_profile_state);row.revision++;pending[role]=[0,0,0,0];revision++
   return {ok:true,profile_revision:row.revision}
  }
  assert.equal(c.op,'attack');assert.equal(c.power,3);assert.equal(c.bonus,false)
  const m=monsters.find(v=>v.region===c.region&&v.slot===c.slot),id=JSON.stringify([c.region,c.slot,c.generation,c.sequence])
  if(c.sequence===sequence[role]&&last[role]===id)return {ok:true,replayed:true}
  if(c.sequence!==sequence[role]+1)return {error:'sequence'}
  if(now-cooldown[role]<780)return {error:'cooldown'}
  if(!m.hp||m.generation!==c.generation)return {error:'generation'}
  m.hp=Math.max(0,m.hp-c.power);contributors.add(role);sequence[role]++;last[role]=id;cooldown[role]=now;revision++
  if(!m.hp){m.deadUntil=now+50000;for(const r of contributors)pending[r]=[27,1,0,0]}
  return {ok:true}
 }
 const handler=huntHandler((k,player,c)=>huntTransaction(k,player,c,rpc))
 async function request(role,c,token=tokens[role]){
  const res={status(code){this.code=code;return this},end(body){this.body=body;return this},setHeader(){}}
  await handler({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:c},res)
  return {status:res.code,data:res.body?JSON.parse(res.body):undefined}
 }
 async function open(role){
  const memory=new Map()
  const profile=await openProfile(role%2,async body=>{
   const data=archive(role),mine=record(data,role),row=rows[role%2]
   if(body.op==='load')return structuredClone(mine)
   if(body.revision!==mine.revision)return {conflict:true,revision:mine.revision}
   assert.ok(validProfile(body.state,role%2));mine.state=structuredClone(body.state);mine.revision++
   row.state=pack(role%2,data,row.revision+1);row.revision++
   return {revision:mine.revision}
  },{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},()=>{})
  const sync=huntSync(profile,async c=>{
   const r=await request(role,c)
   if(c.op==='redeem'&&loseReply===role){loseReply=-1;throw Error('lost committed reply')}
   if([409,423].includes(r.status))return undefined
   assert.equal(r.status,200);return r.data
  },()=>{},()=>now)
  const model=new Group(),health=wildHealth(model,false,target.hp),overlay=huntOverlay(sync)
  return {profile,sync,model,health,draw:()=>overlay(region,0,slot,model,health)}
 }
 return {request,open,rows,archive,pending,advance:n=>now+=n,conflicts:()=>conflicts,lose:r=>loseReply=r}
}
const hit=p=>p.sync.attack(region,0,slot,target.hp,position)
test('signed four-seat preview API, physical archive CAS, client HP overlay, private rewards and reconnect',async()=>{
 const f=fixture(),peers=await Promise.all([0,1,2,3].map(f.open))
 for(const p of peers){assert.equal(p.draw(),false);assert.equal(p.model.visible,false)}
 await Promise.all(peers.map(p=>p.sync.refresh()))
 for(const p of peers){assert.ok(p.draw());assert.equal(p.model.visible,true)}
 assert.equal((await f.request(0,{...command(1),power:99})).status,400)
 assert.equal((await f.request(0,command(1),'forged')).status,401)
 for(let i=0;i<3;i++){
  assert.ok(await hit(peers[i]));await Promise.all(peers.map(p=>p.sync.refresh()))
  for(const p of peers){p.draw();assert.equal(p.health.hp,12-(i+1)*3)}
 }
 // A previous contributor and new spectator race a final hit. Only one
 // committed hit wins, and the other cannot mint a duplicate receipt.
 f.advance(800)
 const result=await Promise.all([hit(peers[0]),hit(peers[3])]);assert.equal(result.filter(Boolean).length,1)
 await Promise.all(peers.map(p=>p.sync.refresh()))
 for(const p of peers){p.draw();assert.equal(p.health.hp,0);assert.equal(p.model.visible,false)}
 for(const i of [0,1,2])assert.equal(peers[i].profile.state.home.miles,157)
 assert.equal(peers[3].profile.state.home.miles,result[1]?157:130)
 const before=structuredClone(f.rows),winner=result[0]?0:3
 const replay=await f.request(winner,command(winner===0?2:1));assert.equal(replay.status,200);assert.equal(replay.data.replayed,true)
 assert.deepEqual(f.rows,before);assert.ok(f.pending.every(p=>!p.some(Boolean)))
 const resumed=await f.open(winner);await resumed.sync.refresh();resumed.draw()
 assert.equal(resumed.model.visible,false);assert.equal(resumed.profile.state.home.miles,157)
 // The real archive server returns only the caller's private pending vector.
 assert.equal(Object.hasOwn(replay.data,'profile_state'),false)
})

test('same physical row redemption contention and a lost committed response cannot duplicate rewards',async()=>{
 const f=fixture(),peers=await Promise.all([0,1,2,3].map(f.open))
 await Promise.all(peers.map(p=>p.sync.refresh()))
 for(let i=0;i<3;i++){assert.ok(await hit(peers[i]));await Promise.all(peers.map(p=>p.sync.refresh()))}
 assert.ok(await hit(peers[3]))
 f.lose(2)
 await Promise.all(peers.slice(0,3).map(p=>p.sync.refresh()))
 assert.ok(f.conflicts()>0,'overlapping logical redemptions conflict on physical row, then retry')
 assert.equal(peers[2].profile.locked(),true)
 for(const role of [0,1,2,3]){
  const data=f.archive(role),saved=role<2?data.owner:data.visitor
  assert.equal(saved.state.home.miles,157);assert.equal(saved.state.home.gear[0],1)
 }
 const before=structuredClone(f.rows),resumed=await f.open(2);await resumed.sync.refresh()
 assert.equal(resumed.profile.locked(),false);assert.equal(resumed.profile.state.home.miles,157)
 assert.deepEqual(f.rows,before);assert.ok(f.pending.every(p=>!p.some(Boolean)))
})
