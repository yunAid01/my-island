
import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Matrix4,Vector3} from 'three'
import {parkGardens} from '../../src/render/park/park-gardens.ts'
import {parkClear,parkGoal} from '../../src/world/park/theme-park.ts'
import {parkPaving} from '../../src/render/park/park-paths.ts'
import {parkAttendants} from '../../src/world/park/park-social.ts'
import {route} from '../../src/world/land/footpath.ts'

const scene=new Scene()
parkGardens(scene)
const get=n=>scene.getObjectByName('park-'+n)
test('the park is paved once, in the stone of the home island, up to every attraction',()=>{
 const mesh=get('avenue-stones'),a=mesh.geometry.getAttribute('position'),ix=mesh.geometry.index
 assert.ok(mesh.isMesh&&a.count>4000&&ix.count<120000)
 assert.ok(a.array.every(Number.isFinite))
 const b=new Box3().setFromObject(mesh)
 assert.ok(b.max.y<0&&b.min.y>-.08)
 assert.ok(mesh.receiveShadow&&!mesh.castShadow)
 assert.equal(mesh.material.customProgramCacheKey(),'stone-path-v1')
 // The stones cover the plan exactly: nothing doubled, nothing left out.
 let laid=0,planned=0
 for(let i=0;i<ix.count;i+=3){
  const [p,q,r]=[0,1,2].map(k=>ix.getX(i+k))
  const up=(a.getZ(q)-a.getZ(p))*(a.getX(r)-a.getX(p))-(a.getX(q)-a.getX(p))*(a.getZ(r)-a.getZ(p))
  assert.ok(up>-1e-4);laid+=up/2
 }
 for(let x=-62.75;x<113;x+=.5)for(let z=-67.75;z<16;z+=.5)if(parkPaving(x,z)<0)planned+=.25
 assert.ok(Math.abs(laid/planned-1)<.01,laid+' / '+planned)
 for(let i=0;i<19;i++){
  // The tulip festival has a floor of its own.
  if(i===17)continue
  const p=parkGoal(i)
  assert.ok(parkPaving(p.x,p.z)<.8,'no street reaches '+i)
 }
 const kerb=get('kerbs'),m=new Matrix4(),p=new Vector3()
 assert.ok(kerb.isInstancedMesh&&kerb.count>500)
 for(let i=0;i<kerb.count;i++){
  kerb.getMatrixAt(i,m);p.setFromMatrixPosition(m)
  assert.ok(Math.abs(parkPaving(p.x,p.z))<.2&&parkClear(p.x,p.z))
 }
})
test('floral carpets stay ankle-scale, away from staff, and never obstruct existing pathways or pet park',()=>{
 const matrix=new Matrix4(),q=new Vector3()
 let total=0
 for(let n=0;n<2;n++){
  const plants=get('garden-carpet-'+n)
  assert.ok(plants.isInstancedMesh&&plants.count>0)
  total+=plants.count
  assert.ok(new Box3().setFromObject(plants).max.y<.30)
  for(let i=0;i<plants.count;i++){
   plants.getMatrixAt(i,matrix);q.setFromMatrixPosition(matrix)
   assert.ok(parkClear(q.x,q.z))
   assert.ok(!parkAttendants.some(a=>Math.hypot(a.x-q.x,a.z-q.z)<2.79))
   assert.ok(!(q.x>29&&q.x<52&&q.z> -57&&q.z< -39))
  }
 }
 assert.ok(total>=350&&total<=2500,total)
 const lawn=get('ornamental-lawn')
 assert.ok(lawn&&new Box3().setFromObject(lawn).max.y<0)
 const lawnPos=lawn.geometry.getAttribute('position')
 for(let i=0;i<lawnPos.count;i++)assert.ok(parkClear(lawnPos.getX(i),lawnPos.getZ(i)))

 for(const i of [4,7,8,10,11,12,13,14,15]){
  const p=parkGoal(i)
  assert.ok(parkClear(p.x,p.z))
  assert.ok(route({x:0,z:13},p,parkClear).length)
 }
})
test('sculpted perimeter hedges sit wholly outside the existing walk limits',()=>{
 const plants=get('border-hedges'),matrix=new Matrix4(),q=new Vector3()
 plants.geometry.computeBoundingBox()
 for(let i=0;i<plants.count;i++){
  plants.getMatrixAt(i,matrix)
  const b=plants.geometry.boundingBox.clone().applyMatrix4(matrix)
  assert.ok(b.min.x>63||b.max.x< -63||b.max.z< -70,i)
  q.setFromMatrixPosition(matrix)
  assert.equal(parkClear(q.x,q.z),false)
 }
})
