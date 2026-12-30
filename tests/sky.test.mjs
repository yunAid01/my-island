import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rim,peaks} from '../src/world/sky/sky.ts'
test('five separate floating mesas have closed seeded irregular rims',()=>{
 assert.equal(peaks.length,5)
 for(const [x,z,r] of peaks){
  const samples=Array.from({length:96},(_,i)=>rim(i*Math.PI/48,x+z))
  assert.ok(Math.max(...samples)-Math.min(...samples)>.12)
  assert.ok(Math.abs(rim(0,x)-rim(2*Math.PI,x))<1e-6)
  assert.notEqual(rim(0,x),rim(0,x+1))
  assert.ok(samples.every(n=>n>.8&&n<1.2))
  assert.ok(r>2)
 }
})
