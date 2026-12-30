import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lean,motion,seats} from '../src/world/park/riding.ts'
import {ids} from '../src/world/land/terrain.ts'
test('a coordinated turn banks toward the curve and stays bounded',()=>{
 const q=motion(16,'ice')
 assert.ok(q.bank>0&&q.bank<.45)
 assert.ok(motion(49,'ice').bank<0)
 assert.ok(Math.abs(motion(16,'amazon').bank)<q.bank)
 for(const id of ids.slice(1)){
  const [a,b]=seats(id)
  assert.ok(a.x-b.x>=1.85)
  let body={pitch:0,roll:0}
  for(let i=0;i<1200;i++){
   body=lean(body,motion(i/10,id),1/60)
   assert.ok(Math.abs(body.roll)<.3&&Math.abs(body.pitch)<.4)
  }
 }
})
