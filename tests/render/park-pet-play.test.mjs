import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {parkPetPlay} from '../../src/render/park-pet-play.ts'
import {parkPetVisitors,petParkPose,petParkSlot} from '../../src/world/park-pet-play.ts'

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
