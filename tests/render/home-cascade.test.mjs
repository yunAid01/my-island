import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {Scene,Group,Vector3,Matrix4,Color,Raycaster} from 'three'
import {landscape} from '../../src/render/land/land.ts'
import {daylight} from '../../src/render/sky/daylight.ts'
import {breeze} from '../../src/render/sky/breeze.ts'
import {homeHeight} from '../../src/world/homes/home.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'
import {homeCascade} from '../../src/render/sea/home-cascade.ts'
import {highlandBlocked} from '../../src/world/homestead/highland.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'

test('wind cannot push meadow grass through the plunge pool',()=>{
 const scene=new Scene()
 breeze(scene)
 const root=scene.getObjectByName('wild-grass')
 root.updateWorldMatrix(true,true)
 const matrix=new Matrix4(),q=new Vector3()
 for(const grass of root.children){
  const {position,flex}=grass.geometry.attributes
  for(let i=0;i<grass.count;i++){
   grass.getMatrixAt(i,matrix)
   matrix.premultiply(grass.matrixWorld)
   for(let j=0;j<position.count;j++){
    q.fromBufferAttribute(position,j).applyMatrix4(matrix)
    const drift=flex.getX(j)*1.35/span
    assert.ok(Math.hypot(q.x*.73,(q.z+9.15)*1.16)>1)
    assert.ok(Math.hypot((q.x+.22*drift)*.73,(q.z+.094*drift+9.15)*1.16)>1)
   }
  }
 }
})

test('both northern cascades clear the cliff, turn over a lip and reach the pool',()=>{
 const root=new Group()
 landscape(root,'home',0)(2)
 for(const id of ['falls-main','falls-east']){
  const mesh=root.getObjectByName(id)
  assert.ok(mesh)
  const p=mesh.geometry.attributes.position,flow=mesh.geometry.attributes.current
  const {widthSegments:w,heightSegments:h}=mesh.geometry.parameters
  for(const col of [0,w/2,w]){
   let last,phase=-Infinity,dir
   for(let row=0;row<=h;row++){
    const j=row*(w+1)+col,q=new Vector3().fromBufferAttribute(p,j)
    assert.ok(flow.getY(j)>phase)
    phase=flow.getY(j)
    if(row===0)assert.ok(q.y>2&&phase<0)
    if(phase>=0&&row<h)assert.ok(q.y>homeHeight(q.x,q.z),'clear of cliff')
    if(phase>=0&&last){
     const step=q.clone().sub(last)
     step.y*=rise/span
     assert.ok(step.z>0&&step.y<=.0001)
     if(dir)assert.ok(step.angleTo(dir)<.29)
     dir=step
    }
    if(row===h)assert.ok(q.y<.11&&q.z< -9&&phase>0)
    last=q
   }
  }
 }
})

test('pool, falling water and spray share the sea animation clock and outdoor light',()=>{
 const scene=new Scene(),home=new Group()
 scene.add(home)
 const sun=daylight(scene,512),tick=landscape(home,'home',0)
 const sea=home.children[1].material.uniforms
 tick(5.3)
 for(const id of ['falls-main','falls-east','falls-pool','falls-spray']){
  const uniforms=home.getObjectByName(id).material.uniforms
  assert.equal(uniforms.time.value,5.3)
  assert.equal(uniforms.time,sea.time)
  assert.equal(uniforms.skyTint.value,sea.skyTint.value)
  assert.equal(uniforms.skyGlow.value,sea.skyGlow.value)
 }
 sun.update('home',new Vector3(),false,0,Date.UTC(2026,11,22,13))
 assert.ok(home.getObjectByName('falls-main').material.uniforms.skyTint.value.r<.5)
 tick(8)
 assert.equal(home.getObjectByName('falls-spray').material.uniforms.time.value,8)
 const remote=new Group()
 landscape(remote,'amazon',0)
 assert.equal(remote.getObjectByName('falls-main'),undefined)
})


test('hill navigation covers visible banks and water but leaves the actual meadow open',()=>{
 const root=new Group(),ray=new Raycaster()
 homeCascade(root,{value:1},{tint:new Color(),glow:new Color()})
 root.scale.set(span,rise,span);root.updateMatrixWorld(true)
 const meshes=root.children.filter(m=>m.isMesh)
 for(const [x,z,wanted] of [[-14,-92,false],[14,-92,false],[16,-86,false],[-16,-86,false],
  [0,-80,true],[-9,-94,true],[-16,-74,true],[17,-79,true]]){
  const y=walkingGround('home',0,x,z);assert.notEqual(y,null)
  ray.set(new Vector3(x,30,z),new Vector3(0,-1,0))
  assert.equal(ray.intersectObjects(meshes,false).some(p=>p.point.y>y+.12),wanted,'render '+x+','+z)
  assert.equal(highlandBlocked(x,z),wanted,'collision '+x+','+z)
 }
})

test('carved outcrop feet reach the meadow and maintain the same batched draw and face count',()=>{
 const root=new Group()
 homeCascade(root,{value:1},{tint:new Color(),glow:new Color()})
 const banks=root.getObjectByName('falls-banks')
 assert.equal(banks.geometry.index.count/3,8576)
 assert.equal(root.children.length,5)
 const positions=banks.geometry.attributes.position
 const q=new Vector3()
 // The three crest blocks used to hang entirely above the meadow.
 for(const [x,z] of [[-.399,-14.18],[.62,-14.12],[1.438,-13.87]]){
  let reaches=false
  for(let i=0;i<positions.count;i++){
   q.fromBufferAttribute(positions,i)
   if(Math.hypot(q.x-x,q.z-z)<.56&&q.y<=homeHeight(x,z)-.04)reaches=true
  }
  assert.ok(reaches,'rooted crest '+x+','+z)
 }
 for(const id of ['falls-main','falls-east']){
  const water=root.getObjectByName(id).material
  assert.equal(water.transparent,true)
  assert.equal(water.depthWrite,false)
  assert.equal(water.forceSinglePass,true)
 }
})
