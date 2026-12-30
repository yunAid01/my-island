import test from 'node:test'
import assert from 'node:assert/strict'
import {wardrobe,validLooks} from '../src/world/wardrobe/wardrobe.ts'
import {readPose} from '../src/world/talk/pair.ts'

test('both visitors agree on each outfit and retain personal choices after parting',()=>{
 const yun=[0,1,2,1,3],park=[1,0,0,2,1]
 const a=wardrobe(0,yun),b=wardrobe(1,park)
 function meet(){
  const first=a.packet(),second=b.packet()
  return [a.observe(second),b.observe(first)]
 }
 assert.deepEqual(meet(),[[0,2,1,3,0],[0,2,1,3,0]])
 b.choose(1,0)
 a.choose(2,2)
 assert.deepEqual(meet(),[[0,0,2,3,0],[0,0,2,3,0]])
 assert.deepEqual(a.observe(),[0,2,2,3,0])
 assert.deepEqual(b.observe(),[1,0,2,1,0])
 assert.deepEqual(yun,[0,1,2,1,3])
 assert.deepEqual(park,[1,0,0,2,1])
})

test('simultaneous edits agree independently of arrival order and the next click wins',()=>{
 const a=wardrobe(0,[0,0,0,0,0]),b=wardrobe(1,[0,0,0,0,0])
 a.choose(3,1);b.choose(3,2)
 assert.equal(a.observe(b.packet())[3],b.observe(a.packet())[3])
 b.choose(3,3)
 assert.equal(a.observe(b.packet())[3],3)
 assert.equal(b.observe(a.packet())[3],3)
})

test('only five bounded outfit choices are allowed and legacy packets still work',()=>{
 const pose={role:0,zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0}
 assert.ok(readPose(pose,1))
 const looks=wardrobe(0,[0,0,1,2,3]).packet()
 assert.ok(validLooks(looks))
 assert.ok(validLooks(looks.slice(0,4)))
 assert.equal(validLooks(looks.slice(0,3)),false)
 assert.ok(readPose({...pose,looks},1))
 for(const data of [null,{},[],[...looks,[1,1]],...[-1,1.5,NaN,'1',3].map(n=>[[1,n],...looks.slice(1)]),[[Infinity,0],...looks.slice(1)]]){
  assert.equal(validLooks(data),false)
  assert.equal(readPose({...pose,looks:data},1),null)
 }
})

test('a conversation can hold only one of the five island neighbors',()=>{
 const pose={role:0,zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0}
 for(const visiting of [0,1,2,3,4])assert.ok(readPose({...pose,visiting},1))
 for(const visiting of [-1,5,1.2,'3',null])assert.equal(readPose({...pose,visiting},1),null)
 assert.equal(readPose({...pose,zone:'ice',visiting:1},1),null)
})
