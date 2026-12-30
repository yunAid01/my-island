import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
test('old saves gain no free bait, each cast uses exactly one',()=>{
 const old=settlement(null)
 delete old.worms
 const s=settlement(JSON.stringify(old))
 const use=type=>perform(s,{type,i:0},10)
 assert.equal(use('cast'),false)
 assert.ok(use('bait'))
 assert.equal(s.miles,125)
 assert.ok(use('cast'))
 assert.equal(use('cast'),false)
 s.miles=0
 assert.equal(use('bait'),false)
})
test('delivery requires a different villager and cannot be collected twice',()=>{
 const s=settlement(null)
 const mail=i=>perform(s,{type:'letter',i},10)
 assert.ok(mail(0))
 assert.equal(mail(0),false)
 assert.ok(mail(1))
 assert.equal(s.miles,160)
 assert.equal(mail(1),false)
 assert.equal(settlement(JSON.stringify(s)).miles,160)
})