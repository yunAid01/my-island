import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {canTill,tendFree} from '../../../../src/world/farming/free-farm.ts'
import {emptyFreeLedger,reconcileFreeLedger} from '../../../../src/world/farming/shared-free-ledger.ts'
import {emptySharedFreeField,proposeFreeField} from '../../../../src/world/farming/shared-free-field.ts'

function player(){
 const home=settlement(null)
 home.seeds=[2,2,2,2];home.can=true
 return {home,ack:emptyFreeLedger()}
}
function point(home){
 for(let z=-39;z<=45;z+=3)for(let x=-42;x<=42;x+=3)if(canTill(home,'home',0,{x,z}))return {x,z}
 throw Error('No safe soil')
}

test('reproduction: stored private plots can occupy the same coordinate without sharing growth',()=>{
 const a=player(),b=player(),p=point(a.home)
 for(const account of [a,b])assert(tendFree(account.home,'home',0,p,'dig',0,1))
 assert(tendFree(a.home,'home',0,p,'plant',0,1))
 assert(tendFree(b.home,'home',0,p,'plant',1,1))
 assert.equal(a.home.freePlots[0].crop,0)
 assert.equal(b.home.freePlots[0].crop,1)
})

test('proposed shared CAS rejects two digs or harvests at one revision; two accounts see one crop',()=>{
 const a=player(),b=player(),p=point(a.home),privateA=structuredClone(a.home),privateB=structuredClone(b.home)
 let row=emptySharedFreeField()
 const command=(op,crop)=>({revision:row.revision,op,region:'home',seed:0,spot:p,crop})
 const transact=(seat,cmd,now)=>{
  const next=proposeFreeField(row,seat,cmd,seat===0?a:b,now)
  if(!next)return false
  row=next;return true
 }
 const dig=command('dig')
 assert(transact(0,dig,1));assert(!transact(1,dig,1))
 assert(transact(1,command('plant',3),100))
 assert.equal(row.plots[0].crop,3);assert.equal(row.ledgers[1].seeds[3],1)
 assert(transact(0,command('water'),1000))
 assert(!transact(1,command('harvest'),1001))
 const harvest=command('harvest')
 assert(transact(0,harvest,151000));assert(!transact(1,harvest,151000))
 assert.equal(row.plots[0].crop,-1)
 assert.equal(row.ledgers[0].harvests[3],1);assert.equal(row.ledgers[1].harvests[3],0)
 assert.deepEqual(a.home,privateA);assert.deepEqual(b.home,privateB)
 assert.deepEqual(emptySharedFreeField().plots,[])
 // Lost response and reconnect: settle the same cumulative ledger twice,
 // with the acknowledgement persisted in the same synthetic save.
 for(const account of [a,b]){
  const due=row.ledgers[account===a?0:1]
  account.ack=reconcileFreeLedger(account.home,account.ack,due)
  assert(account.ack)
  const restored=JSON.parse(JSON.stringify(account))
  const before=structuredClone(restored)
  restored.ack=reconcileFreeLedger(restored.home,restored.ack,due)
  assert.deepEqual(restored,before)
 }
 assert.equal(a.home.stock[3],1);assert.equal(a.home.miles,130)
 assert.equal(b.home.seeds[3],1);assert.equal(b.home.miles,130)
})

test('existing private crops remain in the old profile; invalid or unpaid commands fail closed',()=>{
 const a=player(),p=point(a.home)
 assert(tendFree(a.home,'home',0,p,'dig',0,0))
 assert(tendFree(a.home,'home',0,p,'plant',0,1))
 const legacy=structuredClone(a.home.freePlots)
 let row=emptySharedFreeField(4)
 const cmd=(op,crop)=>({revision:row.revision,op,region:'home',seed:0,spot:p,crop})
 assert(!proposeFreeField(row,4,cmd('dig'),a,1))
 assert(!proposeFreeField(row,0,{...cmd('dig'),spot:{x:1,z:1}},a,1))
 assert(!proposeFreeField(row,0,{...cmd('dig'),region:'deep'},a,1))
 row=proposeFreeField(row,0,cmd('dig'),a,1)
 a.home.seeds=[0,0,0,0]
 assert(!proposeFreeField(row,0,cmd('plant',0),a,1))
 assert.deepEqual(a.home.freePlots,legacy)
 assert.equal(row.plots[0].crop,-1)
 const otherWorld=emptySharedFreeField(4)
 assert.equal(otherWorld.revision,0);assert.equal(otherWorld.plots.length,0)
})

test('connected row expansion is charged once, and a conflicting blocked expansion keeps the field unchanged',()=>{
 const a=player(),b=player(),spot={x:-30,z:-42}
 let row=emptySharedFreeField(),cmd=(op,dir)=>({revision:row.revision,op,region:'home',seed:0,spot,dir})
 row=proposeFreeField(row,0,cmd('dig'),a,1)
 assert(row)
 const sameRevision=cmd('expand','east')
 row=proposeFreeField(row,0,sameRevision,a,2)
 assert.equal(row.plots.length,2);assert.equal(row.ledgers[0].miles,15)
 assert(!proposeFreeField(row,1,sameRevision,b,2))
 const before=structuredClone(row)
 assert(!proposeFreeField(row,1,cmd('expand','south'),b,3,()=>true))
 assert.deepEqual(row,before)
 row=proposeFreeField(row,1,cmd('expand','south'),b,3)
 assert.equal(row.plots.length,4);assert.equal(row.ledgers[1].miles,30)
 a.ack=reconcileFreeLedger(a.home,a.ack,row.ledgers[0])
 b.ack=reconcileFreeLedger(b.home,b.ack,row.ledgers[1])
 assert.equal(a.home.miles,115);assert.equal(b.home.miles,100)
})
test('receipt underflow, decreasing or oversized counters cannot mutate a profile',()=>{
 const a=player();a.home.harvested=1;const original=structuredClone(a.home)
 const due=emptyFreeLedger();due.seeds[0]=3
 assert.equal(reconcileFreeLedger(a.home,a.ack,due),false)
 assert.deepEqual(a.home,original)
 due.seeds[0]=0;due.harvests[3]=Number.MAX_SAFE_INTEGER
 assert.equal(reconcileFreeLedger(a.home,a.ack,due),false)
 assert.deepEqual(a.home,original)
 const ack=emptyFreeLedger();ack.miles=1
 assert.equal(reconcileFreeLedger(a.home,ack,emptyFreeLedger()),false)
 assert.deepEqual(a.home,original)
})
