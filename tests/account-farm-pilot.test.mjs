import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {initial,validState,commandOK,propose} from '../server/account-farm/state.mjs'
import {initialAccountProfile} from '../server/account-profile-fields.js'
import {plotCenters} from '../src/world/farming/fields.ts'
import {duration} from '../src/world/land/settlement.ts'
import {emptyFixedGarden,validFixedGarden} from '../src/world/farming/fixed-canonical.ts'
const now=1_000_000,[x,z]=plotCenters[0],pose={region:'home',seed:0,x,z:z+1.34}
test('canonical account farm capacities do not alias fifth seat or legacy ledgers',()=>{
 for(const seats of [2,4,5]){
  const a={accountId:randomUUID(),role:seats-1},p=initialAccountProfile(0),s=initial(seats)
  p.tool='shovel';p.home.can=true;p.home.seeds=[0,0,0,1]
  p.home.plots[4]={crop:1,dug:true,watered:17}
  const privatePlots=structuredClone(p.home.plots)
  function apply(state,op,at=now,crop){
   const c={op,index:0,revision:state.revision,...(crop===undefined?{}:{crop})}
   assert.ok(commandOK(c))
   const out=propose(state,a,c,p,pose,at);assert.ok(out)
   p.home=out.home;return out.state
  }
  assert.ok(validState(s,seats))
  let row=apply(s,'dig');row=apply(row,'plant',now,3);p.tool='can';row=apply(row,'water')
  assert.equal(propose(row,a,{op:'harvest',index:0,revision:3},p,pose,now+duration[3]-1),null)
  row=apply(row,'harvest',now+duration[3])
  assert.deepEqual(p.home.plots,privatePlots)
  assert.equal(p.home.miles,130);assert.equal(p.home.seeds[3],0);assert.equal(p.home.stock[3],1)
  assert.equal(row.ledgers[a.role].harvests[3],1)
  assert.ok(row.ledgers.slice(0,a.role).every(l=>l.harvests.every(n=>n===0)))
  assert.equal(row.last[a.role].accountId,a.accountId)
 }
 assert.throws(()=>emptyFixedGarden(5))
 assert.ok(validFixedGarden(emptyFixedGarden(4)))
})
test('canonical farm refuses forged command fields, private bed or untrusted location',()=>{
 const p=initialAccountProfile(0),s=initial(5),a={accountId:randomUUID(),role:4},c={op:'dig',index:0,revision:0}
 p.tool='shovel'
 for(const f of [{worldId:'dkrc'},{miles:99},{accountId:a.accountId},{now},{x}])assert.equal(commandOK({...c,...f}),false)
 assert.equal(commandOK({...c,index:4}),false)
 for(const q of [null,{...pose,region:'lava'},{...pose,seed:1},{...pose,z:100}])assert.equal(propose(s,a,c,p,q,now),null)
})
