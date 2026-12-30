import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene} from 'three'
import {life} from '../../src/render/quests/life.ts'
import {forageSites,gather,regrow} from '../../src/world/nature/forage.ts'
import {span} from '../../src/world/harbor/harbor.ts'
import {settlement} from '../../src/world/land/settlement.ts'

test('picking hides the actual stem, petals and mushroom clump and restores the same geometry on regrowth',t=>{
 const scene=new Scene(),s=settlement(null),sites=forageSites()
 let now=1000
 t.mock.method(Date,'now',()=>now)
 const tick=life(scene,'home',0,()=>s.forage)
 const position=new Matrix4()
 function count(p){
  let n=0
  for(const batch of scene.children)for(let i=0;i<batch.count;i++){
   batch.getMatrixAt(i,position)
   const v=position.elements
   if(Math.hypot(v[12]*span-p.x,v[14]*span-p.z)<.75&&Math.abs(position.determinant())>1e-12)n++
  }
  return n
 }
 tick(1)
 for(const kind of ['flower','mushroom']){
  const [p,q]=sites.filter(p=>p.kind===kind)
  const a=count(p),b=count(q)
  assert.ok(a>0&&b>0)
  assert.ok(gather(s,p,p,now))
  now+=1000
  tick(1)
  assert.equal(count(p),0)
  assert.equal(count(q),b)
  now+=regrow
  tick(1)
  assert.equal(count(p),a)
 }
})
