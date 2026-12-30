import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {bakePaint,paintPart} from '../../src/render/parts/bake-paint.ts'

function legacy(root){
 const parts=[]
 root.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrixWorld)
  const rgb=new Float32Array(g.getAttribute('position').count*3)
  for(let i=0;i<rgb.length;i+=3)m.material.color.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));g.deleteAttribute('uv');parts.push(g)
 })
 return mergeGeometries(parts)
}
test('direct static paint preserves transformed corners, normals and colors without changing source geometry',()=>{
 const root=new T.Group(),nested=new T.Group()
 root.position.set(4,-2,7);nested.rotation.set(.21,.81,-.33);root.add(nested)
 const indexed=new T.BoxGeometry(1,2,3),flat=new T.SphereGeometry(.5,8,6).toNonIndexed()
 const original=indexed.getAttribute('position').array.slice()
 for(const [g,c] of [[indexed,0xe77122],[flat,0x223399]]){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c}));m.position.set(.3,1.2,-2);m.scale.set(.5,2,1.3);nested.add(m)
 }
 root.updateMatrixWorld()
 const before=legacy(root),after=bakePaint(root)
 assert.equal(after.index,null);assert.deepEqual(indexed.getAttribute('position').array,original)
 for(const key of ['position','normal','color']){
  const a=before.getAttribute(key).array,b=after.getAttribute(key).array
  assert.equal(a.length,b.length)
  for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<=1e-6,`${key} ${i}: ${a[i]} vs ${b[i]}`)
 }
})

test('house part keeps patterned local shade and final height shade through nested rotations',()=>{
 const source=new T.CylinderGeometry(.3,.6,2.2,9),color=0x81a5ff,tone=.93
 const matrix=new T.Matrix4().compose(new T.Vector3(2,.15,5),new T.Quaternion().setFromEuler(new T.Euler(.3,1,-.2)),new T.Vector3(1,2,.4))
 const legacy=source.toNonIndexed(),p=legacy.getAttribute('position'),n=legacy.getAttribute('normal')
 const shade=(v,w)=>.91+.09*Math.cos(v.x*3)+.17*w.y,own=Array.from({length:p.count},(_,i)=>shade(new T.Vector3().fromBufferAttribute(p,i),new T.Vector3().fromBufferAttribute(n,i)))
 legacy.applyMatrix4(matrix)
 const rgb=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++)new T.Color(color).multiplyScalar(tone*own[i]*(.8+.2*T.MathUtils.smoothstep(p.getY(i),-.1,.6))).toArray(rgb,i*3)
 legacy.setAttribute('color',new T.BufferAttribute(rgb,3))
 const direct=paintPart(source,matrix,color,tone,shade)
 for(const key of ['position','normal','color']){
  const a=legacy.getAttribute(key).array,b=direct.getAttribute(key).array
  assert.equal(a.length,b.length)
  for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<=1e-6,`${key} ${i}`)
 }
})
