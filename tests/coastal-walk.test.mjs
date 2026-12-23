import {test} from 'node:test'
import assert from 'node:assert/strict'
import {valid,coast} from '../src/world/walk.ts'
import {height} from '../src/world/terrain.ts'
test('a continuous route reaches the southern beach beside the shortened pier',()=>{
 const beach=coast(Math.PI/2)-.66
 assert.ok(beach>14&&beach<16)
 for(let z=3;z<beach;z+=.1)assert.ok(valid(0,z))
 assert.ok(height('home',0,beach,0)<-.35)
 assert.ok(!valid(0,beach+1))
})
test('the western channel has a crossing and solid banks',()=>{
 assert.equal(valid(-11.8,4),false)
 for(let x=-15;x<-8;x+=.125)assert.ok(valid(x,0))
 assert.ok(height('home',-11.5,0,0)<-.7)
})
test('the north cliff and fall basin are not walkable',()=>{
 assert.ok(!valid(0,-11))
 assert.ok(!valid(0,-9.1))
})
