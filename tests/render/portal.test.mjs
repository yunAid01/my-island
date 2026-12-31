import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {retreatScenery} from '../../src/render/travel/retreat-ahead.ts'
import {retreatSites,retreatBlocked,nearRetreat} from '../../src/world/travel/retreat-sites.ts'
import {retreats,retreatState} from '../../src/world/travel/retreat.ts'
import {hollow} from '../../src/render/monsters/hollow.ts'
test('a monumental arch over each gate stays behind the approach and lights up nearby',()=>{
 for(const id of Object.keys(retreats)){
  const scene=new Scene(),sites=retreatSites(id,0),{x,z}=sites.arena
  const v=retreatScenery(scene,id,0),s=retreatState()
  v.tick(0,s,0,false,{x,z:z+20})
  const gate=scene.getObjectByName('retreat-gate'),box=new Box3().setFromObject(gate)
  assert.ok(box.max.y-gate.position.y>5.5&&box.max.x-box.min.x>6)
  assert.ok(box.max.z<z+2.18&&box.max.x<x+3.76&&box.min.x>x-3.76)
  const light=scene.getObjectByName('retreat-portal').material.uniforms.near
  assert.equal(light.value,0)
  v.tick(2,s,0,false,{x,z:z+2.6})
  assert.ok(light.value>.8)
  for(let dz=2.2;dz<=4;dz+=.2){
   assert.equal(nearRetreat(sites,x,z+dz),'arena')
   assert.equal(retreatBlocked(sites,x,z+dz),false)
  }
  v.dispose()
 }
})
test('the projected danger boundary exactly matches combat vertices, including the long easy warning',()=>{
 const scene=new Scene(),g=hollow('ice',0,'spear',{scene,x:0,y:0,z:0,roam:true,level:'하'})
 const r={getSize:v=>v.set(800,600),render(){}}
 assert.ok(g.status().maxHp>6)
 for(let i=0;i<180;i++){
  g.draw(r,i/60)
  if(g.status().tip.includes('피해'))break
 }
 const edge=scene.getObjectByName('hollow-limit'),zone=g.locations().zone
 assert.ok(edge.parent.visible)
 assert.equal(edge.parent.position.x,zone.x)
 const p=edge.geometry.getAttribute('position')
 zone.edge.forEach(({x,z},i)=>{
  assert.ok(Math.abs(p.getX(i*2)-x)+Math.abs(p.getZ(i*2)-z)<.001)
 })
 let freed=0
 edge.geometry.addEventListener('dispose',()=>freed++)
 g.dispose();g.dispose()
 assert.equal(freed,1)
})
