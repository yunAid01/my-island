import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {roomCamera} from '../../src/render/room/room.ts'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {cottagePlan} from '../../src/world/residents/home/cottage-plan.ts'
import {indoorPose,roommates} from '../../src/render/people/roommates.ts'

function room(key='house:0'){
 const scene=new Scene(),actor=new Group(),camera=new PerspectiveCamera(46,.46,.1,90)
 const plan=key.startsWith('cottage:')?cottagePlan('kang'):housePlan(0)
 actor.position.set(0,0,plan.entry);actor.rotation.y=Math.PI
 scene.add(actor);camera.position.set(.5,6.75,10.6);camera.lookAt(0,.9,1.75)
 return {scene,actor,camera,key,clear:plan.clear,focus:false}
}
const peer=(view,role=1)=>({...indoorPose(view),role,wearing:2})

test('a second arrival is visible at the same doorway, walks, turns and leaves',()=>{
 for(const key of ['house:0','annex','cottage:kang']){
  const team=roommates(),view=room(key),p=peer(view)
  assert.equal(p.z,view.actor.position.z)
  assert.equal(p.room,key)
  assert.equal(team.draw(view,[p],0,.05),'1')
  const other=team.root(1)
  assert.equal(other.parent,view.scene)
  assert.ok(other.visible&&other.position.distanceTo(view.actor.position)>1.4)
  assert.equal(other.rotation.y,Math.PI)
  p.x=1.25;p.z=0;p.yaw=0
  for(let i=1;i<=25;i++)team.draw(view,[p],i*.05,.05)
  assert.ok(other.position.distanceTo(new Vector3(p.x,0,p.z))<.05)
  assert.ok(Math.abs(other.rotation.y)<.01)
  assert.equal(team.draw(view,[],2,.05),'')
  assert.equal(other.parent,null)
  assert.equal(team.root(1),undefined)
  assert.equal(view.camera.zoom,1)
 }
})

test('only peers in this room are attached, even across scene changes and reconnects',()=>{
 const team=roommates(),a=room(),b=room('house:1'),p=peer(a)
 assert.equal(team.draw(a,[{...p,room:undefined},peer(b)],0,.05),'')
 assert.equal(team.draw(a,[p,peer(a,2),peer(a,3)],0,.05),'1,2,3')
 const roots=[a.actor,team.root(1),team.root(2),team.root(3)]
 for(const [i,r] of roots.entries())for(const s of roots.slice(i+1))
  assert.ok(r.position.distanceTo(s.position)>1.4)
 team.draw(b,[peer(b)],2,.05)
 assert.deepEqual(a.scene.children,[a.actor])
 assert.equal(team.root(1),roots[1])
 assert.equal(team.root(1).parent,b.scene)
 team.clear()
 assert.deepEqual(b.scene.children,[b.actor])
})

test('a phone frames both edges of the other player’s hair at the front door',()=>{
 for(const role of [0,1]){
  const team=roommates(),view=room()
  roomCamera(view.camera).follow(housePlan(0),view.actor.position,undefined,0,true)
  team.draw(view,[peer(view,role)],0,.05)
  for(const side of [-.85,.85]){
   const tip=team.root(role).position.clone().add(new Vector3(side,1.6,0))
   assert.ok(Math.abs(tip.project(view.camera).x)<.97)
  }
 }
})

test('different extensions keep the visitor on the floor and framed on a phone',()=>{
 const team=roommates(),view=room(),p={...peer(view),x:9,z:6}
 team.draw(view,[p],0,.05)
 const other=team.root(1)
 assert.ok(view.clear(other.position.x,other.position.z))
 assert.ok(Math.abs(other.position.clone().project(view.camera).x)<1)
 assert.ok(view.camera.zoom<1)
 view.focus=true
 team.draw(view,[p],1,.05)
 assert.equal(view.camera.zoom,1)
 team.clear()
})

test('a friend on a seat stays exactly there, sits down and gets up again',()=>{
 const team=roommates(),view=room(),seat={key:0,index:0,x:1,y:.42,z:1,yaw:0,lean:.075},held=new Map()
 view.company={seats:()=>[seat],held,typing:()=>false}
 // Closer to the player than two people may stand.
 view.actor.position.set(1.2,.42,1)
 const p={...peer(view),x:1,y:.42,z:1,yaw:0}
 for(let i=0;i<30;i++)team.draw(view,[p],i*.05,.05)
 const other=team.root(1),shade=other.getObjectByName('contact-shade')
 assert.ok(other.position.distanceTo(new Vector3(1,.42,1))<.02)
 assert.equal(held.get(1),seat);assert.equal(shade.visible,false)
 Object.assign(p,{x:-2,y:0,z:2})
 for(let i=30;i<70;i++)team.draw(view,[p],i*.05,.05)
 assert.equal(held.size,0);assert.equal(shade.visible,true)
 assert.ok(other.position.distanceTo(new Vector3(-2,0,2))<.05)
})
