import assert from 'node:assert/strict'
import test from 'node:test'
import {housePlan,houseSizes} from '../src/world/house-plan.ts'

test('each expansion opens usable floor space without letting players cross furniture',()=>{
 let available=0
 for(const [i,size] of houseSizes.entries()){
  const p=housePlan(i)
  assert.deepEqual([p.width,p.depth],[[10,8],[12,8],[14,9],[16,10]][i])
  assert.ok(size.area)
  assert.ok(p.clear(0,p.entry))
  assert.ok(!p.clear(p.width/2,0)&&!p.clear(0,p.depth/2))
  const props=[p.bed,p.dresser,p.books,p.tea,p.fire].filter(Boolean)
  assert.equal(props.length,i+2)
  for(const {x,z} of props)assert.ok(!p.clear(x,z))
  let count=0
  for(let z=-5;z<=5;z+=.25)for(let x=-8;x<=8;x+=.25)if(p.clear(x,z))count++
  assert.ok(count>available)
  available=count
 }
})
