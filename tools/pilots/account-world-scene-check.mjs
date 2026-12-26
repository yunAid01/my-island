import test from 'node:test'
import assert from 'node:assert/strict'
import {accountWorldSpawn,accountWorldStep} from '../../src/app/scenes/account-world-scene.ts'
test('five literal public seats spawn dry and use the normal walking rule inside read-only preview lane',()=>{
 for(let role=0;role<5;role++){
  const start=accountWorldSpawn(role)
  assert.equal(start.y,0)
  let p=start
  for(let i=0;i<120;i++)p=accountWorldStep(p,1,0,.05)
  assert.ok(p.x<=8&&p.x>start.x)
  assert.equal(p.y,0)
 }
 assert.throws(()=>accountWorldSpawn(5))
})
