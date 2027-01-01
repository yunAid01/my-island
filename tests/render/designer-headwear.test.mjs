import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
const drawn=[157,158]
test('hand-drawn sets bring their own headwear, worn with the set or lent to another outfit',()=>{
 const scene=new Scene(),root=friend(scene,false).root,hat=()=>root.getObjectByName('boutique-hat')
 for(const i of drawn){
  dressPlayer(root,i);assert(hat().visible);const own=hat().geometry
  own.computeBoundingBox();assert(own.index.count/3<16000,String(own.index.count/3));assert(own.boundingBox.min.y>-.2&&own.boundingBox.max.y<1.1)
  for(const name of ['position','normal','color'])assert(own.getAttribute(name).array.every(Number.isFinite),name)
  dressPlayer(root,125,i);assert(hat().visible);assert.equal(hat().geometry,own)
  dressPlayer(root,i,0);assert(!hat().visible,'the hat comes off on its own')
  dressPlayer(root,i,4);assert.notEqual(hat().geometry,own)
  dressPlayer(root,i,125);assert(!hat().visible,'a shirt alone lends no hat')
 }
})
