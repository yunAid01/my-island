import test from 'node:test'
import assert from 'node:assert/strict'
import {chatText,readChat,historyLimit} from '../src/world/talk/chat.ts'
test('preserve Korean, spaces and emoji, reject empty or oversized messages',()=>{
 assert.equal(chatText('  같이  가자! 🐾  '),'같이  가자! 🐾')
 assert.equal(chatText('  '),'')
 assert.equal(chatText('가'.repeat(121)),'')
 assert.equal(chatText(17),'')
 assert.equal(chatText('야\n호'),'야 호')
})
test('only receive messages from the other character with valid ids',()=>{
 const packet={role:1,text:'안녕',id:'test-123'}
 assert.deepEqual(readChat(packet,0),packet)
 for(const bad of [null,[],{...packet,role:0},{...packet,id:{}},{...packet,text:' '},{...packet,id:'a'.repeat(70)}])
  assert.equal(readChat(bad,0),null)
 assert.equal(historyLimit,50)
})
