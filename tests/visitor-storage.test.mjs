import test from 'node:test'
import assert from 'node:assert/strict'
import {islandStorage,selectGuestStorage} from '../src/render/island-storage.ts'

test('visitor keepsakes are independent on shared devices and cannot overwrite residents',()=>{
 const map=new Map()
 const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:key=>map.get(key)??null,setItem:(key,v)=>map.set(key,v)
 }})
 try{
  for(const role of [0,2,3]){
   selectGuestStorage(role)
   assert.equal(islandStorage.getItem('kkuik.homestead.v1'),null)
   islandStorage.setItem('kkuik.homestead.v1','keepsake'+role)
  }
  for(const role of [2,3,0]){
   selectGuestStorage(role)
   assert.equal(islandStorage.getItem('kkuik.homestead.v1'),'keepsake'+role)
  }
 }finally{
  selectGuestStorage(0)
  if(before)Object.defineProperty(globalThis,'localStorage',before)
  else delete globalThis.localStorage
 }
})
