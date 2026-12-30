import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {travelPetFollowers} from '../../src/render/travel/travel-pet-follow.ts'
import {parkPetVisitors} from '../../src/world/park/park-pet-play.ts'

test('travel actors preserve owned outfits, exclude daycare, board and return to land without duplicate rigs',()=>{
 const scene=new Scene(),deck=new Group(),owner=new Group(),other=new Group()
 scene.add(deck,owner,other)
 other.position.x=8
 let pets=parkPetVisitors({role:0,daycare:['curl'],petOutfits:{tiger:'star'}})
 const remotes=parkPetVisitors({role:1,daycare:['wawa']})
 const following=travelPetFollowers(scene,.8)
 following.walk([{root:owner,pets},{root:other,pets:remotes}],.05,1,()=>true)
 const tiger=scene.getObjectByName('travel-pet-0-tiger')
 const remote=scene.getObjectByName('travel-pet-1-park')
 assert.ok(tiger.visible&&remote.visible)
 assert.equal(scene.getObjectByName('travel-pet-0-curl'),undefined)
 assert.equal(scene.getObjectByName('travel-pet-0-plaza'),undefined)
 assert.equal(scene.getObjectByName('travel-pet-1-wawa'),undefined)
 const before=tiger.position.clone()
 owner.position.x=1
 following.walk([{root:owner,pets}],.05,2,()=>true)
 assert.ok(before.distanceTo(tiger.position)>0)
 assert.equal(remote.visible,false)
 following.aboard(deck,pets,3,true)
 assert.equal(tiger.parent,deck)
 assert.equal(remote.visible,false)
 assert.ok(tiger.position.y>0)
 owner.position.x=42
 following.walk([{root:owner,pets}],.05,4,()=>true)
 assert.equal(tiger.parent,scene)
 assert.ok(Math.abs(tiger.position.x-42)<4)
 assert.equal(deck.children.length,0)
 pets=parkPetVisitors({role:0,daycare:['tiger','curl']})
 following.walk([{root:owner,pets}],.05,5,()=>true)
 assert.equal(tiger.visible,false)
 following.clear()
 assert.equal(scene.getObjectByName('travel-pet-0-boksul').visible,false)
})
