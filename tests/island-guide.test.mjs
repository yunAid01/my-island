import test from 'node:test'
import assert from 'node:assert/strict'
import {guides,guideTips,josa} from '../src/world/quests/island-guide.ts'
import {islands} from '../src/world/land/islands.ts'
import {ids} from '../src/world/land/terrain.ts'

test('Korean particles follow the final consonant',()=>{
 assert.equal(josa('용암 폭포','이','가'),'용암 폭포가')
 assert.equal(josa('오로라 빙궁','은','는'),'오로라 빙궁은')
 assert.equal(josa('뗏목','과','와'),'뗏목과')
 assert.equal(josa('보리','을','를'),'보리를')
})
test('every island has its own cat guide who talks about that island',()=>{
 assert.equal(new Set(ids.map(id=>guides[id].name)).size,ids.length)
 assert.equal(new Set(ids.map(id=>guides[id].fur)).size,ids.length)
 for(const id of ids){
  const tips=guideTips(id).join(' ')
  if(id==='home')continue
  for(const word of [islands[id].landmark,islands[id].sites[0],islands[id].fish[0],islands[id].ride])assert.ok(tips.includes(word),id+' '+word)
 }
})
