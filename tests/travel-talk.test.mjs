import test from 'node:test'
import assert from 'node:assert/strict'
import {isleTalk} from '../src/world/talk/isle-talk.ts'
import {overhearing,telling} from '../src/world/talk/travel-talk.ts'
const noon={hour:'day',season:'겨울',weekend:false}
for(const id of Object.keys(isleTalk))test(id+' voices and scenes stay with the four island residents',()=>{
 const memory={heard:[]}
 for(let who=0;who<4;who++){
  const lines=telling(id,who,noon,memory,()=>.6)
  assert.ok(lines.length)
  assert.ok(lines.every(line=>line.length>1))
 }
 for(const pair of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]){
  const lines=overhearing(id,pair,noon,memory,()=>.6)
  assert.ok(lines.length>2)
  assert.ok(lines.every(line=>pair.includes(line.who)&&line.text.length>0))
 }
})
