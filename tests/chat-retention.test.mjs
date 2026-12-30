import test from 'node:test'
import assert from 'node:assert/strict'
import {chatExpired,chatRetentionMs,historyLimit} from '../src/world/talk/chat.ts'
test('only transient chat expires after one hour and bounded UI history remains',()=>{
 assert.equal(chatRetentionMs,3600000)
 assert.equal(historyLimit,50)
 assert.equal(chatExpired(100,100+chatRetentionMs-1),false)
 assert.equal(chatExpired(100,100+chatRetentionMs),true)
 assert.equal(chatExpired(NaN,100+chatRetentionMs),false)
 assert.equal(chatExpired(1000,0),false)
})