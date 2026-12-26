import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {batch,box,group,shape} from '../../src/render/toys.ts'
import {forms} from '../../src/render/forms.ts'
import {assemble,buildingSite,constructionDuration,frameConstruction} from '../../src/render/construction.ts'
import {settlementView,site} from '../../src/render/settlement-view.ts'
import {settlement} from '../../src/world/settlement.ts'
import {span,rise} from '../../src/world/harbor.ts'
import {homeSites} from '../../src/world/homestead/sites.ts'

test('guest upgrades and scaffold line up with the real pink and green cottages',async t=>{
 const {selectGuestStorage}=await import('../../src/render/island-storage.ts')
 const {mainHomes}=await import('../../src/world/main-homes.ts')
 selectGuestStorage(2)
 t.after(()=>selectGuestStorage(0))
 const home=new T.Scene(),s=settlement(null),draw=settlementView(home,[])
 home.scale.set(span,rise,span)
 s.levels=[3,3]
 for(const i of [0,1]){
  draw(s,3,'upgrade',i,3)
  const {x,z,angle}=mainHomes[i+2]
  const site=home.getObjectByName('construction'),parts=home.getObjectByName((i?'right':'left')+'-upgrades')
  assert.deepEqual(site.position.toArray(),[x,0,z])
  assert.equal(parts.rotation.y,angle)
  assert.ok(parts.getWorldPosition(new T.Vector3()).distanceTo(site.position)<.0001)
  assert.ok(parts.children.every(o=>o.visible))
 }
})

test('permanent pieces land from bottom to top and restore the exact batched house',()=>{
 const house=group(new T.Scene())
 box(house,0x884422,0,.15,0,4,.3,4)
 box(house,0x884422,0,2,0,4,3.4,4)
 box(house,0xff4422,0,4,0,5,.6,5)
 batch(house)
 const original=house.children.map(m=>m.instanceMatrix.array.slice())
 const size=i=>{
  const matrix=new T.Matrix4()
  house.children[i].getMatrixAt(0,matrix)
  return matrix.getMaxScaleOnAxis()
 }
 assemble(house,.42)
 assert.equal(size(0),4)
 assert.ok(size(1)<.01)
 assemble(house,.95)
 assert.ok(size(1)>1)
 assemble(house,1)
 house.children.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,original[i]))
})

test('reusable build site puts up scaffold, hoists planks, fits rafters, then clears away',()=>{
 const world=new T.Scene()
 const show=buildingSite(world)
 const visible=name=>world.getObjectByName(name).visible
 const site=world.getObjectByName('construction')
 show(.6)
 assert.ok(site.visible)
 assert.ok(!visible('rafters'))
 show(3.2)
 assert.ok(visible('rafters')&&visible('scaffold'))
 const load=world.getObjectByName('lift')
 const y=load.position.y
 show(4.3)
 assert.ok(load.position.y>y)
 const count=site.children.length
 show(constructionDuration-.1)
 assert.ok(!visible('rafters')&&!visible('scaffold'))
 show(constructionDuration)
 assert.ok(!site.visible)
 show(1)
 assert.equal(site.children.length,count)
})

test('an upright stays planted on its footing while the wall goes up',()=>{
 const frame=group(new T.Scene())
 box(frame,0x998855,2,2.2,0,.25,4,.25)
 batch(frame)
 const matrix=new T.Matrix4()
 assemble(frame,.14)
 frame.children[0].getMatrixAt(0,matrix)
 const e=matrix.elements
 assert.ok(Math.abs(e[13]-e[5]/2-.2)<.00001)
})

test('roof tiles with a bottom pivot stay above the finished eaves',()=>{
 const house=group(new T.Scene())
 shape(house,forms.roof,0x884422,0,2.12,0,1.99,1.94,.165)
 batch(house)
 const matrix=new T.Matrix4()
 assemble(house,.14)
 house.children[0].getMatrixAt(0,matrix)
 assert.ok(matrix.elements[13]>=2.12)
})

test('camera fits a tall house on narrow and wide screens and returns to the player',()=>{
 for(const aspect of [.46,1.66]){
  const camera=new T.PerspectiveCamera(43,aspect,.1,360)
  const target=new T.Vector3(0,1.26,4.91)
  const eye=new T.Vector3(0,9,18)
  for(const t of [0,1.1,3,5.35,constructionDuration]){
   camera.position.copy(eye)
   const aim=frameConstruction(camera,target,t,aspect)
   if(t===0||t===constructionDuration){
    assert.ok(eye.equals(camera.position)&&aim.equals(target))
    continue
   }
   camera.lookAt(aim)
   camera.updateMatrixWorld()
   for(const point of [[-5,0,5.4],[5,0,5.4],[0,0,4.9],[0,8,4],[-2.2,9.9,-.8]]){
    const ndc=new T.Vector3(...point).project(camera)
    assert.ok(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1)
    if(point[0]===0&&point[1]===0)assert.ok(ndc.y>-.67,'worker stands above the progress meter')
   }
  }
  assert.deepEqual(target.toArray(),[0,1.26,4.91])
 }
})

test('an upgrade only stages the chosen cottage, then a new build moves the same rig to the annex',()=>{
 const home=new T.Scene()
 home.scale.set(span,rise,span)
 const draw=settlementView(home,[])
 const state=settlement(null)
 state.levels=[2,1]
 const left=home.getObjectByName('left-upgrades'),right=home.getObjectByName('right-upgrades')
 draw(state,0,'upgrade',0,0)
 assert.deepEqual(left.children.map(o=>o.visible),[true,false,false])
 assert.deepEqual(right.children.map(o=>o.visible),[true,false,false])
 const rig=home.getObjectByName('construction')
 assert.equal(rig.position.x,homeSites[0].x)
 draw(state,3,'upgrade',0,3)
 assert.deepEqual(left.children.map(o=>o.visible),[true,true,false])
 draw(state,7,'',0,0)
 assert.equal(rig.visible,false)
 state.built=true
 draw(state,8,'build',0,1)
 assert.equal(home.getObjectByName('construction'),rig)
 assert.deepEqual(rig.position.toArray(),[site.x,0,site.z])
 draw(state,15,'dig',0,.1)
 assert.equal(rig.visible,false)
})
