import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from 'three'
import {festivalLights} from '../../src/render/plants/festival-lights.ts'
import {stageCenter} from '../../src/world/plaza/concert.ts'
import {concertStage} from '../../src/render/plaza/concert-stage.ts'

test('plaza displays earned lanterns and celebrations settle back down',()=>{
 const scene=new Scene(),show=festivalLights(scene)
 show.frame(true,20,3)
 const garland=scene.getObjectByName('home-lanterns')
 assert.equal(garland.children.filter(p=>p.visible).length,3)
 show.celebrate()
 show.frame(true,21,9)
 assert.ok(scene.getObjectByName('home-confetti').visible)
 show.frame(true,35,9)
 assert.equal(scene.getObjectByName('home-confetti').visible,false)
 show.frame(false,36,9)
 assert.equal(garland.visible,false)
})
test('stage covers the full cheering section and stops lights after dancing',()=>{
 const scene=new Scene(),show=concertStage(scene)
 for(const aspect of [390/844,16/9]){
  const lens=new PerspectiveCamera(43,aspect,.1,360)
  for(let i=0;i<120;i++){show.tick(i*.05);show.frame(lens,.05,true)}
  lens.updateMatrixWorld()
  for(const x of [-5.85,5.85])for(const y of [0,2.7]){
   const p=new Vector3(stageCenter.x+x,y,stageCenter.z+2.7).project(lens)
   assert.ok(Math.abs(p.x)<.99&&Math.abs(p.y)<.99)
  }
  const rig=scene.getObjectByName('encore')
  assert.ok(rig.visible)
  for(let i=0;i<70;i++)show.frame(lens,.05,false)
  assert.equal(rig.visible,false)
 }
})
