import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene} from 'three'
import {gardenWalk} from '../../src/render/garden-walk.ts'
import {plazaTree} from '../../src/world/walk.ts'

test('only the roundabout paving receives stone joints and the compass stays an inlay',()=>{
 const scene=new Scene();gardenWalk(scene)
 const mesh=scene.getObjectByName('garden-walk'),{position:p,plazaFloor:f}=mesh.geometry.attributes
 assert.ok(f,'plaza floor mask required')
 assert.equal(f.count,p.count)
 assert.equal(mesh.geometry.groups.length,2,'no additional draw call')
 let main=0,fir=0,inlay=0
 for(let i=0;i<p.count;i++){
  const m=f.getX(i),x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  assert.ok([0,1,2].includes(m))
  if(m===1){main++;assert.ok(Math.abs(y-.016)<1e-6);assert.ok(Math.hypot(x/5.96,(z-2.2)/5.08)<=1.001)}
  if(m===2){fir++;assert.ok(Math.abs(y-.016)<1e-6);assert.ok(Math.hypot(x,z-plazaTree.z)<=2.941)}
  if(Math.abs(y-.024)<1e-6){inlay++;assert.equal(m,0)}
 }
 assert.equal(main,194);assert.equal(fir,194);assert.ok(inlay>0)
 assert.equal(mesh.material[1].customProgramCacheKey(),'garden-radial-stone-v1')
})
