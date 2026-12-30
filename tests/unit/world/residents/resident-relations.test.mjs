import test from 'node:test'
import assert from 'node:assert/strict'
import {initialStage,relationshipLedger,recordGreeting,priorGreeting} from '../../../../src/world/residents/dialogue/resident-relations.ts'
test('five pair stages are symmetric and independent; cross groups start awkward',()=>{
 const pairs=relationshipLedger()
 assert.equal(initialStage(0,1),3);assert.equal(initialStage(3,4),3)
 assert.equal(pairs.stage(0,3),0);assert.equal(pairs.stage(3,0),0)
 for(let i=1;i<=4;i++)pairs.observe([0,3],i)
 assert.equal(pairs.stage(0,3),4);assert.equal(pairs.stage(0,4),0)
 pairs.observe([0,3],4);assert.equal(pairs.stage(0,3),4)
})
test('observations restore independently, reject earlier slot and invalid persisted values',()=>{
 const a=relationshipLedger();a.observe([1,4],23);a.observe([1,4],23)
 const b=relationshipLedger(a.snapshot());assert.equal(b.stage(1,4),1)
 b.observe([1,4],22);assert.equal(b.stage(1,4),1)
 b.observe([1,4],24);assert.equal(b.stage(1,4),2)
 assert.equal(relationshipLedger({'1-4':{visits:999,cycle:24}}).stage(1,4),0)
})
test('a greeting is actor-bound and expires at seven days, no fabricated yesterday',()=>{
 const start=Date.parse('2026-12-24T04:00:00Z')
 const logs=recordGreeting({},'a','kang',start)
 assert.equal(priorGreeting(logs,'b','kang',start+864e5),undefined)
 assert.equal(priorGreeting(logs,'a','kang',start+864e5),'어제')
 assert.equal(priorGreeting(logs,'a','kang',start+1728e5),'저번에')
 assert.equal(priorGreeting(logs,'a','kang',start+7*864e5+1),undefined)
 assert.equal(priorGreeting(logs,'a','kang',start),undefined)
})

test('all ten pairs have more than one appropriate script at each relevant stage',async()=>{
 const {overheard}=await import('../../../../src/world/residents/dialogue/resident-chatter.ts')
 for(let a=0;a<5;a++)for(let b=a+1;b<5;b++){
  for(const stage of [initialStage(a,b),3]){
   const first=overheard([a,b],7,stage),second=overheard([a,b],7,stage,1)
   assert.notDeepEqual(first.slice(0,-1),second.slice(0,-1))
   if(stage===0)assert.notDeepEqual(first,overheard([a,b],7,3))
  }
 }
})
test('world-scoped browser records survive controller replacement and avoid repeat eavesdropping',async()=>{
 const {residentConnections}=await import('../../../../src/render/residents/dialogue/resident-connections.ts')
 const {selectGuestStorage}=await import('../../../../src/render/online/island-storage.ts')
 const old=globalThis.localStorage,cache=new Map()
 globalThis.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
 try{
  selectGuestStorage(0,'kkuik')
  const c=residentConnections(),group=[{members:[0,3]}]
  assert.notDeepEqual(c.listen(group[0].members,7),c.listen(group[0].members,7))
  c.observe(group,1700000000000);c.observe(group,1700000001000)
  assert.equal(residentConnections().stage(group[0].members),1)
  selectGuestStorage(0,'gang-park-park-min')
  assert.equal(residentConnections().stage(group[0].members),0)
 }finally{globalThis.localStorage=old;selectGuestStorage(0,'kkuik')}
})
test('strangers stay polite, and the big book opens once a pair are friends',async()=>{
 const {residentConnections}=await import('../../../../src/render/residents/dialogue/resident-connections.ts')
 const {talkReady}=await import('../../../../src/render/travel/travel-talk-now.ts')
 const {overheard}=await import('../../../../src/world/residents/dialogue/resident-chatter.ts')
 const {homeScenes}=await import('../../../../src/world/residents/dialogue/home-scenes.ts')
 const {readScene}=await import('../../../../src/world/talk/travel-talk.ts')
 await talkReady()
 const old=globalThis.localStorage,cache=new Map()
 globalThis.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
 try{
  const c=residentConnections(),book=new Set(homeScenes['0-3'].map(s=>readScene(s)[0].text)),day=864e5
  const polite=new Set([0,1].flatMap(n=>overheard([0,3],7,0,n)).map(l=>l.text))
  for(let i=0;i<20;i++)assert.ok(c.listen([0,3],7).every(l=>polite.has(l.text)))
  for(let i=0;i<3;i++)c.observe([{members:[0,3]}],1700000000000+i*day)
  assert.equal(c.stage([0,3]),3)
  const heard=Array.from({length:60},()=>c.listen([0,3],7))
  assert.ok(heard.filter(lines=>lines.some(l=>book.has(l.text))).length>30)
  assert.ok(heard.every(lines=>lines.length&&lines.every(l=>[0,3].includes(l.who))))
 }finally{globalThis.localStorage=old}
})
