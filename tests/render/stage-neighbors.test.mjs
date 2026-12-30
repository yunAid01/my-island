import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {bottaCenter} from '../../src/world/residents/botta/botta-village.ts'
import {stageCenter,stageBlocked} from '../../src/world/plaza/concert.ts'
import {residents} from '../../src/world/residents/roster/neighbors.ts'
import {neighborModel} from '../../src/render/residents/visual/neighbor-model.ts'
import {botta} from '../../src/render/residents/botta/botta.ts'
import {stageNeighbors} from '../../src/render/residents/life/stage-neighbors.ts'

test('the actual market hosts and neighbors join, dance around the player and leave',()=>{
 const scene=new Scene(),market=botta(scene)
 const locals=residents.slice(0,3).map(([spec])=>neighborModel(scene,spec))
 const p=new Vector3(stageCenter.x,0,stageCenter.z)
 const party=stageNeighbors(market,locals.map(person=>()=>person))
 const show=(t,dancing)=>{
  market.tick(p,true,t)
  for(const actor of locals)actor.animate(t,0,false)
  party(t,.05,dancing)
 }
 show(0,false)
 const group=scene.getObjectByName('botta')
 assert.equal(group.visible,Math.hypot(p.x-bottaCenter.x,p.z-bottaCenter.z)<35)
 show(.05,true)
 assert.equal(group.children.length,4)
 const cast=[...group.children,...locals.map(a=>a.root)]
 const first=cast[0].position.x
 for(let i=2;i<65;i++)show(i*.05,true)
 assert.ok(Math.abs(first-p.x)>Math.abs(cast[0].position.x-p.x)+3)
 const last=cast.map(a=>a.position.clone())
 assert.ok(cast.every(a=>a.visible))
 for(let i=65;i<95;i++){
  show(i*.05,true)
  for(const actor of cast){
   const {x,z}=actor.position
   assert.ok(Math.abs(x-p.x)>2.45&&Math.abs(x-p.x)<5.4)
   assert.ok(!stageBlocked(x,z))
  }
 }
 assert.ok(cast.every((a,i)=>a.position.distanceTo(last[i])>.01))
 for(let i=95;i<165;i++)show(i*.05,false)
 assert.equal(group.visible,Math.hypot(p.x-bottaCenter.x,p.z-bottaCenter.z)<35)
 assert.equal(group.children.length,4)
})

test('armed performance leaves Kyungmin in a separate audience mark while others keep moving',()=>{
 const scene=new Scene(),market=botta(scene)
 const locals=residents.slice(0,3).map(([spec])=>neighborModel(scene,spec))
 const p=new Vector3(stageCenter.x,0,stageCenter.z),party=stageNeighbors(market,locals.map(person=>()=>person))
 for(let i=0;i<70;i++){
  market.tick(p,true,i*.05);party(i*.05,.05,true,true,true)
 }
 const mark=locals[0].root.position
 assert.ok(Math.abs(mark.x-stageCenter.x-1.65)<.1)
 assert.ok(Math.abs(mark.z-stageCenter.z-3.6)<.1)
 assert.equal(stageBlocked(mark.x,mark.z),false)
 for(const other of locals.slice(1))assert.ok(mark.distanceTo(other.root.position)>1.15)
 const before=mark.clone();party(3.55,.05,false,true,false)
 assert.ok(mark.distanceTo(before)<.4,'audience does not jump to the stage when local dance ends')
})
