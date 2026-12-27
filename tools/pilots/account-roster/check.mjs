import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountRosterPilot} from '../../../server/account-roster/projection.mjs'
import {accountPresentationRoster} from '../../../src/world/residents/club/account-presentation-roster.ts'
import {worldHousePlan,worldResidentVisible} from '../../../src/world/residents/club/world-roster.ts'
const f=await passwordFixture(process.argv[2],{rosterPilot:true})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_ROSTER_PILOT:'1'}
const read=accountRosterPilot({verify:f.verify,rpc:f.rosterRpc,env})
const live=new Set()
async function login(index,worldId){
 const {login,password}=f.credentials[index]
 const r=await f.adapter.login({op:'account-login',loginId:login,password,worldId},'127.0.0.1')
 assert.equal(r.status,200);const h='Bearer '+r.data.token;live.add(h)
 return {h,a:f.verify(h)}
}
async function release(h){assert.equal((await f.adapter.session({op:'account-release'},h)).status,200);live.delete(h)}
const snapshot=async p=>{const r=await read(p.h,{op:'read'});assert.equal(r.status,200);return r.data}
function present(s){return accountPresentationRoster(s,{worldId:s.worldId,capacity:s.capacity,role:s.role,generation:s.generation,until:s.until},Date.now())}
try{
 const a=await login(1,'dkrc'),b=await login(4,'dkrc'),c=await login(7,'healing')
 const first=await snapshot(a),other=await snapshot(b),foreign=await snapshot(c)
 assert.deepEqual(first.active.map(p=>p.role),[1,4])
 assert.deepEqual(other.active,first.active)
 assert.deepEqual(foreign.active.map(p=>p.role),[2])
 for(const p of [a,b,c])assert.ok(!JSON.stringify(first).includes(p.a.accountId)&&!JSON.stringify(first).includes(p.a.nonce))
 assert.deepEqual(Object.keys(first).sort(),['active','capacity','generation','role','until','worldId'])
 const local=present(first);assert.ok(local)
 assert.equal(worldResidentVisible('seoyeon',local.roster),false)
 assert.equal(worldResidentVisible('taeyoung',local.roster),true)
 assert.deepEqual(worldHousePlan(local.roster).map(p=>p.admissionRole),[0,1,4,3,2])
 assert.equal((await read(a.h,{op:'read',worldId:'healing'})).status,400)
 assert.equal((await read('forged',{op:'read'})).status,401)
 await release(b.h)
 const left=await snapshot(a);assert.deepEqual(left.active.map(p=>p.role),[1])
 assert.equal(worldResidentVisible('seoyeon',present(left).roster),true)
 assert.equal((await read(b.h,{op:'read'})).status,403)
 const b2=await login(4,'dkrc'),joined=await snapshot(a)
 assert.deepEqual(joined.active.map(p=>p.role),[1,4]);assert.ok(joined.active.find(p=>p.role===4).generation>b.a.generation)
 assert.equal((await read(b.h,{op:'read'})).status,403)
 const stale=accountPresentationRoster(first,{...first,until:first.until},first.until+1)
 assert.equal(stale,null)
 await release(a.h);await release(b2.h);await release(c.h)
 const counts=await f.counts();assert.equal(counts.leases,0)
 console.log('PASS same-world seat-only lease snapshot, latest generation, logout/rejoin, foreign/forged/stale denial, resident visibility and lot mapping')
}finally{for(const h of live)await release(h);await f.close()}
