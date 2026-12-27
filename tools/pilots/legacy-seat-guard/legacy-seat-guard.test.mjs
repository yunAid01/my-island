import test from 'node:test'
import assert from 'node:assert/strict'
import {createLegacySeatGuard} from './legacy-seat-guard.mjs'
const fakeKey='ab'.repeat(32),credentialContext='synthetic owner/guest versions only'
function fixture(){
 let time=10000;const rows=new Map()
 const rpc=async p=>{
  const m=rows.get(p.p_seat)
  if(p.p_operation==='claim'){
   if(m&&m.until>time)return {ok:false}
   const generation=(m?.generation??0)+1;rows.set(p.p_seat,{session:p.p_session,generation,until:time+45000});return {ok:true,generation}
  }
  if(!m||m.session!==p.p_session||m.generation!==p.p_generation||m.until<=time)return {ok:false}
  if(p.p_operation==='release')m.session=null
  if(p.p_operation==='renew')m.until=time+45000
  return {ok:true,generation:m.generation}
 }
 const guard=createLegacySeatGuard({scope:'preview',key:fakeKey,credentialContext,rpc,now:()=>time})
 return {guard,advance:ms=>{time+=ms},rows}
}
test('four independently authorized legacy seat claims; duplicate across sessions denied without data writes',async()=>{
 const {guard}=fixture(),first=await Promise.all([guard.claim(0),guard.claim(0)])
 assert.deepEqual(first.map(r=>r.status).sort(),[200,409]);const winner=first.find(r=>r.ok)
 assert.equal((await guard.operation('Bearer '+winner.token,'check')).role,0)
 for(const r of [1,2,3])assert.equal((await guard.claim(r)).ok,true)
 for(const r of [-1,4,'0',null])assert.equal((await guard.claim(r)).status,401)
})
test('renew, lost client expiry, release tombstone and generation fencing stop stale credentials',async()=>{
 const {guard,advance}=fixture(),a=await guard.claim(2),header='Bearer '+a.token
 advance(20000);assert.ok((await guard.operation(header,'renew')).ok)
 advance(30000);assert.equal((await guard.claim(2)).status,409)
 assert.ok((await guard.operation(header,'release')).ok);assert.equal((await guard.operation(header,'check')).status,409)
 assert.equal((await guard.claim(2)).status,409);advance(15001)
 const b=await guard.claim(2);assert.equal(b.generation,a.generation+1)
 for(const op of ['renew','release','check'])assert.equal((await guard.operation(header,op)).status,409)
 assert.equal((await guard.operation('Bearer '+b.token,'check')).ok,true)
 advance(45001);const c=await guard.claim(2);assert.ok(c.ok);assert.equal((await guard.operation('Bearer '+b.token,'check')).status,409)
})
test('forged legacy bearer, production scope and unavailable storage cannot authorize admission',async()=>{
 const {guard}=fixture(),valid=await guard.claim(3)
 assert.equal((await guard.operation('Bearer '+valid.token.replace('l1.3.','l1.0.'),'check')).status,401)
 assert.equal((await guard.operation('Bearer 3.1234567890123.fake','check')).status,401)
 assert.throws(()=>createLegacySeatGuard({scope:'production',key:fakeKey,credentialContext,rpc:()=>{throw Error()}}))
 const offline=createLegacySeatGuard({scope:'preview',key:fakeKey,credentialContext,rpc:()=>{throw Error()}})
 assert.equal((await offline.claim(0)).status,503)
})
