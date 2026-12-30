import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {parkPetPlay} from '../../src/render/park/park-pet-play.ts'
import {parkPetVisitors,petParkPose,petParkSlot} from '../../src/world/park/park-pet-play.ts'

test('existing pet rigs play in separated toy lanes, never instantiate enrollment exclusions, hide far away',()=>{
 const scene=new Scene(),park=parkPetPlay(scene)
 const visitors=[...parkPetVisitors({role:0,daycare:['curl'],petOutfits:{tiger:'star'}}),...parkPetVisitors({role:1,daycare:['park']})]
 park.tick(100,1/60,false,visitors)
 assert.equal(park.root.getObjectByName('park-pet-0-tiger'),undefined)
 park.tick(100,1/60,true,visitors)
 const models=visitors.map(v=>park.root.getObjectByName('park-pet-'+v.role+'-'+v.id))
 assert.ok(models.every(o=>o?.visible))
 assert.equal(park.root.getObjectByName('park-pet-0-curl'),undefined)
 assert.equal(park.root.getObjectByName('park-pet-1-park'),undefined)
 let moving=0
 for(let i=0;i<120;i++){
  const t=100+i/30,prev=models.map(m=>m.position.clone())
  park.tick(t,1/30,true,visitors)
  for(const [j,v] of visitors.entries()){
   const model=models[j],pose=petParkPose(petParkSlot(v.role,v.id),t)
   assert.ok(model.position.distanceTo(new Vector3(pose.x,pose.y,pose.z))<.001)
   moving+=model.position.distanceTo(prev[j])
  }
 }
 assert.ok(moving>4)
 park.tick(105,.1,true,visitors.slice(0,1))
 assert.ok(models.slice(1).every(o=>!o.visible))
 park.tick(106,.1,false,visitors)
 assert.ok(models.every(o=>!o.visible))
 park.tick(150,.1,true,visitors)
 assert.ok(models.every(o=>o.visible))
})

test('pet park scenery is two batched meshes, with bounded paths and readable low-poly structures',()=>{
 const scene=new Scene(),park=parkPetPlay(scene)
 const garden=park.root.getObjectByName('pet-park-garden'),playground=park.root.getObjectByName('pet-park-playground')
 let triangles=0
 for(const m of [garden,playground]){
  assert.ok(m?.isMesh&&m.material.vertexColors)
  const positions=m.geometry.getAttribute('position')
  assert.ok(positions.array.every(Number.isFinite))
  assert.ok(m.geometry.getAttribute('normal').array.every(Number.isFinite))
  triangles+=m.geometry.index.count/3
  m.geometry.computeBoundingBox()
  const bounds=m.geometry.boundingBox
  assert.ok(bounds.min.x>=-6.85&&bounds.max.x<=6.85)
  assert.ok(bounds.min.z>=-3.95&&bounds.max.z<=4.10)
 }
 assert.ok(triangles<115000, 'static scenery triangle budget: '+triangles)
 assert.equal(park.root.children.filter(o=>o.name.startsWith('pet-park-')&&o.isMesh).length,2)
})

test('the four-role rotation reuses the original lane models and never shows both pets of a lane',()=>{
 const scene=new Scene(),park=parkPetPlay(scene)
 const visitors=[0,1,2,3].flatMap(role=>parkPetVisitors({role,petOutfits:role%2?{park:'bunny'}:{tiger:'star'}}))
 park.tick(0,1/60,true,visitors)
 const rigs=park.root.children.filter(o=>/^park-pet-\d-/.test(o.name))
 assert.equal(rigs.length,7)
 const first=rigs.map(o=>o.name)
 park.tick(18,1/60,true,visitors)
 assert.deepEqual(park.root.children.filter(o=>/^park-pet-\d-/.test(o.name)),rigs)
 assert.ok(rigs.every((o,i)=>o.visible&&o.name!==first[i]))
 assert.equal(new Set([...first,...rigs.map(o=>o.name)]).size,visitors.length)
})
