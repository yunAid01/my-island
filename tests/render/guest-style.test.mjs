import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {friend} from '../../src/render/friends.ts'
import {guestStyle} from '../../src/render/guest-style.ts'
import {outfit} from '../../src/render/outfit.ts'

function knits(root){
 const dyes=[]
 root.getObjectByName('portrait-body').traverseVisible(o=>{
  if(o.isMesh&&o.material.name.startsWith('knit:'))dyes.push(o.material.color.getHex())
 })
 return dyes
}
test('both visitors have independent knit and hat silhouettes without tinting either original player',()=>{
 const colors=new Set(),hats=[]
 for(const role of [2,3]){
  const owner=friend(new Scene(),role===3)
  const guest=friend(new Scene(),role===3)
  const prior=knits(owner.root)
  guestStyle(guest.root,role)
  guestStyle(guest.root,role)
  guest.animate(1.2,1,true,.08)
  const head=guest.root.getObjectByName('portrait-head')
  const hat=head.getObjectByName('guest-headwear')
  assert.equal(head.children.filter(o=>o.name==='guest-headwear').length,1)
  assert.ok(hat.visible)
  assert.deepEqual(knits(owner.root),prior)
  const next=knits(guest.root)
  assert.deepEqual(next,[next[0],next[0],next[0],next[0]])
  assert.notEqual(next[0],prior[0])
  assert.equal(next[0],role===2?0xff91b9:0xff883b)
  colors.add(next[0])
  hats.push(new Box3().setFromObject(hat,true).max.y)
  const suit=outfit(guest.root,'moon',role)
  guest.animate(2,0,false,0)
  assert.ok(!hat.visible&&head.getObjectByName('travel-hat').visible)
  suit.visible=false
  guest.animate(2.5,0,false,0)
  assert.ok(hat.visible&&!head.getObjectByName('travel-hat').visible)
  assert.deepEqual(knits(guest.root),next)
 }
 assert.equal(colors.size,2)
 assert.ok(Math.abs(hats[0]-hats[1])>.08)
})
