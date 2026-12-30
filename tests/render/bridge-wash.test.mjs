import test from 'node:test'
import assert from 'node:assert/strict'
import {capeBridge} from '../../src/render/island-wide/bridges.ts'
import {shoreDescent} from '../../src/render/highland/shore-stairs.ts'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {homeHeight} from '../../src/world/homes/home.ts'
import {span} from '../../src/world/harbor/harbor.ts'
import {Group} from 'three'

test('four timber bridges and the pier receive wave impacts only at submerged piles',()=>{
 const pier=new Group()
 shoreDescent(joiner(41),pier)
 for(const root of [pier,...Array.from({length:4},(_,i)=>capeBridge(i))]){
  const wash=root.getObjectByName('pile-wash')
  assert.ok(wash?.isMesh)
  const {position,impact}=wash.geometry.attributes
  assert.ok(position.count>100&&position.count<10000)
  assert.equal(position.count,impact.count)
  const piles=new Set()
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i)
   if(piles.has(x+','+z))continue
   piles.add(x+','+z)
   assert.ok(homeHeight(x/span,z/span)<-.7)
  }
  assert.ok(piles.size>=4)
  assert.equal(wash.material.depthWrite,false)
  assert.equal(wash.castShadow,false)
 }
})
