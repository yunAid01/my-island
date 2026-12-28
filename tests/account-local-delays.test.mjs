import test from 'node:test'
import assert from 'node:assert/strict'
import {accountPeerReader} from '../src/app/network/account-peer-reader.mjs'
import {startupLease} from '../src/app/session/account-main-port.ts'
import {hintBudget} from '../src/app/network/account-hint-budget.ts'

const seat={worldId:'boksul',role:0,generation:2}
const ticket={...seat,token:'aw1.fake.'+'a'.repeat(43),expires:150000,gameReady:false}
const body={zone:'home',seed:0,x:1,y:1,z:0,yaw:0,wave:false,action:'',age:0}
const peer={role:1,generation:1,serial:4,body}

function fixture(steps,reads=2){
 let now=10000,lease={...seat,capacity:2,until:now+45000},calls=0
 const budget=hintBudget({reads,grants:2,renewals:1,received:4,reconnects:1,messages:1})
 const reserve=()=>budget.spend('reads')
 const reader=accountPeerReader(ticket,{clock:()=>now,lease:()=>lease,send:async()=>{
  const {status=200,lag=0,patch,change}=steps[calls++]
  const v={...lease,until:now+2000,peers:[peer],...patch}
  now+=lag
  if(change)lease={...lease,...change}
  return Response.json(v,{status})
 }})
 return {reader,reserve,used:budget.used,calls:()=>calls}
}
test('a delayed valid position is discarded and can prompt one separately budgeted fresh read',async()=>{
 const f=fixture([{lag:2150},{patch:{peers:[{...peer,serial:6}]}}])
 assert.ok(f.reserve())
 const view=await f.reader.read(f.reserve)
 assert.equal(view?.peers[0].serial,6)
 assert.equal(f.reader.current().until,14150)
 assert.equal(f.calls(),2);assert.equal(f.used().reads,2)
})
test('no extra read by default or after denied, invalid, cross-world, stale generation, expired lease or exhausted budget',async()=>{
 for(const step of [{status:403},{status:409},{status:429},{status:503},{patch:{role:1}},{patch:{worldId:'healing'}},
  {patch:{peers:[{...peer,serial:0}]}},{change:{generation:3}},{lag:45001}]){
  const f=fixture([{lag:2150,...step}])
  assert.ok(f.reserve())
  assert.equal(await f.reader.read(f.reserve),null)
  assert.equal(f.reader.current(),null);assert.equal(f.calls(),1);assert.equal(f.used().reads,1)
 }
 for(const cap of [1,2]){
  const f=fixture([{lag:2100}],cap)
  assert.ok(f.reserve());assert.equal(await f.reader.read(cap===1?f.reserve:undefined),null)
  assert.equal(f.calls(),1)
 }
 const twice=fixture([{lag:2001},{lag:2100}],4)
 assert.ok(twice.reserve());assert.equal(await twice.reader.read(twice.reserve),null)
 assert.equal(twice.calls(),2);assert.equal(twice.reader.current(),null)
})
test('no successful boot when renewal keeps the previous deadline, closes the session or crosses 45s without a new grant',async()=>{
 for(const mode of ['unchanged','closed','expired','denied']){
  let now=20000,until=45000,active=true,requests=0
  const check=startupLease(()=>until,()=>active,async()=>{
   requests++
   if(mode==='closed'){until=60000;active=false}
   if(mode==='expired')now=45001
   if(mode==='denied')throw Error('Lease refused')
  },()=>now)
  await assert.rejects(check())
  assert.equal(requests,1)
 }
})
