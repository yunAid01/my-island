import test from 'node:test'
import assert from 'node:assert/strict'
import {homeCaught,homeClosers,homeGossip,homeMoments,homeReplies,homeStories} from '../../../../src/world/residents/dialogue/home-talk.ts'
import {homeScenes} from '../../../../src/world/residents/dialogue/home-scenes.ts'
import {isleTalk} from '../../../../src/world/residents/dialogue/isle-talk.ts'
import {choose,overhearing,readScene,telling} from '../../../../src/world/residents/dialogue/talk-weave.ts'
import {settle} from '../../../../src/world/community.ts'
import {recentNews,tellNews} from '../../../../src/world/residents/dialogue/island-news.ts'

const islands=Object.keys(isleTalk),noon={hour:'day',season:'봄',weekend:false}
const dice=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647
const pairs=n=>Array.from({length:n},(_,a)=>Array.from({length:n-a-1},(_,k)=>[a,a+k+1])).flat()
test('every pair on every island has its own scenes, in short lines by those present',()=>{
 for(const pair of pairs(5))assert.ok(homeScenes[pair.join('-')].length>=8,pair.join())
 for(const id of islands)for(const pair of pairs(4))assert.ok(isleTalk[id].scenes[pair.join('-')].length>=3,id+pair)
 const books=[homeScenes,...islands.map(id=>isleTalk[id].scenes)],all=[]
 for(const book of books)for(const [key,scenes] of Object.entries(book)){
  const members=key.split('-').filter(k=>/^\d$/.test(k)).map(Number)
  for(const scene of scenes){
   all.push(scene)
   const lines=readScene(scene)
   assert.ok(lines.length>=2&&new Set(lines.map(l=>l.who)).size>1,scene)
   for(const {who,text} of lines){assert.ok(members.includes(who),key+': '+scene);assert.ok(text.length>0&&[...text].length<=42,text);assert.doesNotMatch(text,/^[*~_^\d]/)}
  }
 }
 assert.equal(new Set(all).size,all.length)
})
test('stories, small talk and partings exist for every voice',()=>{
 const texts=[...homeCaught.flat(),...Object.values(homeGossip).flat(),...homeClosers.flat(),...homeReplies.flat(),...Object.values(homeMoments).flatMap(v=>{assert.equal(v.length,5);return v.flat()}),...homeStories.flat()]
 homeStories.forEach(s=>assert.ok(s.length>=16));assert.equal(new Set(homeStories.flat()).size,homeStories.flat().length)
 for(const id of islands){
  const {stories,replies,moments,caught,gossip}=isleTalk[id];texts.push(...caught,...gossip);assert.equal(caught.length+gossip.length,8)
  assert.equal(settle(id,0).residents.length,4)
  stories.forEach(s=>assert.equal(s.length,5));Object.values(moments).forEach(m=>assert.equal(m.length,4))
  texts.push(...stories.flat(),...replies.flat(),...Object.values(moments).flat())
 }
 for(const text of texts)for(const page of text.split('|'))assert.ok(page&&[...page].length<=46,page)
})
test('nothing heard comes back before the rest had its turn',()=>{
 const memory={heard:[]},random=dice(7),seen=[]
 for(let i=0;i<10;i++)seen.push(choose([...'abcdefghij'],k=>k,memory,random))
 assert.equal(new Set(seen).size,10)
 for(let i=0;i<60;i++){const next=choose([...'abcdefghij'],k=>k,memory,random);assert.ok(!seen.slice(-4).includes(next));seen.push(next)}
 assert.equal(memory.heard.length,10)
 for(const [id,members,count] of [['home',[3,4],8],['desert',[0,1],3]]){
  const m={heard:[]},r=dice(3),bodies=new Set()
  const book=(id==='home'?homeScenes:isleTalk[id].scenes)[members.join('-')]
  for(let i=0;i<count;i++){const said=overhearing(id,members,noon,m,r).map(l=>l.text);bodies.add(book.findIndex(s=>said.includes(readScene(s)[0].text)))}
  assert.equal(bodies.size,count,id)
 }
 const m={heard:[]},r=dice(11),told=new Set()
 for(let i=0;i<16;i++)told.add(telling('home',2,noon,m,r).slice(-2).join())
 assert.equal(told.size,16)
})
test('the long memory stays bounded and survives a returning visitor',()=>{
 const m={heard:Array.from({length:900},(_,i)=>'old'+i)},r=dice(5)
 for(let i=0;i<80;i++)overhearing('home',[0,2],noon,m,r)
 assert.equal(m.heard.length,900)
})
test('talk follows the weather, the place and what the player just did',()=>{
 const storm=Array.from({length:30},(_,i)=>telling('desert',0,{...noon,storm:true},{heard:[]},dice(i+2))[0])
 assert.ok(storm.filter(t=>t===isleTalk.desert.moments.weather[0]).length>12)
 const news=Array.from({length:60},(_,i)=>telling('home',0,{...noon,news:{kind:'travel',island:'얼음섬'}},{heard:[]},dice(i+2))[0])
 assert.ok(news.some(t=>t.includes('얼음섬')));assert.ok(!news.some(t=>t.includes('{')))
 // Friends talking among themselves never greet or question the player.
 const greetings=new Set(['again','travel','fish','harvest','monster'].flatMap(k=>homeMoments[k].flat()).concat(islands.flatMap(id=>[...isleTalk[id].moments.again,...isleTalk[id].moments.news])))
 for(const id of ['home',...islands])for(let i=0;i<60;i++){
  const lines=overhearing(id,[i%4,(i+1)%4],{...noon,again:true,news:{kind:'monster'}},{heard:[]},dice(i+2))
  assert.ok(!lines.some(l=>greetings.has(l.text)),id)
 }
 const pool=homeScenes['3-4-pool'].map(s=>readScene(s)[0].text)
 const wet=Array.from({length:30},(_,i)=>overhearing('home',[4,3],noon,{heard:[]},dice(i+2),'pool').some(l=>pool.includes(l.text)))
 assert.ok(wet.filter(Boolean).length>15)
 for(let i=0;i<30;i++)assert.ok(!overhearing('home',[3,4],noon,{heard:[]},dice(i+2)).some(l=>pool.includes(l.text)))
 tellNews({kind:'fish'},1000);assert.equal(recentNews(2000).kind,'fish');assert.equal(recentNews(1000+1200000),undefined)
})
