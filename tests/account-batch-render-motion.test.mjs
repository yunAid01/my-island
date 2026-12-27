import test from 'node:test'
import assert from 'node:assert/strict'
import {accountBatchRenderMotion} from '../src/app/session/account-batch-render-motion.ts'
import {applyBatch,batchKey} from '../server/account-movement/batch-state.mjs'
import {initial} from '../server/account-movement/checkpoint-state.mjs'
const start={...initial({role:4},0)},fixture=()=>{
 let state=structuredClone(start),now=0,revision=1,drop=false,fail=false,commands=[]
 const reply=()=>({status:200,data:{...state.p,mode:'field',trip:null,nextSequence:state.sequence+1,checkpointRevision:revision}})
 const port={read:async()=>reply(),send:async c=>{
  commands.push(JSON.stringify(c))
  if(fail)return {status:503}
  if(c.sequence===state.sequence&&state.last===batchKey(c))return reply()
  const next=applyBatch(state,c,now)
  if(!next)return {status:429}
  state=next;revision++
  if(drop){drop=false;throw Error('lost ACK')}
  return reply()
 }}
 return {port,clock:()=>now,tick:n=>{now+=n},drop:()=>{drop=true},fail:()=>{fail=true},commands}
}
test('batched renderer interpolates actual visual foot and greeting waits for exact ACK',async()=>{
 const f=fixture(),m=await accountBatchRenderMotion(f.port,f.clock)
 f.tick(250);assert.equal((await m.step(-1,0)).kind,'predicted')
 const a=m.visual();f.tick(125);const mid=m.visual();f.tick(125);const b=m.visual()
 assert.ok(mid.x<a.x&&mid.x>b.x);assert.ok(b.x<a.x)
 assert.equal(f.commands.length,0)
 m.askGreeting();f.drop();assert.equal((await m.step(0,0)).kind,'retry')
 assert.equal((await m.step(0,0)).kind,'idle')
 f.tick(250);const confirmed=await m.step(0,0)
 assert.equal(confirmed.kind,'confirmed');assert.equal(confirmed.greet,true)
 assert.equal(f.commands[0],f.commands[1]);assert.equal(confirmed.body.x,b.x)
 f.tick(250);assert.equal((await m.step(0,0)).kind,'idle')
 assert.equal(f.commands.length,2)
})
test('batch renderer stops after four transient failures without retry storm',async()=>{
 const f=fixture(),m=await accountBatchRenderMotion(f.port,f.clock)
 f.tick(250);m.askGreeting();f.fail()
 for(const delay of [250,500,1000]){assert.equal((await m.step(0,0)).kind,'retry');assert.equal((await m.step(0,0)).kind,'idle');f.tick(delay)}
 assert.equal((await m.step(0,0)).kind,'blocked')
 assert.equal((await m.step(0,0)).kind,'blocked')
 assert.equal(f.commands.length,4);assert.equal(new Set(f.commands).size,1)
})
test('action arrival gate remains closed while a visual batch is queued or ACK is unknown',async()=>{
 const f=fixture(),m=await accountBatchRenderMotion(f.port,f.clock)
 assert.equal(m.settled(),true)
 f.tick(250);assert.equal((await m.step(-1,0)).kind,'predicted')
 assert.equal(m.settled(),false)
 f.tick(250);f.drop();assert.equal((await m.step(0,0)).kind,'retry')
 assert.equal(m.settled(),false)
 f.tick(250);assert.equal((await m.step(0,0)).kind,'confirmed');assert.equal(m.settled(),true)
 m.askWork();assert.equal(m.settled(),false)
 f.tick(250);const r=await m.step(0,0)
 assert.equal(r.kind,'confirmed');assert.equal(r.work,true);assert.equal(m.settled(),true)
})
