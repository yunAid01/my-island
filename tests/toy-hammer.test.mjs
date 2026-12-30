import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {chargeOf,hammerHits,hammerReactions,nearestFriend,whirlAge} from '../src/world/monsters/toy-hammer.ts'

const pose=(role,x,fields={})=>({role,zone:'home',seed:0,x,y:0,z:1,yaw:0,wave:false,action:'',age:0,...fields})
test('only the winning strike supplies pressure for its own target',()=>{
 const a=pose(2,0,{action:'hammer',hammerTarget:1,age:.625,hammerPower:75})
 const b=pose(1,1),other={...a,role:3,hammerPower:100,age:.35}
 assert.equal(readPose(publicPose(a),0).hammerPower,75)
 for(const hammerPower of [0,101,-1,.5,'30',null]){
  assert.equal(readPose({...a,hammerPower},0),null)
  assert.equal(publicPose({...a,hammerPower}).hammerPower,undefined)
 }
 for(const edit of [{action:''},{hammerTarget:undefined},{zone:'room'}])assert.equal(readPose({...a,...edit},0),null)
 assert.deepEqual(hammerReactions([b,other,a]).pressure,[0,.75,0,0])
 for(const edit of [{hammerOff:true},{x:4}]){
  assert.deepEqual(hammerReactions([{...b,...edit},a]).pressure,[0,0,0,0])
 }
})
test('pick a single nearest willing seat independent of the two-player pair',()=>{
 const a=pose(0,0),b=pose(1,1.95),c=pose(2,-1.08),d=pose(3,.9)
 assert.equal(nearestFriend([a,b,c,d],0),d)
 assert.equal(nearestFriend([d,c,b,a],2),a)
 assert.equal(nearestFriend([a,b,c,{...d,hammerOff:true}],0),c)
 for(const fields of [{hammerOff:true},{x:2.21},{y:1},{vehicle:'bike'},{fall:true},{carpool:{driver:1,token:2,yes:true}}]){
  assert.equal(nearestFriend([a,{...d,...fields}],0),undefined)
 }
 assert.equal(nearestFriend([{...a,hammerOff:true},d],0),undefined)
})
test('only the chosen friend reacts during contact, even if a different friend passes closer',()=>{
 const strike=pose(2,0,{action:'hammer',hammerTarget:3,age:.625})
 const friend=pose(3,1.8),bystander=pose(0,.95)
 assert.deepEqual(hammerHits([strike,bystander,friend]),[0,0,0,1])
 for(const change of [{hammerOff:true},{x:3},{y:2},{role:1}]){
  assert.deepEqual(hammerHits([strike,bystander,{...friend,...change}]),[0,0,0,0])
 }
 for(const age of [0,.3,.93,1.2]){
  assert.deepEqual(hammerHits([{...strike,age},friend]),[0,0,0,0])
 }
})
test('public packets validate the global target, preserve opt-out and strip private data',()=>{
 for(const self of [0,1,2,3]){
  const role=3-self
  const p=pose(role,0,{action:'hammer',hammerTarget:self})
  const sent=publicPose({...p,privatePreference:'secret'})
  assert.equal(readPose(sent,self).hammerTarget,self)
  assert.equal('privatePreference' in sent,false)
  assert.equal(readPose(publicPose(pose(role,0,{hammerOff:true})),self).hammerOff,true)
  for(const changes of [{action:''},{zone:'room'},{zone:'travel'},{hammerOff:true},{hammerOff:1},...[-1,role,4,null,'2',2.5].map(hammerTarget=>({hammerTarget}))]){
   assert.equal(readPose({...p,...changes},self),null)
  }
 }
})
test('a whirl travels as a hammer action that no page counts as a hit',()=>{
 for(const held of [0,.2,1,1.8,60]){
  const age=whirlAge(held),p=pose(2,0,{action:'hammer',hammerTarget:1,age})
  assert.ok(age>1&&age<=2);assert.equal(readPose(publicPose(p),0).age,age)
  assert.deepEqual(hammerHits([p,pose(1,1)]),[0,0,0,0])
 }
 assert.deepEqual([0,.18,1.8,9].map(chargeOf),[0,0,100,100])
})
