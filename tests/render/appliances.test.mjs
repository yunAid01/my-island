import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {extraFurniture} from '../../src/world/homes/appliances.ts'
import {applianceModel,animateAppliance} from '../../src/render/homes/appliances.ts'

test('the 13 furniture additions have unique names, finite geometry and a closed footprint matching placement',()=>{
 assert.equal(extraFurniture.length,13)
 assert.equal(new Set(extraFurniture.map(v=>v.name)).size,13)
 for(const [i,item] of extraFurniture.entries()){
  const index=i+8,room=new Group(),model=applianceModel(room,index)
  const b=new Box3().setFromObject(model)
  assert.equal(model.name,'furniture-'+index)
  assert.ok(Math.abs(b.min.y)<.05,item.name+' on the floor '+b.min.y)
  assert.ok(Math.max(-b.min.x,b.max.x)<=item.w/2+.02,item.name+' width '+b.max.x)
  assert.ok(Math.max(-b.min.z,b.max.z)<=item.d/2+.02,item.name+' depth '+b.max.z)
  assert.ok(index===13?b.max.y<=.045:b.max.y>.38)
  for(let frame=0;frame<80;frame++){
   animateAppliance(model,index,frame<40,frame/30,1/30)
   model.updateMatrixWorld(true)
   model.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
  }
 }
})

test('drawers slide, hinged doors open at their edges, drapes gather and a tap streams water, then all return to rest',()=>{
 for(const [i,name,read] of [
  [11,'top-drawer',m=>m.position.z],[12,'left-door',m=>Math.abs(m.rotation.y)],
  [14,'left-drape',m=>1-m.scale.x],[15,'cooler-door',m=>Math.abs(m.rotation.y)],
  [17,'water-stream',m=>m.scale.y],[20,'carousel',m=>m.rotation.y]
 ]){
  const root=applianceModel(new Group(),i),part=root.getObjectByName(name)
  const before=read(part)
  for(let j=0;j<60;j++)animateAppliance(root,i,true,j/60,1/60)
  const opened=read(part)
  assert.ok(opened>before+.2,name)
  for(let j=0;j<60;j++)animateAppliance(root,i,false,j/60+1,1/60)
  if(i!==20)assert.ok(Math.abs(read(part)-before)<.001,name)
  else assert.ok(read(part)>=opened)
 }
})

test('two television sets keep independent power and animation state',()=>{
 const room=new Group(),a=applianceModel(room,18),b=applianceModel(room,18)
 const screen=node=>node.getObjectByName('tv-screen').material.uniforms
 for(let j=0;j<=45;j++)animateAppliance(a,18,true,j/30,1/30)
 assert.equal(screen(a).power.value,1)
 assert.equal(screen(b).power.value,0)
 const before=screen(a).seconds.value
 animateAppliance(a,18,true,3,.016)
 assert.ok(screen(a).seconds.value>before)
})
