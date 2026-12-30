import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {wildlife,wildlifeGeometry} from '../../src/render/wildlife/wildlife.ts'

function animal(kind){
 const root=new Group(),parts=[]
 const pose=wildlife(root,kind,0x884422,(joint,name,color,x,y,z,w,h,d)=>parts.push({joint,name,x,y,z,w,h,d}))
 const tick=t=>{pose(t);root.updateMatrixWorld(true)}
 return {tick,parts}
}
test('sculpted wildlife keeps closed, curved and cached sections across all species',()=>{
 const shapes=new Set()
 for(const species of ['사막여우','불도마뱀','검은다람쥐','청개구리','펭귄','가오리','붉은박쥐','흰동가리','빛해파리','참새']){
  for(const part of animal(species).parts)shapes.add(part.name)
 }
 for(const cut of shapes){
  const g=wildlifeGeometry(cut),p=g.attributes.position,a=new Vector3(),b=new Vector3(),c=new Vector3()
  assert.equal(g,wildlifeGeometry(cut))
  assert.ok(p.count<=256&&new Set(Array.from({length:p.count},(_,i)=>p.getZ(i))).size>9,cut)
  const edges=new Map()
  let volume=0
  for(let i=0;i<g.index.count;i+=3){
   const [x,y,z]=g.index.array.slice(i,i+3)
   volume+=a.fromBufferAttribute(p,x).dot(b.fromBufferAttribute(p,y).cross(c.fromBufferAttribute(p,z)))/6
   for(const [u,v] of [[x,y],[y,z],[z,x]]){
    const k=Math.min(u,v)*256+Math.max(u,v)
    edges.set(k,(edges.get(k)??0)+1)
   }
  }
  assert.ok(volume>.1,cut)
  assert.ok([...edges.values()].every(n=>n===2),cut)
 }
})
test('each fox and lizard leg flexes above its own planted foot during the sniff cycle',()=>{
 for(const kind of ['사막여우','불도마뱀']){
  const {parts,tick}=animal(kind)
  const shins=parts.filter(o=>o.joint.name==='lower-leg'),paws=parts.filter(o=>o.name==='paw')
  const thighs=parts.filter(o=>o.joint.name==='upper-leg')
  assert.equal(thighs.length,4)
  assert.equal(shins.length,4)
  assert.equal(paws.length,4)
  tick(0)
  const rest=shins.map(s=>s.joint.quaternion.clone())
  const feet=paws.map(p=>p.joint.matrixWorld.clone())
  tick(2.18)
  shins.forEach(({joint},i)=>{
   const p=paws[i]
   assert.ok(feet[i].equals(p.joint.matrixWorld))
   assert.ok(rest[i].angleTo(joint.quaternion)>.008)
   const end=new Vector3(0,-1,0).applyMatrix4(joint.matrixWorld)
   const knee=new Vector3(0,1,0).applyMatrix4(joint.matrixWorld)
   assert.ok(knee.distanceTo(new Vector3(0,-1,0).applyMatrix4(thighs[i].joint.matrixWorld))<.09)
   assert.ok(end.distanceTo(new Vector3(p.x,p.y,p.z))<.105)
   assert.ok(Math.abs(p.y-p.h)<.003)
  })
  tick(0)
  shins.forEach((o,i)=>assert.ok(o.joint.quaternion.angleTo(rest[i])<1e-6))
 }
})
test('crouching hares and frogs fold their haunch at the hip before takeoff',()=>{
 for(const kind of ['토끼','청개구리']){
  const {parts,tick}=animal(kind)
  const hip=parts.find(o=>o.name==='haunch').joint
  tick(.1)
  const upright=hip.quaternion.clone()
  tick(1.84)
  assert.ok(upright.angleTo(hip.quaternion)>.13)
 }
})
