import test from 'node:test'
import assert from 'node:assert/strict'
import {avatars,validAvatar} from '../src/world/avatar.ts'
import * as cast from '../src/world/neighbors.ts'

test('saving up for new rooms survives a reload and an unaffordable upgrade charges nothing',async()=>{
 const {settlement,perform,upgradeCost}=await import('../src/world/settlement.ts')
 let s=settlement(null)
 const action={type:'upgrade',i:1}
 for(const [i,[miles,wood]] of [[60,3],[980,21],[4200,60]].entries()){
  assert.deepEqual(upgradeCost(i),{miles,wood})
  s.miles=miles-1;s.wood=wood
  assert.equal(perform(s,action,500),false)
  assert.equal(s.wood,wood)
  s=settlement(JSON.stringify(s))
  assert.equal(s.miles,miles-1)
  assert.deepEqual(s.levels,[0,i])
  s.miles++
  assert.ok(perform(s,action,600))
  assert.deepEqual([s.miles,s.wood,s.levels[1]],[0,0,i+1])
 }
})

test('every drawn character can be selected; only Hyoseon and Hyerin own a seat',()=>{
 assert.deepEqual(avatars.slice(0,5),['hyoseon','hyerin','kyungmin','seoyoung','subin'])
 assert.equal(avatars.length,27);assert.equal(new Set(avatars).size,27)
 assert.equal(cast.mainLook('seoyoung').name,'서영');assert.equal(cast.mainLook('subin').name,'수빈')
 for(const id of ['seoyoung','subin'])assert.equal(cast.mainRole(id),undefined)
 assert.equal(cast.mainLook('kyungmin').name,'경민')
 assert.equal(cast.mainRole('kyungmin'),undefined)
 for(const [i,id] of ['hyoseon','hyerin'].entries()){
  const looks=cast.residents.find(([first])=>first.id===id)
  assert.ok(looks.every(look=>look.name===['효선','혜린'][i]&&cast.mainRole(look.id)===2+i))
  assert.equal(cast.mainLook(id).id,id)
  assert.equal(cast.mainLook(id).top,[0xfff3d6,0x684637][i])
 }
 for(const id of ['kang','park-pup','min','sister','lava-4']){
  assert.equal(validAvatar(id),false)
  assert.equal(cast.mainRole(id),undefined)
 }
})
test('Seoyeong carries a walking accessory instead of car keys',()=>{
 const looks=cast.residents.find(([first])=>first.name==='서영')
 assert.equal(looks.length,3)
 for(const look of looks){
  assert.notEqual(look.prop,'keys')
  assert.doesNotMatch(look.lines.join(' '),/차를|주차|운전/)
 }
})
test('main homes stay apart from every neighbor, orchard, pond and one another',async()=>{
 const {homeLots}=await import('../src/world/community.ts')
 const {orchardSites}=await import('../src/world/orchard.ts')
 const {depthAt}=await import('../src/world/basins.ts')
 for(const [i,[x,z]] of homeLots.entries()){
  for(const [u,v] of homeLots.slice(i+1))assert.ok(Math.hypot(x-u,z-v)>=8)
  for(const [u,v] of orchardSites)assert.ok(Math.hypot(x-u,z-v)>4)
  for(const dx of [-2,0,2])for(const dz of [-2,0,2,4])assert.ok(!depthAt('home',x+dx,z+dz))
 }
})
test('all four editable rooms have distinct addresses and reachable steps, including guest accounts',async()=>{
 const {mainHomes}=await import('../src/world/main-homes.ts')
 const {homeLots}=await import('../src/world/community.ts')
 const {mailNames,mailboxBlocked}=await import('../src/world/mailbox.ts')
 const {ground}=await import('../src/world/journey.ts')
 const {route}=await import('../src/world/footpath.ts')
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!mailboxBlocked(x,z,true)&&
  homeLots.slice(0,3).every(([u,v])=>Math.abs(x-u)>=2.04||Math.abs(z-v)>=1.86)
 assert.equal(new Set(mainHomes.map(h=>h.x+' '+h.z)).size,4)
 for(const [role,home] of mainHomes.entries()){
  assert.equal(home.name,mailNames[role])
  assert.equal(home.role,role)
  assert.ok(pass(home.door.x,home.door.z))
  assert.deepEqual(route({x:0,z:2},home.door,pass).at(-1),home.door)
  if(role>=2){
   assert.deepEqual([home.x,home.z],homeLots[role+1])
   assert.ok(home.door.z-home.z<5.2&&home.door.z-home.z>4.4)
  }
 }
})
