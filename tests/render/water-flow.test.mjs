import {spanFor} from '../../src/world/land/scale.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Vector3} from 'three'
import {river} from '../../src/world/homes/home.ts'
import {rise} from '../../src/world/harbor/harbor.ts'
import {landscape} from '../../src/render/land/land.ts'
import {skyGarden} from '../../src/render/sky/sky.ts'

test('a single ribbon carries each sky stream around a rounded lip and down into mist',()=>{
 const root=new Group()
 skyGarden(root,18)(3.5)
 const falls=root.children.filter(m=>m.material?.uniforms?.time)
 assert.equal(falls.length,3)
 for(const {geometry,material,position} of falls){
  const {position:p,current}=geometry.attributes
  assert.ok(current,'flow time must follow the curve without restarting at its lip')
  assert.equal(current.count,p.count)
  assert.equal(material.forceSinglePass,true)
  const {widthSegments:w,heightSegments:h}=geometry.parameters
  for(const col of [w/4,w/2,3*w/4]){
   let last,dir,phase
   for(let i=0;i<=h;i++){
    const k=i*(w+1)+col,q=new Vector3().fromBufferAttribute(p,k)
    const t=current.getY(k)
    if(i===0)assert.ok(t<0)
    else {
     const step=q.clone().sub(last)
     step.y*=rise/spanFor('sky')
     assert.ok(step.z>=-1e-5 && step.length()<.64)
     assert.ok(t>phase)
     if(dir)assert.ok(step.angleTo(dir)<.24,'no sharp change in tangent')
     dir=step
    }
    if(i===h)assert.ok(t>0 && q.y+position.y<=-9)
    phase=t
    last=q
   }
  }
 }
})

test('river currents follow the channel and fade out within the existing coastal surface',()=>{
 for(const id of ['home','amazon']){
  const root=new Group()
  landscape(root,id,1)(7)
  const [land,water]=root.children
  assert.equal(root.children.length,2)
  const {position:p,current}=water.geometry.attributes
  assert.ok(current)
  assert.equal(land.geometry.attributes.current,undefined)
  assert.equal(water.material.uniforms.time.value,7)
  const {widthSegments:w,heightSegments:h}=water.geometry.parameters
  let last=-Infinity
  for(let i=0;i<=h;i++){
   const z=p.getZ(i*(w+1)),x=id==='home'?river(z):2.75*Math.sin(z*.58)
   const col=Math.round(w*(.5+x/water.geometry.parameters.width)),k=i*(w+1)+col
   assert.ok(Math.abs(current.getX(k))<.1,'centerline tracks each meander')
   assert.ok(current.getY(k)>last,'current never reverses at a bend')
   last=current.getY(k)
   if(Math.abs(z)<7)assert.ok(current.getZ(k)>.99)
   if(Math.abs(z)>17)assert.equal(current.getZ(k),0)
   assert.equal(current.getZ(i*(w+1)),0)
  }
 }
})

test('the foam and surface displacement use the same breaking wave as the sound',async()=>{
 const {surfCycle}=await import('../../src/world/sky/surf-cycle.ts')
 const root=new Group(),draw=landscape(root,'home',0)
 for(const t of [9.1,406.12,46799.85]){
  draw(t)
  const {phase,size,crest,pull}=surfCycle(t)
  assert.deepEqual(root.children[1].material.uniforms.tide.value.toArray(),[phase,size,crest,pull])
 }
})
