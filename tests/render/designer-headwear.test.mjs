import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
import {changeClothes,chooseHat,clothes,keptHat,validWardrobe,wardrobe} from '../../src/world/wardrobe/player-clothes.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {validProfile} from '../../server/profile-state.js'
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
test('the walking lens looks down at 42 degrees and still sees the eyes under every drawn hat',()=>{
 const scene=new Scene(),root=friend(scene,false).root
 for(const [i,floor] of [[157,.06],[158,.12],[161,.06]]){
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
test('the peek hat is bought and worn on its own and leaves the clothes alone',()=>{
 const home=settlement(null),closet=wardrobe({owned:[0,126,157],wearing:126});home.miles=clothes[161].miles
 assert(changeClothes(home,closet,161));assert.equal(home.miles,0);assert.deepEqual([closet.wearing,closet.hat],[126,161])
 assert.ok(validWardrobe(closet)&&validProfile({version:1,role:0,home,wardrobe:closet,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}},0))
 assert(!changeClothes(home,closet,161),'already on')
 assert.equal(keptHat(closet,0),161);assert(changeClothes(home,closet,0));assert.deepEqual([closet.wearing,closet.hat],[0,161])
 assert.equal(keptHat(closet,157),undefined);assert(changeClothes(home,closet,157));assert(!('hat' in closet),'a set with its own hat wears that one')
 assert(changeClothes(home,closet,161));assert(chooseHat(closet,0));assert.deepEqual([closet.wearing,closet.hat],[157,0])
})
test('the ears of the peek hat trail each stride, hang still at rest and go with the hat',()=>{
 const scene=new Scene(),actor=friend(scene,false),ears=()=>actor.root.getObjectsByProperty('name','peek-ear')
 dressPlayer(actor.root,126,161);actor.animate(1,0,false);assert.equal(ears().length,2);assert(ears().every(m=>Math.abs(m.rotation.z)<.02))
 let most=0;for(let t=1;t<3;t+=.05){actor.animate(t,1,false,t);most=Math.max(most,...ears().map(m=>m.rotation.z))}
 assert.ok(most>.05&&most<.3,String(most))
 dressPlayer(actor.root,126,157);assert.equal(ears().length,0)
})
