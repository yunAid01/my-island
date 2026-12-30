import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {residents} from '../../src/world/residents/roster/neighbors.ts'
import {neighborModel} from '../../src/render/residents/visual/neighbor-model.ts'
import {hostSip} from '../../src/render/residents/dialogue/host-sip.ts'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {visitScene} from '../../src/render/residents/home/cottage-visit.ts'

function check(rig,pose,head,mouth,kind){
 const find=name=>rig.getObjectByName(name)
 pose(.05)
 const food=find('serving-'+kind)
 const initial=food.position.y
 const face=find('neighbor-face')??find('face')
 const open=face.material
 for(let j=0;j<=65;j++){
  const t=j*.05
  pose(t)
  for(const side of [-1,1]){
   const upper=find('snack-sleeve-'+side),lower=find('snack-forearm-'+side),hand=find('snack-hand-'+side)
   assert.ok(upper&&lower&&hand)
   for(const [a,b] of [[upper,lower],[lower,hand]]){
    assert.ok(Math.abs(a.position.distanceTo(b.position)-.27)<1e-6)
    assert.equal(a.scale.y,1)
   }
   if(t>1.3&&t<1.6&&(side===1||kind==='tea'))assert.ok(hand.position.distanceTo(food.position)<.247)
  }
 }
 pose(1.5)
 const touch=kind==='tea'?new Vector3(0,.108,-.15):new Vector3(-.14,.034,-.035)
 // Compare the actual transformed points, including each portrait's head scale.
 assert.ok(food.localToWorld(touch).distanceTo(head.localToWorld(mouth))<.01)
 assert.ok(food.position.y>initial+.27)
 if(kind==='tea')assert.ok(food.rotation.x<-.15)
 pose(2.4)
 assert.notEqual(face.material,open)
 assert.ok(find('fruit-sparkles').visible)
 pose()
 assert.ok(!food.visible&&!find('fruit-sparkles').visible)
}

test('fixed bones reach the lips with both items for every playable portrait and resident',()=>{
 for(const kind of ['cookie','tea']){
  for(const key of [undefined,'hyoseon','hyerin']){
   const player=friend(new Scene(),true)
   applyAvatar(player.root,key)
   const pose=age=>{player.animate(1,0,false);player.snack(age===undefined?undefined:{kind,age})}
   check(player.root,pose,player.root.getObjectByName('portrait-head'),new Vector3(0,-.19,.61),kind)
  }
  for(const [person] of residents){
   const owner=neighborModel(new Scene(),person),snack=hostSip(owner)
   const pose=t=>{owner.animate(1,0,false);snack.pose(t,kind)}
   check(owner.root,pose,owner.head,new Vector3(0,-.217,.544),kind)
   assert.ok(owner.leftHand.parent.visible&&owner.rightHand.parent.visible)
   snack.dispose()
   assert.ok(!owner.root.getObjectByName('host-sip'))
  }
 }
})

test('one cookie or tea shared from conversation starts two visible servings and one friendship event',()=>{
 const owner=neighborModel(new Scene(),residents[3][0]),player=friend(new Scene(),false)
 const events=[]
 const room=visitScene(owner,player,'hyoseon',(...event)=>events.push(event))
 for(const [index,item] of ['cookie','tea'].entries()){
  for(const t of [0,.7,1.54,1.65,2.9,3.65,4.23]){
   room.frame(t,.05,0,0,410,814,'host',1,0,item)
   for(const rig of [owner,player])assert.equal(rig.root.getObjectByName('serving-'+item).visible,t<3.3)
   assert.equal(events.length,index+Number(t>=1.6))
  }
  room.frame(5,.05,0,0,410,814,'host',0)
 }
 assert.deepEqual(events,[['hyoseon','cookie'],['hyoseon','tea']])
 room.dispose()
})
