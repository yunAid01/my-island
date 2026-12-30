import test from 'node:test'
import assert from 'node:assert/strict'
import {chronicle,chronicleProgress} from '../src/world/quests/island-chronicle.ts'
import {clueFor,notebooks,readTale,summary} from '../src/world/quests/island-tale.ts'
import {islandAfterword} from '../src/world/quests/island-afterword.ts'

test('every resident gets a distinct epilogue encounter only after both-island chapter gate',()=>{
 const lines=new Set()
 for(const chapter of notebooks){
  const id=chapter.id,route=chronicle[id],keys=chapter.clues.map(c=>c.key),heard=[...keys,route.partner+'-0',route.partner+'-1']
  for(const clue of chapter.clues){
   assert.equal(islandAfterword(clue,[]),undefined)
   assert.equal(islandAfterword(clue,keys),undefined)
   assert.equal(islandAfterword(clue,[...keys,route.partner+'-0',route.partner+'-0']),undefined)
   assert.equal(islandAfterword(clue,[...keys.slice(0,3),route.partner+'-0',route.partner+'-1']),undefined)
   const line=islandAfterword(clue,heard)
   assert.equal(typeof line,'string');assert.ok(line.length>55)
   assert.notEqual(line,clue.line);lines.add(line)
   const save=readTale(JSON.stringify({heard,ending:false,oldLetter:'none'}))
   const before=JSON.stringify(save),total=summary(save)
   islandAfterword(clue,save.heard)
   assert.equal(JSON.stringify(save),before);assert.deepEqual(summary(save),total)
  }
 }
 assert.equal(lines.size,32)
 assert.equal(clueFor('home',0),undefined)
})
