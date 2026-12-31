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
 return {scene,actor,camera,key,clear:plan.clear}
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

test('friends coming in, standing far away or leaving never move the lens',()=>{
 for(const key of ['house:0','annex','cottage:kang','shop:aquarium']){
  const team=roommates(),view=room(key)
  roomCamera(view.camera).follow(housePlan(0),view.actor.position,undefined,0,true)
  view.camera.updateMatrixWorld()
  const lens=()=>[view.camera.zoom,view.camera.fov,...view.camera.position,...view.camera.quaternion,...view.camera.projectionMatrix.elements]
  const alone=lens(),near=peer(view),far={...peer(view,2),x:9,z:6},behind={...peer(view,3),z:view.camera.position.z+.5}
  for(const poses of [[near],[near,far],[near,far,behind],[behind],[]])for(let i=0;i<4;i++){
   team.draw(view,poses,i*.05,.05)
   assert.deepEqual(lens(),alone)
  }
  team.clear()
 }
})

test('only a friend between the lens and the player leaves the picture',()=>{
 const team=roommates(),view=room()
 view.clear=()=>true
 view.actor.position.set(0,0,0);view.camera.position.set(0,2.38,4.7)
 const see=(x,z)=>{team.clear();team.draw(view,[{...peer(view),x,z}],0,.05);return team.root(1).visible}
 assert.equal(see(0,4),false)
 assert.equal(see(.4,2.6),false)
 for(const [x,z] of [[0,-5],[1.6,0],[0,1.5],[2.4,3],[0,8]])assert.equal(see(x,z),true,x+','+z)
 // Walking on past the lens brings the friend back.
 const p={...peer(view),x:0,z:4}
 team.clear();team.draw(view,[p],0,.05);assert.equal(team.root(1).visible,false)
 p.z=9;for(let i=1;i<=40;i++)team.draw(view,[p],i*.05,.05)
 assert.equal(team.root(1).visible,true)
})

test('different extensions keep the visitor on the floor',()=>{
 const team=roommates(),view=room(),p={...peer(view),x:9,z:6}
 team.draw(view,[p],0,.05)
 const other=team.root(1)
 assert.ok(view.clear(other.position.x,other.position.z))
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
