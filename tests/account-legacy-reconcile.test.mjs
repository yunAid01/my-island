import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcileLegacyReceipts} from '../tools/pilots/account-admission/legacy-cutover/legacy-reconcile.mjs'
const base={accountId:'a',assets:{home:{stock:[4,6,8,10],harvested:9,miles:100}},estate:{receipts:[1,2,3],home:{plots:[{crop:1}]}}}
const paid={accountId:'a',received:[2,2,4],settled:[1,2,3],uncredited:[1,0,1],reconciliationReady:true}
test('legacy receipt reconciliation credits only unpaid deltas and preserves all plots/source',()=>{
 const before=structuredClone(base),r=reconcileLegacyReceipts({ledgers:[{paid:[paid]}]},[base])[0]
 assert.deepEqual(r.assets.home,{stock:[5,6,9,10],harvested:11,miles:140})
 assert.deepEqual(r.estate.receipts,[2,2,4]);assert.deepEqual(r.estate.home,base.estate.home);assert.deepEqual(base,before)
})
test('ambiguous, duplicate or unsafe receipt cannot be paid',()=>{
 for(const p of [{...paid,reconciliationReady:false},{...paid,settled:[0,2,3]},{...paid,uncredited:[0,0,0]}])
  assert.throws(()=>reconcileLegacyReceipts({ledgers:[{paid:[p]}]},[base]))
 assert.throws(()=>reconcileLegacyReceipts({ledgers:[{paid:[paid,paid]}]},[base]))
 const overflow=structuredClone(base);overflow.assets.home.miles=Number.MAX_SAFE_INTEGER
 assert.throws(()=>reconcileLegacyReceipts({ledgers:[{paid:[paid]}]},[overflow]))
})
