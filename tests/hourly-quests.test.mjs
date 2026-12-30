import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform} from '../src/world/land/settlement.ts'
import {hourlyQuest,migrateQuests,questProgress,validQuests} from '../src/world/quests/hourly-quests.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'

const at=Date.parse('2026-12-21T23:59:59+09:00'),hour=3600000
const run=(home,q,who,t=at,roll=0)=>hourlyQuest(home,q,who,t).run(()=>roll).quests

test('an hour starts with acceptance, survives midnight and is independent for each sender',()=>{
 const home=settlement(null)
 const opened=run(home,[],4)
 assert.ok(validQuests(opened))
 assert.equal(hourlyQuest(home,opened,4,at+1).text,'부탁 확인')
 const deliver=hourlyQuest(home,opened,83,at+90000)
 assert.equal(deliver.text,'편지 전달')
 const {quests}=deliver.run()
 assert.equal(deliver.run().quests,undefined)
 assert.equal(home.miles,160)
 assert.equal(hourlyQuest(home,quests,4,at+hour-1),undefined)
 assert.equal(hourlyQuest(home,quests,4,at+hour).text,'부탁 받기')
 assert.equal(hourlyQuest(home,quests,83,at+90000).text,'부탁 받기')
 assert.equal(questProgress(home,quests,at+90000)[0].next,at+hour)
 assert.deepEqual(questProgress(home,quests,at+hour),[])
})

test('concurrent tasks keep their original baseline, remain claimable and pay once each',()=>{
 const home=settlement(null)
 home.caught=3
 const tutorial=run(home,run(home,[],1),2)
 const fishing=run(home,tutorial,1,at+hour)
 const concurrent=run(home,fishing,83,at+hour+100)
 assert.equal(hourlyQuest(home,concurrent,1,at+3*hour).text,'부탁 확인')
 assert.equal(questProgress(home,concurrent,at+3*hour).length,2)
 assert.equal(hourlyQuest(home,concurrent,1,at+3*hour).run().quests,undefined)
 perform(home,{type:'catch',i:0},at+3*hour)
 const progress=questProgress(home,concurrent,at+3*hour)
 assert.ok(progress.every(p=>p.ready&&p.current===p.goal&&p.reward===30&&p.description.length))
 const first=run(home,concurrent,1,at+3*hour)
 assert.equal(home.miles,190)
 assert.equal(questProgress(home,first,at+3*hour)[0].from,83)
 const second=run(home,first,83,at+3*hour)
 assert.equal(home.miles,220)
 assert.equal(hourlyQuest(home,second,1,at+3*hour).text,'부탁 받기')
 assert.equal(run(home,second,1,at+3*hour).length,2)
 assert.equal(home.miles,220)
})

test('pending legacy letters, harvest and logging requests retain their progress',()=>{
 const home=settlement(null)
 home.letter=3
 const legacy=migrateQuests(home,undefined,at)
 assert.equal(home.letter,3)
 assert.equal(run(home,legacy,2)[0].done,true)
 assert.equal(home.letter,-1)
 for(const kind of [2,3]){
  const previous={from:81,done:1,kind,topic:1,day:20000,base:kind===2?4:at+hour-1}
  home.harvested=4
  const q=migrateQuests(home,previous,at)
  assert.equal(questProgress(home,q,at)[0].ready,false)
  if(kind===2)home.harvested++
  else home.cut[0]=at+hour
  assert.equal(questProgress(home,q,at+10)[0].ready,true)
  home.miles=Number.MAX_SAFE_INTEGER
  assert.equal(run(home,q,81,at+10),undefined)
  home.miles=1
  assert.equal(run(home,q,81,at+10)[0].done,true)
  assert.equal(home.miles,31)
  assert.deepEqual(migrateQuests(home,{...previous,from:-1},at),[])
 }
})

test('farming and orchard requests require a new action and the right tools',()=>{
 const h=settlement(null)
 const first=run(h,run(h,[],0),1)
 const offer=roll=>{let i=0;return hourlyQuest(h,first,0,at+hour).run(()=>i++===0?roll:0).quests}
 assert.equal(offer(0)[0].kind,1)
 h.can=true
 h.harvested=5
 const vegetables=offer(.99)
 assert.equal(vegetables[0].kind,2)
 assert.equal(questProgress(h,vegetables,at+hour)[0].current,0)
 h.harvested++
 assert.equal(questProgress(h,vegetables,at+hour)[0].current,1)
 h.axe=true
 h.cut.fill(at+hour+1)
 assert.equal(offer(.99)[0].kind,2)
 const tree={kind:0,ready:at,grown:at,felled:false}
 h.orchard={trees:[tree,null,null,null,null,null],seeds:[0,0,0]}
 const wood=offer(.99)
 assert.equal(wood[0].kind,3)
 assert.equal(questProgress(h,wood,at+hour)[0].ready,false)
 tree.felled=true
 tree.grown=tree.ready=at+2*hour+1
 assert.equal(questProgress(h,wood,at+2*hour)[0].ready,true)
})

test('local and online saves allow every resident once and reject malformed records',async()=>{
 const cache=new Map()
 const open=()=>openProfile(0,null,{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},()=>{})
 const p=await open(),h=p.state.home
 const ids=Array.from({length:84},(_,i)=>i).filter(i=>i===4||i%10<4)
 let all=run(h,run(h,[],0),1)
 for(const id of ids.slice(1))all=run(h,all,id)
 assert.equal(all.length,37)
 assert.ok(validQuests(all))
 p.state.quests=all
 assert.equal(p.change(),true)
 assert.ok(validProfile(p.state,0))
 assert.deepEqual((await open()).state.quests,all)
 for(const who of [5,14,84,90,-1,1.5])assert.equal(hourlyQuest(h,all,who,at),undefined)
 const [q]=all
 for(const bad of [null,{},Array(1),[null],[q,q],[...all,q],...[{from:5},{from:84},{from:-1},{accepted:-1},
  {accepted:Number.MAX_SAFE_INTEGER},{accepted:{toString:null}},{kind:7},{topic:999},{base:1.5},{done:1},{bonus:300}].map(patch=>[{...q,...patch}])]){
  assert.equal(validQuests(bad),false)
  assert.equal(validProfile({...p.state,quests:bad},0),false)
 }
})
