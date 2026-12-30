import test from 'node:test'
import assert from 'node:assert/strict'
import {farmMotion} from '../../../../src/world/farming/farm-motion.ts'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {autoWalk} from '../../../../src/render/hud/autowalk.ts'

test('a delayed movement sample cannot replay the soil contact or an expired action',()=>{
 const {plots}=settlement(null),motion=farmMotion()
 const sample={action:'dig',plot:0,age:.1,garden:2}
 motion.observe(sample,10,plots,1)
 plots[0].dug=true
 const slow={...sample,age:.21}
 motion.observe(slow,10.7,plots,2)
 assert.ok(Math.abs(motion.age(10.7)-.8)<1e-6)
 assert.equal(motion.display(plots,10.7)[0].dug,false)
 assert.equal(motion.display(plots,10.81)[0].dug,true)
 motion.observe({...slow},12,plots,2)
 assert.ok(Math.abs(motion.age(12)-2.1)<1e-6)
 assert.equal(motion.age(14),3.45)
 assert.equal(motion.display(plots,12),plots)
 motion.observe(null,14.1,plots,2)
 assert.equal(motion.age(14.1),1.65)
 motion.observe({...sample,action:'plant',age:.33,garden:3},15,plots,2)
 assert.ok(Math.abs(motion.age(15)-.33)<1e-6)
 assert.equal(motion.age(20),2.1)
})
test('peer and local plots reveal at separate contact times without modifying the shared state',()=>{
 const plots=settlement(null).plots.slice(0,4),motion=farmMotion()
 motion.observe({action:'plant',plot:1,age:.02,garden:4},0,plots,3)
 const local={i:0,old:{...plots[0]}}
 plots[1]={dug:true,crop:2,watered:-1}
 plots[0]={dug:true,crop:1,watered:-1}
 assert.deepEqual(motion.display(plots,.5,local).map(p=>p.crop),[-1,-1,-1,-1])
 motion.observe({action:'plant',plot:1,age:1,garden:5},.6,plots,5)
 assert.deepEqual(motion.display(plots,.6,local).map(p=>p.crop),[-1,2,-1,-1])
 assert.deepEqual(plots.map(p=>p.crop),[1,2,-1,-1])
 assert.equal(motion.display(plots,.6),plots)
})
test('the online partner can stay in front of a bed during handoff to the second farmer',()=>{
 const old=globalThis.document
 globalThis.document={getElementById:()=>({classList:{add(){},remove(){}}})}
 try{
  for(const online of [true,false]){
   const actor=(x,z)=>({visible:true,position:{x,y:0,z,set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{y:0}})
   const x=-17.5,z=12.94,farmer=actor(x+4,z),partner=actor(x,z)
   const route=autoWalk([farmer,partner],[],()=>0,()=>{},assert.fail,()=>'home',()=>0,()=>false,online)
   let arrived=false
   route.walk(x,z,()=>{arrived=true})
   for(let frame=0;frame<300&&route.busy();frame++)route.step(.05)
   assert.ok(arrived)
   assert.equal(farmer.position.x===x&&farmer.position.z===z,online)
  }
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
})
