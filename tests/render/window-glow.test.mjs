import {ground} from '../../src/world/travel/journey.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,BoxGeometry,Scene,Vector3} from 'three'
import {litGlass,windowGlow} from '../../src/render/parts/window-glow.ts'
import {daylight} from '../../src/render/sky/daylight.ts'
import {clouds} from '../../src/render/sky/clouds.ts'
import {community} from '../../src/render/talk/community.ts'
import {lavaBridges,lavaCrossings} from '../../src/render/land/lava-bridge.ts'

const kst=h=>Date.UTC(2026,11,21,h-9)
test('windows glow after dark, rest by day and share one material',()=>{
 const pane=()=>litGlass(new Mesh(new BoxGeometry()),0xffef98),a=pane(),b=pane()
 assert.equal(a.material,b.material)
 const {update}=daylight(new Scene(),256),p=new Vector3()
 update('home',p,true,9,kst(12));assert.equal(a.material.emissiveIntensity,0)
 update('home',p,true,9,kst(23));assert.ok(a.material.emissiveIntensity>.8)
 // A portrait or shop preview has no clock and must leave the village alone.
 daylight(new Scene(),256).update('home',p,true,1)
 assert.ok(a.material.emissiveIntensity>.8)
 update('home',p,true,9,kst(12));assert.equal(a.material.emissiveIntensity,0)
})
test('light on the lawn never casts a shadow',()=>{
 const root=new Group()
 community(root,'home',0)
 const spills=root.getObjectByName('window-spills')
 assert.ok(spills.children.length>=5)
 for(const m of spills.children)assert.ok(!m.castShadow&&m.material.transparent&&!m.material.depthWrite)
 windowGlow(0);assert.ok(spills.children.every(m=>!m.material.visible))
 windowGlow(1);assert.ok(spills.children.every(m=>m.material.visible))
 assert.match(spills.children[0].material.fragmentShader,/exp\(-offset\*offset\)/)
 windowGlow(0)
})
test('each lava crossing gets a bridge that rests on the ground',()=>{
 for(const seed of [0,1]){
  const crossings=lavaCrossings(seed),root=new Group()
  assert.ok(crossings.length>0)
  lavaBridges(root,seed)
  const at=root.getObjectByName('lava-bridge').geometry.attributes.position
  for(const line of crossings)for(const p of [line[2],line[line.length>>1],line.at(-3)]){
   // Some stone top lies right under the walker at both ends and in the middle.
   let gap=9
   for(let i=0;i<at.count;i++)if(Math.hypot(at.getX(i)-p.x,at.getZ(i)-p.z)<.7)gap=Math.min(gap,Math.abs(at.getY(i)-ground('lava',seed,p.x,p.z)))
   assert.ok(gap<.15,seed+' '+gap)
  }
 }
})
test('cloud puffs darken with the night sky',()=>{
 const scene=new Scene(),{update}=daylight(scene,256),p=new Vector3()
 clouds(scene,0)
 const puff=scene.children.find(o=>o.isInstancedMesh).material
 const bright=h=>{update('sky',p,true,9,kst(h));return puff.color.r+puff.color.g+puff.color.b}
 const noon=bright(12)
 assert.ok(bright(23)<noon*.75)
})
