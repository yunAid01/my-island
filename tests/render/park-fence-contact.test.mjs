import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {parkIsland} from '../../src/render/park-island.ts'
import {woodlandGeometry} from '../../src/render/woodland.ts'
import {atelierMesh} from '../../src/render/atelier.ts'
import {parkTreeBaseRadius} from '../../src/world/park-timber.ts'
import {parkGardens} from '../../src/render/park-gardens.ts'
import {parkClear} from '../../src/world/theme-park.ts'
import {gardenBridge} from '../../src/world/park-garden-district.ts'
import {sideFenceX} from '../../src/world/park-footprints.ts'

test('rendered fence contains no solid geometry across the walkable east boardwalk entry',()=>{
 const scene=new T.Scene();parkGardens(scene)
 const mesh=scene.getObjectByName('park-fence'),positions=mesh.geometry.getAttribute('position')
 let east=0,west=0
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i),y=positions.getY(i)
  if(y<.1||y>1.3||Math.abs(z)>gardenBridge.half)continue
  if(Math.abs(x-sideFenceX)<.18)east++
  if(Math.abs(x+sideFenceX)<.18)west++
 }
 assert.equal(east,0);assert.ok(west>0)
 assert.equal(parkClear(sideFenceX,0),true)
 assert.equal(parkClear(-sideFenceX,0),false)
 assert.equal(parkClear(sideFenceX,6),false)
})
test('authored low-tree radii match model roots or skirt, before per-tree scaling',()=>{
 for(const kind of ['pine','maple','willow','birch','fir']){
  const geo=kind==='fir'?atelierMesh(kind).geometry:woodlandGeometry(kind)
  const p=geo.getAttribute('position');let r=0
  for(let i=0;i<p.count;i++)if(p.getY(i)>=-.15&&p.getY(i)<=.5)r=Math.max(r,Math.hypot(p.getX(i),p.getZ(i)))
  assert.ok(parkTreeBaseRadius[kind]>=r,kind)
  assert.ok(parkTreeBaseRadius[kind]-r<.02,kind)
 }
})
test('new boardwalk lane contains no protruding forest or lawn specks above deck',()=>{
 const scene=new T.Scene();parkIsland(scene);parkGardens(scene)
 for(const name of ['park-forest-belt','park-meadow-marks']){
  const mesh=scene.getObjectByName(name),p=mesh.geometry.getAttribute('position')
  let protrusions=0
  for(let i=0;i<p.count;i++)if(p.getX(i)>gardenBridge.left+.15&&p.getX(i)<gardenBridge.right-.15&&Math.abs(p.getZ(i))<gardenBridge.half-.52&&p.getY(i)>.01)protrusions++
  assert.equal(protrusions,0,name)
 }
 for(const name of ['park-garden-carpet-0','park-garden-carpet-1','park-border-hedges']){
  const mesh=scene.getObjectByName(name),matrix=new T.Matrix4(),p=new T.Vector3()
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);p.setFromMatrixPosition(matrix)
   assert.ok(!(p.x>gardenBridge.left&&p.x<gardenBridge.right&&Math.abs(p.z)<gardenBridge.half),name)
  }
 }
})