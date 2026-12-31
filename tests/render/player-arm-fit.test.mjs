import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Matrix4,Quaternion} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {friendAvatars} from '../../src/world/wardrobe/avatar.ts'
import {palmSocket,relaxedArmLength} from '../../src/render/people/player-arm-fit.ts'
const arms=root=>root.getObjectByName('portrait-body').children.filter(o=>Math.abs(o.position.x)===.377)
const palm=arm=>arm.children.find(m=>m.geometry?.name.startsWith('player-hand-'))
const handCentre=arm=>{const hand=palm(arm),m=new Matrix4();hand.getMatrixAt(0,m);return new Vector3().setFromMatrixPosition(m).applyMatrix4(hand.matrix)}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
test('both owners and each selectable avatar share a longer relaxed reach without widening hands',()=>{
 for(const park of [false,true]){
  const actor=friend(new Scene(),park),root=actor.root
  for(const avatar of [undefined,...friendAvatars])for(const outfit of [0,2,18]){
   applyAvatar(root,avatar);dressPlayer(root,outfit)
   actor.animate(1,0,false);root.updateMatrixWorld(true)
   for(const arm of arms(root)){
    near(handCentre(arm).y,palmSocket*relaxedArmLength)
    near(handCentre(arm).y,-.375)
    near(palm(arm).rotation.y,Math.sign(arm.position.x)*.58)
    assert.deepEqual(palm(arm).scale.toArray(),[1,1,1])
    assert.ok(arm.children.filter(m=>m.geometry&&m!==palm(arm)).every(m=>m.scale.y===relaxedArmLength))
   }
   actor.animate(2,1,true,.1,'rod');root.updateMatrixWorld(true)
   for(const arm of arms(root)){near(handCentre(arm).y,palmSocket);near(palm(arm).rotation.y,0)}
   const grip=root.getObjectByName('held-tool'),right=arms(root)[0]
   assert.ok(right.localToWorld(handCentre(right)).distanceTo(grip.getWorldPosition(new Vector3()))<1e-6)
  }
 }
})
test('tools and work/cast/card poses restore original arm length, ride and snack use original dedicated hands',()=>{
 const actor=friend(new Scene(),false),root=actor.root
 const all=arms(root),check=()=>{root.updateMatrixWorld(true);assert.equal(all.length,2);for(const arm of all)near(handCentre(arm).y,palmSocket)}
 for(const tool of ['rod','net','shovel','hammer','axe','can','sword','spear','bugnet']){
  actor.animate(2,0,false,0,tool);check()
 }
 for(const action of ['dig','plant','water','harvest','chop','build']){
  actor.animate(3,0,false);actor.work(action,.5,0);check()
 }
 actor.animate(4,0,false);actor.cast({phase:'cast',seconds:.4,distance:1,level:0,net:false});check()
 actor.animate(4,0,false);actor.holdCards(4);check()
 actor.ridePose(5,new Quaternion());assert.equal(root.getObjectByName('riding-limbs').visible,true)
 actor.animate(6,0,false);actor.snack({kind:'tea',age:1.25})
 assert.equal(root.getObjectByName('snack-arms').visible,true)
})
