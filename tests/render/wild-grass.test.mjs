import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Matrix4,Vector3} from 'three'
import {breeze} from '../../src/render/breeze.ts'
import {farmSite} from '../../src/render/farm-site.ts'
import {daylight} from '../../src/render/daylight.ts'
import {nearStage} from '../../src/world/concert.ts'
import {nearMeadow} from '../../src/world/meadow.ts'
import {nearOrchard} from '../../src/world/orchard.ts'
import {fields} from '../../src/world/fields.ts'
import {span} from '../../src/world/harbor.ts'
import {gardenLane} from '../../src/world/community.ts'
import {height} from '../../src/world/terrain.ts'
import {poolRadius} from '../../src/render/home-cascade.ts'
import {village} from '../../src/render/village.ts'
import {barbecueReserved} from '../../src/world/barbecue.ts'
import {tailorReserved} from '../../src/world/tailor-shop.ts'
import {nurseryReserved} from '../../src/world/boksul-yard.ts'
import {groves,homeHeight} from '../../src/world/home.ts';import {capeTrees} from '../../src/world/homestead/cape-trees.ts'

test('four Blender silhouettes reuse exactly the existing groves, separate from harvest trees',()=>{
 const scene=new Scene(),m=new Matrix4(),anchors=[]
 const tick=breeze(scene)
 const woods=scene.getObjectByName('woodland')
 assert.ok(woods)
 assert.deepEqual(woods.children.map(mesh=>mesh.name).sort(),['birch','maple','pine','willow'])
 // The newly sculpted maple has a foliage-only painted finish. The three
 // original families still share their one material and all four are one
 // instanced draw each, rather than a separate draw per tree.
 const other=woods.children.filter(m=>m.name!=='maple')
 const maple=woods.getObjectByName('maple')
 assert.equal(new Set(other.map(m=>m.material)).size,1)
 assert.notEqual(maple.material,other[0].material)
 assert.equal(maple.material.flatShading,false)
 assert.ok(other.every(m=>!m.material.flatShading))
 for(const mesh of woods.children){
  assert.ok(mesh.isInstancedMesh&&mesh.count>=2)
  assert.ok(mesh.geometry.index.count/3<5000)
  assert.ok(mesh.geometry.boundingBox.max.y>6)
  assert.ok(mesh.geometry.boundingBox.min.y<0)
  assert.ok(new Set(mesh.geometry.attributes.color.array).size>10)
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m)
   const [x,y,z]=m.elements.slice(12,15)
   assert.ok(Math.abs(y-homeHeight(x,z))<1e-5)
   anchors.push([x,z])
  }
 }
 // Instance matrices are single precision.
 assert.deepEqual(anchors.sort(),[...groves,...capeTrees.map(p=>[p.x/span,p.z/span])].map(p=>p.map(Math.fround)).sort())
 tick(5)
})

test('tall meadow plumes and low runners leave the new village lots clear',()=>{
 const scene=new Scene(),m=new Matrix4()
 breeze(scene)
 const root=scene.getObjectByName('wild-grass')
 for(const name of ['runner','plume']){
  const geo=root.getObjectByName(name)?.geometry
  assert.ok(geo,name)
  geo.computeBoundingBox()
  assert.ok(name==='runner'?geo.boundingBox.max.y<.3:geo.boundingBox.max.y>1.1)
 }
 for(const mesh of root.children)for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,m)
  const x=m.elements[12],z=m.elements[14]
  assert.ok(!barbecueReserved(x,z)&&!tailorReserved(x,z)&&!nurseryReserved(x,z))
 }
})

test('the village border has low flowering rosettes and grass receives indirect light at night',()=>{
 const scene=new Scene(),sky=daylight(scene,512)
 village(scene)
 const flowers=scene.getObjectByName('plaza-rosettes')
 assert.ok(flowers&&flowers.isInstancedMesh&&flowers.count>=6)
 const tick=breeze(scene)
 sky.update('home',new Vector3(),false,0,Date.UTC(2026,11,22,13))
 tick(3.8)
 const light=scene.getObjectByName('sedge').material.uniforms.leafLight.value
 assert.ok(light.g>.36&&light.g<.63)
})

test('grass, broadleaf weeds and seed heads share wind, keep roots fixed and darken after sunset',()=>{
 const scene=new Scene(),sky=daylight(scene,512),update=breeze(scene)
 const plants=scene.getObjectByName('wild-grass')
 assert.ok(plants)
 const kinds=plants.children
 assert.ok(kinds.length>=3&&kinds.length<=5)
 assert.equal(new Set(kinds.map(m=>m.material)).size,1)
 let triangles=0
 for(const mesh of kinds){
  assert.ok(mesh.isInstancedMesh&&mesh.count>30)
  const {position,flex,color}=mesh.geometry.attributes
  assert.ok(new Set(color.array).size>10)
  assert.ok(new Set(flex.array).size>4)
  for(let i=0;i<position.count;i++){
   if(position.getY(i)<=0)assert.equal(flex.getX(i),0)
   assert.ok(Number.isFinite(position.getY(i)))
  }
  triangles+=mesh.geometry.index.count/3*mesh.count
 }
 assert.ok(triangles<145000,'mobile triangle budget')
 update(3.25)
 const uniforms=kinds[0].material.uniforms
 assert.equal(uniforms.time.value,3.25)
 sky.update('home',new Vector3(),false,0,Date.UTC(2026,11,22,13))
 assert.ok(uniforms.skyTint.value.r<.5)
})

test('even the outermost leaves stay on turf clear of fields, paths, pool and concert seats',()=>{
 const scene=new Scene(),matrix=new Matrix4(),point=new Vector3()
 breeze(scene)
 const plants=scene.getObjectByName('wild-grass')
 assert.ok(plants)
 plants.updateWorldMatrix(true,true)
 const lanes=[-1,1].flatMap(side=>{
  const route=gardenLane(side)
  return route.slice(1).map(([u,v],i)=>{
   const [a,b]=route[i],du=u-a,dv=v-b
   return (x,z)=>{
    const t=Math.min(1,Math.max(0,((x-a)*du+(z-b)*dv)/(du*du+dv*dv)))
    return (u*t+a*(1-t)-x)**2+(v*t+b*(1-t)-z)**2<1.12**2
   }
  })
 })
 let nearVillage=0
 for(const mesh of plants.children){
  const p=mesh.geometry.attributes.position
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   matrix.premultiply(mesh.matrixWorld)
   point.setFromMatrixPosition(matrix)
   const above=point.y-height('home',point.x,point.z,0)
   assert.ok(above<.001&&above>-.04)
   if(Math.hypot(point.x,point.z)<4)nearVillage++
   for(let j=0;j<p.count;j++){
    point.fromBufferAttribute(p,j).applyMatrix4(matrix)
    for(const drift of [0,1.35]){
     const sway=drift*mesh.geometry.attributes.flex.getX(j)
     const x=point.x*span+.22*sway,z=point.z*span+.094*sway
     assert.ok(!nearStage(x,z)&&!nearMeadow(x,z)&&!nearOrchard(x,z))
     assert.ok(!fields.some(f=>Math.abs(f.x-x)<3.6&&Math.abs(f.z-z)<3.95))
     if(Math.abs(x)<28&&Math.abs(z)<26)assert.ok(!lanes.some(hit=>hit(x,z)))
     if(Math.abs(x)<2*span&&z< -7.9*span)assert.ok(poolRadius(x/span,z/span)>1)
    }
   }
  }
 }
 assert.ok(nearVillage>12)
})

test('the east field has rooted leaf fans and separate stones that clear under the grader',()=>{
 const scene=new Scene(),draw=farmSite(scene)
 const brush=scene.getObjectByName('east-brush')
 assert.equal(brush.children.length,2)
 const weeds=brush.getObjectByName('east-weeds')
 assert.equal(weeds.count,60)
 assert.ok(weeds.geometry.attributes.flex)
 const m=new Matrix4()
 draw(false)
 weeds.getMatrixAt(0,m)
 assert.equal(m.elements[13],0)
 assert.ok(m.determinant()>0)
 draw(true,4)
 weeds.getMatrixAt(0,m)
 assert.equal(m.determinant(),0)
 weeds.getMatrixAt(59,m)
 assert.ok(m.determinant()>0)
 draw(true)
 assert.equal(brush.visible,false)
})
