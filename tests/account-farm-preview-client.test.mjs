import test from 'node:test'
import assert from 'node:assert/strict'
import {accountFarmClient,farmView} from '../src/app/network/account-farm-preview.ts'
const blank=()=>({crop:-1,watered:-1,dug:false})
const initial={worldId:'dkrc',worldRevision:0,assetRevision:1,revision:0,plots:Array.from({length:4},blank),phases:Array(4).fill(-1),now:1000,seeds:[2,0,0],stock:[0,0,0],miles:130}
test('farm view rejects foreign world, impossible phase, malformed/sparse plots and counters',()=>{
 for(const bad of [{...initial,worldId:'healing'},{...initial,phases:[3,-1,-1,-1]},{...initial,plots:Array(4)},{...initial,stock:[-1,0,0]}])
  assert.equal(farmView(bad,'dkrc'),null)
 assert.deepEqual(farmView(initial,'dkrc'),initial)
})
test('farm client exact retry; never accepts stale revision or changes own counts on prediction',async()=>{
 const calls=[],next=structuredClone(initial)
 next.revision=1;next.worldRevision=1;next.assetRevision=2;next.plots[0].dug=true
 const client=accountFarmClient({read:async()=>({status:200,data:initial}),send:async c=>{calls.push(JSON.stringify(c));if(calls.length===1)throw Error('ACK lost');return {status:200,data:next}}},'dkrc')
 assert.equal(await client.read(),true)
 const intent={op:'dig',index:0,revision:0}
 assert.equal(client.queue(intent),true);assert.equal(client.ready(),false)
 assert.equal((await client.apply()).kind,'retry')
 assert.equal(client.view().revision,0)
 assert.equal((await client.apply()).kind,'accepted')
 assert.equal(calls[0],calls[1]);assert.equal(client.view().revision,1)
 assert.equal(client.queue(intent),false)
})
test('farm gate does not permit a command during read or cancel after unknown ACK',async()=>{
 let done
 const initialRead=new Promise(resolve=>{done=resolve})
 const client=accountFarmClient({read:()=>initialRead,send:async()=>{throw Error('lost ACK')}},'dkrc')
 const reading=client.read(),intent={op:'dig',index:0,revision:0}
 assert.equal(client.ready(),false);assert.equal(client.queue(intent),false)
 done({status:200,data:initial});assert.equal(await reading,true)
 assert.equal(client.queue(intent),true);assert.equal(client.cancelUnsent(),true)
 assert.equal(client.queue(intent),true);assert.equal((await client.apply()).kind,'retry')
 assert.equal(client.cancelUnsent(),false);assert.equal(client.pending(),true)
})
