import test from 'node:test'
import assert from 'node:assert/strict'
import {locatePartner} from '../../src/render/isle-map.ts'
const buddy={visible:true,position:{x:42,z:-2}}
const other={x:3,z:7,seed:4,zone:'ice'}
const locate=(peer,region='ice',seed=4)=>locatePartner(buddy,region,seed,peer)
test('local companion is visible unless the two are on different islands',()=>{
 assert.deepEqual(locate().point,buddy.position)
 assert.equal(locatePartner({...buddy,visible:false},'ice',4).point,undefined)
})
test('a missing online player never borrows a local avatar position',()=>{
 for(const state of [null,{...other,zone:'travel'},{...other,zone:'room'}]){
  assert.equal(locate(()=>state).point,undefined)
  assert.ok(locate(()=>state).status)
 }
})
test('separate terrain variants require a reunion except on the home island',()=>{
 assert.equal(locate(()=>other,'ice',0).point,undefined)
 assert.equal(locate(()=>other,'amazon').point,undefined)
 assert.equal(locate(()=>other).point,other)
 const home={...other,zone:'home'}
 assert.equal(locate(()=>home,'home',0).point,home)
})
