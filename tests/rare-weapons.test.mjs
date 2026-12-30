import test from 'node:test'
import assert from 'node:assert/strict'
import {forgeRecipe,forgeTimber,forgeRare,rarePlans,chosenRare,selectRare,validRack} from '../src/world/forge/rare-weapons.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {fieldPower} from '../src/world/forge/workbench.ts'
import {fieldDuel} from '../src/world/monsters/field-duel.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {ids} from '../src/world/land/terrain.ts'
import {supplyForge} from './fixtures/forge-stock.mjs'
const rich=()=>supplyForge({...settlement(null),wood:100,miles:4000})
test('each workshop requires its own clear and enough supplies, even on repeat clicks',()=>{
 const s=rich()
 for(const id of ids.slice(1)){
  const p=rarePlans[id],recipe=forgeRecipe(id)
  for(const home of [s,{...s,wood:recipe.wood-1},{...s,miles:recipe.miles-1},{...s,forage:undefined}]){
   const before=structuredClone(home)
   assert.ok(forgeRare(home,id,home===s?recipe.wins-1:recipe.wins))
   assert.deepEqual(home,before)
  }
  const {wood,miles}=s,logs=forgeTimber(s,id)
  assert.equal(forgeRare(s,id,recipe.wins),'')
  assert.equal(chosenRare(s,p.type),id)
  assert.ok(forgeRare(s,id,recipe.wins))
  assert.equal(s.wood,wood-recipe.wood);assert.equal(s.miles,miles-recipe.miles)
  assert.equal(forgeTimber(s,id),logs-recipe.timber)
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
 forgeRare(s,'lava',forgeRecipe('lava').wins);forgeRare(s,'sky',forgeRecipe('sky').wins)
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

test('ranked island recipes demand progressively more resources; another island log cannot substitute',()=>{
 const low=forgeRecipe('squirrel'),mid=forgeRecipe('lava'),high=forgeRecipe('moon')
 for(const key of ['wins','wood','miles','timber'])assert.ok(low[key]<mid[key]&&mid[key]<high[key])
 assert.equal(new Set(Object.keys(rarePlans).map(id=>forgeRecipe(id).materialIndex)).size,8)
 const home=supplyForge({...settlement(null),wood:100,miles:1000},['lava'])
 const before=structuredClone(home)
 assert.ok(forgeRare(home,'moon',high.wins))
 assert.deepEqual(home,before)
 assert.equal(forgeRare(home,'lava',mid.wins),'')
 assert.equal(forgeTimber(home,'lava'),0)
})
test('legacy owned relics need no retroactive material or clears and remain equipped',()=>{
 const legacy={...settlement(null),relics:{owned:['lava'],sword:'lava',spear:null}}
 const restored=settlement(JSON.stringify(legacy))
 assert.equal(restored.forage,undefined)
 assert.equal(chosenRare(restored,'sword'),'lava')
 assert.ok(selectRare(restored,'sword',null))
 assert.ok(selectRare(restored,'sword','lava'))
 assert.equal(fieldPower(restored,'sword'),2)
 assert.ok(forgeRare(restored,'lava',0))
})
