import test from 'node:test'
import assert from 'node:assert/strict'
import {readPose,samePlace,islandClock,peerLift} from '../src/world/talk/pair.ts'
import {jumpHeight,airtime} from '../src/world/land/moon.ts'
import {phenomenon} from '../src/world/talk/community.ts'
const p={role:1,zone:'home',seed:0,x:1,y:2,z:3,yaw:0,wave:true,action:'',age:0}
test('ignore own packets and invalid coordinates',()=>{
 assert.ok(readPose(p,0))
 for(const bad of [null,{}, {...p,role:0},{...p,zone:'unknown'},{...p,x:Infinity},{...p,z:999},{...p,seed:-2},{...p,wave:'x'}])assert.equal(readPose(bad,0),null)
})
test('do not show a partner from another island, terrain variant or train',()=>{
 assert.ok(samePlace(p,'home',0))
 assert.ok(!samePlace(p,'sky',0))
 assert.ok(!samePlace({...p,zone:'sky',seed:2},'sky',1))
 assert.ok(!samePlace({...p,zone:'travel'},'home',0))
})
test('trip proposals bind both players to one valid island and variant',()=>{
 const trip={id:'run123',index:3,variant:17,stage:'offer'}
 assert.deepEqual(readPose({...p,trip},0)?.trip,trip)
 for(const bad of [{index:0},{index:10},{variant:100},{stage:'invalid'},{id:3}]){
  assert.equal(readPose({...p,trip:{...trip,...bad}},0),null)
 }
})
test('online weather and volcano impacts use server time across separate session clocks',()=>{
 const yun=islandClock(),park=islandClock()
 const stamp=1700000000000
 for(let n=0;n<260;n++){
  const a=yun(.1*n,stamp+100*n),b=park(127+.1*n,stamp+100*n)
  assert.ok(Math.abs(a-b)<.000001)
  for(const id of ['lava','ice','amazon','sky','desert','deep','squirrel']){
   const left=phenomenon(id,a,2,1),right=phenomenon(id,b,2,1)
   assert.equal(left.fall,right.fall)
   assert.equal(left.message,right.message)
   assert.ok(Math.abs(left.x-right.x)+Math.abs(left.z-right.z)<.00001)
  }
 }
 const local=islandClock()
 assert.equal(local(12.5),12.5)
 assert.equal(local(21,100000),100)
 assert.ok(Math.abs(local(21.1,99900)-100.09)<.00001)
})
test('a delayed lunar pose follows the same arc, lands without a final packet and never lifts another island',()=>{
 const pose=readPose({...p,zone:'moon',jump:.2},0)
 assert.equal(peerLift(pose,.9),jumpHeight(1.1))
 assert.equal(peerLift(pose,airtime),0)
 assert.equal(peerLift(p,.1),0)
 for(const jump of [airtime,-.1,NaN,Infinity,'0.4'])assert.equal(readPose({...p,zone:'moon',jump},0),null)
 assert.equal(readPose({...p,jump:.2},0),null)
 assert.equal(readPose({...p,fall:1},0),null)
 assert.equal(readPose({...p,zone:'lava',fall:true,action:'build',age:.8},0).fall,true)
})
test('a partner receives the cast, bite, net and catch with bounded water and species data',()=>{
 for(const phase of ['cast','wait','bite','miss','caught'])for(const net of [false,true]){
  const fishing={phase,net,level:.42,distance:3.45,seconds:.26,species:phase==='caught'?0:undefined}
  const pose={...p,tool:net?'net':'rod',action:'fish',fishing}
  assert.deepEqual(readPose(pose,0),pose)
  for(const bad of [{phase:'junk'},{net:1},{seconds:-1},{seconds:400},{level:NaN},{distance:-2},{distance:Infinity},{species:9999}]){
   assert.equal(readPose({...pose,fishing:{...fishing,...bad}},0),null)
  }
  assert.equal(readPose({...pose,action:''},0),null)
 }
 assert.ok(readPose({...p,action:'fish'},0))
})
