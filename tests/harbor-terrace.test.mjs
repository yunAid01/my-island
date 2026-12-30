import test from 'node:test'
import assert from 'node:assert/strict'
import {harbor} from '../src/world/harbor/harbor.ts'
import {ground,advance} from '../src/world/travel/journey.ts'
test('real west harbor terrace is reached by a continuous graded path and has blocked sea edges',()=>{
 const dock=harbor('home',0),z=dock.start+15.4
 assert.equal(ground('home',0,0,z),dock.y)
 assert.ok(Math.abs(ground('home',0,-7.6,z)-(dock.y+.84))<.001)
 let p={x:0,z,y:dock.y},maxJump=0
 for(let i=0;i<35;i++){
  const q=advance('home',0,p.x,p.z,-1,0,.05)
  maxJump=Math.max(maxJump,Math.abs(q.y-p.y));p=q
 }
 assert.ok(p.x<-7&&p.x>-8.72);assert.ok(maxJump<.1)
 assert.equal(ground('home',0,-8.72,z),null)
 assert.equal(ground('home',0,-5.45,dock.start+19.67),null)
 assert.equal(ground('home',0,-7.6,dock.start+19.67),null)
 for(let i=0;i<36;i++)p=advance('home',0,p.x,p.z,1,0,.05)
 assert.ok(Math.abs(p.x)<2)
 assert.equal(p.y,dock.y)
})