import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Box3} from 'three'
import {bugModel,bugGarden} from '../../src/render/wildlife/insect-model.ts'
import {insects,catchBug,donateBug} from '../../src/world/nature/insects.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {joinLateAnimals} from '../../src/render/plaza/town-animals.ts'
import {insectRoomScene} from '../../src/render/plaza-gardens/insect-room.ts'
import {angling} from '../../src/render/fishing/angling/angling.ts'

test('six original insect rigs flap paired wings about the thorax and reuse geometry',()=>{
 for(const [i] of insects.entries()){
  const model=bugModel(i),other=bugModel(i)
  model.flap(0)
  const wing=model.root.getObjectByName('forewing')
  assert.equal(wing.geometry,other.root.getObjectByName('forewing').geometry)
  const start=wing.rotation.z
  model.flap(.11)
  assert.notEqual(wing.rotation.z,start)
  const box=new Box3().setFromObject(model.root)
  assert.ok(!box.isEmpty()&&box.max.x>.12&&box.min.x<-.12)
 }
})
test('a specimen leaves the meadow, appears on the net and joins the insect house only after donation',()=>{
 const scene=(joinLateAnimals(),new Scene()),s=settlement(null),draw=bugGarden(scene)
 draw(s,0,100)
 const a=scene.getObjectByName('meadow-bug-0'),house=insectRoomScene(()=>s.insects?.donated??[]),b=house.scene.getObjectByName('museum-bug-0')
 house.tick(0)
 assert.ok(a.visible&&!b.visible)
 assert.ok(catchBug(s,0,insects[0],0,100))
 draw(s,1,1000);house.tick(1)
 assert.ok(!a.visible&&!b.visible)
 const actor=new Group(),swing=angling(scene)
 swing(actor,'caught',.6,1.1,0,1.6,'',true,0)
 assert.ok(scene.getObjectByName('net-insect').visible)
 assert.equal(scene.getObjectByName('cast-ripples').visible,false)
 assert.ok(donateBug(s,0))
 draw(s,2,2100);house.tick(2)
 assert.ok(b.visible)
})
