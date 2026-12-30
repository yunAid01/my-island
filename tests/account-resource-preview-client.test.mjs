import test from 'node:test'
import assert from 'node:assert/strict'
import frozen from '../server/resource-catalog-v1.json' with {type:'json'}
import {accountSharedTree as site} from '../src/world/accounts/account-resource-site.ts'
import {accountResourceClient,resourceView} from '../src/app/network/account-resource-preview.ts'
const initial={id:site.id,worldId:'dkrc',worldRevision:0,assetRevision:1,generation:0,until:0,now:1000,wood:0,miles:130}
test('one home orchard tree is a canonical frozen resource ID at the actual model coordinate',()=>{
 const row=frozen.sites.find(s=>s.id===site.id)
 assert.equal(row.slot,site.slot);assert.equal(row.x,site.x);assert.equal(row.z,site.z)
 for(const bad of [{...initial,id:'home:0:tree:2'},{...initial,worldId:'healing'},{...initial,generation:-1}])assert.equal(resourceView(bad,'dkrc'),null)
})
test('resource view and action exact retry never grant client-side wood or cancel unknown ACK',async()=>{
 const calls=[],next={...initial,generation:1,until:3601000,worldRevision:1,assetRevision:2,wood:3,miles:160}
 const c=accountResourceClient({read:async()=>({status:200,data:initial}),send:async v=>{calls.push(JSON.stringify(v));if(calls.length===1)throw Error('lost ACK');return {status:200,data:next}}},'dkrc')
 assert.equal(await c.read(),true);assert.equal(c.queue(),true);assert.equal(c.cancelUnsent(),true)
 assert.equal(c.queue(),true);assert.equal((await c.apply()).kind,'retry');assert.equal(c.view().wood,0);assert.equal(c.cancelUnsent(),false)
 assert.equal((await c.apply()).kind,'accepted');assert.equal(calls[0],calls[1]);assert.equal(c.view().wood,3);assert.equal(c.queue(),false)
})
