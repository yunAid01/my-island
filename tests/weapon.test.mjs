import test from 'node:test'
import assert from 'node:assert/strict'
import {isWeapon,canStrike,availableTool} from '../src/world/forge/equipment.ts'
import {readPose} from '../src/world/talk/pair.ts'
import {toolShortcut} from '../src/world/wardrobe/bag.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
test('a monster needs an equipped sword or spear, including after a reload',async()=>{
 const s=settlement(null)
 for(const item of ['','hammer','can','shovel','axe','rod','net','bad',null]){
  assert.equal(isWeapon(item),false)
  assert.equal(canStrike(item,.6),false)
 }
 const {state}=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 for(const [i,tool] of ['sword','spear'].entries()){
  assert.equal(availableTool(tool,s),tool)
  assert.ok(validProfile({...state,tool},0))
  assert.equal(toolShortcut(String(i+7),s),tool)
  assert.ok(canStrike(tool,1.8))
  assert.equal(canStrike(tool,2.7),tool==='spear')
  assert.equal(canStrike(tool,4),false)
  const p={role:1,zone:'home',seed:0,tool,action:tool,age:.25,x:0,y:0,z:0,wave:false,yaw:0}
  assert.ok(readPose(p,0))
  assert.equal(readPose({...p,tool:'hammer'},0),null)
 }
})
