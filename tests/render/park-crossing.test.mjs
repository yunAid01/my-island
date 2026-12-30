import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {fairground} from '../../src/render/park/park-festival.ts'
import {parkClear,parkGoal,boardHouse} from '../../src/world/park/theme-park.ts'
import {route} from '../../src/world/land/footpath.ts'

test('the board pavilion has a clear approach from the landing, rink and every ride',()=>{
 const {x,z}=boardHouse
 assert.equal(parkClear(x,z),false)
 for(const p of [{x:0,z:13},...[0,1,2,3,4].map(parkGoal)]){
  const q=parkGoal(7)
  assert.ok(q.z>z+2&&q.x===x&&parkClear(q.x,q.z))
  assert.ok(route(p,q,parkClear).length&&route(q,p,parkClear).length)
 }
})
test('the festival balloon floats above the park and the gate moves out of the walking camera',()=>{
 const scene=new Scene(),fair=fairground(scene)
 const get=k=>scene.getObjectByName('park-'+k)
 const game=new Box3().setFromObject(get('board-house'))
 assert.ok(game.containsPoint(new Vector3(boardHouse.x,1,boardHouse.z)))
 fair.tick(0,0)
 const first=get('airship').position.clone()
 assert.equal(get('entrance').visible,true)
 fair.tick(2,1)
 assert.equal(get('entrance').visible,false)
 assert.ok(first.distanceTo(get('airship').position)>1)
 fair.tick(0,0)
 assert.ok(first.distanceTo(get('airship').position)<1e-4)
})


test('popcorn stays in the left hand as the right hand lifts an actual kernel to the lips',()=>{
 const player=friend(new Scene(),false),byName=name=>player.root.getObjectByName(name)
 const pose=age=>{player.animate(age,0,false);player.snack({kind:'popcorn',age})}
 pose(.71)
 const cup=byName('serving-popcorn'),piece=byName('popcorn-kernel')
 assert.ok(piece&&cup)
 assert.ok(piece.getWorldPosition(new Vector3()).distanceTo(cup.getWorldPosition(new Vector3()))<.3)
 pose(1.42)
 const head=byName('portrait-head')
 assert.ok(piece.getWorldPosition(new Vector3()).distanceTo(head.localToWorld(new Vector3(0,-.19,.61)))<.075)
 assert.ok(cup.position.y<.9)
 assert.ok(byName('snack-hand--1').position.distanceTo(cup.position)<.25)
 pose(1.75)
 assert.equal(piece.visible,false)
 player.animate(4,0,false)
 assert.equal(cup.visible,false)
})
