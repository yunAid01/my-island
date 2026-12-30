import test from 'node:test'
import assert from 'node:assert/strict'
import {newTalk} from '../src/world/residents/newcomers/talk/index.ts'
import {crewLikes,crewPairs,crewSize,newcomersDay} from '../src/world/residents/newcomers/day.ts'
import {islandLife,lifeCycle} from '../src/world/quests/island-life.ts'
import {overhearing,readScene,telling} from '../src/world/talk/travel-talk.ts'
import {settle} from '../src/world/talk/community.ts'

const isles=['lava','ice','desert','amazon','sky','deep','moon','squirrel']
const noon={hour:'day',season:'겨울',weekend:false},gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

for(const id of isles)test(id+': the newcomers each have a voice of their own and every pair has something to say',()=>{
 const book=newTalk[id],lines=[]
 for(const part of [book.caught,book.gossip,...Object.values(book.moments)]){assert.equal(part.length,crewSize);lines.push(...part)}
 for(const part of [book.stories,book.replies]){assert.equal(part.length,crewSize);lines.push(...part.flat().flatMap(s=>s.split('|')))}
 assert.ok(book.stories.every(s=>s.length>=4))
 const pairs=crewPairs.flat().map(p=>p.join('-'))
 assert.deepEqual(Object.keys(book.scenes).sort(),[...pairs].sort())
 for(const [pair,scenes] of Object.entries(book.scenes)){
  assert.ok(scenes.length>=2,pair)
  for(const scene of scenes){
   const said=readScene(scene),who=pair.split('-').map(Number)
   assert.deepEqual([...new Set(said.map(l=>l.who))].sort(),who,scene)
   lines.push(...said.map(l=>l.text))
  }
 }
 for(const line of lines)assert.ok(/\S/.test(line)&&line.length<=46&&!/^[*_~^]|\|/.test(line),line)
 assert.equal(new Set(book.stories.flat()).size,book.stories.flat().length)
})

test('newcomers are overheard and tell stories without repeating themselves',()=>{
 for(const id of isles){
  const memory={heard:[]},told=new Set()
  for(let i=0;i<4;i++)told.add(telling(id+'+',2,noon,memory,()=>.8).join())
  assert.equal(told.size,4,id)
  for(const pair of crewPairs.flat()){
   const lines=overhearing(id+'+',pair,noon,memory,()=>.6)
   assert.ok(lines.length>2&&lines.every(l=>pair.includes(l.who)&&l.text),id+pair)
  }
 }
})

for(const id of isles)test(id+': six more people keep the clock without crowding the first four',()=>{
 const before=JSON.stringify(settle(id,0)),day=newcomersDay(id,0),town=islandLife(id,0),pairs=new Set(),kinds=new Set()
 assert.equal(settle(id,0).residents.length+crewSize,10)
 assert.equal(crewLikes[id].length,crewSize)
 assert.ok(day.spots.length>=7,'room for '+day.spots.length)
 for(const s of day.spots){
  assert.ok(day.clear(s.x,s.z))
  assert.ok([...town.spots,...(town.bank?[town.bank]:[])].every(p=>gap(p,s)>=3.8))
 }
 let last
 for(let t=0;t<lifeCycle*7;t+=.5){
  const now=[0,1,2,3,4,5].map(i=>day.life(i,t))
  now.forEach((p,i)=>{
   assert.ok(Number.isFinite(p.x+p.z+p.yaw));kinds.add(p.kind);assert.notEqual(p.kind,'fish')
   if(last)assert.ok(gap(p,last[i])<2.1,i+' jumped at '+t)
  })
  for(const g of day.talks(t)){pairs.add(g.members.join());const d=gap(now[g.members[0]],now[g.members[1]]);assert.ok(d>1&&d<3.2)}
  last=now
 }
 assert.ok(pairs.size>=5&&kinds.size>=6,[...pairs,...kinds].join())
 assert.equal(JSON.stringify(settle(id,0)),before)
})
