import test from 'node:test'
import assert from 'node:assert/strict'
import {coastGap,groves,homeHeight,river} from '../src/world/homes/home.ts'
import {span} from '../src/world/land/scale.ts'
import {homePath} from '../src/world/plaza/placement.ts'
import {trees} from '../src/world/land/walk.ts'
import {islandTrees,seaGap,woodKinds} from '../src/world/land/island-trees.ts'

test('home groves root in the lawn, never on the beach, in the surf or in the stream',()=>{
 for(const [x,z] of groves){
  const name=x+','+z
  // Below -.17 the ground is painted as sand.
  assert.ok(homeHeight(x,z)>-.13,name+' stands on sand')
  assert.ok(coastGap(x,z)>3.1,name+' is too close to the sea')
  assert.ok(Math.abs(x-river(z))>2.2,name+' stands in the stream')
  assert.ok(!homePath(x*span,z*span,1),name+' blocks a path')
  for(const [u,v] of [...trees,...groves])if(u!==x||v!==z)assert.ok(Math.hypot(u-x,v-z)*span>5.5,name+' crowds a tree')
 }
})
test('woodland trees on the voyage islands keep back from open water',()=>{
 for(const id of Object.keys(woodKinds)){
  if(id==='sky'||id==='deep')continue
  for(const seed of [0,1,2,42]){
   const count=islandTrees(id,seed)
   count.forEach((p,i)=>{
    assert.equal(p.kind,woodKinds[id][i%woodKinds[id].length])
    if(p.kind!=='palm'&&p.kind!=='willow')assert.equal(seaGap(id,seed,p.x,p.z),Infinity,id+' '+seed+' '+i)
   })
  }
 }
})
