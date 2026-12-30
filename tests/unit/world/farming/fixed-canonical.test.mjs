import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {emptyFixedGarden,proposeFixedGarden} from '../../../../src/world/farming/fixed-canonical.ts'
import {emptyFreeLedger,reconcileFreeLedger} from '../../../../src/world/farming/shared-free-ledger.ts'
import {legacyGardenAllowed} from '../../../../server/legacy-garden-drain.js'
test('new four-seat fixed field is empty; legacy data and existing receipts never migrate implicitly',()=>{
 const accounts=Array.from({length:4},(_,i)=>{
  const home=settlement(null);home.seeds=[2,2,2,2];home.can=true;home.plots[0]={crop:i%3,dug:true,watered:100}
  return {home,ack:emptyFreeLedger()}
 })
 const legacy=structuredClone(accounts.map(a=>a.home.plots))
 let row=emptyFixedGarden()
 assert(row.plots.every(p=>p.crop===-1&&!p.dug))
 const cmd=(op,index=0)=>({op,index,revision:row.revision,crop:3})
 const dig=cmd('dig')
 row=proposeFixedGarden(row,0,dig,accounts[0],1)
 assert(!proposeFixedGarden(row,2,dig,accounts[2],1))
 row=proposeFixedGarden(row,2,cmd('plant'),accounts[2],2)
 assert.equal(row.ledgers[2].seeds[3],1)
 row=proposeFixedGarden(row,1,cmd('water'),accounts[1],1000)
 const harvest=cmd('harvest')
 assert(!proposeFixedGarden(row,3,harvest,accounts[3],1001))
 row=proposeFixedGarden(row,3,harvest,accounts[3],151000)
 assert(!proposeFixedGarden(row,0,harvest,accounts[0],151000))
 for(const [i,account] of accounts.entries()){
  account.ack=reconcileFreeLedger(account.home,account.ack,row.ledgers[i])
  const before=structuredClone(account.home)
  account.ack=reconcileFreeLedger(account.home,account.ack,row.ledgers[i])
  assert.deepEqual(account.home,before)
 }
 assert.equal(accounts[2].home.seeds[3],1)
 assert.equal(accounts[3].home.stock[3],1)
 assert.deepEqual(accounts.map(a=>a.home.plots),legacy)
})
test('legacy drain allows existing water/harvest/read only in explicitly enabled preview',()=>{
 for(const op of ['read','water','harvest','seed','dig','plant']){
  assert(legacyGardenAllowed('production','1',null,op))
  assert(legacyGardenAllowed('preview','0',null,op))
  assert(legacyGardenAllowed('preview','1',{world:'gang-park-park-min'},op))
  assert.equal(legacyGardenAllowed('preview','1',null,op),['read','water','harvest'].includes(op))
 }
})
