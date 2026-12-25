import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {islandFolk,folkFor} from '../../src/render/island-folk.ts'

const marks={
 lava:[['재리','folk-horn'],['홍옥','folk-hook'],['불티','folk-spikes'],['탄이','folk-scarf']],
 ice:[['서리','folk-braid'],['눈비','folk-earmuff'],['겨울','folk-fur'],['빙수','folk-beard']]
}
test('lava and ice residents are the sketched people, each with their signature piece',()=>{
 const faces=new Set()
 for(const [id,list] of Object.entries(marks))list.forEach(([name,mark],i)=>{
  assert.equal(folkFor(id,i)?.name,name)
  const model=new Group(),perform=islandFolk(model,id,i)
  assert.equal(typeof perform,'function')
  assert.ok(model.getObjectByName(mark),name+' has '+mark)
  const face=model.getObjectByName('folk-face')
  assert.ok(face,name+' face')
  faces.add(folkFor(id,i).face)
  perform(1.3,0,0,0,.8,false,0)
  perform(2.1,0,0,0,0,true,.3)
  model.updateMatrixWorld(true)
  const box=new Box3().setFromObject(model)
  assert.ok(Math.abs(box.min.y)<.03,name+' stands on the ground '+box.min.y)
  assert.ok(box.max.y>1.6&&box.max.y<2.9,name+' height '+box.max.y)
 })
 assert.equal(faces.size,8,'every resident has an own face')
})
test('other islands keep their studio residents',()=>{
 assert.equal(folkFor('sky',0),undefined)
 assert.equal(islandFolk(new Group(),'sky',0),undefined)
 assert.equal(islandFolk(new Group(),'lava',4),undefined)
})
