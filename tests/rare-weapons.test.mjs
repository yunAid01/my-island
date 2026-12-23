import test from 'node:test'
import assert from 'node:assert/strict'
import {forgeRare,rarePlans,chosenRare,selectRare,validRack} from '../src/world/rare-weapons.ts'
import {settlement} from '../src/world/settlement.ts'
import {fieldPower} from '../src/world/workbench.ts'
import {fieldDuel} from '../src/world/field-duel.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/profile.ts'
import {publicPose,readPose} from '../src/world/pair.ts'
import {ids} from '../src/world/terrain.ts'
const rich=()=>({...settlement(null),wood:100,miles:4000})
test('each workshop requires its own clear and enough supplies, even on repeat clicks',()=>{
 const s=rich()
 for(const id of ids.slice(1)){
  const p=rarePlans[id]
  for(const home of [s,{...s,wood:2},{...s,miles:79}]){
   const before=structuredClone(home)
   assert.ok(forgeRare(home,id,home===s?0:1))
   assert.deepEqual(home,before)
  }
  const {wood,miles}=s
  assert.equal(forgeRare(s,id,1),'')
  assert.equal(chosenRare(s,p.type),id)
  assert.ok(forgeRare(s,id,1))
  assert.equal(s.wood,wood-3);assert.equal(s.miles,miles-80)
  assert.equal(fieldPower(s,p.type),2)
 }
 assert.equal(s.relics.owned.length,8)
 assert.ok(selectRare(s,'sword','lava'))
 assert.ok(!selectRare(s,'spear','lava'))
 assert.equal(chosenRare(s,'sword'),'lava')
 assert.ok(selectRare(s,'sword',null))
 assert.equal(fieldPower(s,'sword'),1)
 assert.ok(!selectRare(rich(),'sword','moon'))
})
test('old and new inventory saves remain valid locally and on the server, invalid slots are rejected',async()=>{
 const {state}=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 const s=rich()
 assert.ok(validProfile({...state,home:s},0))
 forgeRare(s,'lava',1);forgeRare(s,'sky',1)
 assert.ok(validProfile({...state,home:s},0))
 assert.deepEqual(settlement(JSON.stringify(s)),s)
 for(const bad of [null,[],{},true,{owned:[],sword:'lava'},...['home','toString','sky',true].map(sword=>({...s.relics,sword})),
  {...s.relics,other:true},{...s.relics,owned:['lava','sky','sky']},{...s.relics,owned:['lava']}]){
  assert.equal(validRack(bad),false)
  const home={...s,relics:bad}
  assert.equal(validProfile({...state,home},0),false)
  const cleaned=settlement(JSON.stringify(home))
  assert.equal(cleaned.relics,undefined)
  assert.equal(cleaned.wood,s.wood)
 }
})
test('a crafted weapon improves actual dungeon hits only while equipped and worn by type',()=>{
 for(const id of ids.slice(1)){
  const type=rarePlans[id].type
  const g=fieldDuel(id,type,'중',id)
  g.move(0,-1);g.advance(.8);g.move(0,0);g.attack();g.advance(1.1)
  assert.equal(g.status().foe,3,id)
 }
 const g=fieldDuel('sky','spear','중','lava')
 g.move(0,-1);g.advance(.8);g.move(0,0);g.attack();g.advance(1.1)
 assert.equal(g.status().foe,4)
})
test('guest pose shares only the visible variant and rejects mismatched gear',()=>{
 const p={role:2,zone:'home',seed:0,x:1,y:2,z:3,yaw:0,wave:false,action:'',age:0,tool:'sword',relic:'lava'}
 const packet=publicPose({...p,relics:{owned:['lava']}})
 assert.equal(packet.relics,undefined)
 assert.equal(readPose(packet,0)?.relic,'lava')
 for(const relic of ['home','constructor','sky',true]){
  assert.equal(readPose({...p,relic},0),null)
  assert.equal(publicPose({...p,relic}).relic,undefined)
 }
})
