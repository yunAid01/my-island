import assert from 'node:assert/strict'
import test from 'node:test'
import {onDoormat} from '../src/world/homes/doormat.ts'
import {housePlan,houseSizes} from '../src/world/homes/house-plan.ts'

test('each expansion opens usable floor space without letting players cross furniture',()=>{
 let available=0
 for(const [i,size] of houseSizes.entries()){
  const p=housePlan(i)
  assert.deepEqual([p.width,p.depth],[[13,10],[15,12],[18,13],[21,15]][i])
  assert.ok(size.area)
  assert.ok(p.clear(0,p.entry))
  assert.ok(!p.clear(p.width/2,0)&&!p.clear(0,p.depth/2+.2)&&!p.clear(1.2,p.depth/2))
  assert.ok(p.clear(0,p.depth/2-.3)&&onDoormat(p.depth/2,0,p.depth/2-.3),'the mat can be stood on')
  assert.ok(!onDoormat(p.depth/2,0,p.entry),'coming in leaves you a step off the mat')
  const props=[p.bed,p.dresser,p.books,p.tea,p.fire].filter(Boolean)
  assert.equal(props.length,i+2)
  for(const {x,z} of props)assert.ok(!p.clear(x,z))
  let count=0
  for(let z=p.far;z<=p.near;z+=.25)for(let x=p.left;x<=-p.left;x+=.25)if(p.clear(x,z))count++
  assert.ok(count>available+16*25)
  available=count
 }
})
