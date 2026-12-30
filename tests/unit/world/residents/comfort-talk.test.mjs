import test from 'node:test'
import assert from 'node:assert/strict'
import {clubComfortTalk} from '../../../../src/world/residents/club/comfort-talk.ts'
import {clubLines,clubTalk} from '../../../../src/world/residents/club/talk.ts'
import {homeComfort} from '../../../../src/world/residents/dialogue/home-comfort.ts'
import {homeStories} from '../../../../src/world/residents/dialogue/home-talk.ts'
import {telling} from '../../../../src/world/talk/travel-talk.ts'
const moment={hour:'day',season:'봄',weekend:false}
test('comfort conversations are distinct short pages in existing pools, not quest or state changes',()=>{
 const fresh=[...Object.values(clubComfortTalk),...homeComfort].flat()
 assert.equal(fresh.length,41);assert.equal(new Set(fresh).size,fresh.length)
 for(const line of fresh){const pages=line.split('|');assert.equal(pages.length,2);assert.ok(pages.every(p=>p.length>2&&[...p].length<=42),line)}
 for(const [id,lines] of Object.entries(clubComfortTalk)){
  assert.equal(lines.length,7);assert.deepEqual(clubTalk[id].any.slice(-7),lines)
  const told=[],seen=new Set()
  for(let i=0;i<7;i++){const line=clubLines(id,'home',13,told,()=>.99999).join('|');seen.add(line)}
  assert.deepEqual(seen,new Set(lines))
 }
 for(const [i,lines] of homeComfort.entries()){
  assert.deepEqual(homeStories[i].slice(-4),lines)
  const memory={heard:[]},seen=new Set()
  for(let j=0;j<lines.length;j++)seen.add(telling('home',i,moment,memory,()=>.99999).join('|'))
  assert.deepEqual(seen,new Set(lines))
 }
})
