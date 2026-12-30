import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform,stage,regrowth} from '../src/world/land/settlement.ts'
import {retireAnnex} from '../src/world/homes/annex.ts'
import {celebrate} from '../src/world/quests/celebrate.ts'
test('seed, water, real-time growth, reload, harvest and sale only pay once',()=>{
 let s=settlement(null)
 const act=(type,now=0)=>perform(s,{type,i:0},now)
 assert.equal(act('water'),false)
 assert.equal(act('plant'),false)
 assert.ok(act('dig'))
 assert.equal(act('dig'),false)
 assert.ok(act('plant'))
 assert.equal(act('water'),false)
 assert.ok(act('can'))
 assert.equal(act('can'),false)
 assert.ok(act('water',10))
 assert.equal(act('water',20),false)
 assert.equal(act('harvest',500),false)
 s=settlement(JSON.stringify(s))
 assert.equal(stage(s.plots[0],1000000),3)
 assert.ok(act('harvest',1000000))
 assert.equal(act('harvest',1000000),false)
 assert.equal(s.stock[0],1)
 assert.ok(act('sell'))
 assert.equal(act('sell'),false)
})
test('tool and wood costs, regrowth and capped upgrades',()=>{
 const s=settlement(null)
 const act=(type,i=0,t=100)=>perform(s,{type,i},t)
 assert.equal(act('chop'),false)
 assert.ok(act('axe'))
 for(let i=0;i<3;i++)assert.ok(act('chop',i))
 assert.equal(s.wood,9)
 assert.equal(act('chop'),false)
 assert.ok(act('chop',0,100+regrowth))
 s.miles=9999
 assert.equal(s.wood,12)
 s.wood=100
 for(let j=0;j<3;j++)assert.ok(act('upgrade'))
 assert.equal(act('upgrade'),false)
 assert.deepEqual(s.levels,[3,0])
 assert.equal(act('upgrade',-1),false)
 assert.deepEqual(settlement('{'),settlement(null))
})
test('catch celebration lifts off, lands and restores the walking camera',()=>{
 assert.equal(celebrate(0).lift,0)
 assert.ok(celebrate(.94).lift>.2)
 assert.equal(celebrate(1.9).lift,0)
 assert.equal(celebrate(3.6).focus,0)
})

test('a finished annex is refunded once and its furniture goes back to stock',()=>{
 const s=settlement(null);Object.assign(s,{built:true,wood:2,miles:50,furniture:[3,3,5],furnitureRooms:{'0.0':[{index:3,x:0,z:0,turn:0}],'2.0':[{index:3,x:1,z:0,turn:0},{index:5,x:-1,z:0,turn:0}]}})
 assert.ok(retireAnnex(s));assert.deepEqual([s.built,s.wood,s.miles],[false,11,170])
 assert.deepEqual(s.furniture,[3,3,5]);assert.deepEqual(Object.keys(s.furnitureRooms),['0.0'])
 assert.equal(retireAnnex(s),false);assert.deepEqual([s.wood,s.miles],[11,170])
 assert.deepEqual(settlement(JSON.stringify(s)).furnitureRooms,s.furnitureRooms)
})
