import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {fenderForm,teardropForm} from '../../src/render/vehicles/land-vehicles.ts'

test('motorbike fenders wrap the wheel as one curved shell',()=>{
 const p=fenderForm.attributes.position,v=new Vector3(),angles=[]
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);angles.push(Math.atan2(v.z,v.y))}
 assert.ok(Math.max(...angles)-Math.min(...angles)>1.3,'covers more than 75 degrees of tyre')
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);assert.ok(Math.hypot(v.y,v.z)>.37,'clears the tyre')}
})
test('tank and saddle taper from a full end to a narrow end',()=>{
 const p=teardropForm.attributes.position,v=new Vector3()
 const width=z=>{let w=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(Math.abs(v.z-z)<.12)w=Math.max(w,Math.abs(v.x))}return w}
 assert.ok(width(.25)>width(-.7)*1.3)
 assert.ok(new Box3().setFromBufferAttribute(p).getSize(new Vector3()).z>1.9)
})
