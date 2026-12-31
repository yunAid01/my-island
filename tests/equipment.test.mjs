import test from 'node:test'
import assert from 'node:assert/strict'
import {availableTool,isTool} from '../src/world/forge/equipment.ts'

test('only available tools can be equipped, including after loading an old save',()=>{
 const stock={axe:false,can:false}
 for(const value of ['','rod','net','shovel','hammer','pick','bugnet']){
  assert.ok(isTool(value))
  assert.equal(availableTool(value,stock),value)
 }
 for(const value of ['axe','can']){
  assert.equal(availableTool(value,stock),'')
  assert.equal(availableTool(value,{...stock,[value]:true}),value)
 }
 for(const invalid of [null,undefined,0,[],['rod'],{},'toString','__proto__','fish','watering']){
  assert.equal(isTool(invalid),false)
  assert.equal(availableTool(invalid,stock),'')
 }
})
