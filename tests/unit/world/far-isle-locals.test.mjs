import test from 'node:test'
import assert from 'node:assert/strict'
import {localsOn} from '../../../src/world/far-isles/locals.ts'
import {chatter,converse} from '../../../src/world/far-isles/talk.ts'

const isles=['dankook','kkuber-land','future-city'],friends=['jiwon','yejin','jinju','kang','park-pup','min','hyoseon','hyerin']
test('every island has all our friends but the one playing, plus its own residents and nobody else',()=>{
 const homes={dankook:['beomjin','taeyoung','seoyeon','professor'],'kkuber-land':['host-0','host-1','host-2','host-3'],'future-city':['station','market','garden','seaside','archive','barber']}
 for(const isle of isles)for(const [role,me] of ['jiwon','yejin','hyoseon','hyerin'].entries()){
  const all=localsOn(isle,role).map(p=>p.id)
  assert.deepEqual([...all].sort(),[...friends.filter(id=>id!==me),...homes[isle]].sort())
 }
 assert.ok(!localsOn('dankook',0,'taeyoung').some(p=>p.id==='taeyoung'||p.id==='jiwon'),'nobody meets their own double')
 assert.ok(!localsOn('future-city',1,'kyungmin').some(p=>p.id==='kang'))
})
test('people keep apart, and speak about the island first and do not repeat themselves',()=>{
 for(const isle of isles){
  const all=localsOn(isle,0)
  for(const a of all)for(const b of all)if(a!==b)assert.ok(Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1])>3,a.name+' '+b.name)
  for(const p of all){
   const told=[],first=converse(p,told,()=>.5),count=chatter(p.id).length+1
   assert.equal(first.join('|'),p.line);assert.ok(count>1,p.name+' has more to say')
   const seen=new Set([p.line]);for(let i=1;i<count;i++)seen.add(converse(p,told,()=>.3).join('|'))
   assert.equal(seen.size,new Set([p.line,...chatter(p.id)]).size,p.name)
  }
 }
})
