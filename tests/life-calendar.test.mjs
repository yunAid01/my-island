import test from 'node:test'
import assert from 'node:assert/strict'
import {islandCalendar,wishStatus,starlightAction,validStarlight} from '../src/world/quests/life-calendar.js'
import {settlement} from '../src/world/land/settlement.ts'
const time=s=>Date.parse(s+'+09:00')
test('05:00 KST begins a shared island day; winter and next meteor night are stable',()=>{
 const early=islandCalendar(time('2026-12-25T04:59:00')),morning=islandCalendar(time('2026-12-25T05:00:00'))
 assert.equal(early.date,24);assert.equal(morning.date,25);assert.equal(morning.day,early.day+1)
 assert.equal(early.night,true);assert.equal(morning.night,false);assert.equal(morning.season,'겨울')
 assert.equal(morning.next%3,0);assert.ok(morning.next>=morning.day)
})
test('one wish during an eligible night, next-day claim only, no duplicate or rollback reward',()=>{
 const start=time('2026-12-25T19:00:00'),now=Array.from({length:3},(_,i)=>start+i*86400000).find(t=>islandCalendar(t).meteor)
 const s=settlement(null)
 assert.equal(wishStatus(s.starlight,now),'wish')
 assert.equal(starlightAction(s,now),'wish')
 assert.equal(starlightAction(s,now+2*3600000),false)
 assert.equal(wishStatus(s.starlight,now-86400000),'unavailable')
 assert.equal(starlightAction(s,now+10*3600000),'claim')
 assert.equal(s.starlight.shards,1)
 assert.equal(starlightAction(s,now+11*3600000),false)
 assert.deepEqual(settlement(JSON.stringify(s)).starlight,s.starlight)
 assert.equal(settlement(null).starlight,undefined)
})
test('invalid star records are discarded locally and rejected by schema',()=>{
 const s=settlement(null)
 for(const bad of [{lastWish:-1,pending:true,shards:1},{lastWish:1,pending:true,shards:-1},{lastWish:1,pending:true,shards:0,extra:true}]){
  assert.equal(validStarlight(bad),false)
  assert.equal(settlement(JSON.stringify({...s,starlight:bad})).starlight,undefined)
 }
})