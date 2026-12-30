import test from 'node:test'
import assert from 'node:assert/strict'
import {yardBook} from '../src/render/homes/yard-book.ts'
import {starterYard,yardCell} from '../src/world/homes/yard.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'

test('local resources and two personal layouts round trip in one homestead without leaking local fields into a profile',async()=>{
 const s=settlement(null),book=yardBook(null)
 s.wood=8
 const cell=yardCell(0,1,0)
 assert.ok(book.edit(0,s,4,[1,0,0],[cell]))
 assert.equal(s.wood,8)
 assert.equal(book.edit(0,s,4,[1,0,0],[]),'')
 assert.equal(book.edit(1,s,0,[8,1,1],[]),'')
 const saved=book.encode(s),other=yardBook(null)
 other.restore(saved)
 assert.ok(other.blocked(cell.x,cell.z))
 assert.deepEqual(other.get(0),book.get(0))
 assert.deepEqual(other.get(1),book.get(1))
 assert.deepEqual(settlement(saved),s)
 const initial=await openProfile(0,null,{getItem:k=>k==='kkuik.homestead.v1'?saved:null,setItem(){}},()=>{})
 assert.ok(validProfile(initial.state,0))
 assert.equal(initial.state.yard,undefined)
 other.restore('bad')
 assert.deepEqual(other.get(0),starterYard())
})
test('a peer can only supply their own valid display layout and cannot change the local inventory',async()=>{
 const profile=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 const s=profile.state.home,book=yardBook(profile)
 assert.ok(book.edit(1,s,3,[8,0,0],[]))
 assert.equal(book.edit(0,s,0,[8,0,3],[]),'')
 assert.deepEqual(profile.state.yard[0],[8,0,3])
 const peer=starterYard()
 peer[1]=[1,0,0]
 book.observe({role:0,yard:peer})
 assert.deepEqual(book.get(0)[0],[8,0,3])
 book.observe({role:1,yard:peer})
 assert.deepEqual(book.get(1)[1],[1,0,0])
 assert.equal(s.miles,130)
 book.observe({role:1,yard:['no']})
 assert.deepEqual(book.get(1)[1],[1,0,0])
})
