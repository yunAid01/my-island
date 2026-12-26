import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {budgetedPose,poseStartsAction} from '../../src/world/pose-budget.ts'
import {measure,checkRates,phases,pose,stepMs,phaseMs} from './world-load-metrics.mjs'
import {membership,worlds} from './account-admission/catalog.mjs'
import {issueSyntheticSession,verifySyntheticSession} from './account-admission/session.mjs'
import {syntheticPresence,presencePoseMs,presenceLeaseMs} from './account-admission/presence.mjs'

// EXPLICIT SIMULATION: the fifth seat uses the standalone signed presence
// adapter, not the live game socket. Its scheduling is the existing production
// pose budget function; the room fanout count is modeled (no real network).
function simulate(allMemberships){
 let now=10_000
 const key=randomBytes(32),room=syntheticPresence({verify:h=>verifySyntheticSession(key,h,now)},{clock:()=>now}),clients=[],events=[]
 const header=(id,account)=>'Bearer '+issueSyntheticSession(key,membership(id,account),now)
 for(const [group,[id,w]] of Object.entries(worlds).entries())for(const [role,account] of w.members.entries()){
  // With one globally active world per account, place the two repeated
  // members in the largest group (worst concentration). No identity is reused.
  if(!allMemberships&&group>0&&role<2)continue
  const h=header(id,account)
  assert.ok(room.claim(h))
  clients.push({h,id,group,account,role,serial:0,last:'',lastAction:'',sent:0,latest:null,renewAt:now+12_000})
 }
 const occupancy=Object.values(worlds).map((_,group)=>clients.filter(c=>c.group===group).length)
 assert.deepEqual(occupancy,allMemberships?[5,4,4,2]:[5,2,2,0]);assert.equal(clients.length,allMemberships?15:9)
 assert.equal(new Set(clients.map(c=>c.account)).size,9)
 function visible(){
  for(const c of clients){
   const view=room.snapshot(c.h)
   assert.equal(view.worldId,c.id);assert.equal(view.role,c.role)
   assert.equal(view.capacity,worlds[c.id].members.length)
   assert.deepEqual(view.peers.map(p=>p.role),clients.filter(p=>p.group===c.group&&p.role!==c.role).map(p=>p.role))
   assert.ok(view.peers.every(p=>p.body.x>=c.group*30&&p.body.x<c.group*30+20))
   assert.ok(view.peers.every(p=>!Object.hasOwn(p,'accountId')&&!Object.hasOwn(p,'nonce')))
  }
 }
 function update(c,phase,elapsed){
  if(now>=c.renewAt){assert.ok(room.renew(c.h));events.push({at:now,kind:'renew'});c.renewAt+=12_000}
  const p=pose(c.role,c.group,phase,elapsed),start=poseStartsAction(p,c.latest,false)
  c.latest=p
  const next=budgetedPose(p,0,c.last,c.lastAction,now-c.sent,start,false,true,()=>room.snapshot(c.h).peers.map(q=>({...q.body,role:q.role})))
  if(!next)return
  c.last=next.value;c.lastAction=next.action;c.sent=now
  const {role,...raw}=p,body=JSON.parse(JSON.stringify(raw)),packet={body,serial:++c.serial}
  assert.ok(room.publish(c.h,packet),'valid synthetic public pose')
  // Approximate comparable JSON frame length, not a real WS payload. A
  // protected transport will need an independently measured envelope.
  const equivalent={topic:'realtime:synthetic-'+c.id,event:'broadcast',payload:{type:'broadcast',event:'pose',payload:{...body,role,session:'00000000-0000-4000-8000-000000000000',revision:0,serial:packet.serial}},ref:String(c.serial),join_ref:'1'}
  events.push({at:now,kind:'pose',bytes:Buffer.byteLength(JSON.stringify(equivalent)),recipients:occupancy[c.group]-1})
 }
 function tick(phase,elapsed){
  for(const c of clients)update(c,phase,elapsed)
  now+=stepMs
 }
 for(let t=0;t<6000;t+=stepMs)tick('idle',t)
 visible()
 const rates={}
 for(const phase of phases){
  for(let t=0;t<6000;t+=stepMs)tick(phase,t)
  const since=now
  for(let t=0;t<phaseMs;t+=stepMs)tick(phase,t)
  visible();rates[phase]=measure(events,since)
 }
 checkRates(rates,occupancy)
 console.log(allMemberships?'PILOT15':'PILOT9',JSON.stringify({sessions:clients.length,uniqueAccounts:9,occupancy,rates}))
 // Fifth seat's public fish/combat animation and other worlds' matching owner
 // identities do not overwrite each other. Reconnect uses explicit generation.
 const fifth=clients.find(c=>c.group===0&&c.role===4),first=clients[0],old=fifth.h
 assert.equal(room.snapshot(first.h).peers.find(p=>p.role===4).generation,1)
 assert.equal(room.claim(header(fifth.id,fifth.account)),null)
 assert.ok(room.release(fifth.h));assert.equal(room.snapshot(first.h).peers.length,3)
 fifth.h=header(fifth.id,fifth.account);assert.equal(room.claim(fifth.h).generation,2)
 fifth.serial=0;fifth.last='';fifth.lastAction='';fifth.latest=null;fifth.sent=0;fifth.renewAt=now+12_000
 update(fifth,'actions',0)
 assert.equal(room.snapshot(first.h).peers.find(p=>p.role===4).body.action,'sword')
 assert.equal(room.publish(old,{serial:999,body:{zone:'home',seed:0,x:100,y:0,z:5,yaw:0,wave:false,action:'',age:0}}),false)
 visible()
 now+=presencePoseMs+1
 assert.equal(room.snapshot(first.h).peers.length,0,'stale packets expire before lease')
 now+=presenceLeaseMs
 assert.equal(room.snapshot(first.h),null)
}
test('15 membership sessions across four worlds, nine unique accounts: schedule, visibility and reconnect',()=>simulate(true))
test('nine simultaneously active accounts with one world each: concentrated 5/2/2/0',()=>simulate(false))

test('strict server action pacing needs retry after a 60ms immediate client action',()=>{
 let now=10_000
 const key=randomBytes(32),room=syntheticPresence({verify:h=>verifySyntheticSession(key,h,now)},{clock:()=>now})
 const h='Bearer '+issueSyntheticSession(key,membership('dkrc','jiwon'),now)
 assert.ok(room.claim(h))
 const initial=pose(0,0,'idle',0),pending=pose(0,0,'actions',0)
 const wire=({role,...body})=>JSON.parse(JSON.stringify(body))
 const initialSend=budgetedPose(initial,0,'','',0,false,false,true,()=>[])
 assert.ok(room.publish(h,{serial:1,body:wire(initial)}))
 now+=60
 assert.ok(poseStartsAction(pending,initial,false))
 assert.ok(budgetedPose(pending,0,initialSend.value,initialSend.action,60,true,false,true,()=>[]))
 assert.equal(room.publish(h,{serial:2,body:wire(pending)}),false,'strict 90ms server rejects immediate start')
 now+=60
 // Leave the last *accepted* fingerprint untouched, then retry. This is a
 // future transport contract, not implemented by the production WS client.
 assert.ok(budgetedPose(pending,0,initialSend.value,initialSend.action,120,false,false,true,()=>[]))
 assert.ok(room.publish(h,{serial:2,body:wire(pending)}))
})
