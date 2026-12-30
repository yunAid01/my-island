import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement,perform,duration} from '../src/world/land/settlement.ts'
import {fieldShortcut} from '../src/world/farming/field-shortcut.ts'
import {ground,span} from '../src/world/travel/journey.ts'
import {route} from '../src/world/land/footpath.ts'
import {places} from '../src/world/land/walk.ts'
import {homeLots} from '../src/world/talk/community.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {fields,plotCenters} from '../src/world/farming/fields.ts'
import {habitat} from '../src/world/land/biome.ts'
import {validProfile} from '../server/profile-state.js'

test('old plots, inventory and upgrades survive adding two private gardens',()=>{
 const legacy=settlement(null)
 legacy.plots=legacy.plots.slice(0,4)
 legacy.miles=700
 legacy.levels=[2,3]
 legacy.can=true
 legacy.plots[2]={crop:2,watered:123,dug:true}
 const s=settlement(JSON.stringify(legacy))
 assert.equal(s.plots.length,12)
 assert.deepEqual({...s,plots:s.plots.slice(0,4)},legacy)
 assert.equal(new Set(s.plots).size,12)
 for(let i=4;i<12;i++){
  const crop=i%3
  for(const type of ['dig','plant','water'])assert.ok(perform(s,{type,i,crop},100))
 }
 const next=settlement(JSON.stringify(s))
 assert.deepEqual(next,s)
 for(let i=4;i<12;i++){
  const deadline=100+duration[i%3]
  assert.ok(!perform(next,{type:'harvest',i},deadline-1))
  assert.ok(perform(next,{type:'harvest',i},deadline))
  assert.ok(!perform(next,{type:'harvest',i},deadline))
 }
 assert.deepEqual(next.stock,[2,3,3])
 assert.equal(next.miles,860)
 assert.equal(next.harvested,8)
 assert.deepEqual(next.plots.slice(0,4),legacy.plots)
 assert.ok(!perform(next,{type:'dig',i:12},100))
})

test('profile validation permits only the initial and expanded plot layouts',()=>{
 const home=settlement(null)
 const profile={version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}}
 const valid=plots=>validProfile({...profile,home:{...home,plots}},0)
 assert.ok(valid(home.plots.slice(0,4)))
 assert.ok(valid(home.plots))
 for(const size of [0,1,3,5,8,11])assert.equal(valid(home.plots.slice(0,size)),false)
 assert.equal(valid([...home.plots,home.plots[0]]),false)
 home.plots[11].crop=3
 assert.equal(valid(home.plots),false)
})

test('all twelve beds and their working positions are clear, dry and reachable',()=>{
 assert.equal(plotCenters.length,12)
 assert.deepEqual(plotCenters.slice(0,4),[[-17.5,11.6],[-14.5,11.6],[-17.5,14.4],[-14.5,14.4]])
 const pass=(x,z)=>ground('home',0,x,z)!==null&&
  !homeLots.some(([u,v])=>Math.abs(x-u)<2.04&&Math.abs(z-v)<1.86)&&
  !(Math.abs(x+3.1*span)<4.2&&Math.abs(z-5.2*span)<3.5)&&
  !(Math.abs(x-10)<2.65&&Math.abs(z-7.4)<1.52)
 for(const [i,[x,z]] of plotCenters.entries()){
  for(const dx of [-1.12,0,1.12])for(const dz of [-1.05,0,1.34]){
   assert.ok(pass(x+dx,z+dz))
   assert.equal(ground('home',0,x+dx,z+dz),0)
   assert.ok(!depthAt('home',x+dx,z+dz))
  }
  assert.ok(places.every(([u,v])=>Math.hypot(u*span-x,v*span-z)>2))
  const stand={x,z:z+1.34}
  assert.ok(route({x:0,z:1.6},stand,pass).length)
  const suggestion=fieldShortcut('shovel',settlement(null),stand,plotCenters,0,100)
  assert.deepEqual(suggestion.action,{type:'dig',i})
 }
})

test('wildlife and decorative plants leave every growing area clear',()=>{
 for(const seed of [0,1,38,99])for(const p of habitat('home',seed)){
  for(const field of fields){
   assert.ok(Math.abs(field.x-p.x)>=3.6||Math.abs(field.z-p.z)>=3.95,field.name+' · '+p.kind)
  }
 }
})
