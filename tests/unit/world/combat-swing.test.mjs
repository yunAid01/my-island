import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponArm} from '../../../src/world/combat/swing.ts'
import {contact,moveLength,paced,quick,swingTime} from '../../../src/world/combat/beat.ts'

test('a press answers fast: the bite is due within an eighth of a second and the move still plays whole',()=>{
 assert.ok(quick<=.125&&swingTime<=.45);assert.equal(paced(quick),contact);assert.ok(Math.abs(paced(swingTime)-moveLength)<1e-9)
 let last=-1;for(let s=0;s<=swingTime;s+=.01){assert.ok(paced(s)>last);last=paced(s)}
})
for(const [fps,every] of [[60,.09],[30,.13],[20,.2],[60,.43]])test(`tapping every ${every}s at ${fps} frames chains swings without a gap`,()=>{
 let begun=[],landed=[],t=0,next=0
 const arm=weaponArm(at=>{begun.push(at);return begun.length},(aim,at)=>landed.push([aim,at]))
 for(;t<6;t+=1/fps){if(t>=next){arm.press(t);next+=every}arm.tick(t)}
 assert.ok(begun.length>=Math.floor(6/(swingTime+1/fps)),begun.length+' swings')
 assert.ok(landed.length>=begun.length-1);landed.forEach(([aim],i)=>assert.equal(aim,i+1))
 begun.slice(1).forEach((at,i)=>assert.ok(at-begun[i]>=swingTime-1e-9&&at-begun[i]<=swingTime+.02+1/fps))
})
test('one press is one swing, a second press during it is one more, and putting the weapon away stops it',()=>{
 let n=0,hits=0;const arm=weaponArm(()=>{n++},()=>hits++)
 arm.press(1);arm.tick(1);assert.equal(arm.age(1),0);arm.press(1.05);arm.press(1.1)
 for(let t=1.1;t<4;t+=.02)arm.tick(t)
 assert.equal(n,2);assert.equal(hits,2);assert.equal(arm.age(4),-1)
 arm.press(5);arm.cancel();for(let t=5;t<6;t+=.02)arm.tick(t)
 assert.equal(hits,2)
})
