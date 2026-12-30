import test from 'node:test'
import assert from 'node:assert/strict'
import {roomDecor,roomDefaults,roomKey,roomOptions} from '../src/world/homes/room-decor.ts'
import {decorationBook} from '../src/render/room/room-book.ts'
import {selectGuestStorage} from '../src/render/online/island-storage.ts'

test('the two cottages and annex initially keep their three original fabrics',()=>{
 const rooms=[0,1,2].map(roomDefaults)
 assert.deepEqual(rooms.map(d=>d.quilt),[0,1,2])
 for(const d of rooms)assert.equal(d.quilt,d.rug)
 assert.equal(new Set([0,1].flatMap(role=>[0,1,2].map(id=>roomKey(role,id)))).size,6)
})

test('discard unknown, fractional, inherited and out-of-range options without losing valid ones',()=>{
 for(const raw of ['oops','null','[]','true','{"floor":9999}'])assert.deepEqual(roomDecor(raw,2),roomDefaults(2))
 const raw=JSON.stringify({wall:1,floor:-1,quilt:'0',rug:1.3,cabinet:roomOptions.cabinet.length,unknown:4})
 assert.deepEqual(roomDecor(raw,2),{...roomDefaults(2),wall:1})
 for(const [key,choices] of Object.entries(roomOptions)){
  const value=choices.length-1
  assert.equal(roomDecor(JSON.stringify({[key]:value}),0)[key],value)
 }
})

test('drafts cannot change a saved room and player, guest and house records stay independent',t=>{
 const map=new Map()
 const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}})
 t.after(()=>{
  selectGuestStorage(0)
  if(before)Object.defineProperty(globalThis,'localStorage',before)
  else delete globalThis.localStorage
 })
 const book=decorationBook()
 const draft=book.read(0,1)
 draft.bedside=1
 assert.deepEqual(book.read(0,1),roomDefaults(1))
 assert.equal(book.save(0,1,draft),true)
 draft.bedside=2
 assert.equal(decorationBook().read(0,1).bedside,1)
 assert.deepEqual(book.read(0,2),roomDefaults(2))
 assert.deepEqual(book.read(1,1),roomDefaults(1))
 selectGuestStorage(2)
 const guest=decorationBook()
 assert.deepEqual(guest.read(0,1),roomDefaults(1,true))
 assert.equal(roomOptions.quilt[guest.read(0,0).quilt][0],'딸기우유')
 assert.equal(roomOptions.quilt[guest.read(1,1).quilt][0],'새싹')
 assert.equal(guest.save(0,1,draft),true)
 assert.deepEqual(guest.read(0,1),draft)
 selectGuestStorage(3)
 assert.deepEqual(decorationBook().read(0,1),roomDefaults(1,true))
 selectGuestStorage(0)
 assert.equal(decorationBook().read(0,1).bedside,1)
})

test('blocked storage preserves only confirmed edits for this session and reports a failed save',()=>{
 const book=decorationBook({getItem(){throw Error()},setItem(){throw Error()}})
 const draft=book.read(1,0)
 draft.wall=2
 assert.equal(book.save(1,0,draft),false)
 assert.equal(book.read(1,0).wall,2)
 assert.equal(book.read(0,0).wall,0)
})
