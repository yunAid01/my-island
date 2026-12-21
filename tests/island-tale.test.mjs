import {test} from 'node:test'
import assert from 'node:assert/strict'
import {settle} from '../src/world/community.ts'
import {chapters,clueFor,hear,readTale,summary} from '../src/world/island-tale.ts'
import {taleStore} from '../src/render/tale-store.ts'

test('seven linked islands each have four named roles and two lines per resident',()=>{
 assert.deepEqual(chapters.map(c=>c.id),['moon','sky','desert','amazon','lava','ice','squirrel'])
 const lines=new Set()
 for(const {id,clues,intro} of chapters){
  const village=settle(id,23)
  assert.ok(intro.length>50)
  assert.equal(clues.length,4)
  assert.equal(village.residents.length,4)
  assert.equal(new Set(clues.map(c=>c.role)).size,4)
  for(const [i,npc] of village.residents.entries()){
   const clue=clueFor(id,i)
   assert.equal(clue.who,npc.name)
   assert.ok(clue.role&&clue.line&&clue.reply)
   lines.add(clue.line)
   lines.add(clue.reply)
  }
  assert.equal(clueFor(id,4),undefined)
 }
 assert.equal(lines.size,56)
 assert.equal(clueFor('home',0),undefined)
 assert.equal(clueFor('moon',0).role,'별빛 수집가')
 assert.equal(clueFor('moon',0).line,'쉿! 별들이 잠들어 있잖아!')
 assert.equal(clueFor('sky',3).reply,'달나라섬에 그 비밀이 숨겨져 있을지도 몰라.')
 assert.equal(clueFor('squirrel',3).reply,'모든 섬을 여행하면 진실을 알게 될 거야.')
})

test('a deep sea visit unlocks side notes but cannot substitute for a moon visit',()=>{
 let tale=readTale(null)
 for(let i=0;i<4;i++)tale=hear(tale,clueFor('deep',i))
 for(const c of chapters.slice(1))for(const clue of c.clues)tale=hear(tale,clue)
 assert.deepEqual(summary(readTale(JSON.stringify(tale))),{islands:6,total:24,ending:false,epilogue:false})
 tale=hear(hear(tale,clueFor('moon',3)),clueFor('squirrel',0))
 assert.deepEqual(summary(readTale(JSON.stringify(tale))),{islands:7,total:25,ending:true,epilogue:false})
})

test('older notebooks retain their earned letter, epilogue and deep-sea entries, without faking moon visits',()=>{
 const keys=['lava','sky','ice','amazon','deep','desert','squirrel'].flatMap(id=>[0,1,2,3].map(i=>id+'-'+i))
 for(const heard of [keys,keys.filter(k=>k.endsWith('-0'))]){
  const migrated=readTale(JSON.stringify({heard,ending:true}))
  assert.deepEqual(migrated.heard,heard)
  const reopened=readTale(JSON.stringify(hear(migrated,clueFor('deep',2))))
  assert.deepEqual(summary(reopened),{islands:6,total:heard===keys?24:6,ending:true,epilogue:heard===keys})
 }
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
 const tale=readTale(JSON.stringify({heard:[first.key,first.key,'moon-4',100,null],ending:true}))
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
