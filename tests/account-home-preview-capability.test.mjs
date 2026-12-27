import test from 'node:test'
import assert from 'node:assert/strict'
import {openAccountPreviewSession} from '../src/app/session/account-preview-session.ts'
const now=Date.now(),ticket={token:'aw1.abc.'+'a'.repeat(43),worldId:'dkrc',role:2,generation:1,expires:now+100000,gameReady:false}
const good={mode:'batched-account-preview',budgetVerified:true,lease:{worldId:'dkrc',role:2,generation:1,capacity:5,until:now+30000},
 profile:{worldId:'dkrc',revision:1,state:{}},batchMovement:{read:async()=>null,send:async()=>null},rosterSnapshot:async()=>null,
 snapshot:async()=>null,transport:{release:async()=>{}}}
const open=result=>openAccountPreviewSession(ticket,{open:async()=>result},()=>now)
test('home capability default off and requires trusted batched preview plus fresh roster adapter',async()=>{
 assert.equal((await open(good)).homeNavigation,undefined)
 assert.equal((await open({...good,homeNavigation:true})).homeNavigation,true)
 for(const o of [{homeNavigation:'true'},{homeNavigation:true,rosterSnapshot:undefined},
  {homeNavigation:true,mode:'read-only-account-preview',batchMovement:undefined},
  {homeNavigation:true,mode:'authoritative-account-preview',batchMovement:undefined,movement:{read(){},move(){}}},
  {homeNavigation:true,farm:{read(){},send(){}}},{homeNavigation:true,resource:{read(){},send(){}}},
  {homeNavigation:true,lease:{...good.lease,worldId:'healing'}}])
  await assert.rejects(open({...good,...o}))
})
