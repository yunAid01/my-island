import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {residents} from '../../src/world/neighbors.ts'
import {neighborModel} from '../../src/render/neighbor-model.ts'
import {friend} from '../../src/render/friends.ts'
import {visitScene} from '../../src/render/cottage-visit.ts'

test('sharing tea starts exactly one sip and the next page puts both cups away',()=>{
 const spec=residents[0][0],owner=neighborModel(new Scene(),spec),player=friend(new Scene(),true)
 const visit=visitScene(owner,player,spec.id)
 const show=(time,page)=>visit.frame(time,.05,0,0,390,844,'tea',page)
 show(3,2)
 assert.equal(visit.snack(),undefined)
 show(5,3);show(6.5,3)
 assert.deepEqual(visit.snack(),{kind:'tea',age:1.5})
 const cup=player.root.getObjectByName('serving-tea')
 assert.ok(cup.visible)
 assert.ok(owner.root.getObjectByName('host-sip').visible)
 assert.equal(visit.scene.getObjectByName('table-cups').visible,false)
 show(9,3)
 assert.equal(visit.snack(),undefined)
 assert.equal(cup.visible,false)
 assert.ok(visit.scene.getObjectByName('table-cups').visible)
 show(10,2);show(11,3);show(11.2,3)
 assert.ok(cup.visible)
 show(11.3,4)
 assert.equal(cup.visible,false)
 show(12,3);visit.dispose()
 assert.equal(owner.root.getObjectByName('host-sip'),undefined)
})

test('snacks rise to the mouth, are reused and give normal arms back',()=>{
 const player=friend(new Scene(),false)
 for(const kind of ['tea','cookie','shrimp','mushroom','meat']){
  const show=age=>{player.animate(age,0,false);player.snack({kind,age})}
  show(.38)
  const food=player.root.getObjectByName('serving-'+kind),start=food.position.y
  show(1.5)
  assert.ok(food.position.y>start+.3)
  assert.ok(player.root.getObjectByName('snack-arms').visible)
  show(2.9)
  assert.ok(food.position.y<start+.1)
  player.animate(4,0,false)
  player.snack(undefined)
  assert.equal(food.visible,false)
  show(.5)
  assert.equal(player.root.getObjectByName('serving-'+kind),food)
 }
})

import {indoorPose,roommates} from '../../src/render/roommates.ts'
import {Group,PerspectiveCamera} from 'three'
test('a paused peer cannot keep a snack in hand forever',()=>{
 const scene=new Scene(),actor=new Group(),camera=new PerspectiveCamera(),team=roommates()
 const view={key:'house:0',scene,actor,camera,clear:()=>true,focus:false,snack:{kind:'cookie',age:.5}}
 const p={...indoorPose(view),role:1}
 assert.deepEqual(p.snack,view.snack)
 team.draw(view,[p],2,.05)
 const item=team.root(1).getObjectByName('serving-cookie')
 assert.ok(item.visible)
 team.draw(view,[p],5,.05)
 assert.equal(item.visible,false)
})
