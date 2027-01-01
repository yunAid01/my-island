import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
const drawn=[157,158]
test('hand-drawn sets bring their own headwear, worn with the set or lent to another outfit',()=>{
 const scene=new Scene(),root=friend(scene,false).root,hat=()=>root.getObjectByName('boutique-hat')
 for(const i of drawn){
  dressPlayer(root,i);assert(hat().visible);const own=hat().geometry
  own.computeBoundingBox();assert(own.index.count/3<16000,String(own.index.count/3));assert(own.boundingBox.min.y>-.45&&own.boundingBox.max.y<1.1)
  for(const name of ['position','normal','color'])assert(own.getAttribute(name).array.every(Number.isFinite),name)
  dressPlayer(root,125,i);assert(hat().visible);assert.equal(hat().geometry,own)
  dressPlayer(root,i,0);assert(!hat().visible,'the hat comes off on its own')
  dressPlayer(root,i,4);assert.notEqual(hat().geometry,own)
  dressPlayer(root,i,125);assert(!hat().visible,'a shirt alone lends no hat')
 }
})
test('the walking lens looks down at 42 degrees and still sees the eyes under both hats',()=>{
 const scene=new Scene(),root=friend(scene,false).root
 for(const [i,floor] of [[157,.06],[158,.12]]){
  dressPlayer(root,i)
  const p=root.getObjectByName('boutique-hat').geometry.getAttribute('position')
  let lowest=Infinity
  // Where the hat's edge falls on the face when seen from that height.
  for(let j=0;j<p.count;j++)if(Math.abs(p.getX(j))<.42&&p.getZ(j)>.62)lowest=Math.min(lowest,p.getY(j)-(p.getZ(j)-.62)*.9)
  assert.ok(lowest>floor,i+': '+lowest)
 }
})
test('sunglasses in the hair make way for a hat and come back without it',async()=>{
 await drawnReady
 const scene=new Scene(),actor=friend(scene,false),root=actor.root
 applyAvatar(root,'beomjin');for(let i=0;i<2;i++)actor.animate(1,0,false)
 const shades=root.getObjectByName('club-shades');assert(shades.visible)
 dressPlayer(root,158);for(let i=0;i<2;i++)actor.animate(1,0,false);assert(!shades.visible)
 dressPlayer(root,0);for(let i=0;i<2;i++)actor.animate(1,0,false);assert(shades.visible)
})
