import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {onlineVisitors} from '../../src/render/people/online-visitors.ts'

test('remote owners and visitors change independently and return from a trip wearing their chosen clothes',()=>{
 for(const role of [0,3]){
  const scene=new Scene(),local=[friend(scene,false),friend(scene,true)]
  const guests=onlineVisitors(scene,local,role),slot=role===0?2:0
  const a=guests.ordered[slot].root,b=guests.ordered[slot+1].root
  const draw=(zone,wearing)=>guests.draw(n=>({role:n,zone,seed:0,x:1,y:0,z:3,yaw:0,wave:false,action:'',age:0,
   wearing:n===slot?wearing:3}),zone,0,1,.02,1)
  draw('home',1)
  const first=a.getObjectByName('boutique-coat'),second=b.getObjectByName('boutique-coat')
  assert.ok(first?.visible&&second?.visible)
  const original=first.geometry
  assert.notEqual(original,second.geometry)
  draw('ice',1)
  assert.equal(first.visible,false)
  assert.ok(a.getObjectByName('travel-hat').visible)
  draw('home',2)
  assert.ok(first.visible&&second.visible)
  assert.notEqual(original,first.geometry)
  guests.hide()
  draw('home',undefined)
  assert.equal(first.visible,false)
  assert.equal(a.getObjectByName('home-outfit').visible,true)
  assert.equal(second.visible,true)
 }
})
