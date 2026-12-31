import test from 'node:test'
import assert from 'node:assert/strict'
import {group} from '../support/together-fixture.mjs'
test('four consenting passengers each pay precisely once only when all reach the pier',()=>{
 const {clients,tick}=group(4,false,true),[a,...others]=clients
 a.link.ask(3,17);tick()
 for(const c of others)c.yes()
 tick(4)
 for(const c of clients.slice(0,-1)){c.arrive();tick()}
 assert.ok(clients.every(c=>c.miles===50&&c.sailed===0))
 clients.at(-1).arrive();tick(12)
 assert.ok(clients.every(c=>c.miles===30&&c.sailed===1))
})
test('an insufficient or locked passenger stays behind and is never charged',()=>{
 for(const condition of ['initial','after-accept','pier','locked']){
  const {clients,tick}=group(4,false,true),[a,b,c,d]=clients
  if(condition==='initial')d.miles=10
  if(condition==='locked')d.locked=true
  a.link.ask(3,17);tick()
  for(const s of [b,c,d])s.yes()
  if(condition==='after-accept')d.miles=10
  tick(4)
  if(condition==='pier')d.miles=10
  for(const s of clients)if(s.walking)s.arrive()
  tick(10)
  assert.deepEqual(clients.map(s=>s.sailed),[1,1,1,0],condition)
  assert.deepEqual(clients.map(s=>s.miles),[30,30,30,condition==='locked'?50:10])
 }
})
