import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Scene,Vector3} from 'three'
import {villageGarage} from '../../src/render/vehicles/village-garage.ts'
import {garageCenter,garageBlocked,garageSpot} from '../../src/world/vehicles/village-garage.ts'
import {span,rise} from '../../src/world/travel/journey.ts'

function fixture(){
 const home=new Scene()
 home.scale.set(span,rise,span)
 const {root,tick}=villageGarage(home)
 const door=root.getObjectByName('garage-doors'),bay=root.getObjectByName('garage-display'),stage=bay.parent
 let t=0
 const step=(frames,player=garageSpot,garage=[],riding,preview)=>{
  while(frames-->0)tick(t+=.05,player,{garage},riding,preview)
  home.updateMatrixWorld()
 }
 step(1,{x:0,z:0})
 return {root,step,door,bay,stage}
}
const bounds=m=>new Box3().setFromObject(m,true)

test('the vehicle shop with its balloons and all trims fits on its plot',()=>{
 const {root}=fixture()
 const {x,z}=garageCenter
 assert.ok(root.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,0,z))<.001)
 const b=bounds(root)
 for(const p of [b.min,b.max])assert.ok(garageBlocked(p.x,p.z))
 assert.ok(b.min.y<0&&b.max.y>4.4)
 assert.ok(bounds(root.getObjectByName('garage-sign')).min.y>2.8)
 let draws=0
 root.traverse(o=>{
  if(!o.isMesh)return
  draws++
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert.ok(draws<=9)
})
test('the glass doors slide into the walls before the stage rolls out, and close behind it',()=>{
 const {step,door,bay,stage}=fixture()
 assert.ok(!stage.visible,'nobody far away sees the stage')
 step(1,{x:garageCenter.x,z:garageCenter.z+12})
 assert.ok(stage.visible,'the vehicle is on show behind the closed glass')
 const leaves=()=>{const m=new Matrix4();return Array.from({length:4},(_,i)=>{door.getMatrixAt(i,m);return Math.abs(new Vector3().setFromMatrixPosition(m).x)})}
 const shut=leaves(),turned=stage.rotation.y
 assert.ok(Math.max(...shut)<1.8)
 step(10)
 assert.ok(Math.min(...leaves())>Math.min(...shut)&&stage.position.z===0)
 step(20)
 assert.ok(leaves().every(x=>x-1.15/2>2.29),'the whole doorway is clear')
 assert.ok(stage.position.z>1&&stage.rotation.y>turned)
 assert.equal(bay.children[0].name,'land-bike')
 step(11,{x:garageCenter.x,z:garageCenter.z+12})
 assert.equal(stage.position.z,0)
 step(20,{x:garageCenter.x,z:garageCenter.z+12})
 assert.deepEqual(leaves(),shut)
 // A whole turn behind the closed glass touches neither the wall nor the doors.
 for(let i=0;i<24;i++){step(20,{x:garageCenter.x,z:garageCenter.z+12});const b=bounds(stage);assert.ok(b.max.z<garageCenter.z+1.62&&b.min.z>garageCenter.z-1.72)}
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
  assert.ok(b.min.y>.15&&b.max.y<2.62)
  for(const p of [b.min,b.max])assert.ok(garageBlocked(p.x,p.z))
 }
 step(1,garageSpot,owned)
 assert.equal(bay.children[0],model)
})

import {previewCatalog} from '../../src/world/garage-preview/catalog.ts'
import {setGarageArt,clearGarageArt} from '../../src/render/garage/art-choice.ts'
test('the stage displays all 15 model designs within existing reserved garage plot',t=>{
 t.after(clearGarageArt)
 const {step,door,bay}=fixture(),owned=Object.freeze(['car','motorbike'])
 step(30,garageSpot,owned)
 for(const v of previewCatalog){
  assert(setGarageArt(v.id));step(1,garageSpot,owned)
  assert.equal(bay.children.length,1,v.id)
  const b=bounds(bay)
  assert(b.min.y>=.15&&b.max.y<2.62,v.id+' fits below the header')
  assert(garageBlocked(b.min.x,b.min.z)&&garageBlocked(b.max.x,b.max.z),v.id+' inside existing plot')
 }
 assert.deepEqual(owned,['car','motorbike'])
})