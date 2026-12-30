import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {islandFolk,folkFor} from '../../src/render/people/island-folk.ts'

const marks={
 lava:[['재리','folk-horn'],['홍옥','folk-hook'],['불티','folk-spikes'],['탄이','folk-scarf']],
 ice:[['서리','folk-braid'],['눈비','folk-earmuff'],['겨울','folk-fur'],['빙수','folk-beard']],
 desert:[['해솔','folk-turban'],['오아','folk-disc'],['여울','folk-veil-tail'],['노을비','folk-book']],
 amazon:[['나비','folk-net'],['초록','folk-wreath-leaves'],['두리','folk-spike-tuft'],['라임','folk-staff']]
}
test('lava, ice, desert and Amazon residents are the sketched people, each with their signature piece',()=>{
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
 assert.equal(faces.size,16,'every resident has an own face')
})
test('other islands keep their studio residents',()=>{
 assert.equal(folkFor('sky',0),undefined)
 assert.equal(islandFolk(new Group(),'sky',0),undefined)
 assert.equal(islandFolk(new Group(),'lava',4),undefined)
})
test('every activity keeps a resident on the ground and settles back afterwards',()=>{
 for(const id of ['lava','ice','desert','amazon'])for(let i=0;i<4;i++){
  const model=new Group(),perform=islandFolk(model,id,i)
  let t=1
  const run=(act,seconds)=>{for(let end=t+seconds;t<end;t+=.05)perform(t,0,0,0,0,false,0,()=>0,0,act)}
  for(const act of ['talk','hear','sit','nap','gaze','look','stretch','dance','fish','swing','read','drill','pick','brace']){
   run(act,1.5);model.updateMatrixWorld(true)
   const box=new Box3().setFromObject(model)
   assert.ok(box.min.y>-.75&&box.max.y<3.4&&Number.isFinite(box.max.y),id+i+' '+act+' '+box.min.y+' '+box.max.y)
  }
  run(undefined,2);model.updateMatrixWorld(true)
  assert.ok(Math.abs(new Box3().setFromObject(model).min.y)<.04,id+i+' stands again')
 }
})
