import test from 'node:test'
import assert from 'node:assert/strict'
import {accountHomePass} from '../src/world/accounts/account-home-movement.ts'
import {accountHousePass} from '../src/world/accounts/account-home-navigation.ts'
import {worldHousePlan} from '../src/world/residents/club/world-roster.ts'
import {worlds} from '../tools/pilots/account-admission/catalog.mjs'
import {walkingGround} from '../src/world/travel/journey.ts'
import {walk,pass} from '../server/account-movement/ground.mjs'
import {hillHamletHomes} from '../src/world/residents/club/hill-hamlet.ts'
test('canonical five/four/two lot ownership and reachable dry door positions',()=>{
 const expected={dkrc:['jiwon','yejin','seoyeon','beomjin','taeyoung'],janghowon:['jiwon','yejin','hyoseon','hyerin'],healing:['jiwon','yejin','kyungmin','jinju'],boksul:['jiwon','yejin']}
 for(const [world,w] of Object.entries(worlds)){
  const plan=worldHousePlan({worldId:world,capacity:w.members.length,members:w.members.map((accountId,role)=>({accountId,role})),activeRoles:[]})
  assert.deepEqual(plan.map(p=>p.ownerAccountId),expected[world])
  for(const p of plan)assert(accountHousePass(world,p.home.door.x,p.home.door.z))
 }
})
test('fifth physical plot blocks only authenticated DKRC, plaza and original paths unchanged',()=>{
 const h=hillHamletHomes[0]
 assert(accountHomePass(h.x,h.z));assert(!accountHousePass('dkrc',h.x,h.z))
 assert(accountHousePass('healing',h.x,h.z))
 assert(pass('home',h.x,h.z));assert(!pass('home',h.x,h.z,'dkrc'))
 for(let x=-6;x<=6;x+=.25)for(let z=-2;z<=4;z+=.25)assert.equal(accountHousePass('dkrc',x,z),accountHomePass(x,z))
 let p={region:'home',seed:0,x:h.door.x,z:h.door.z,y:walkingGround('home',0,h.door.x,h.door.z),yaw:0}
 for(let n=0;n<12;n++)p=walk(p,0,-1,250,'dkrc')
 assert(p.z>h.z+h.front);assert(p.z<h.door.z)
})
