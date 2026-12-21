import {test} from 'node:test'
import assert from 'node:assert/strict'
import {settle} from '../src/world/community.ts'
import {chapters,clueFor,hear,readTale,summary} from '../src/world/island-tale.ts'
import {taleStore} from '../src/render/tale-store.ts'

test('each expedition speaker has one stable clue across trips, except the separate lunar route',()=>{
 const lines=new Set()
 for(const {id,clues} of chapters){
  const village=settle(id,23)
  assert.equal(clues.length,4)
  for(const [i,npc] of village.residents.entries()){
   const clue=clueFor(id,i)
   assert.equal(clue.who,npc.name)
   lines.add(clue.line)
  }
  assert.equal(clueFor(id,4),undefined)
 }
 assert.equal(lines.size,28)
 for(const id of ['home','moon'])assert.equal(clueFor(id,0),undefined)
})

test('squirrel first requires returning to hear the ending, even if the last clue came from another island',()=>{
 let tale=readTale(null)
 for(const chapter of [...chapters].reverse())tale=hear(tale,chapter.clues[2])
 assert.deepEqual(summary(tale),{islands:7,total:7,ending:false,epilogue:false})
 const revisited=hear(tale,clueFor('squirrel',2))
 assert.deepEqual(summary(revisited),{islands:7,total:7,ending:true,epilogue:false})
 assert.deepEqual(hear(revisited,clueFor('squirrel',2)),revisited)
 assert.deepEqual(readTale(JSON.stringify(revisited)),revisited)
})

test('six complete chapters are insufficient, then squirrel last reveals the ending and 28 voices reveal the epilogue',()=>{
 let tale=readTale(null)
 for(const c of chapters.slice(0,6))for(const clue of c.clues)tale=hear(tale,clue)
 assert.deepEqual(summary(tale),{islands:6,total:24,ending:false,epilogue:false})
 const tree=chapters.at(-1)
 tale=hear(tale,tree.clues[0])
 assert.deepEqual(summary(tale),{islands:7,total:25,ending:true,epilogue:false})
 for(const clue of tree.clues)tale=hear(tale,clue)
 assert.deepEqual(summary(tale),{islands:7,total:28,ending:true,epilogue:true})
})

test('invalid and duplicate entries cannot grant extra clues or an early finale',()=>{
 const first=clueFor('lava',0)
 for(const raw of ['{','null','[]','{"heard":123}','{"ending":true}'])
  assert.equal(summary(readTale(raw)).total,0)
 const tale=readTale(JSON.stringify({heard:[first.key,first.key,'moon-1',100,null],ending:true}))
 assert.deepEqual(summary(tale),{islands:1,total:1,ending:false,epilogue:false})
})

test('the notebook remembers each seat separately and tolerates unavailable device storage',()=>{
 const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 let seat=0
 const open=()=>taleStore(()=>seat,store)
 const book=open()
 const first=clueFor('ice',1)
 book.listen(first)
 assert.equal(summary(open().read()).total,1)
 seat=1
 assert.equal(summary(book.read()).total,0)
 store.setItem=()=>{throw Error('full')}
 book.listen(first)
 assert.equal(summary(book.read()).total,1)
 assert.equal(book.temporary(),true)
 seat=0
 assert.equal(book.temporary(),false)
})
