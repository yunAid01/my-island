import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {insectRoomScene} from '../../src/render/plaza-gardens/insect-room.ts'
import {exhibitMotion,museumCase} from '../../src/render/plaza-gardens/insect-museum-motion.ts'
import {insects,bugKind} from '../../src/world/insects.ts'
import {joinLateAnimals} from '../../src/render/town-animals.ts'
import {insectRoom} from '../../src/world/plaza-gardens.ts'

test('actual existing insectarium displays only donated species; no default living butterflies',()=>{
 joinLateAnimals();let donated=[];const room=insectRoomScene(()=>donated)
 const visible=()=>room.scene.children.filter(o=>o.visible&&o.name.startsWith('museum-bug-')).map(o=>o.userData.species)
 room.tick(0);assert.deepEqual(visible(),[]);assert.equal(room.scene.getObjectByName('tower-butterfly'),undefined)
 donated=[0,9,15,23];room.tick(1);assert.deepEqual(visible(),donated.map(i=>insects[i].name));const model=room.scene.getObjectByName('museum-bug-9');assert.ok(model.visible)
 donated=[6];room.tick(2);assert.deepEqual(visible(),[insects[6].name]);assert.equal(model.visible,false)
})
test('all 24 insect cases retain movement inside the cabinet and ground walkers instead of hovering',()=>{
 for(let id=0;id<insects.length;id++){
  const b=insectRoom.stands.find(s=>s.id==='case'+museumCase(id));assert.ok(b)
  for(let t=0;t<18;t+=.3){const p=exhibitMotion(id,t,b.w,b.d);assert.ok(Math.abs(p.x)<b.w&&Math.abs(p.z)<b.d);assert.ok(p.y>=.56&&p.y<2.5)
   if(['beetle','ladybug','grasshopper','cicada'].includes(bugKind(id)))assert.ok(p.grounded&&p.y<.9)
  }
 }
})