import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {insects,bugAt,catchBug,donateBug,readyAfter,nearBug} from '../src/world/insects.ts'
import {readPose,publicPose} from '../src/world/pair.ts'
import {ground} from '../src/world/journey.ts'
import {forageSites,homeReserved} from '../src/world/forage.ts'

test('walk-up spots lead to six distinct, reachable bugs at every wing phase',()=>{
 const s=settlement(null)
 const flowers=forageSites().filter(p=>p.kind==='flower')
 assert.equal(new Set(insects.map(p=>p.name)).size,6)
 for(const [i,spot] of insects.entries()){
  assert.ok(flowers.some(p=>Math.hypot(p.x-spot.x,p.z-spot.z)<.1),spot.name)
  assert.ok(!homeReserved(spot.x,spot.z),spot.name)
  const p={x:spot.x,z:spot.z+1.6}
  assert.notEqual(ground('home',0,p.x,p.z),null)
  for(let time=0;time<30;time+=.5)assert.equal(nearBug(s,p,time,5000)?.i,i)
  assert.equal(catchBug(s,i,{x:0,z:0},1,5000),false)
  assert.equal(catchBug(s,i,p,1,5000),true)
  assert.equal(nearBug(s,p,1,5000),undefined)
  assert.equal(catchBug(s,i,p,2,5000+readyAfter-1),false)
  assert.equal(catchBug(s,i,p,3,5000+readyAfter),true)
  assert.equal(donateBug(s,i),true)
  assert.equal(donateBug(s,i),false)
  assert.equal(s.insects.total[i],2)
  assert.equal(s.insects.counts[i],1)
 }
 const state={version:1,role:0,home:s,fish:{},gifts:[],tool:'net',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}}
 assert.ok(validProfile(state,0))
 assert.deepEqual(settlement(JSON.stringify(s)),s)
 s.insects.counts[0]++
 assert.equal(validProfile(state,0),false)
 assert.equal(settlement(JSON.stringify(s)).insects,undefined)
})
test('donations survive saving while a caught insect cannot be recaptured or donated twice',()=>{
 let s=settlement(null)
 const p=bugAt(1,40)
 assert.equal(donateBug(s,1),false)
 assert.ok(catchBug(s,1,p,40,5000))
 assert.ok(donateBug(s,1))
 s=settlement(JSON.stringify(s))
 assert.equal(catchBug(s,1,p,40,5001),false)
 assert.equal(donateBug(s,1),false)
 assert.equal(s.insects.counts[1],0)
 assert.deepEqual(s.insects.donated,[1])
})
test('peer net catches publish only the insect id and require a real species, home and a net',()=>{
 const fishing={phase:'caught',net:true,level:1.1,distance:1.6,seconds:.3,insect:0,privateData:'private'}
 const p={role:2,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,age:0,wave:false,action:'fish',tool:'net',fishing}
 const view=publicPose(p)
 assert.equal(view.fishing.privateData,undefined)
 assert.equal(readPose(view,0).fishing.insect,0)
 for(const bad of [{insect:6},{net:false},{species:0},{phase:'miss'}])
  assert.equal(readPose({...p,fishing:{...fishing,...bad}},0),null)
 assert.equal(readPose({...p,zone:'ice'},0),null)
})
