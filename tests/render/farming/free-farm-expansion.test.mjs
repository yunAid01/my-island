import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {Scene,Matrix4,Vector3} from 'three'
import {settlement} from '../../../src/world/land/settlement.ts'
import {tendFree,expandFree} from '../../../src/world/farming/free-farm.ts'
import {freeFarmView} from '../../../src/render/farming/free-farm-view.ts'
const anchor={x:-30,z:-42}
test('connected farm fills the seam and center, omits interior rails, and reuses static surface until a layout changes',()=>{
 const s=settlement(null);s.miles=500
 assert(tendFree(s,'home',0,anchor,'dig',0,0));assert(expandFree(s,'home',0,anchor,'east'));assert(expandFree(s,'home',0,anchor,'south'))
 const scene=new Scene(),draw=freeFarmView(scene)
 draw('home',0,s.freePlots,1000,0,true)
 const surfaces=scene.getObjectByName('private-free-farm-surfaces'),plots=scene.getObjectByName('private-free-farms')
 const matrix=new Matrix4(),position=new Vector3()
 function positions(hex){
  const out=[]
  for(const m of surfaces.children)if(m.material.color.getHex()===hex)for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix);out.push([position.x,position.z])
  }
  return out
 }
 const earth=positions(0x8f5538),rails=positions(0xb17b4b)
 assert(earth.some(([x,z])=>x===-28.5&&z===-42),'east joining seam exists')
 assert(earth.some(([x,z])=>x===-28.5&&z===-40.5),'four-way center is filled')
 assert(!rails.some(([x,z])=>Math.abs(x-(-28.895))<.01&&z===-42),'no interior rail')
 assert.equal(plots.children.filter(c=>c.visible).length,4)
 const meshes=[...surfaces.children]
 draw('home',0,s.freePlots,2000,.1,true)
 assert.deepEqual(surfaces.children,meshes)
 draw('home',0,s.freePlots,2000,.2,false)
 assert(!surfaces.visible&&!plots.visible)
 assert(tendFree(s,'home',0,{x:-27,z:-39},'restore',0,2000))
 draw('home',0,s.freePlots,2000,.3,true)
 assert(!positions(0x8f5538).some(([x,z])=>x===-28.5&&z===-40.5))
 assert.equal(plots.children.filter(c=>c.visible).length,3)
})
