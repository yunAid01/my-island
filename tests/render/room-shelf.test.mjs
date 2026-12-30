import test from 'node:test'
import assert from 'node:assert/strict'
import {shelfInventory} from '../../src/render/room/room-shelf.ts'

test('placed furniture disappears from the storage shelf, until collected',()=>{
 for(const count of [1,2]){
  const owned=Array(count).fill(0)
  for(let placed=0;placed<=count;placed++){
   const shelf=shelfInventory(owned,()=>count-placed)
   assert.deepEqual(shelf,count===placed?[]:[{index:0,count:count-placed}])
  }
  assert.deepEqual(shelfInventory(owned,()=>1),[{index:0,count:1}])
 }
})
test('the shelf does not show furniture units allocated to a different room',()=>{
 assert.deepEqual(shelfInventory([0,0,1],i=>i===0?0:1),[{index:1,count:1}])
})
