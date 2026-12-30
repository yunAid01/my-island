import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {mount} from '../../src/render/wildlife/mount.ts'
import {onlineVisitors} from '../../src/render/people/online-visitors.ts'

const byPart=(root,name)=>root.children.find(child=>child.getObjectByName(name))

test('the same vehicle instance reappears after a switch and shoes follow both real cranks',()=>{
 const actor=friend(new Scene(),false),root=actor.root
 const ride=mount(actor)
 const count=root.children.length
 const sole=new Vector3()
 root.position.set(11,3,2)
 root.rotation.y=Math.PI-.01
 ride('bike',0,0)
 const bike=byPart(root,'pedal-1')
 assert.equal(root.children.length,count+1)
 const shoes=root.getObjectByName('riding-limbs').getObjectsByProperty('name','shoe')
 for(let i=1;i<=20;i++){
  root.rotation.y=-Math.PI+i*.01
  ride('bike',i*.05,.17)
  for(const [j,s] of [-1,1].entries()){
   shoes[j].localToWorld(sole.set(0,-.5,0))
   const center=bike.getObjectByName('pedal-'+s).getWorldPosition(new Vector3())
   assert.ok(center.distanceTo(sole)<1e-6)
  }
  // Passing through +pi must steer slightly to the right, not hard left.
  const turn=bike.getObjectByName('bike-bars').parent.rotation.y
  assert.ok(turn>0&&turn<.08)
 }
 for(const kind of ['motorbike','car','tank','dragon']){
  ride(kind,2,.1)
  assert.ok(!bike.visible)
  assert.equal(root.children.slice(count).filter(c=>c.visible).length,1)
 }
 const dragon=byPart(root,'stirrup1')
 for(const [j,s] of [-1,1].entries()){
  const stirrup=dragon.getObjectByName('stirrup'+s).getWorldPosition(new Vector3())
  assert.ok(stirrup.distanceTo(shoes[j].localToWorld(sole.set(0,-.5,0)))<1e-6)
 }
 ride(undefined,3,0)
 assert.ok(!root.children.slice(count).some(c=>c.visible))
 ride('bike',4,0)
 assert.ok(bike.visible)
 assert.equal(root.children.length,count+5)
})

test('remote riders have independent mounts and drop them on departure or an ordinary walking packet',()=>{
 for(const role of [0,3]){
  const scene=new Scene(),local=[friend(scene,false),friend(scene,true)]
  const guests=onlineVisitors(scene,local,role)
  const slot=role===0?2:0
  const a=guests.ordered[slot].root,b=guests.ordered[slot+1].root
  const pose={zone:'home',x:1,y:0,z:3,yaw:0,wave:false,action:'',age:0,seed:0}
  const draw=(vehicle,t)=>guests.draw(n=>({...pose,role:n,vehicle:n===slot?vehicle:'bike'}),'home',0,t,.03,t)
  draw('bike',1)
  const first=byPart(a,'pedal-1'),second=byPart(b,'pedal-1')
  assert.ok(first.visible&&second.visible&&first!==second)
  draw(undefined,2)
  assert.ok(!first.visible&&second.visible)
  guests.hide()
  assert.ok(!second.visible)
  draw('bike',4)
  assert.ok(first.visible&&second.visible)
  guests.draw(()=>null,'home',0,5,.03,5)
  assert.ok(!first.visible&&!second.visible)
 }
})
