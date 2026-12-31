import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Color,Scene,Group} from 'three'
import {retreatScenery} from '../../src/render/travel/retreat-ahead.ts'
import {retreatSites} from '../../src/world/travel/retreat-sites.ts'
import {retreatState,retreats} from '../../src/world/travel/retreat.ts'
import {ground} from '../../src/world/travel/journey.ts'

test('the villa, farm and illuminated dungeon share the walkable world without replacing the scene',()=>{
 const seed=42
 for(const id of Object.keys(retreats)){
  const scene=new Scene(),sky=new Color(0x86dddd),other=new Group()
  scene.background=sky
  scene.add(other)
  const {house,plot,arena}=retreatSites(id,seed)
  const view=retreatScenery(scene,id,seed)
  const at=name=>scene.getObjectByName('retreat-'+name)
  const state=retreatState()
  view.tick(0,state,1000,false)
  assert.equal(scene.background,sky)
  for(const [name,{x,z}] of [['house',house],['plot',plot],['gate',{x:arena.x,z:arena.z+1.6}]]){
   const y=ground(id,seed,x,z)
   assert.notEqual(y,null)
   assert.deepEqual(at(name).position.toArray(),[x,y,z],id+' '+name)
  }
  for(const [name,{x,z},w,d] of [['house',house,1.85,1.38],['plot',plot,1.1,.95]]){
   const bounds=new Box3().setFromObject(at(name))
   for(const dx of [-w,w])for(const dz of [-d,d]){
    assert.ok(bounds.min.y<=ground(id,seed,x+dx,z+dz),id+' '+name+' floats above the slope')
   }
  }
  const fence=new Box3().setFromObject(at('fence'))
  assert.ok(fence.min.x<=arena.x-3.6&&fence.max.x>=arena.x+3.6)
  assert.ok(fence.min.z<=arena.z-1.6&&fence.max.z>=arena.z+1.6)
  assert.ok(at('gate').visible&&!at('barrier').visible&&at('frame').visible&&!at('shoots').visible)
  const light=at('portal').material
  assert.ok(light.isShaderMaterial||light.emissiveIntensity>0)
  const built={...state,built:true,style:2,planted:2000,watered:3000}
  view.tick(1,built,3000,true)
  assert.ok(!at('gate').visible&&at('barrier').visible&&at('fence').visible&&!at('frame').visible)
  assert.ok(at('villa-2').visible&&!at('villa-1').visible)
  assert.ok(at('shoots').visible&&!at('fruit').visible)
  view.tick(2,built,3000+retreats[id].seconds*1000,false)
  assert.ok(at('gate').visible&&at('fruit').visible)
  let released=false
  light.addEventListener('dispose',()=>released=true)
  view.dispose()
  assert.ok(released)
  assert.deepEqual(scene.children,[other])
 }
})
