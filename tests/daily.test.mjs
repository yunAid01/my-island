import assert from 'node:assert/strict'
import test from 'node:test'
import {dailyQuest,validDaily} from '../src/world/quests/daily.ts'
import {conversation} from '../src/world/residents/dialogue/conversation.ts'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {residents} from '../src/world/residents/roster/neighbors.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'

const end=Date.parse('2026-12-21T23:59:59+09:00')

test('a first letter and a different random request pay only twice per Korean day',async()=>{
 const home=settlement(null)
 let daily
 const offer=(who,now=end)=>dailyQuest(home,daily,who,now)
 const run=(who,t,random=.01)=>{
  const result=offer(who,t).run(()=>random)
  if(result.daily)daily=result.daily
  return result.message
 }
 assert.equal(offer(0).text,'부탁 받기')
 run(0)
 assert.equal(offer(0),undefined)
 assert.equal(offer(1).text,'편지 전달')
 run(1)
 assert.equal(home.miles,160)
 assert.match(run(2),/낚|물고기/)
 run(2)
 assert.equal(home.miles,160)
 perform(home,{type:'catch',i:0},end)
 run(3)
 assert.equal(home.miles,190)
 assert.equal(offer(0),undefined)
 assert.equal(offer(1,end-86400000),undefined)
 assert.equal(offer(0,end+1000).text,'부탁 받기')
 const memory=new Map()
 const open=()=>openProfile(0,null,{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},()=>{})
 const p=await open()
 p.state.daily=daily
 p.change()
 assert.deepEqual((await open()).state.daily,daily)
 assert.ok(validDaily(daily))
 assert.ok(validProfile(p.state,0))
 for(const bad of [null,[],{...daily,done:3},{...daily,kind:4},{...daily,from:99},{...daily,topic:-1},{...daily,more:1}]){
  assert.ok(!validDaily(bad))
  assert.ok(!validProfile({...p.state,daily:bad},0))
 }
})

test('old pending letters carry over and random tasks require fresh farming or logging',()=>{
 for(const [roll,type] of [[.48,'harvest'],[.99,'chop']]){
  const h=settlement(null)
  h.letter=1;h.axe=true;h.can=true;h.harvested=3
  const letter=dailyQuest(h,undefined,0,end)
  assert.equal(letter.text,'편지 전달')
  const first=letter.run(()=>0).daily
  assert.equal(h.letter,-1)
  const next=dailyQuest(h,first,0,end).run(()=>roll).daily
  const claim=()=>dailyQuest(h,next,3,end+3).run(()=>0)
  assert.equal(claim().daily,undefined)
  h.plots[0]={crop:0,watered:1,dug:true}
  assert.ok(perform(h,{type,i:0},end+2))
  assert.equal(claim().daily.done,2)
 }
})

test('dialogue shuffles complete stories, keeps the first outfit greeting and avoids consecutive repeats',()=>{
 for(const family of residents){
  const talk=conversation(family[0].id,()=>.1)
  assert.deepEqual(talk(family[0]),family[0].lines)
  const stories=new Set()
  for(let i=0;i<5;i++)stories.add(talk(family[0])[0])
  assert.equal(stories.size,5)
  assert.deepEqual(talk(family[1]),family[1].lines)
 }
})

test('quest controls reject duplicate clicks and restore the right offline player on a shared device',async()=>{
 const {questBook}=await import('../src/render/quests/quest-book.ts')
 const cache=new Map(),old=globalThis.localStorage
 const home=settlement(null)
 let active=0,writes=0
 globalThis.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
 const open=()=>questBook(null,()=>active,home,()=>writes++,()=>{})
 try{
  const offer=open()(0,'강')
  offer.run()
  offer.run()
  assert.equal(writes,1)
  const turnIn=open()(1,'박')
  assert.equal(turnIn.text,'편지 전달')
  active=1
  turnIn.run()
  assert.equal(writes,1)
  assert.equal(open()(1,'박').text,'부탁 받기')
  active=0
  turnIn.run()
  turnIn.run()
  assert.equal(home.miles,160)
  assert.equal(writes,2)
  assert.equal(open()(1,'박').text,'부탁 받기')
 }finally{globalThis.localStorage=old}
})
