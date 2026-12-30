import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {guestStyle} from '../../src/render/people/guest-style.ts'
import {outfit} from '../../src/render/wardrobe/outfit.ts'

function knits(root){
 const dyes=[]
 root.getObjectByName('portrait-body').traverseVisible(o=>{
  if(o.isMesh&&o.material.name.startsWith('knit:'))dyes.push(o.material.color.getHex())
 })
 return dyes
}
test('each visitor keeps a separate portrait, hemline and sleeves without changing the original player',()=>{
 const colors=new Set(),locks=[]
 for(const role of [2,3]){
  const owner=friend(new Scene(),role===3)
  const guest=friend(new Scene(),role===3)
  const prior=knits(owner.root)
  guestStyle(guest.root,role)
  guestStyle(guest.root,role)
  guest.animate(1.2,1,true,.08)
  const head=guest.root.getObjectByName('portrait-head')
  const hat=head.getObjectByName('guest-headwear'),face=head.getObjectByName('face')
  const home=guest.root.getObjectByName('home-outfit')
  assert.equal(head.children.filter(o=>o.name==='guest-headwear').length,1)
  assert.ok(hat.visible)
  assert.deepEqual(knits(owner.root),prior)
  const next=knits(guest.root)
  assert.equal(next.length,3)
  assert.notEqual(next[0],prior[0])
  assert.equal(next[0],role===2?0xfff3ce:0x694c40)
  assert.deepEqual(next.slice(1),role===2?[0x89bba2,0x89bba2]:[0x694c40,0x694c40])
  assert.ok(home.getObjectByName(role===2?'persimmon-sash':'notched-lapels'))
  assert.equal(face.material.name,'guest-'+role+'-wave')
  guest.animate(4.16,0,false,0)
  assert.equal(face.material.name,'guest-'+role+'-blink')
  guest.animate(4.5,0,false,0)
  assert.equal(face.material.name,'guest-'+role+'-idle')
  assert.equal(owner.root.getObjectByName('face').material.name,'')
  colors.add(next[0])
  locks.push(new Box3().setFromObject(hat,true).min.y)
  const suit=outfit(guest.root,'moon',role)
  guest.animate(2,0,false,0)
  assert.ok(!hat.visible&&head.getObjectByName('travel-hat').visible)
  assert.ok(!home.visible)
  assert.equal(face.material.name,'guest-'+role+'-idle')
  suit.visible=false
  guest.animate(2.5,0,false,0)
  assert.ok(hat.visible&&!head.getObjectByName('travel-hat').visible)
  assert.ok(home.visible)
  assert.deepEqual(knits(guest.root),next)
 }
 assert.equal(colors.size,2)
 assert.ok(Math.abs(locks[0]-locks[1])>.08)
})

test('guest and selected Hyoseon and Hyerin have tapered sleeves and keep full-sized hands on outfit changes',()=>{
 for(const role of [2,3]){
  const player=friend(new Scene(),false)
  const arms=player.root.getObjectByName('portrait-body').children.filter(o=>Math.abs(o.position.x)===.377)
  assert.equal(arms.length,2)
  function check(scale){
   player.animate(.46,0,false)
   for(const arm of arms){
    const cuff=arm.children.find(o=>o.material?.userData.animatedSleeve)
    assert.equal(cuff.scale.x,scale)
    const palm=arm.children.find(o=>o.geometry?.name.startsWith('player-hand-'))
    assert.deepEqual(palm.scale.toArray(),[1,1,1])
   }
  }
  check(1)
  applyAvatar(player.root,role===2?'hyoseon':'hyerin');check(.87)
  applyAvatar(player.root,undefined);check(1)
  guestStyle(player.root,role);check(.87)
  applyAvatar(player.root,'kyungmin');check(1)
 }
})
