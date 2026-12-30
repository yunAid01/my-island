import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/land/settlement.ts'
import {ground} from '../src/world/travel/journey.ts'
import {route} from '../src/world/land/footpath.ts'
import {bedSites,railSites,turnRail,railBlocks,tend,buySeeds,validMeadow,eastOpen,expandFarm,expansionCost} from '../src/world/farming/meadow.ts'
import {validProfile} from '../server/profile-state.js'

test('the west meadow is free, the east charges once and existing farms stay unlocked',()=>{
 const s=settlement(null)
 assert.equal(eastOpen(s),false)
 assert.ok(tend(s,'dig',11,0,0))
 assert.ok(turnRail(s,12,[]))
 assert.equal(eastOpen(s),false)
 assert.equal(tend(s,'dig',12,0,0),false)
 assert.equal(turnRail(s,13,[]),false)
 s.miles=expansionCost-1
 assert.equal(expandFarm(s),false)
 assert.equal(s.miles,expansionCost-1)
 s.miles=2*expansionCost
 assert.ok(expandFarm(s))
 assert.equal(expandFarm(s),false)
 assert.equal(s.miles,expansionCost)
 assert.equal(eastOpen(settlement(JSON.stringify(s))),true)
 assert.ok(tend(s,'dig',12,0,0))
 delete s.eastFarm
 assert.equal(eastOpen(s),true)
 assert.ok(tend(s,'restore',12,0,0))
 assert.equal(eastOpen(s),true)
 assert.ok(turnRail(s,13,[]))
 delete s.eastFarm
 assert.equal(eastOpen(s),true)
 assert.ok(turnRail(s,13,[]))
 assert.equal(eastOpen(s),true)
})

test('choose untouched turf, sow a bought seed, tend, harvest once and restore grass',()=>{
 let s=settlement(null)
 s.eastFarm=true
 const original=structuredClone(s.plots)
 const act=(op,t=1)=>tend(s,op,23,2,t)
 assert.ok(!act('plant'))
 assert.ok(act('dig'))
 assert.ok(!act('dig'))
 assert.ok(!act('plant'))
 assert.ok(buySeeds(s,2))
 assert.ok(s.miles<130)
 assert.ok(act('plant'))
 assert.equal(s.seeds[2],0)
 assert.ok(!act('restore'))
 assert.ok(!act('water'))
 s.can=true
 assert.ok(act('water'))
 assert.ok(turnRail(s,25,[]))
 assert.ok(validProfile({version:1,role:0,home:s,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}},0))
 s=settlement(JSON.stringify(s))
 assert.deepEqual(s.meadow.rails,[25])
 assert.ok(!act('harvest',120000))
 assert.ok(act('harvest',120001))
 assert.ok(!act('harvest',120002))
 assert.deepEqual(s.stock,[0,0,1])
 assert.ok(s.meadow.beds[23].dug)
 assert.ok(act('restore'))
 assert.equal(s.meadow.beds[23],null)
 assert.deepEqual(s.plots,original)
 assert.equal(s.harvested,1)
 assert.ok(!act('restore'))
 assert.ok(!tend(s,'dig',24,0,10))
 s.miles=0
 assert.ok(!buySeeds(s,0))
 assert.ok(!buySeeds(s,-1))
})

test('fences cannot trap an actor and leave every working position accessible',()=>{
 const s=settlement(null)
 s.eastFarm=true
 assert.equal(bedSites.length,24)
 assert.equal(railSites.length,26)
 for(const [i,r] of railSites.entries()){
  assert.ok(!turnRail(s,i,[r]))
  assert.ok(turnRail(s,i,[]))
  assert.ok(railBlocks(s.meadow,r.x,r.z))
 }
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!railBlocks(s.meadow,x,z)
 for(const {x,z} of bedSites){
  assert.equal(ground('home',0,x,z),0)
  assert.equal(ground('home',0,x,z+1.34),0)
  assert.ok(route({x:0,z:32},{x,z:z+1.34},pass).length)
 }
 for(const [i,r] of railSites.entries()){
  assert.ok(turnRail(s,i,[]))
  assert.ok(!railBlocks(s.meadow,r.x,r.z))
 }
 assert.ok(!turnRail(s,26,[]))
 assert.ok(validMeadow(s.meadow))
 for(const rails of [[0,0],[26],[-1],[1.5],['1']])assert.ok(!validMeadow({...s.meadow,rails}))
})
