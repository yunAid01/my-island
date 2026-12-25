import test from 'node:test'
import assert from 'node:assert/strict'
import {room,pose} from './support/four-live-fixture.mjs'

test('all role observers see public tools, work motion, harvest crop and fishing state without another player receipt or inventory',t=>{
 const {clients,tick}=room(t,'couple','visitors')
 for(const role of [0,1,2,3]){
  clients[role].update({...pose(role),action:'harvest',crop:0,tool:'shovel',age:.5,plot:1,garden:2})
  tick(200)
  for(const observer of [0,1,2,3].filter(i=>i!==role)){
   const p=clients[observer].get(role)
   assert.equal(p.action,'harvest');assert.equal(p.crop,0);assert.equal(p.tool,'shovel');assert.equal(p.age,.5)
  }
  clients[role].update({...pose(role),action:'fish',tool:'rod',fishing:{phase:'bite',seconds:1,distance:2,level:0,net:false},age:0})
  tick(200)
  for(const observer of [0,1,2,3].filter(i=>i!==role)){
   const p=clients[observer].get(role)
   assert.equal(p.action,'fish');assert.equal(p.fishing.phase,'bite');assert.equal(p.tool,'rod')
  }
 }
})
