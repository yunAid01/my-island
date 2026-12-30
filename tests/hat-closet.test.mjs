import {test} from 'node:test'
import assert from 'node:assert/strict'
import {wardrobe,validWardrobe,chooseHat} from '../src/world/wardrobe/player-clothes.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
test('accessories use only owned looks and never duplicate a garment or spend miles',()=>{
 const closet=wardrobe({owned:[0,1,3],wearing:3})
 const state={version:1,role:0,home:settlement(null),wardrobe:closet,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}}
 for(const i of [null,-1,2,1.5,18]){
  assert.ok(!chooseHat(closet,i))
  assert.ok(!validProfile({...state,wardrobe:{...closet,hat:i}},0))
 }
 for(const i of [1,0,3]){
  assert.ok(chooseHat(closet,i))
  assert.equal(closet.wearing,3)
  assert.equal(closet.hat??3,i)
  assert.ok(validWardrobe(closet))
  assert.ok(validProfile(state,0))
  assert.deepEqual(wardrobe(JSON.parse(JSON.stringify(closet))),closet)
 }
 assert.deepEqual(closet,{owned:[0,1,3],wearing:3})
})
