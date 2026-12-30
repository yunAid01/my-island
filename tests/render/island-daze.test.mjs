import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Vector3} from 'three'
import {dazeSeconds,tossSeconds,trainDaze} from '../../src/render/island-wide/daze.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'

test('a knock from the train carries you clear, dazes you for ten seconds and then wears off',()=>{
 const said=[],daze=trainDaze(text=>said.push(text)),p=new Vector3(0,0,0)
 assert.deepEqual(daze.steer(1,0,5),{x:1,z:0});assert.equal(daze.on(),false)
 daze.hit(p,{x:3,z:1},.2,5)
 assert.equal(daze.on(),true);assert.equal(daze.toss(p,5+tossSeconds/2),true);assert.ok(p.x>0&&p.x<3&&p.y===.2)
 assert.equal(daze.toss(p,5.01+tossSeconds),false)
 assert.deepEqual(daze.steer(1,0,5.8),{x:0,z:0})
 const wobble=daze.steer(1,0,8);assert.ok(wobble.x>0&&Math.hypot(wobble.x,wobble.z)<.51)
 daze.hit(p,{x:3,z:1},.2,8);assert.equal(said.length,1,'said once')
 assert.deepEqual(daze.steer(0,1,8+dazeSeconds),{x:0,z:1});assert.equal(daze.on(),false)
})
test('stars turn over every dazed head and are put away afterwards',()=>{
 const daze=trainDaze(()=>{}),a=new Group(),b=new Group();a.userData.dizzy=true
 daze.draw([a,b],1);daze.draw([a,b],2)
 assert.equal(a.getObjectByName('daze-stars').visible,true);assert.equal(b.children.length,0)
 a.userData.dizzy=undefined;daze.draw([a,b],3);assert.equal(a.getObjectByName('daze-stars').visible,false)
})
test('all four seats can tell the others that they are dazed',()=>{
 for(let role=0;role<4;role++){
  const pose={role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0},other=(role+1)%4
  assert.equal(readPose(JSON.parse(JSON.stringify(publicPose({...pose,dizzy:true}))),other)?.dizzy,true)
  assert.equal(readPose({...pose,dizzy:1},other),null)
  assert.equal(publicPose({...pose,zone:'sky',dizzy:true}).dizzy,undefined)
 }
})
