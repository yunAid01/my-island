import {test} from 'node:test'
import assert from 'node:assert/strict'
import {coast} from '../src/world/homes/home.ts'
import {landing} from '../src/world/travel/journey.ts'
import {resumeOnMap} from '../src/world/talk/resume.ts'
import {chatShortcut} from '../src/world/talk/chat.ts'
test('home coastline encloses two thirds of its old area and legacy variants relocate safely',()=>{
 let old=0,next=0
 for(let i=0;i<720;i++){
  const a=i*Math.PI/360
  old+=(19+1.24*Math.sin(3*a)+1.05*Math.cos(5*a)+.57*Math.sin(8*a))**2
  next+=coast(a)**2
 }
 assert.ok(Math.abs(next/old-2/3)<.01)
 for(const role of [0,1]){
  const saved=resumeOnMap({zone:'deep',seed:8,x:1,z:0,yaw:.3},role)
  const dock=landing('deep',0)[role]
  assert.deepEqual(saved,{zone:'deep',seed:0,x:dock.x,z:dock.z,yaw:.3})
 }
})
test('chat shortcut accepts C, Enter and / but leaves shortcuts and Korean IME alone',()=>{
 for(const code of ['KeyC','Enter','Slash','NumpadEnter']){
  assert.ok(chatShortcut({code}))
  for(const f of ['ctrlKey','altKey','metaKey','repeat','isComposing'])assert.equal(chatShortcut({code,[f]:true}),false)
 }
 assert.equal(chatShortcut({code:'Space'}),false)
})
