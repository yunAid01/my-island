import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {Scene,Group,Vector3} from 'three'
import {landscape} from '../../src/render/land.ts'
import {daylight} from '../../src/render/daylight.ts'
import {breeze} from '../../src/render/breeze.ts'
import {homeHeight} from '../../src/world/home.ts'
import {rise,span} from '../../src/world/harbor.ts'

test('wind cannot push meadow grass through the plunge pool',()=>{
 const scene=new Scene()
 breeze(scene)
 const grass=scene.children[0].children[0].geometry
 const p=grass.attributes.position
 for(let i=0;i<p.count;i+=3){
  const u=(p.getX(i)+p.getX(i+1))/2,v=(p.getZ(i)+p.getZ(i+1))/2
  assert.ok(Math.hypot(u*.73,(v+9.15)*1.16)>1)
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
