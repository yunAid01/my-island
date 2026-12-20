import test from 'node:test'
import assert from 'node:assert/strict'
import {gardenSync} from '../src/render/garden-sync.ts'
import {settlement,perform} from '../src/world/settlement.ts'
function server(){
 const shared=settlement(null);shared.can=true
 let revision=0,now=1100000
 const send=async cmd=>{
  let changed=false
  if(cmd.op==='seed'&&!revision){shared.plots=structuredClone(cmd.plots);changed=true}
  if(['dig','plant','water','harvest'].includes(cmd.op)&&JSON.stringify(shared.plots[cmd.index])===JSON.stringify(cmd.expected)){
   changed=perform(shared,{type:cmd.op,i:cmd.index,crop:cmd.crop},now)
  }
  if(changed)revision++
  return {changed,now,revision,plots:revision?structuredClone(shared.plots):null}
 }
 return {send,grow:()=>{now+=46000}}
}
test('shared planting, watering, growth and single harvest on two devices',async()=>{
 const db=server(),a=settlement(null),b=settlement(null)
 a.can=b.can=true
 const x=gardenSync(a,db.send),y=gardenSync(b,db.send)
 await Promise.all([x.refresh(),y.refresh()])
 const act=(g,type,i=0)=>g.apply({type,i,crop:0})
 assert.equal(await act(x,'dig'),true)
 await y.refresh();assert.equal(b.plots[0].dug,true)
 assert.equal(await act(y,'plant'),true)
 await x.refresh();assert.equal(a.plots[0].crop,0)
 assert.equal(await act(x,'water'),true)
 await y.refresh();assert.deepEqual(a.plots,b.plots)
 assert.equal(await act(x,'harvest'),false)
 db.grow();await Promise.all([x.refresh(),y.refresh()])
 const results=await Promise.all([act(x,'harvest'),act(y,'harvest')])
 assert.equal(results.filter(Boolean).length,1)
 assert.equal(a.stock[0]+b.stock[0],1)
 assert.equal(a.miles+b.miles,280)
 assert.deepEqual(a.plots,b.plots)
})
test('independent edits survive stale snapshots and only a can owner waters',async()=>{
 const db=server(),a=settlement(null),b=settlement(null)
 const x=gardenSync(a,db.send),y=gardenSync(b,db.send)
 await Promise.all([x.refresh(),y.refresh()])
 await x.apply({type:'dig',i:0})
 await y.apply({type:'dig',i:1})
 await x.refresh()
 assert.ok(a.plots[0].dug&&a.plots[1].dug)
 await x.apply({type:'plant',i:1,crop:2})
 assert.equal(await x.apply({type:'water',i:1}),false)
 assert.equal(a.plots[1].watered,-1)
})
test('a failed request never awards crops or clears a planted field',async()=>{
 const a=settlement(null)
 a.plots[0]={crop:1,dug:true,watered:0}
 const sync=gardenSync(a,async()=>{throw Error('offline')})
 await assert.rejects(sync.apply({type:'harvest',i:0}))
 assert.equal(a.harvested,0)
 assert.equal(a.plots[0].crop,1)
})
