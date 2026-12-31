import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Scene,Vector3} from 'three'
import {ride} from '../../src/render/vehicles/ride.ts'
import {mountPose,ridingLimbs} from '../../src/render/people/rider.ts'
import {boarding} from '../../src/world/park/boarding.ts'
import {voyageParty} from '../../src/render/atlas/voyage-party.ts'
import {harbor} from '../../src/world/harbor/harbor.ts'
import {landing} from '../../src/world/travel/journey.ts'
import {crossing} from '../../src/render/land/crossing.ts'
import {passage} from '../../src/world/park/passage.ts'

test('wide decks seat one to four distinct passengers and match each pair of handgrips',()=>{
 for(const id of ['amazon','sky','moon','deep']){
  const craft=ride(new Scene(),id)
  for(const count of [1,3,4,2]){
   craft.fit(count)
   const seats=craft.root.children.filter(o=>o.name==='seat'&&o.visible)
   assert.equal(seats.length,count,id)
   craft.root.rotation.set(.21,.82,-.14,'YXZ')
   craft.root.position.set(-2.3,3.8,14.9)
   craft.root.updateMatrixWorld(true)
   for(const [index,seat] of seats.entries()){
    const actor=new Group(),limbs=ridingLimbs(actor,false)
    limbs.pose(mountPose(actor,craft.root,id,index,{pitch:.22,roll:.093}))
    const center=actor.localToWorld(new Vector3(0,.4,0))
    assert.ok(center.distanceTo(seat.getWorldPosition(new Vector3()))<1e-6)
    for(const other of seats.slice(index+1))assert.ok(center.distanceTo(other.getWorldPosition(new Vector3()))>=1.84,id)
    const grips=seat.children.filter(o=>o.name==='grip')
    for(const i of [0,1]){
     const hand=limbs.rig.children[i*6+2].getWorldPosition(new Vector3())
     assert.ok(hand.distanceTo(grips[i].getWorldPosition(new Vector3()))<1e-6)
    }
    for(let j=0;j<400;j++){
     const frame=boarding(j/20,index,count)
     if(frame.travel>0)assert.equal(frame.sit,1)
    }
   }
  }
 }
})

function session(guestRow){
 const scene=new Scene(),actors=[new Group(),new Group()]
 scene.add(...actors)
 const party=voyageParty(scene,actors,guestRow)
 function board(craft,id,roles){
  const seats=roles.filter(role=>(role>=2)===guestRow)
  const peers=roles.filter(role=>role!==seats[0]).map(role=>({role,avatar:['hyoseon','hyerin','hyerin','hyoseon'][role]}))
  party.board(id,craft,seats.length===1?seats[0]%2:-1,peers)
  assert.equal(party.count(),roles.length)
  return roles.map(role=>{
   if((role>=2)===guestRow)return actors[role%2]
   const visitor=scene.getObjectByName('passenger-'+role)
   assert.ok(visitor.visible)
   assert.ok(visitor.getObjectByName('play-'+peers.find(p=>p.role===role).avatar))
   assert.equal(!!visitor.getObjectByName('guest-headwear'),role>=2)
   return visitor
  })
 }
 return {scene,party,board}
}

test('both pairs see identical boarding, separate heads and the correct row for every mixed roster',()=>{
 const views=[session(false),session(true)]
 const dock=harbor('home',0)
 for(const id of ['amazon','moon','lava']){
  const crafts=views.map(({scene})=>ride(scene,id))
  for(const craft of crafts)craft.root.position.set(dock.x,dock.y+(id==='moon'?1.11:.31),dock.end+1.65)
  for(const roles of [[0,2],[0,3],[1,2],[1,3],[0,1,2],[0,1,3],[0,2,3],[1,2,3],[0,1,2,3]]){
   const riders=views.map(({board},i)=>board(crafts[i],id,roles))
   for(let j=0;j<=30;j++){
    const time=j*.05
    views.forEach(({party},i)=>{
     party.draw(crafts[i],id,'home',0,time,.05,time)
     assert.equal(party.formation(),id==='lava'&&roles.length>2)
    })
    for(const [i,role] of roles.entries()){
     const rider=riders[0][i],other=riders[1][i]
     assert.ok(rider.position.distanceTo(other.position)<1e-6)
     if(j===0){
      const {x,y,z}=landing('home',0,role>=2)[1-role%2]
      assert.ok(rider.position.distanceTo(new Vector3(x,y,z))<1e-6)
     }
     const head=actor=>actor.localToWorld(new Vector3(0,1.39,0))
     for(const next of riders[0].slice(i+1)){
      assert.ok(head(rider).distanceTo(head(next))>1.6,id+' '+roles+' at '+time)
     }
    }
   }
   for(const {party} of views)party.clear()
  }
  for(const [i,{scene,board,party}] of views.entries()){
   board(crafts[i],id,[2*i+1])
   party.draw(crafts[i],id,'home',0,2,.05,2)
   assert.equal(party.formation(),false)
   assert.equal(crafts[i].root.children.filter(o=>o.name==='seat'&&o.visible).length,1)
   assert.ok(scene.children.filter(o=>o.name.startsWith('passenger-')).every(o=>!o.visible))
   party.clear()
  }
 }
})

test('four passengers remain in the mobile crossing shot on a single boat or train',()=>{
 globalThis.innerWidth=390
 globalThis.innerHeight=844
 try{
  for(const id of ['amazon','sky','moon','deep']){
   const {scene,board,party}=session(true)
   const craft=ride(scene,id),stage=crossing(scene,id)
   const riders=board(craft,id,[0,1,2,3])
   for(let j=0;j<=36;j++){
    const t=3.5+12.99*j/36
    const camera=stage.draw(passage(t),t,craft.root,false,-1,4,false)
    camera.updateMatrixWorld(true)
    party.draw(craft,id,id,0,t,.1,t)
    for(const rider of riders){
     const head=rider.localToWorld(new Vector3(0,1.39,0)).project(camera)
     assert.ok(Math.abs(head.x)<.9&&Math.abs(head.y)<.75,id+' '+t)
    }
   }
  }
 }finally{delete globalThis.innerWidth;delete globalThis.innerHeight}
})

test('the fifth seat of a world rides as itself and leaves no friend out',()=>{
 for(const id of ['ice','amazon','moon']){
  const scene=new Scene(),actors=[new Group(),new Group()]
  scene.add(...actors)
  const party=voyageParty(scene,actors,2),craft=ride(scene,id)
  party.board(id,craft,0,[0,1,2,3].map(role=>({role,avatar:'hyerin'})))
  assert.equal(party.count(),5)
  for(const role of [0,1,2,3])assert.ok(scene.getObjectByName('passenger-'+role)?.visible,id+role)
  for(let t=0;t<=20;t+=.5)party.draw(craft,id,'home',0,t,.05,t)
  const at=[actors[0],...[0,1,2,3].map(role=>scene.getObjectByName('passenger-'+role))].map(o=>o.position.clone())
  at.forEach((p,i)=>at.slice(i+1).forEach(q=>assert.ok(p.distanceTo(q)>.8,id)))
 }
})
