import test from 'node:test'
import assert from 'node:assert/strict'
import {validForage} from '../src/world/nature/forage-save.js'
test('the optional foraging pouch rejects invalid inventories, positions and timestamps',()=>{
 const good={flower:2,mushroom:1,picked:{0:1200,504:2300},timber:Array(8).fill(0)}
 assert.ok(validForage(good))
 for(const change of [{flower:-1},{mushroom:1.2},{picked:{505:123}},{picked:{0:-1}},
  {picked:{abc:123}},{picked:[]},{timber:[1]},{timber:Array(8).fill(-1)},{other:0}]){
  assert.equal(validForage({...good,...change}),false)
 }
})
