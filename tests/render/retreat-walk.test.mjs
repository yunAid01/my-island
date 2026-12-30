import {spanFor} from '../../src/world/land/scale.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Matrix4,Vector3} from 'three'
import {autoWalk} from '../../src/render/hud/autowalk.ts'
import {landmarks} from '../../src/render/quests/landmarks.ts'
import {skyGarden} from '../../src/render/sky/sky.ts'
import {life} from '../../src/render/quests/life.ts'
import {span as homeSpan} from '../../src/world/harbor/harbor.ts'
import {retreatSites,retreatBlocked} from '../../src/world/travel/retreat-sites.ts'

for(const [id,draw] of [
 ['lava',scene=>landmarks(scene,'lava',0)],
 ['sky',scene=>skyGarden(scene,0)],
 ['ice',scene=>life(scene,'ice',0)]
])test(id+' scenery leaves the retreat clear',()=>{
 const root=new Scene(),matrix=new Matrix4(),point=new Vector3()
 const sites=retreatSites(id,0),span=id==='ice'?homeSpan:spanFor(id)
 draw(root)
 root.traverse(mesh=>{
  if(!mesh.isInstancedMesh)return
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   point.setFromMatrixPosition(matrix)
   assert.ok(!retreatBlocked(sites,point.x*span,point.z*span),mesh.geometry.name||mesh.material.color.getHexString())
  }
 })
})

test('auto-walk goes around the villa and a visit still ends at its front door',()=>{
 const id='lava',seed=42,sites=retreatSites(id,seed)
 const {x,z}=sites.house,actor=new Group(),other=new Group()
 actor.position.set(x,0,z-2.6)
 const noop=()=>{}
 const previous=globalThis.document
 globalThis.document={getElementById:()=>({classList:{add:noop,remove:noop}})}
 try{
  const walks=autoWalk([actor,other],[],()=>0,noop,noop,()=>id,()=>seed,()=>false,true)
  let arrived=false
  walks.walk(x,z+2.6,()=>{arrived=true})
  for(let i=0;i<300&&walks.busy();i++){
   walks.step(.02)
   assert.ok(!retreatBlocked(sites,actor.position.x,actor.position.z))
  }
  assert.ok(arrived)
 }finally{
  if(previous===undefined)delete globalThis.document
  else globalThis.document=previous
 }
})

test('lava pillars leave the diagonal view of each plot unobstructed',()=>{
 const span=spanFor('lava')
 for(const seed of [0,1,2,12,19,35,42,63,89]){
  const scene=new Scene(),matrix=new Matrix4(),point=new Vector3()
  landmarks(scene,'lava',seed)
  const {plot}=retreatSites('lava',seed)
  scene.traverse(mesh=>{
   if(!mesh.isInstancedMesh||mesh.material.color.getHexString()!=='352737')return
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix)
    const dz=point.z*span-plot.z
    if(dz>0&&dz<11)assert.ok(Math.abs(point.x*span-plot.x-dz*.53)>3.35,'pillar in front of plot '+seed)
   }
  })
 }
})
