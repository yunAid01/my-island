import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {friend} from '../../../src/render/people/friends.ts'
import {visitScene,cottageVisit} from '../../../src/render/residents/home/cottage-visit.ts'

test('Escape leaves a cottage, Space off the doormat does not; held keys cannot skip a visit',t=>{
 const element=()=>({style:{},querySelector:element,append(){},before(){},focus(){},remove(){},dataset:{}})
 const panel={...element(),open:true,addEventListener(){},setAttribute(){},replaceChildren(){},
  classList:{add(){},remove(){}},close(){this.open=false}}
 const view=element()
 const old=[globalThis.window,globalThis.document]
 t.after(()=>{[globalThis.window,globalThis.document]=old})
 globalThis.window={innerWidth:900,innerHeight:500,addEventListener(){},removeEventListener(){}}
 globalThis.document={createElement:()=>view}
 const visit=cottageVisit(panel)
 for(const code of ['Escape','Space']){
  panel.open=true;visit.enter({},'경민','kang')
  let prevented=false
  const key={code,target:{},stopPropagation(){},preventDefault(){prevented=true}}
  panel.onkeydown({...key,repeat:true})
  assert.equal(prevented,true)
  assert.equal(visit.inside(),true)
  panel.onkeydown(key)
  assert.equal(visit.inside(),code==='Space')
 }
})

test('all five homes keep the actual host, confine walking to their floor and restore the outdoor pose',()=>{
 const outside=new Scene(),actor=friend(new Scene(),false)
 for(const [spec] of residents){
  const owner=neighborModel(outside,spec)
  owner.root.position.set(12,2,5)
  owner.root.rotation.y=1.1
  const room=visitScene(owner,actor,spec.id)
  assert.ok(room.camera.isPerspectiveCamera)
  assert.notEqual(owner.root.parent,outside)
  const before=actor.root.position.clone()
  for(let j=0;j<40;j++){
   room.frame(j/25,1/25,0,-1,390,844)
   const p=actor.root.position
   assert.ok(room.plan.clear(p.x,p.z))
  }
  assert.ok(actor.root.position.distanceTo(before)>.5)
  for(const [w,h] of [[390,844],[1280,800],[667,320]]){
   room.frame(2,.01,0,0,w,h)
   room.scene.updateMatrixWorld()
   room.scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
   for(const p of room.plan.obstacles){
    const projected=new Vector3(p.x,1,p.z).project(room.camera)
    assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1)
   }
  }
  const saved=actor.root.position.clone()
  for(const shape of [[390,844],[1280,800],[667,320]]){
   const views=new Set()
   for(const activity of ['tea','host','shelf','hobby']){
    for(const step of [0,1,2,3]){
     for(let i=0;i<14;i++)room.frame(3,.05,0,0,...shape,activity,step)
     views.add(room.camera.position.toArray().map(n=>n.toFixed(1)).join(','))
     for(const model of [actor,owner]){
      const point=model.root.position.clone()
      point.y=1.42
      point.project(room.camera)
      assert.ok(Math.abs(point.x)<.85&&point.y>-.16&&point.y<.9,JSON.stringify([shape,activity,step,point]))
     }
    }
   }
   assert.ok(views.size>=9)
   room.frame(4,.03,0,0,...shape)
   assert.ok(actor.root.position.distanceTo(saved)<.001)
  }
  room.dispose()
  assert.equal(owner.root.parent,outside)
  assert.deepEqual(owner.root.position.toArray(),[12,2,5])
  assert.equal(owner.root.rotation.y,1.1)
  assert.equal(actor.root.parent,null)
 }
})
