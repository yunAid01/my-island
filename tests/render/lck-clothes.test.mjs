import test from 'node:test'
import assert from 'node:assert/strict'
import {Color} from 'three'
import {lckClothes} from '../../src/world/lck-clothes.ts'
import {outfitSample} from '../../src/render/player-clothes.ts'

test('LCK kits: one for each team besides T1, told apart by letters, colours and pattern',()=>{
 assert.deepEqual(lckClothes.map(o=>o.team.letters),['GEN','HLE','DK','KT','NS','BFX','DNS','KRX','BRO'])
 assert.equal(new Set(lckClothes.map(o=>o.team.pattern)).size,9);assert.ok(lckClothes.every(o=>o.miles===180&&o.lower===0x252328))
 const has=(i,hex)=>{
  const sample=outfitSample(i),c=sample.pieces[1].geometry.getAttribute('color'),want=new Color(hex);let n=0
  for(let j=0;j<c.count;j++)if(Math.abs(c.getX(j)-want.r)+Math.abs(c.getY(j)-want.g)+Math.abs(c.getZ(j)-want.b)<.02)n++
  sample.dispose();return n
 }
 for(const [i,o] of lckClothes.entries())assert.ok(has(155+i,o.team.ink)>40,o.id+' letters')
})
