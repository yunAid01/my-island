import test from 'node:test'
import assert from 'node:assert/strict'
import {questPool,questProgress,hourlyQuest,validQuests} from '../src/world/quests/hourly-quests.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {gather} from '../src/world/nature/forage.ts'
import {catchBug,bugAt} from '../src/world/nature/insects.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
const at=Date.parse('2026-12-24T12:00:00+09:00'),hour=3600000
const row=(kind,topic,base=0,from=0)=>({from,accepted:at,kind,topic,base,done:false})
test('every resident has at least 20 distinct playable objectives even before unlocking tools',()=>{
 const h=settlement(null)
 const ids=Array.from({length:84},(_,i)=>i).filter(i=>i===4||i%10<4)
 for(const who of ids){
  const pool=questPool(h,who,at)
  const signatures=new Set(pool.map(q=>q.kind+':'+q.target+':'+q.goal))
  assert.ok(signatures.size>=20,who+': '+signatures.size)
  assert.ok(pool.every(q=>validQuests([row(q.kind,q.topic,0,who)])))
 }
})
test('specific letter recipient does not intercept another resident, and old generic letter still works',()=>{
 const h=settlement(null),targeted=[row(0,3+2)]
 assert.equal(hourlyQuest(h,targeted,1,at).text,'부탁 받기')
 assert.equal(hourlyQuest(h,targeted,2,at).text,'편지 전달')
 assert.equal(hourlyQuest(h,targeted,2,at).run().quests[0].done,true)
 assert.equal(h.miles,160)
 assert.equal(hourlyQuest(h,[row(0,2)],1,at).text,'편지 전달')
 assert.equal(validQuests([row(0,3)]),false)
})
test('new quantity, species and stock requests advance on real new events, never stale records',()=>{
 const h=settlement(null)
 h.caught=5
 let quest=[row(1,4,5)]
 assert.equal(questProgress(h,quest,at)[0].goal,3)
 h.caught+=2
 assert.equal(questProgress(h,quest,at+hour*4)[0].current,2)
 assert.equal(hourlyQuest(h,quest,0,at+hour*4).text,'부탁 확인')
 h.caught++
 assert.equal(hourlyQuest(h,quest,0,at+hour*4).run().quests[0].done,true)
 quest=[row(4,0)]
 const next=bugAt(1,1);assert.ok(catchBug(h,1,next,1,at))
 assert.equal(questProgress(h,quest,at)[0].current,0)
 assert.ok(catchBug(h,0,bugAt(0,1),1,at))
 assert.equal(questProgress(h,quest,at)[0].ready,true)
 quest=[row(5,1)]
 assert.ok(gather(h,{slot:1,kind:'flower',x:2,z:2},{x:2,z:2},at))
 assert.ok(gather(h,{slot:2,kind:'flower',x:3,z:3},{x:3,z:3},at))
 assert.equal(questProgress(h,quest,at)[0].ready,true)
})
test('expanded topics share client/server schema, no version change, personalized descriptions',async()=>{
 const p=await openProfile(0,null,{getItem:()=>null,setItem:()=>{}},()=>{})
 const rows=[row(0,3+2),row(1,7,0,1),row(4,8,0,2),row(5,2,0,3),row(6,1,0,4)]
 assert.ok(validQuests(rows))
 assert.ok(validProfile({...p.state,quests:rows},0))
 for(const bad of [row(0,3+10),row(1,8),row(4,9),row(6,3),row(7,0)]){
  assert.equal(validQuests([bad]),false)
  assert.equal(validProfile({...p.state,quests:[bad]},0),false)
 }
 assert.notEqual(questProgress(p.state.home,[row(1,3,0,0)],at)[0].description,questProgress(p.state.home,[row(1,3,0,1)],at)[0].description)
})
test('random selection avoids repeating the previous quest category and gates tool-only objectives',()=>{
 const h=settlement(null),who=0
 const previous=[row(1,0,0,who)]
 previous[0].done=true
 for(const n of [0,.1,.3,.5,.7,.9,.99]){
  const next=hourlyQuest(h,previous,who,at+hour).run(()=>n).quests[0]
  assert.notEqual(next.kind,1)
  assert.ok(![2,3].includes(next.kind))
  assert.ok(validQuests([next]))
 }
 h.can=true;h.axe=true
 const pool=questPool(h,who,at)
 assert.ok(pool.some(q=>q.kind===2&&q.goal===6)&&pool.some(q=>q.kind===3))
})
