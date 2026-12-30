import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {fourWorlds,memberNames} from '../src/world/accounts/four-worlds.js'
import {selectGuestStorage} from '../src/render/online/island-storage.ts'
import {houseMailboxes} from '../src/render/homes/house-mailboxes.ts'
import {letters} from '../src/render/mail/mailbox-letters.ts'
import {allMailPosts} from '../src/world/mail/mailbox.ts'
import {span,rise} from '../src/world/harbor/harbor.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {voyageParty} from '../src/render/atlas/voyage-party.ts'
import {ride} from '../src/render/vehicles/ride.ts'
import {friend} from '../src/render/people/friends.ts'
import {boarding} from '../src/world/park/boarding.ts'

test('every member has a readable nameplate, and the hill mailbox stands on the hill',()=>{
 for(const id of Object.keys(memberNames))for(const c of memberNames[id])assert.ok(letters[c]?.length,c)
 for(const [world,{members}] of Object.entries(fourWorlds)){
  selectGuestStorage(0,world)
  const home=new Scene();houseMailboxes(home,true);home.scale.set(span,rise,span);home.updateMatrixWorld()
  for(const [role,id] of members.entries()){
   const box=home.getObjectByName('mailbox-'+role),at=box.getWorldPosition(new Vector3())
   assert.equal(box.visible,true);assert.ok(box.getObjectByName(memberNames[id]),world+id)
   assert.ok(Math.abs(at.y-walkingGround('home',0,at.x,at.z))<.1,world+role);assert.equal(allMailPosts[role].owner,role)
  }
  assert.equal(home.getObjectByName('mailbox-'+members.length),undefined)
 }
})
test('five friends sail together, each in a place of their own, seen the same from every seat',()=>{
 for(const id of ['sky','ice','moon','lava','desert']){
  const views=[]
  for(const me of [0,3,4]){
   selectGuestStorage(me,'dkrc')
   const scene=new Scene(),actors=[friend(scene,false),friend(scene,true)],party=voyageParty(scene,actors.map(a=>a.root),me>>1)
   const main=ride(scene,id),mate=me===4?[]:[me^1]
   party.board(id,main,mate.length?-1:me%2,[0,1,2,3,4].filter(r=>r!==me&&!mate.includes(r)).map(role=>({role})))
   assert.equal(party.count(),5,id+me)
   party.draw(main,id,id,0,12,.016,1);scene.updateMatrixWorld(true)
   const at=r=>(r>>1===me>>1?actors[r%2].root:scene.getObjectByName('passenger-'+r)).getWorldPosition(new Vector3())
   const seats=[0,1,2,3,4].map(at);views.push(seats)
   for(const [i,a] of seats.entries())for(const b of seats.slice(i+1))assert.ok(a.distanceTo(b)>.35,id+me+': '+i)
  }
  for(const seats of views.slice(1))for(const [i,a] of seats.entries())assert.ok(a.distanceTo(views[0][i])<.01,id+i)
 }
 for(let i=0;i<5;i++)assert.ok(boarding(12,i,5).sit>=1,'seat '+i+' is seated before departure')
})
