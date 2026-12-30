import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {armForm,owlBody} from '../../src/render/city/city-residents.ts'

test('a resident arm is one swept limb from shoulder to mitten',()=>{
 const g=armForm(.38),b=new Box3().setFromBufferAttribute(g.attributes.position)
 assert.ok(b.max.y>-.02&&b.min.y<-.38,'reaches from the shoulder to below the hand')
 // Thicker at the shoulder and the mitten than at the wrist.
 const p=g.attributes.position,v=new Vector3()
 // Width of a horizontal slice, measured across x.
 const at=y=>{let a=9,b=-9;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(Math.abs(v.y-y)<.03){a=Math.min(a,v.x);b=Math.max(b,v.x)}}return b-a}
 assert.ok(at(-.05)>at(-.27)&&at(-.36)>at(-.27))
})
test('the owl body narrows from the belly to the neck',()=>{
 const p=owlBody.attributes.position,v=new Vector3()
 const at=y=>{let r=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(Math.abs(v.y-y)<.04)r=Math.max(r,Math.hypot(v.x,v.z))}return r}
 assert.ok(at(-.1)>at(.32)*1.3)
})
test('every resident head sits on its body with no air gap',async()=>{
 const {Scene,Box3}=await import('three')
 const {cityResidents}=await import('../../src/render/city/city-residents.ts')
 const scene=new Scene();cityResidents(scene);scene.updateMatrixWorld(true)
 for(const root of scene.children){
  const [body,head]=[root.children[0],root.children[1]]
  const top=new Box3().setFromObject(body).max.y,bottom=new Box3().setFromObject(head).min.y
  assert.ok(bottom<top+.005,root.name+' gap '+(bottom-top).toFixed(3))
 }
})
