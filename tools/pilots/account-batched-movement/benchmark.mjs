import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {batchedMovement} from '../../../src/app/network/account-batched-movement.ts'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {walk} from '../../../server/account-movement/ground.mjs'
const f=await passwordFixture(process.argv[2],{checkpointPilot:true})
let now=Date.now(),ticket
const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
const cfg={verify:f.verify,rpc:f.checkpointRpc,clock,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
 env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1'}}
const authority=()=>accountCheckpointAuthority(cfg)
const delta=(base)=>Object.fromEntries(Object.entries(f.stats).map(([k,v])=>[k,v-base[k]]))
const moving=i=>i<120||i>=140&&(i-140)%16<8
const direction=i=>Math.floor(i/6)%2===0?[1,0]:[0,1]
try{
 const {login,password}=f.credentials[1],entry=await f.adapter.login({op:'account-login',worldId:'dkrc',loginId:login,password},'127.0.0.1')
 assert.equal(entry.status,200);ticket=entry.data
 const h='Bearer '+ticket.token,a=f.verify(h,clock())
 assert.equal((await f.load(a)).status,200)
 assert.equal((await authority().handle(h,{op:'start'})).status,200)
 const read=()=>authority().handle(h,{op:'read'}),send=c=>authority().handle(h,c)
 let p=(await read()).data,commands=0,base={...f.stats}
 for(let i=0;i<220;i+=4){
  tick(1000);if(!moving(i))continue
  const [dx,dz]=direction(i),r=await send({op:'move',sequence:p.nextSequence,dx,dz});assert.equal(r.status,200)
  commands++;p=r.data
 }
 const baseline={commands,...delta(base)}
 commands=0
 const client=await batchedMovement({read,send:async c=>{commands++;return send(c)}},(p,dx,dz,ms)=>walk(p,dx,dz,ms))
 base={...f.stats}
 for(let i=0;i<220;i++){
  tick(250);const [dx,dz]=moving(i)?direction(i):[0,0]
  if(client.sample(dx,dz).kind==='flush')assert.equal((await client.flush()).kind,'confirmed')
 }
 await client.flush()
 const batch={commands,...delta(base)}
 assert.equal(baseline.commands,40);assert.equal(batch.commands,15)
 assert.equal(baseline.calls,80);assert.equal(batch.calls,30)
 assert.equal(baseline.writes,40);assert.equal(batch.writes,15)
 console.log(JSON.stringify({workload:{seconds:55,movingSeconds:40,turnSampleMs:1500},baseline,batch}))
}finally{
 if(ticket)await f.adapter.session({op:'account-release'},'Bearer '+ticket.token).catch(()=>{})
 await f.close()
}
