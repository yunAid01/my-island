import assert from 'node:assert/strict'
import test from 'node:test'
import {batchedMovement} from '../src/app/network/account-batched-movement.ts'
import {applyBatch,batchKey,batchOK} from '../server/account-movement/batch-state.mjs'
import {initial,validState} from '../server/account-movement/checkpoint-state.mjs'
import {walk,pass,dockSpawn} from '../server/account-movement/ground.mjs'
const actor={role:4},epoch=1_000_000
const predict=(p,dx,dz,ms)=>walk(p,dx,dz,ms)
function local(){
 let now=epoch,state=initial(actor,now),rev=1,calls=[],drop=false
 const view=()=>({status:200,data:{...state.p,mode:'field',trip:null,nextSequence:state.sequence+1,checkpointRevision:rev}})
 return {tick:n=>{now+=n},drop:()=>{drop=true},calls,
  port:{read:async()=>view(),send:async c=>{
   calls.push(JSON.stringify(c))
   if(c.sequence===state.sequence&&batchKey(c)===state.last)return view()
   if(c.sequence!==state.sequence+1)return {status:409}
   const next=applyBatch(state,c,now)
   if(!next)return {status:429}
   state=next;rev++
   if(drop){drop=false;throw Error('lost ACK')}
   return view()
  }}}
}
test('fixed slots reject elapsed, sparse or oversized batches and do not bank idle time',()=>{
 const s=initial(actor,epoch),c={op:'batch',sequence:1,steps:Array.from({length:12},()=>[127,127])}
 assert.ok(batchOK(c));assert.ok(batchKey(c).length<150)
 for(const bad of [{...c,elapsed:3000},{...c,x:0},{...c,steps:Array(13).fill([1,1])},{...c,steps:Array(12)},{...c,steps:[[128,0]]}])assert.equal(batchOK(bad),false)
 assert.equal(applyBatch(s,c,epoch+2999),null)
 const next=applyBatch(s,c,epoch+100000);assert.ok(validState(next,actor))
 assert.ok(Math.hypot(next.p.x-s.p.x,next.p.z-s.p.z)<=16.80001)
 assert.equal(applyBatch(next,{op:'batch',sequence:2,steps:[[1,0]]},epoch+100001),null)
 let sea={...s,p:dockSpawn('home',4)}
 for(let i=0;i<9;i++){sea=applyBatch(sea,{...c,sequence:i+1},sea.at+3000);assert.ok(pass(sea.p.region,sea.p.x,sea.p.z))}
 assert.ok(Math.abs(sea.p.x)<5&&sea.p.z<143)
})
test('coalescer keeps visual prediction separate, exact ACK retry and action flush gate',async()=>{
 const f=local(),m=await batchedMovement(f.port,predict),start=m.authority()
 assert.equal(m.sample(0,0).kind,'idle');assert.equal((await m.flush()).kind,'idle')
 for(let i=0;i<12;i++){
  f.tick(250);assert.equal(m.sample(i<6?1:0,i<6?0:1).kind,i===11?'flush':'predicted')
 }
 assert.equal(m.authority(),null);assert.notEqual(m.predicted().x,start.x)
 assert.equal('checkpointRevision' in m.predicted(),false)
 f.drop();assert.equal((await m.flush()).kind,'retry');assert.equal(m.sample(1,0).kind,'blocked')
 assert.equal(m.authority(),null);assert.equal((await m.flushForAction()).kind,'confirmed')
 assert.equal(f.calls[0],f.calls[1]);assert.equal(m.authority().checkpointRevision,start.checkpointRevision+1)
 f.tick(250);m.sample(-1,0);assert.equal(m.sample(0,0).kind,'flush')
 assert.equal((await m.flushForAction()).kind,'confirmed');assert.equal(m.queued(),0)
 f.tick(5000);assert.equal((await m.flushForAction()).kind,'confirmed')
 assert.deepEqual(JSON.parse(f.calls.at(-1)).steps,[[0,0]])
})
test('representative stop/start/turn workload batches only moving samples, no idle traffic',async()=>{
 const f=local(),m=await batchedMovement(f.port,predict)
 // 30 seconds continuous with turns, 5 seconds idle, five 2-second
 // bursts separated by 2 seconds idle = 55 total, 40 moving seconds.
 for(let i=0;i<220;i++){
  f.tick(250)
  const moving=i<120||i>=140&&((i-140)%16)<8
  const d=moving?(Math.floor(i/6)%2===0?[1,0]:[0,1]):[0,0]
  const r=m.sample(...d)
  if(r.kind==='flush')assert.equal((await m.flush()).kind,'confirmed')
 }
 await m.flush()
 assert.equal(f.calls.length,15)
 console.log('Representative 55s, moving 40s: 15 batched HTTP commands vs 40 active one-second commands; 62.5% lower request count (ideal 2 RPC/command: 30 vs 80)')
})
