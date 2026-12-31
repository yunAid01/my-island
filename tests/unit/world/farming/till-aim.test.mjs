import test from 'node:test'
import assert from 'node:assert/strict'
import {aimTill,before,lawnSpots,standsOn,underTap} from '../../../../src/world/farming/till-aim.ts'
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

test('on open lawn the bed lies right before the feet, whichever way one faces',()=>{
 for(const x of [10.2,11,12.4])for(const z of [-7.3,-6,-4.6])for(let yaw=0;yaw<6.2;yaw+=.7){
  const who={x,z,yaw},want=before(who),[c]=lawnSpots(want,who,[])
  assert.ok(Math.hypot(c.x-want.x,c.z-want.z)<=.71&&Number.isInteger(c.x)&&Number.isInteger(c.z))
 }
})
test('near a bed the row goes on neatly, further away the feet decide again',()=>{
 const bed={x:1,z:-1},first=(x,z,yaw=Math.PI)=>at(lawnSpots(before({x,z,yaw}),{x,z},[bed])[0])
 assert.deepEqual(first(4.7,1.3),[4,-1]);assert.deepEqual(first(3.6,.2),[4,-1])
 assert.deepEqual(first(1,.34),[1,-4],'after digging, the next in the row')
 assert.deepEqual(first(6.8,1),[7,-1])
 for(const c of lawnSpots(before({x:3,z:1,yaw:Math.PI}),{x:3,z:1},[bed]))assert.ok(Math.abs(c.x-1)>=2.5||Math.abs(c.z+1)>=2.5)
})

test('a tap on the farm takes the square under the finger, not the row beyond',()=>{
 const rows=[{x:0,z:14.3},{x:0,z:17.15}]
 assert.equal(underTap(rows,{x:.2,z:15}),rows[0])
 assert.equal(underTap(rows,{x:.2,z:15.6}),rows[0])
 assert.equal(underTap(rows,{x:0,z:16.5}),rows[1])
 assert.equal(underTap(rows,{x:0,z:12}),undefined)
})
