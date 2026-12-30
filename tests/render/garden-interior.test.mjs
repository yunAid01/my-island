import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {gardenCandidate,gardenInteriorCanPlace,gardenInteriorBlocks} from '../../src/world/construction/garden-interior.ts'
import {gardenRoomScene} from '../../src/render/plaza-gardens/garden-room.ts'
import {joinLateAnimals} from '../../src/render/plaza/town-animals.ts'
const valid=[];for(let x=-13.5;x<=13.5;x+=.25)for(let z=-14;z<=14;z+=.25)if(gardenInteriorCanPlace(x,z,[]))valid.push({x,z})
test('native garden offers many free placement coordinates while preserving walkways and exhibits',()=>{
 assert.ok(valid.length>100,`valid points ${valid.length}`);assert.ok(valid.some(p=>p.x>0)&&valid.some(p=>p.x<0))
 assert.equal(gardenInteriorCanPlace(0,14,[]),false);assert.equal(gardenInteriorCanPlace(0,.2,[]),false);assert.equal(gardenInteriorCanPlace(7.9,0,[]),false)
 const p=valid[0];assert.equal(gardenInteriorCanPlace(p.x,p.z,[p]),false);assert.equal(gardenInteriorBlocks(p.x,p.z,[p]),true)
 assert.equal(gardenInteriorCanPlace(NaN,0,[]),false);assert.deepEqual(gardenCandidate(3,4,0),{x:3,z:5.15})
})
test('actual native greenhouse builds and grows owner-linked specimens at the requested physical spot',()=>{
 joinLateAnimals();const p=valid.find(p=>p.x>0);let stock=[]
 const room=gardenRoomScene({owner:()=> 'a',inventory:()=>[],stock:()=>stock,donate:()=>false,water:()=>false})
 room.tick(0);assert.ok(room.scene.getObjectByName('native-botanical-plantings'));assert.ok(!room.scene.getObjectByName('garden-specimen-plant'))
 stock=[{id:'plant',species:'rainfern',owner:'a',stage:'seed',...p}];room.tick(1);const seed=room.scene.getObjectByName('garden-specimen-plant');assert.ok(seed);assert.ok(room.floorBlocked(p.x,p.z));seed.updateMatrixWorld(true);assert.ok(Math.abs(new T.Box3().setFromObject(seed).min.y-.025)<.001)
 stock=[{...stock[0],stage:'flower'}];room.tick(2);const flower=room.scene.getObjectByName('garden-specimen-plant');assert.notEqual(flower,seed);assert.equal(flower.position.x,p.x);assert.equal(flower.position.z,p.z)
 stock=[];room.tick(3);assert.ok(!room.scene.getObjectByName('garden-specimen-plant'));assert.equal(room.floorBlocked(p.x,p.z),false)
})