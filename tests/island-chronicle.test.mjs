import test from 'node:test'
import assert from 'node:assert/strict'
import {chronicle,chronicleProgress} from '../src/world/quests/island-chronicle.ts'
test('eight islands contain distinct original stories with locked chapters based on actual resident encounters',()=>{
 assert.equal(Object.keys(chronicle).length,8)
 const all=new Set()
 for(const [id,route] of Object.entries(chronicle)){
  const blank=chronicleProgress(id,[]);assert.equal(blank.acts.filter(x=>x.part).length,0)
  const keys=[0,1,2,3].map(i=>id+'-'+i)
  const first=chronicleProgress(id,[keys[0],keys[0]]);assert.equal(first.acts.filter(x=>x.part).length,1)
  const middle=chronicleProgress(id,keys.slice(0,2));assert.equal(middle.acts.filter(x=>x.part).length,2)
  const done=chronicleProgress(id,keys);assert.equal(done.acts.filter(x=>x.part).length,3);assert.equal(done.coda,undefined)
  const link=chronicleProgress(id,[...keys,route.partner+'-0',route.partner+'-1'])
  assert.ok(link.coda);assert.equal(link.other,2)
  for(const p of [...route.acts,route.coda]){assert.ok(p.text.length>70);all.add(p.text)}
 }
 assert.equal(all.size,32)
})