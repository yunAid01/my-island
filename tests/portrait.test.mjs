import test from 'node:test'
import assert from 'node:assert/strict'
import {patterns} from '../src/render/parts/patterns.ts'
test('portrait shells have complete rings, finite points and two different fringes',()=>{
 for(const [name,[n,data]] of Object.entries(patterns)){
  const raw=Buffer.from(data,'base64')
  assert.equal(raw.length%(6*n),0,name)
  assert.ok(raw.length>=6*n*4,name)
  for(let i=0;i<raw.length;i+=2)assert.ok(Math.abs(raw.readInt16LE(i))<12000,name)
 }
 assert.notEqual(patterns.bangs[1],patterns.part[1])
})
