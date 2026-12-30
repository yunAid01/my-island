import {test} from 'node:test'
import assert from 'node:assert/strict'
import {selectGuestStorage,storageKey} from '../../src/render/online/island-storage.ts'
import {supperJournal} from '../../src/render/supper/journal.ts'

test('local decisions survive reload, respect world and seat, and reject stale offers',()=>{
 let seat=0
 const data=new Map()
 const storage={getItem:k=>data.get(storageKey(k)),setItem:(k,v)=>data.set(storageKey(k),v)}
 const journal=()=>supperJournal(()=>seat,storage)
 const first=journal(),old=first.read()
 assert.equal(first.save(old,{lava:0}),true)
 assert.deepEqual(journal().read().choices,{lava:0})
 assert.equal(first.save(old,{lava:1}),false)
 const now=first.read()
 seat=1
 assert.deepEqual(first.read().choices,{})
 assert.equal(first.save(now,{lava:0,ice:1}),false)
 seat=0
 try{
  selectGuestStorage(0,'hyoseon-hyerin')
  assert.equal(first.save(now,{lava:0,ice:1}),false)
  assert.deepEqual(first.read().choices,{})
 }finally{selectGuestStorage(0)}
 assert.deepEqual(first.read().choices,{lava:0})
 const snapshot=first.read()
 const newer=journal()
 newer.save(newer.read(),{lava:0,sky:1})
 assert.equal(first.save(snapshot,{lava:0,moon:1}),false)
 assert.deepEqual(first.read().choices,{lava:0,sky:1})
})

test('storage failure keeps progress in memory and retries on the next write',()=>{
 let full=true
 const storage={getItem:()=>null,setItem(){if(full)throw Error('full')}}
 const journal=supperJournal(()=>0,storage)
 assert.equal(journal.save(journal.read(),{moon:1}),true)
 assert.ok(journal.read().temporary)
 assert.deepEqual(journal.read().choices,{moon:1})
 full=false
 assert.equal(journal.save(journal.read(),{moon:1,sky:0}),true)
 assert.equal(journal.read().temporary,false)
})
