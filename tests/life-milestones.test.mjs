import test from 'node:test'
import assert from 'node:assert/strict'
import {lifeMilestones} from '../src/world/quests/life-milestones.ts'
import {settlement} from '../src/world/land/settlement.ts'
test('milestones use real cumulative collection, harvest, donation, expedition and owned furniture records only',()=>{
 const home=settlement(null),fish={}
 let result=lifeMilestones(home,fish)
 assert.equal(result.total,20)
 assert.equal(result.earned,0)
 assert.ok(result.tracks.every(t=>t.next!==undefined&&t.steps.every(s=>!s.earned)))
 home.caught=30
 home.harvested=100
 home.furniture=[0,0,1,2]
 home.badges=['home','lava','ice','lava']
 fish['귤빛돔']={count:0,total:1,best:20,donated:true}
 home.insects={counts:[0,0,0,0,0,0],total:[1,1,0,0,0,0],ready:[0,0,0,0,0,0],donated:[0,1]}
 const before=JSON.stringify({home,fish})
 result=lifeMilestones(home,fish)
 assert.equal(result.earned,8)
 assert.deepEqual(result.tracks.map(t=>t.value),[30,3,100,2,3])
 assert.deepEqual(result.tracks.map(t=>t.next?.target),[100,10,300,3,8])
 assert.equal(JSON.stringify({home,fish}),before)
})
test('long goals stay earned from records after breaks; no clock, expiry or resource claims',()=>{
 const home=settlement(null)
 home.caught=300;home.harvested=300
 const first=lifeMilestones(home,{})
 assert.equal(first.tracks[0].next,undefined)
 assert.ok(first.tracks[0].steps.every(s=>s.earned))
 assert.deepEqual(lifeMilestones(home,{}),first)
})
