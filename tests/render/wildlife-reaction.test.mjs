import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from 'three'
import {life} from '../../src/render/quests/life.ts'
import {habitat,visibleWildlife} from '../../src/world/land/biome.ts'
import {homeReserved} from '../../src/world/nature/forage.ts'
import {forgeSite,forgeReserved} from '../../src/world/forge/forge-site.ts'
import {islandPaths} from '../../src/world/land/island-paths.ts'
import {skylineSite,skylineReserved} from '../../src/world/sky/skyline.ts'
import {retreatSites,retreatReserved} from '../../src/world/travel/retreat-sites.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {ids} from '../../src/world/land/terrain.ts'

const beside=(p,d)=>({x:p.x+d*Math.cos(p.yaw),z:p.z-d*Math.sin(p.yaw)})
function sample(id='home'){
 const scene=new Scene(),tick=life(scene,id,0)
 const seen=[0,0,0,0,0,0]
 const forge=id==='home'?null:forgeSite(id,0),roads=id==='home'?null:islandPaths(id,0)
 const monument=id==='home'?null:skylineSite(id,0),retreat=id==='home'?null:retreatSites(id,0)
 // Use the first rendered individual of each species, not a reserved/masked point.
 const points=habitat(id,0).filter(({index:i,x,z})=>{
  const animal=i===1||i===2||id==='deep'&&i===5
  const ordinal=seen[i]++
  return (!animal||visibleWildlife(ordinal))&&
   !(id==='home'&&homeReserved(x,z))&&
   !(monument&&skylineReserved(monument,x,z,.3))&&
   !(forge&&forgeReserved(forge,x,z)||!animal&&roads?.near(x,z,1.96))&&
   !(retreat&&i>=3&&!(id==='deep'&&i===5)&&retreatReserved(retreat,x,z))
 })
 const first=i=>points.find(p=>p.index===i)
 const at=(name,i=0)=>{
  const mesh=scene.children.find(o=>o.geometry.name===name),m=new Matrix4()
  mesh.getMatrixAt(i,m)
  return m.premultiply(new Matrix4().makeScale(span,rise,span))
 }
 const closest=(name,p)=>{
  const mesh=scene.children.find(o=>o.geometry.name===name)
  let nearest=0,d=Infinity
  for(let i=0;i<mesh.count;i++){
   const pos=new Vector3().setFromMatrixPosition(at(name,i))
   const dist=Math.hypot(pos.x-p.x,pos.z-p.z)
   if(dist<d){d=dist;nearest=i}
  }
  assert.ok(d<1,`${name} instance near habitat site`)
  return nearest
 }
 return {scene,tick,first,at,closest}
}

test('a passing player draws the rabbit’s gaze without dragging its feet or changing other rabbits',()=>{
 const {scene,tick,first,at,closest}=sample(),rabbit=first(1),head=closest('head',rabbit)
 const forward=()=>new Vector3(0,0,1).transformDirection(at('head',head))
 const batches=scene.children.slice(),t=3.77
 tick(t)
 const paw=at('paw'),far=at('lop',4),rest=at('lop')
 tick(t,beside(rabbit,1.45))
 const right=forward()
 assert.ok(!at('lop').equals(rest))
 assert.ok(at('paw').equals(paw)&&at('lop',4).equals(far))
 tick(t,beside(rabbit,-1.45))
 const left=forward()
 assert.ok(right.sub(left).dot(new Vector3(Math.cos(rabbit.yaw),0,-Math.sin(rabbit.yaw)))>.55)
 tick(t,beside(rabbit,8))
 assert.ok(at('lop').equals(rest))
 assert.ok(scene.children.length===batches.length&&batches.every((m,i)=>m===scene.children[i]&&m.isInstancedMesh))
})

test('a bird climbs away from footsteps, but a penguin stays grounded',()=>{
 for(const id of ['home','ice']){
  const {tick,first,at}=sample(id),bird=first(2),name=id==='home'?'finch':'owl'
  tick(2.83)
  const rest=new Vector3().setFromMatrixPosition(at(name))
  // A perch displaced by a building can be metres from its original seed.
  tick(2.83,beside({x:rest.x,z:rest.z,yaw:bird.yaw},1.25))
  const drift=new Vector3().setFromMatrixPosition(at(name)).sub(rest)
  if(id==='ice')assert.ok(drift.length()<1e-5)
  else{
   assert.ok(drift.y>.5&&drift.y<1.4)
   assert.ok(drift.dot(new Vector3(Math.cos(bird.yaw),0,-Math.sin(bird.yaw)))<-.21)
  }
 }
})

test('a brushed daisy bends away with its stem still rooted and recovers outside the path',()=>{
 const {tick,first,at,closest}=sample(),p=first(3),spark=closest('spark',p),pin=closest('pin',p)
 const center=()=>new Vector3().setFromMatrixPosition(at('spark',spark))
 tick(3.3)
 const idle=center()
 tick(3.3,beside(p,.65))
 const after=center(),stem=at('pin',pin)
 const base=new Vector3(0,-.25/.345,0).applyMatrix4(stem)
 assert.ok(base.distanceTo(new Vector3(p.x,p.y,p.z))<1e-5)
 assert.ok(after.sub(idle).dot(new Vector3(Math.cos(p.yaw),0,-Math.sin(p.yaw)))<-.08)
 tick(3.3)
 assert.ok(center().distanceTo(idle)<1e-6)
})

test('coincident visitors leave every regional instance finite when returning from a hidden map',()=>{
 for(const id of ids){
  const {scene,tick,first}=sample(id)
  scene.visible=false
  tick(656.5,first(1))
  scene.visible=true
  for(const i of [1,2,3,4]){
   tick(.12,first(i))
   assert.ok(scene.children.every(m=>m.isInstancedMesh&&m.instanceMatrix.array.every(Number.isFinite)),id)
  }
 }
})
