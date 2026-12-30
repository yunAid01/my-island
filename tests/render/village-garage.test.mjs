import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {villageGarage} from '../../src/render/vehicles/village-garage.ts'
import {garageCenter,garageBlocked,garageSpot} from '../../src/world/vehicles/village-garage.ts'
import {span,rise} from '../../src/world/travel/journey.ts'

function fixture(){
 const home=new Scene()
 home.scale.set(span,rise,span)
 const {root,tick}=villageGarage(home)
 const door=root.getObjectByName('garage-shutter'),bay=root.getObjectByName('garage-display')
 let t=0
 const step=(frames,player=garageSpot,garage=[],riding,preview)=>{
  while(frames-->0)tick(t+=.05,player,{garage},riding,preview)
  home.updateMatrixWorld()
 }
 step(1,{x:0,z:0})
 return {root,step,door,bay}
}
const bounds=m=>new Box3().setFromObject(m,true)

test('the garage including the pump and all trims fits on its plot',()=>{
 const {root}=fixture()
 const {x,z}=garageCenter
 assert.ok(root.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,0,z))<.001)
 const b=bounds(root)
 for(const p of [b.min,b.max])assert.ok(garageBlocked(p.x,p.z))
 assert.ok(b.min.y<0&&b.max.y>4.4)
 assert.ok(bounds(root.getObjectByName('차고')).min.y>2.8)
 let draws=0
 root.traverse(o=>{
  if(!o.isMesh)return
  draws++
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert.ok(draws<=5)
})
test('the shutter rolls up before the parked vehicle comes forward and retracts after it',()=>{
 const {step,door,bay}=fixture()
 assert.ok(!bay.visible)
 const shut=bounds(door)
 assert.ok(shut.min.y<.2&&shut.max.y>2.4)
 step(10)
 assert.ok(bounds(door).min.y>1&&bounds(door).min.y<2.3)
 assert.equal(bay.position.z,0)
 step(20)
 assert.ok(bounds(door).min.y>2.5)
 assert.ok(bay.position.z>1&&bay.visible)
 assert.equal(bay.children[0].name,'land-bike')
 step(11,{x:0,z:0})
 assert.equal(bay.position.z,0)
 assert.ok(bounds(door).min.y>2)
 step(20,{x:0,z:0})
 assert.ok(!bay.visible)
 assert.deepEqual(bounds(door),shut)
})
test('a purchase, preview and mount update the same display without mutating ownership',()=>{
 const {step,door,bay}=fixture()
 const owned=Object.freeze(['car','motorbike'])
 step(30,garageSpot,owned)
 const model=bay.children[0]
 assert.equal(model.name,'land-motorbike')
 step(1,garageSpot,owned,'motorbike')
 assert.equal(bay.children[0].name,'land-car')
 for(const id of ['bike','motorbike','car','tank','dragon']){
  step(1,garageSpot,owned,undefined,id)
  assert.equal(bay.children.length,1)
  assert.equal(bay.children[0].name,id==='dragon'?'king-dragon':'land-'+id)
  const b=bounds(bay)
  assert.ok(b.min.y>.15&&b.max.y<bounds(door).min.y)
  for(const p of [b.min,b.max])assert.ok(garageBlocked(p.x,p.z))
 }
 step(1,garageSpot,owned)
 assert.equal(bay.children[0],model)
})

import {previewCatalog} from '../../src/world/garage-preview/catalog.ts'
import {setGarageArt,clearGarageArt} from '../../src/render/garage/art-choice.ts'
test('native shutter displays all 15 model designs within existing reserved garage plot',t=>{
 t.after(clearGarageArt)
 const {step,door,bay}=fixture(),owned=Object.freeze(['car','motorbike'])
 step(30,garageSpot,owned)
 for(const v of previewCatalog){
  assert(setGarageArt(v.id));step(1,garageSpot,owned)
  assert.equal(bay.children.length,1,v.id)
  const b=bounds(bay)
  assert(b.min.y>=.15&&b.max.y<bounds(door).min.y,v.id+' fits below shutter')
  assert(garageBlocked(b.min.x,b.min.z)&&garageBlocked(b.max.x,b.max.z),v.id+' inside existing plot')
 }
 assert.deepEqual(owned,['car','motorbike'])
})