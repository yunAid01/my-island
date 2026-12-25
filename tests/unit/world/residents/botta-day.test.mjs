import test from 'node:test'
import assert from 'node:assert/strict'
import {bottaBlocked,bottaHomes,bottaReserved} from '../../../../src/world/residents/botta/botta-village.ts'
import {bottaLife,bottaMeetings} from '../../../../src/world/residents/botta/botta-day.ts'
import {bottaTalk} from '../../../../src/world/residents/botta/botta-talk.ts'
import {overhearing,readScene,telling,topics} from '../../../../src/world/residents/dialogue/talk-weave.ts'

const noon={hour:'day',season:'겨울',weekend:false}
const dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
test('twenty minutes of 보따 flow without jumps, bumps or feet inside a counter',()=>{
 const kinds=[0,1,2,3].map(()=>new Set())
 let last
 for(let t=0;t<=1200;t+=.1){
  const poses=[0,1,2,3].map(i=>bottaLife(i,t))
  for(const [i,p] of poses.entries()){
   kinds[i].add(p.kind)
   assert.ok(bottaReserved(p.x,p.z)&&Number.isFinite(p.yaw),t+' '+i)
   if(t%100>52&&t%100<82)assert.ok(!bottaBlocked(p.x,p.z),t+' '+i)
   if(last)assert.ok(Math.hypot(p.x-last[i].x,p.z-last[i].z)<.25,'jump '+t.toFixed(1)+' '+i)
   for(let j=0;j<i;j++)assert.ok(Math.hypot(p.x-poses[j].x,p.z-poses[j].z)>1.15,'bump '+t.toFixed(1)+' '+i+j)
  }
  last=poses
 }
 for(const [i,k] of kinds.entries())assert.ok(k.size>=14,bottaHomes[i].name+' '+[...k])
 assert.deepEqual(bottaLife(2,777.7),bottaLife(2,777.7))
})
test('friends met on the lane stand still, and what they say fits what they do',()=>{
 const scenes=new Set()
 for(let t=0;t<1200;t+=.5)for(const g of bottaMeetings(t)){
  for(const i of g.members)assert.ok(!bottaLife(i,t).moving,t+' '+i)
  const key=g.members.join('-')
  scenes.add(key+g.scene)
  assert.ok(bottaTalk.scenes[key+(g.scene?'-'+g.scene:'')]?.length>=2,key+g.scene)
 }
 assert.ok(scenes.size>=15,[...scenes].join())
})
test('the 보따 book keeps short lines by those present and never repeats itself soon',()=>{
 const {scenes,topics:asks,stories,replies,moments,caught,gossip}=bottaTalk,all=[]
 for(const [key,list] of Object.entries(scenes)){
  const members=key.split('-').filter(k=>/^\d$/.test(k)).map(Number)
  for(const scene of list){
   all.push(scene)
   const lines=readScene(scene)
   assert.ok(new Set(lines.map(l=>l.who)).size>1,scene)
   for(const {who,text} of lines){assert.ok(members.includes(who),scene);assert.ok(text&&[...text].length<=42,text);assert.doesNotMatch(text,/^[*~_^\d]/)}
  }
 }
 assert.ok(all.length>=70);assert.equal(new Set(all.map(s=>s.slice(0,18))).size,all.length)
 for(const who of [0,1,2,3]){
  assert.ok(stories[who].length>=14&&asks[who].length>=9)
  for(const text of [...stories[who],...replies[who],...caught[who],...gossip[who],...Object.values(moments).flatMap(m=>m[who])])for(const page of text.split('|'))assert.ok(page&&[...page].length<=46,page)
  for(const [label,answer,echo] of asks[who]){assert.ok([...label].length<=12,label);assert.ok(answer.length>8&&echo.length>8&&[...answer].length<=60&&[...echo].length<=60,answer)}
  const memory={heard:[]},random=dice(who+3),told=new Set()
  for(let i=0;i<stories[who].length;i++)told.add(telling('botta',who,noon,memory,random).slice(-1)[0])
  assert.equal(told.size,stories[who].length)
 }
 const memory={heard:[]},random=dice(9),bodies=new Set()
 for(let i=0;i<scenes['0-1'].length;i++)bodies.add(overhearing('botta',[1,0],noon,memory,random).map(l=>l.text).find(x=>scenes['0-1'].some(s=>readScene(s)[0].text===x)))
 assert.equal(bodies.size,scenes['0-1'].length)
})
test('a first visit asks the well-known questions and later ones move on',()=>{
 const memory={heard:[]},random=dice(5),own=bottaHomes[0].choices,seen=new Set()
 assert.deepEqual(topics(0,own,memory,random),own)
 for(let i=0;i<3;i++)for(const t of topics(0,own,memory,random)){assert.ok(!seen.has(t[0])&&!own.includes(t));seen.add(t[0])}
 assert.equal(seen.size,9)
})
