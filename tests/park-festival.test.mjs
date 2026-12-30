import test from 'node:test'
import assert from 'node:assert/strict'
import {readPark,parkClear,parkGoal,concessions,buySnack} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
import {validSnack} from '../src/world/plaza/snack.ts'

test('expanded gardens connect both coasts and the rear promenade to each activity',()=>{
 const goals=[{x:0,z:13},...[0,1,2,3,4,6,7,8].map(parkGoal),{x:36,z:-31},{x:-36,z:-31}]
 for(const p of goals){
  assert.ok(parkClear(p.x,p.z))
  for(const q of goals)if(p!==q)assert.ok(route(p,q,parkClear).length,JSON.stringify([p,q]))
 }
 for(const [x,z] of [[-61,-35],[20.24,2.91],[64,4],[0,-71],[0,-25],[26,-23]])assert.ok(!parkClear(x,z))
})
test('cart takes only the listed number of tickets and supports an actual popcorn serving',()=>{
 const p=readPark(null)
 assert.ok(concessions.some(f=>f.kind==='popcorn'))
 for(const food of concessions){
  const before=p.tickets
  assert.ok(validSnack({kind:food.kind,age:0}))
  assert.ok(buySnack(p,food.kind))
  assert.equal(p.tickets,before-food.cost)
 }
 p.tickets=0
 assert.ok(!buySnack(p,'popcorn')&&!buySnack(p,'fake'))
 assert.equal(p.tickets,0)
})
test('the return from the snack cart uses the east entrance, not a lap around the rink',()=>{
 const path=route(parkGoal(6),{x:0,z:13},parkClear)
 assert.ok(path.length&&path.every(v=>v.x>=0&&v.z> -1))
})
