import test from 'node:test'
import assert from 'node:assert/strict'
import {aimTill,standsOn} from '../../../../src/world/farming/till-aim.ts'
const lawn=(taken=[])=>{const l=[];for(let x=-6;x<=6;x+=3)for(let z=-6;z<=6;z+=3)if(!taken.some(b=>b.x===x&&b.z===z))l.push({x,z});return l}
const at=c=>c&&[c.x,c.z]
test('the square before the player is meant, wherever between squares they stand',()=>{
 for(const x of [-1.2,0,1.2])for(const z of [.6,1.4,2])
  assert.deepEqual(at(aimTill(lawn(),{x,z,yaw:Math.PI},[])),[0,0],x+','+z)
 assert.deepEqual(at(aimTill(lawn(),{x:1.4,z:0,yaw:Math.PI/2},[])),[3,0])
})
test('right after a bed is dug, the next one in the same row comes up, not the bed',()=>{
 const bed={x:0,z:0},who={x:0,z:1.34,yaw:Math.PI}
 assert.deepEqual(at(aimTill(lawn([bed]),who,[bed],bed)),[0,-3])
 assert.deepEqual(at(aimTill(lawn([bed]),{...who,yaw:Math.PI/2},[bed],bed)),[3,0])
})
test('a square beside the field wins over a loose one, and the choice does not flicker',()=>{
 const bed={x:-3,z:0},who={x:1.5,z:1.6,yaw:Math.PI}
 assert.deepEqual(at(aimTill(lawn([bed]),who,[bed])),[0,0])
 assert.deepEqual(at(aimTill(lawn(),{...who,x:1.6},[],{x:0,z:0})),[0,0])
 assert.deepEqual(at(aimTill(lawn(),{...who,x:2.4},[],{x:0,z:0})),[3,0])
})
test('nothing out of reach is offered, and standing on a bed is told from standing by it',()=>{
 assert.equal(aimTill([{x:9,z:0}],{x:0,z:0,yaw:0},[]),undefined)
 assert.ok(standsOn({x:.6,z:-.9},{x:0,z:0}));assert.ok(!standsOn({x:0,z:1.34},{x:0,z:0}))
})
