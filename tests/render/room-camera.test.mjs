import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {roomCamera} from '../../src/render/room/room.ts'
import {roomLayout} from '../../src/render/room/room-layout.ts'

test('editing includes every wall and walking tracks the entry and the far edges',()=>{
 for(const level of [0,1,2,3])for(const aspect of [.45,1.78,2.2]){
  const plan=housePlan(level)
  const camera=new PerspectiveCamera(46,aspect,.1,140)
  const view=roomCamera(camera)
  const inside=p=>{
   camera.updateMatrixWorld()
   const q=p.clone().project(camera)
   assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<1&&q.z>0&&q.z<1,q.toArray().join())
  }
  view.overview(plan,aspect)
  for(const x of [-plan.width/2,plan.width/2])for(const z of [-plan.depth/2,plan.depth/2])
   for(const y of [0,4])inside(new Vector3(x,y,z))
  for(const p of [new Vector3(0,0,plan.entry),new Vector3(plan.left,0,plan.near),new Vector3(-plan.left,0,0)]){
   view.follow(plan,p,undefined,1,true)
   inside(p)
   inside(p.clone().setY(1.8))
  }
 }
})

test('the three activity shots get close, with the tea cup above the lower dialogue area',()=>{
 const camera=new PerspectiveCamera(46,.46,.1,140),view=roomCamera(camera)
 const plan=housePlan(3),directions=new Set()
 for(const kind of ['bed','books','tea']){
  const part=plan[kind],p=new Vector3(part.x,kind==='bed'?1.26:0,part.z+(kind==='bed'?0:part.d/2+.8))
  view.follow(plan,p,kind,1,true)
  assert.ok(camera.position.distanceTo(p)<6)
  directions.add(camera.getWorldDirection(new Vector3()).toArray().map(x=>+x.toFixed(2)).join())
  if(kind==='tea'){
   const q=p.clone().add(new Vector3(.19,.82,.65)).project(camera)
   assert.ok(q.y>-.12&&Math.abs(q.x)<.8)
  }
 }
 assert.equal(directions.size,3)
 const layout=roomLayout(plan)
 assert.ok(layout.root.getObjectByName('furniture-shadows'))
})

test('tea close-ups preserve the full head on narrow phones',()=>{
 const plan=housePlan(3),p=new Vector3(plan.tea.x-1.81,0,plan.tea.z)
 for(const aspect of [390/844,320/568,667/375]){
  const camera=new PerspectiveCamera(46,aspect,.1,140)
  roomCamera(camera).follow(plan,p,'tea',1,true)
  camera.updateMatrixWorld()
  for(const x of [-.81,.81]){
   const side=p.clone().add(new Vector3(x,1.4,0)).project(camera)
   assert.ok(Math.abs(side.x)<.9)
  }
  assert.ok(p.clone().setY(2.05).project(camera).y<.82)
 }
})

test('portrait entry keeps the full runner above the touch controls after every house expansion',()=>{
 for(const level of [0,1,2,3]){
  const plan=housePlan(level),camera=new PerspectiveCamera(46,390/844,.1,140)
  roomCamera(camera).follow(plan,new Vector3(0,0,plan.entry),undefined,1,true)
  camera.updateMatrixWorld()
  const tip=new Vector3(0,0,plan.depth/2+.42).project(camera)
  assert.ok(tip.y>-.64,level+' exit edge at '+tip.y)
 }
})
