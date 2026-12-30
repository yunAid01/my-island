import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {parkFerry,crossingSeconds} from '../../src/render/park/park-ferry.ts'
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
test('the ferry follows its bow, lands alongside the pier, and leaves going forward',()=>{
 const scene=new Scene(),ferry=parkFerry(scene)
 const {boat,deck}=ferry
 for(const leaving of [false,true]){
  let last
  for(let f=0;f<=180;f++){
   const pose=ferry.tick(f/60,f/180,leaving)
   const p=boat.position.clone()
   if(last){
    const d=p.clone().sub(last);d.y=0
    assert.ok(d.length()<.35)
    assert.ok(d.normalize().dot(new Vector3(Math.cos(boat.rotation.y),0,-Math.sin(boat.rotation.y)))>.996)
   }
   last=p
   assert.ok(p.z>24&&pose.speed>=0)
   const foot=deck.getWorldPosition(new Vector3())
   if(f===(leaving?0:180)){
    assert.ok(Math.abs(foot.x)<.05&&Math.abs(foot.y)<.05&&foot.z<25)
    assert.equal(pose.speed,0)
    assert.equal(scene.getObjectByName('park-wake').visible,false)
   }else if(f===90)assert.equal(scene.getObjectByName('park-wake').visible,true)
  }
 }
 assert.ok(crossingSeconds>=4&&crossingSeconds<7)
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

test('the ferry carries animated pennants and fenders and settles when docking',()=>{
 const scene=new Scene(),ferry=parkFerry(scene)
 const flag=scene.getObjectByName('park-ferry-pennant')
 const foam=scene.getObjectByName('park-bow-spray')
 assert.ok(flag&&foam)
 ferry.tick(0,0,false)
 const before=flag.rotation.y
 ferry.tick(1,0,false)
 assert.notEqual(flag.rotation.y,before)
 assert.ok(foam.visible)
 ferry.tick(2,1,false)
 assert.equal(foam.visible,false)
 assert.ok(ferry.deck.getWorldPosition(new Vector3()).y<.05)
})