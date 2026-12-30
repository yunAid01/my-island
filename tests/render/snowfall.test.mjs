import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {snowfall} from '../../src/render/sky/snowfall.ts'

test('visible snow remains fixed in world space when the player walks, drifting only with elapsed time',()=>{
 const scene=new T.Scene(),{points,tick}=snowfall(scene,false)
 const read=()=>Array.from(points.geometry.attributes.position.array)
 tick(20,0,0)
 const first=read()
 tick(20,7,-5)
 const moved=read()
 let visible=0
 for(let i=0;i<first.length;i+=3){
  // Snow well inside the shared volume must not inherit player translation.
  if(Math.abs(first[i])>16||Math.abs(first[i+2])>16)continue
  visible++
  assert.deepEqual(moved.slice(i,i+3),first.slice(i,i+3))
 }
 assert.ok(visible>70)
 assert.deepEqual(points.position.toArray(),[0,0,0])
 tick(20.1,7,-5)
 const after=read()
 for(let i=0;i<moved.length;i+=3){
  if(moved[i+1]<-.88||Math.abs(moved[i]-7)>25||Math.abs(moved[i+2]+5)>25)continue
  assert.ok(after[i+1]<moved[i+1])
  assert.ok(Math.abs(after[i]-moved[i])<.1)
  assert.ok(Math.abs(after[i+2]-moved[i+2])<.1)
 }
 assert.equal(points.frustumCulled,false)
})
