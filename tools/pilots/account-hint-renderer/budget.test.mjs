import test from 'node:test'
import assert from 'node:assert/strict'
import {hintBudget} from '../../../src/app/network/account-hint-budget.ts'
test('client session quota rejects invalid limits and fails closed before overspend',()=>{
 const limits={reads:2,grants:1,renewals:1,messages:5,received:2,reconnects:1}
 for(const invalid of [{...limits,reads:0},{...limits,messages:6001},{...limits,other:1}])assert.throws(()=>hintBudget(invalid))
 const budget=hintBudget(limits)
 assert(budget.spend('messages',5));assert(!budget.spend('messages',1))
 assert(budget.spend('reads'));assert(budget.spend('reads'));assert(!budget.spend('reads'))
 assert(budget.spend('reconnects'));assert(!budget.spend('reconnects'));assert(!budget.spend('received',0))
 const used=budget.used();used.messages=0;assert.equal(budget.used().messages,5)
})
