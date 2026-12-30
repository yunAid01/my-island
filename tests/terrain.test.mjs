import {test} from 'node:test'
import assert from 'node:assert/strict'
import {height,ids} from '../src/world/land/terrain.ts'
import {places,trees} from '../src/world/land/walk.ts'
test('the home plateau hosts the entire existing walk',()=>{
 for(const [x,z] of [...places,...trees,[-4,-4],[4,-4]])assert.equal(height('home',x,z,0),0)
})
test('every landscape has a unique footprint and visible relief',()=>{
 assert.equal(ids.length,9)
 const profiles=new Set()
 for(const id of ids){
  // Keep the same sample count across profiles, up to the expanded home mesh boundary.
  const [wide,deep]=id==='home'?[546/284,384/284]:[1,1]
  const map=[]
  for(let x=-26;x<=26;x++)for(let z=-26;z<=26;z++){
   const h=height(id,x*wide,z*deep,3)
   assert.ok(Number.isFinite(h))
   assert.equal(h,height(id,x*wide,z*deep,3))
   if(Math.max(Math.abs(x),Math.abs(z))===26)assert.ok(h<-.7,id)
   map.push(h)
  }
  assert.ok(Math.max(...map)>1.4,id)
  profiles.add(map.map(h=>Number(h>-.7)).join(''))
 }
 assert.equal(profiles.size,9)
})
test('crater, river, oasis and airborne gaps remain distinct across seeds',()=>{
 for(let seed=0;seed<12;seed++){
  assert.ok(height('lava',0,-2,seed)<height('lava',2,-2,seed))
  assert.ok(height('amazon',0,0,seed)<-.7)
  assert.ok(height('desert',0,1,seed)<-.7)
  assert.ok(height('sky',7,0,seed)<-.7)
 }
})
