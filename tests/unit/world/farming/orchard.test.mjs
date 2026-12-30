import assert from 'node:assert/strict'
import test from 'node:test'
import {settlement,perform,regrowth} from '../../../../src/world/land/settlement.ts'
import {orchardAction,orchardSites,fruitTrees,validOrchard,treeStage,treeBlocks} from '../../../../src/world/farming/orchard.ts'
import {ground} from '../../../../src/world/travel/journey.ts'
import {route} from '../../../../src/world/land/footpath.ts'
import {dailyQuest} from '../../../../src/world/quests/daily.ts'

test('every existing stump returns exactly one real hour after each chop, even after reload',()=>{
 const home=settlement(null),t=1770000000000
 home.axe=true
 assert.equal(regrowth,3600000)
 for(const i of home.cut.keys())assert.ok(perform(home,{type:'chop',i},t+i))
 const saved=settlement(JSON.stringify(home))
 for(const i of saved.cut.keys()){
  assert.equal(saved.cut[i],t+i+3600000)
  assert.equal(perform(saved,{type:'chop',i},t+i+3599999),false)
  assert.equal(perform(saved,{type:'chop',i},t+i+3600000),true)
 }
})

test('choose a plot and tree species, grow, sell ripe fruit once, chop and regrow at the one-hour mark',()=>{
 const s=settlement(null)
 s.axe=true
 assert.equal(orchardAction(s,'create',0,0,0),'')
 assert.ok(validOrchard(s.orchard))
 assert.equal(s.orchard.trees.length,6)
 s.miles=500;assert.equal(orchardAction(s,'expand',0,0,0),'')
 for(const i of fruitTrees.keys()){
  const tree=fruitTrees[i]
  const before=s.miles
  assert.ok(orchardAction(s,'plant',i,i,0))
  assert.equal(orchardAction(s,'buy',0,i,10),'')
  assert.equal(s.miles,before-tree.price)
  assert.equal(orchardAction(s,'plant',i,i,20),'')
  assert.equal(s.orchard.seeds[i],0)
  assert.ok(orchardAction(s,'plant',i,i,21))
  const t=s.orchard.trees[i].ready
  assert.equal(treeStage(s.orchard.trees[i],20),'sprout')
  assert.ok(orchardAction(s,'pick',i,i,t-1))
  assert.equal(orchardAction(s,'pick',i,i,t),'')
  assert.equal(treeStage(s.orchard.trees[i],t),'tree')
  assert.ok(orchardAction(s,'pick',i,i,t))
  assert.equal(s.miles,before-tree.price+tree.sale)
  assert.equal(orchardAction(s,'chop',i,i,t+100),'')
  const cut=s.orchard.trees[i]
  assert.equal(treeStage(cut,t+101),'stump')
  assert.ok(orchardAction(s,'chop',i,i,t+3600099))
  assert.equal(treeStage(cut,t+3600100),'ripe')
 }
 assert.equal(s.wood,3*fruitTrees.length)
 assert.deepEqual(settlement(JSON.stringify(s)).orchard,s.orchard)
})

test('tree stock, bad input and corrupted optional plots never spend twice or invalidate a home',()=>{
 const s=settlement(null)
 assert.equal(orchardAction(s,'buy',0,0,1),'')
 s.miles=0
 const original=structuredClone(s)
 assert.ok(orchardAction(s,'buy',0,2,1))
 assert.ok(orchardAction(s,'buy',0,-1,1))
 assert.ok(orchardAction(s,'plant',6,0,1))
 assert.ok(orchardAction(s,'chop',0,0,1))
 assert.deepEqual(s,original)
 for(const orchard of [null,{},[],{seeds:[0,0,0],trees:[]},{...s.orchard,seeds:[2,-1,0]}]){
  assert.equal(validOrchard(orchard),false)
  const loaded=settlement(JSON.stringify({...s,orchard}))
  assert.equal(loaded.orchard,undefined)
  assert.equal(loaded.miles,0)
 }
})

test('all orchard slots are walkable and their tools remain reachable after the orchard fills',()=>{
 const s=settlement(null)
 s.miles=1000
 assert.equal(orchardAction(s,'create',0,0,0),'')
 assert.equal(orchardAction(s,'expand',0,0,0),'')
 assert.equal(orchardSites.length,12)
 for(const [slot,[x,z]] of orchardSites.entries()){
  assert.equal(ground('home',0,x,z),0)
  assert.equal(orchardAction(s,'buy',0,0,0),'')
  assert.equal(orchardAction(s,'plant',slot,0,1),'')
 }
 const ok=(x,z)=>ground('home',0,x,z)!==null&&!treeBlocks(s.orchard,x,z)
 for(const [x,z] of orchardSites){
  assert.ok(!ok(x,z))
  for(const d of [1.34,2.04])assert.ok(route({x:10,z:10},{x,z:z+d},ok).length)
 }
})

test('north extension charges once and keeps the southern crop and seed inventory after reload',()=>{
 const s=settlement(null)
 orchardAction(s,'buy',0,0,0)
 orchardAction(s,'buy',0,1,0)
 orchardAction(s,'plant',0,0,0)
 const previous=structuredClone(s.orchard)
 assert.ok(orchardAction(s,'plant',6,1,1))
 s.miles=0
 assert.ok(orchardAction(s,'expand',0,0,1))
 assert.deepEqual(s.orchard,previous)
 s.miles=1000
 assert.equal(orchardAction(s,'expand',0,0,2),'')
 const miles=s.miles
 assert.ok(miles<1000)
 assert.ok(orchardAction(s,'expand',0,0,3))
 assert.equal(s.miles,miles)
 assert.deepEqual(s.orchard.trees.slice(0,6),previous.trees)
 assert.equal(orchardAction(s,'plant',11,1,3),'')
 assert.deepEqual(settlement(JSON.stringify(s)).orchard,s.orchard)
})

test('a daily logging request counts a new orchard chop even if all wild stumps are resting',()=>{
 const home=settlement(null),now=1_770_000_000_000
 home.axe=true
 home.letter=1
 home.cut.fill(now+60000)
 orchardAction(home,'buy',0,0,now-300000)
 orchardAction(home,'plant',0,0,now-300000)
 const first=dailyQuest(home,undefined,0,now).run().daily
 const next=dailyQuest(home,first,0,now).run(()=>.99).daily
 assert.equal(next.kind,3)
 assert.equal(dailyQuest(home,next,0,now).text,'부탁 확인')
 assert.equal(orchardAction(home,'chop',0,0,now+1),'')
 assert.equal(dailyQuest(home,next,0,now+2).text,'보상 받기')
})
