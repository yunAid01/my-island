import assert from 'node:assert/strict'
import test from 'node:test'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {yardBook} from '../src/render/homes/yard-book.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {vehicles} from '../src/world/vehicles/garage.ts'
import {starterYard} from '../src/world/homes/yard.ts'
import {settlement} from '../src/world/land/settlement.ts'

test('winter purchases and both expansions survive loading while old yard savings still buy new items',async()=>{
 const profile=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 const {state}=profile
 state.yard=starterYard().slice(0,10)
 state.yard[0]=[0,0,1]
 const book=yardBook(profile)
 assert.equal(book.get(0).length,20)
 assert.equal(book.edit(0,state.home,10,[2,3,1],[]),'')
 assert.equal(state.home.miles,10)
 assert.equal(book.edit(0,state.home,10,[1,3,3],[]),'')
 assert.equal(state.home.miles,10)
 assert.deepEqual(state.yard[0],[0,0,1])
 const saved={garage:['motorbike','car','tank','dragon'],fireUntil:777,eastFarm:true,
  seeds:[2,1,0],meadow:{beds:Array(24).fill(null),rails:[0,25]},
  orchard:{trees:Array(12).fill(null),seeds:[2,3,4]},decor:[['fir',1,3,2],['post']]}
 Object.assign(state.home,saved)
 assert.ok(validProfile(state,0))
 assert.deepEqual(settlement(JSON.stringify(state.home)),state.home)
 for(const entry of [{garage:['bike']},{garage:['dragon','dragon']},{fireUntil:-1},{eastFarm:1},
  {decor:[['fir',2,3,0],['bench',2,3,1]]},{meadow:{...saved.meadow,rails:[26]}}]){
  assert.ok(!validProfile({...state,home:{...state.home,...entry}},0))
 }
})
test('all mounts travel in a shared pose, private inventory and timers never travel to guests',()=>{
 const pose={role:0,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
 for(const vehicle of Object.keys(vehicles)){
  const p={...pose,vehicle,decor:[['light',9,8,1]],fireUntil:900}
  assert.ok(readPose(p,1))
  assert.ok(readPose(publicPose(p),2))
  assert.equal(publicPose(p).vehicle,vehicle)
  assert.equal(publicPose(p).decor,undefined)
  assert.equal(publicPose(p).fireUntil,undefined)
 }
 assert.equal(readPose({...pose,vehicle:'car',zone:'room'},1),null)
 assert.equal(readPose({...pose,vehicle:'other'},1),null)
 assert.equal(readPose({...pose,decor:[['fir']]},1),null)
})
