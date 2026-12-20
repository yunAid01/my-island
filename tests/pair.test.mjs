import test from 'node:test'
import assert from 'node:assert/strict'
import {readPose,samePlace} from '../src/world/pair.ts'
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
