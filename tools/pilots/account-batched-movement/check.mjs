import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountFarmPilot} from '../../../server/account-farm/adapter.mjs'
import {batchedMovement} from '../../../src/app/network/account-batched-movement.ts'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {pass,walk} from '../../../server/account-movement/ground.mjs'
import {bufferedRoute} from '../../../src/world/land/footpath.ts'
import {plotCenters} from '../../../src/world/farming/fields.ts'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,farmPilot:true})
let now=Date.now(),ticket
const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
const cfg={verify:f.verify,rpc:f.checkpointRpc,clock,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
 env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_FARM_PILOT:'1'}}
const authority=()=>accountCheckpointAuthority(cfg),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
try{
 const {login,password}=f.credentials[1],entry=await f.adapter.login({op:'account-login',worldId:'dkrc',loginId:login,password},'127.0.0.1')
 assert.equal(entry.status,200);ticket=entry.data
 const h='Bearer '+ticket.token,a=f.verify(h,clock())
 assert.equal((await authority().handle(h,{op:'start'})).status,200)
 const read=()=>authority().handle(h,{op:'read'}),send=c=>authority().handle(h,c)
 const c1={op:'batch',sequence:1,steps:[[127,0],[0,127],[127,0],[0,127]]}
 const c2={op:'batch',sequence:1,steps:[[0,-127],[127,0],[0,-127],[127,0]]}
 assert.equal((await send(c1)).status,429)
 assert.equal((await send({...c1,elapsed:1000})).status,400)
 assert.equal((await send({...c1,steps:Array(13).fill([1,1])})).status,400)
 const disabled=accountCheckpointAuthority({...cfg,env:{...cfg.env,ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'0'}})
 assert.equal((await disabled.handle(h,c1)).status,400)
 tick(1000)
 const replies=await Promise.all([send(c1),send(c2)])
 assert.deepEqual(replies.map(r=>r.status).sort(),[200,409])
 const winner=replies[0].status===200?c1:c2,rev=(await read()).data.checkpointRevision
 assert.equal((await send(winner)).data.replayed,true)
 assert.equal((await read()).data.checkpointRevision,rev)
 let drop=false,wire=[]
 const port={read,send:async c=>{wire.push(JSON.stringify(c));const r=await send(c)
  if(drop&&r.status===200){drop=false;throw Error('lost ACK')}return r}}
 const createClient=()=>batchedMovement(port,(p,dx,dz,ms)=>walk(p,dx,dz,ms))
 let client=await createClient()
 const [x,z]=plotCenters[0],goal={x,z:z+1.34}
 async function guide(){
  let p=client.predicted(),route=bufferedRoute(p,goal,(x,z)=>pass('home',x,z))
  assert.ok(route.length)
  for(let i=0;i<300;i++){
   while(route.length&&dist(p,route[0])<.07)route.shift()
   if(!route.length){
    if(client.queued()){assert.equal((await client.flushForAction()).kind,'confirmed')}
    return
   }
   const q=route[0],d=Math.max(1.4,dist(p,q));tick(250)
   const result=client.sample((q.x-p.x)/d,(q.z-p.z)/d)
   assert.ok(['predicted','flush'].includes(result.kind))
   if(result.kind==='flush')assert.equal((await client.flush()).kind,'confirmed')
   p=client.predicted()
  }
  throw Error('Unable to approach with batches')
 }
 const farm=accountFarmPilot({...cfg,position:(actor,t)=>authority().position(actor,t)})
 const cmd={op:'dig',index:0,revision:0}
 assert.equal((await farm(h,cmd)).status,409)
 await guide()
 // A stationary explicit-action flush, not an idle timer, lost ACK.
 tick(250);drop=true
 assert.equal((await client.flushForAction()).kind,'retry')
 assert.equal(client.authority(),null)
 assert.equal((await client.flushForAction()).kind,'confirmed')
 assert.equal(wire.at(-1),wire.at(-2))
 assert.ok(dist(client.authority(),goal)<.07)
 const proof=await authority().position(a,clock())
 assert.ok(proof)
 // Simulate other instance changing checkpoint after the farm validated
 // position, but before account farm's existing movement_action CAS.
 let inject=true,fenced=0
 const racingFarm=accountFarmPilot({...cfg,position:(actor,t)=>authority().position(actor,t),rpc:async(name,args)=>{
  if(name==='movement_action'&&inject){
   inject=false;tick(1000)
   const {data:p}=await read();assert.equal((await send({op:'batch',sequence:p.nextSequence,steps:Array(4).fill([0,127])})).status,200)
  }
  const reply=await f.checkpointRpc(name,args)
  if(name==='movement_action'&&reply.conflict)fenced++
  return reply
 }})
 assert.equal((await racingFarm(h,cmd)).status,409);assert.equal(fenced,1)
 assert.equal((await farm(h,{op:'read'})).data.revision,0)
 // Cold reload reads actual canonical foot, then another real approach.
 client=await createClient();await guide()
 assert.equal((await farm(h,cmd)).status,200)
 assert.equal((await farm(h,{op:'read'})).data.revision,1)
 const start=f.stats.calls
 for(let i=0;i<40;i++){tick(250);assert.equal(client.sample(0,0).kind,'idle')}
 assert.equal((await client.flush()).kind,'idle');assert.equal(f.stats.calls,start)
 console.log('PASS real PGlite fresh instances, 3s batch/turns, exact dropped ACK retry, stale farm commit fence, 10s idle zero RPC')
 console.log('Checkpoint fixture JSON bytes/calls/writes',JSON.stringify(f.stats),'client wire commands',wire.length)
}finally{
 if(ticket)await f.adapter.session({op:'account-release'},'Bearer '+ticket.token).catch(()=>{})
 await f.close()
}
