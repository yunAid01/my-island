import test from 'node:test'
import assert from 'node:assert/strict'
import {enrollment} from '../../src/render/hud/enrollment.ts'
import {selectGuestStorage} from '../../src/render/online/island-storage.ts'
test('daycare persists locally, mirrors peer enrollment and keeps guests separate',()=>{
 const memory=new Map()
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},configurable:true})
 try{
  const a=enrollment(true,0)
  assert.ok(a.toggle(0,'boksul'))
  assert.ok(!a.toggle(0,'park'))
  assert.ok(!a.toggle(1,'wawa'))
  assert.deepEqual(a.packet(0),{daycare:['boksul']})
  a.observe({role:1,daycare:['park','dragon']})
  assert.deepEqual(a.list(1),['park','dragon'])
  a.observe(null)
  assert.deepEqual(a.list(1),[])
  assert.deepEqual(enrollment(false,1).list(0),['boksul'])
  a.observe({role:1,daycare:['park']})
  memory.set('kkuik.daycare.v1.0','["plaza","boksul"]')
  assert.deepEqual(enrollment(true,0).list(0),['boksul'],'the plaza pup is dropped from an old list')
  const c=enrollment(true,1)
  c.observe({role:0,daycare:['plaza','tiger']})
  assert.deepEqual(c.list(0),['tiger'])
  selectGuestStorage(2)
  const b=enrollment(true,0)
  assert.deepEqual(b.list(0),[])
  b.observe({role:3,daycare:['wawa']})
  assert.deepEqual(b.list(1),['wawa'])
  assert.ok(b.toggle(0,'dragon'))
  assert.ok(!b.toggle(0,'dragon'))
  assert.deepEqual(b.packet(0),{})
 }finally{
  selectGuestStorage(0)
  if(original)Object.defineProperty(globalThis,'localStorage',original)
  else delete globalThis.localStorage
 }
})
