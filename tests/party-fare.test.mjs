import test from 'node:test'
import assert from 'node:assert/strict'
import {partyFare} from '../src/world/travel/travel-fares.ts'
test('each participant pays their own ticket exactly once, even on retry',()=>{
 const wallets=[{miles:50},{miles:45},{miles:30},{miles:20}]
 const fares=wallets.map(w=>partyFare(()=>w,()=>false))
 for(const fare of fares)assert.equal(fare.canPay('ice'),true)
 for(const fare of fares){
  assert.equal(fare.pay('shared-trip','ice'),true)
  assert.equal(fare.pay('shared-trip','ice'),true)
  assert.equal(fare.pay('shared-trip','moon'),false)
 }
 assert.deepEqual(wallets.map(w=>w.miles),[30,25,10,0])
 assert.equal(fares[3].canPay('ice'),false)
 assert.equal(fares[3].pay('new-trip','ice'),false)
 assert.equal(wallets[3].miles,0)
})
test('insufficient or locked participants cannot charge or issue a free group ticket',()=>{
 const wallet={miles:1};let locked=false
 const fare=partyFare(()=>wallet,()=>locked)
 assert.equal(fare.canPay('ice'),false)
 assert.equal(fare.pay('trip','ice'),false)
 assert.equal(wallet.miles,1)
 wallet.miles=60;locked=true
 assert.equal(fare.canPay('ice'),false)
 assert.equal(fare.pay('trip','ice'),false)
 assert.equal(wallet.miles,60)
 locked=false
 assert.equal(fare.pay('trip','ice'),true)
 assert.equal(wallet.miles,40)
})
