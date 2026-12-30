import test from 'node:test'
import assert from 'node:assert/strict'
import {firstTread} from '../../src/render/plants/tree-monument.ts'
import {height} from '../../src/world/land/terrain.ts'
import {spanFor} from '../../src/world/land/scale.ts'
import {rise} from '../../src/world/harbor/harbor.ts'

const span=spanFor('squirrel')
test('다람쥐섬 나선 길은 언덕에 묻힌 판자 없이 땅 위에서 시작한다',()=>{
 for(let seed=0;seed<40;seed++){
  const foot=height('squirrel',0,-1,seed),ground=(x,z)=>(height('squirrel',x/span,z/span-1,seed)-foot)*rise,first=firstTread(ground)
  assert.ok(first<=20,`seed ${seed}: 길이 너무 짧다 ${first}`)
  for(let i=first;i<35;i++)for(const r of [17.6,21,25])assert.ok(ground(r*Math.cos(-i*.29),r*Math.sin(-i*.29))<(.13*i-1.4)*rise+.05,`seed ${seed} 판자 ${i}`)
 }
})
test('평평한 땅에서는 땅보다 높은 첫 판자부터 놓는다',()=>{
 assert.equal(firstTread(()=>-99),0);assert.equal(firstTread(()=>0),11)
})
