import test from 'node:test'
import assert from 'node:assert/strict'
import {inMark,tiers} from '../src/world/monsters/attack-marks.ts'
import {fieldDuel} from '../src/world/monsters/field-duel.ts'
import {chosenRare,forgeRecipe,forgeRare,rarePlans,selectRare} from '../src/world/forge/rare-weapons.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {fieldPower} from '../src/world/forge/workbench.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'
import {supplyForge} from './fixtures/forge-stock.mjs'
// Retrieve each weapon from a round-tripped save, then use that loadout
// in the same arena. No pose edits, forced hits or mocked game clocks.
function equip(relic,level='중',arena='lava'){
 const tool=rarePlans[relic].type
 const recipe=forgeRecipe(relic),stock=supplyForge({...settlement(null),wood:recipe.wood,miles:recipe.miles},[relic])
 assert.equal(forgeRare(stock,relic,recipe.wins),'')
 const saved=settlement(JSON.stringify(stock))
 return fieldDuel(arena,tool,level,chosenRare(saved,tool))
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' versus '+b)
function firstStrike(g){
 g.advance(1.4)
 const {time,until}=g.sample()
 assert.ok(until>0&&Number.isFinite(until))
 return time+until
}
function sidestep(relic,lead){
 const g=equip(relic)
 const strike=firstStrike(g)
 g.advance(strike-lead)
 g.move(0,-1)
 assert.ok(g.dodge())
 // Reverse after the roll to stay close to the enemy.
 g.move(0,1)
 g.advance(strike+.012)
 g.move(0,0)
 return g
}

test('fire blade adds exactly one extra point to a timed counter, not every hit',()=>{
 for(const id of ['lava','desert']){
  const g=sidestep(id,.49)
  const time=g.sample().time
  assert.equal(g.status().hp,6)
  assert.ok(g.attack())
  g.advance(time+.26)
  assert.equal(g.status().foe,id==='lava'?1:2)
  assert.equal(g.sample().counter,Infinity)
  const normal=equip(id)
  normal.advance(firstStrike(normal)+.05)
  assert.ok(normal.attack())
  normal.advance(normal.sample().time+.27)
  assert.equal(normal.status().foe,3)
 }
})

test('feather spear travels 12 percent farther over the same diagonal walk and does not speed up rolls',()=>{
 const feather=equip('sky'),normal=equip('ice')
 for(const g of [feather,normal]){g.move(-1,1);g.advance(.4)}
 close(feather.pose.distance,normal.pose.distance*1.12)
 close(feather.pose.hero.x,normal.pose.hero.x*1.12)
 const prior=[feather.pose.distance,normal.pose.distance]
 for(const g of [feather,normal]){assert.ok(g.dodge());g.advance(.68)}
 close(feather.pose.distance-prior[0],normal.pose.distance-prior[1])
})

test('glacier spear extends the warning and actual damage deadline by 0.2 seconds',()=>{
 const ice=equip('ice'),normal=equip('deep')
 const first=firstStrike(normal),later=firstStrike(ice)
 close(later-first,.2)
 close(ice.pose.windup-normal.pose.windup,.2)
 normal.advance(first+.08);ice.advance(first+.08)
 assert.equal(normal.status().hp,5)
 assert.equal(ice.status().hp,6)
 ice.advance(later+.035)
 assert.equal(ice.status().hp,5)
})

test('pearl trident lands blows in the additional 0.6 metre band',()=>{
 const deep=equip('deep'),normal=equip('ice')
 close(deep.pose.reach-normal.pose.reach,.6)
 for(const g of [deep,normal]){
  g.advance(1.065)
  assert.ok(g.attack())
  g.advance(1.2)
  const {hero,foe}=g.pose,gap=Math.hypot(hero.x-foe.x,hero.z-foe.z)
  assert.ok(gap>normal.pose.reach&&gap<deep.pose.reach)
 }
 assert.equal(normal.status().foe,6)
 assert.equal(deep.status().foe,3)
})

test('star blade alone can parry an impact .63s into a dodge while inside the marked floor',()=>{
 for(const id of ['moon','desert']){
  const g=sidestep(id,.63)
  assert.ok(inMark(g.pose.zone,g.pose.hero))
  assert.equal(g.status().hp,id==='moon'?6:5)
  assert.equal(Number.isFinite(g.sample().counter),id==='moon')
 }
 const late=sidestep('moon',.736)
 assert.ok(inMark(late.pose.zone,late.pose.hero))
 assert.equal(late.status().hp,5)
})

test('vine sword heals once at a new wave, never during the knockout animation',()=>{
 for(const id of ['amazon','moon']){
  const g=equip(id,'중','ice')
  const at=firstStrike(g)+.13
  g.advance(at);assert.ok(g.attack())
  g.advance(at+.91);assert.ok(g.attack())
  g.advance(at+1.4)
  assert.equal(g.status().foe,0)
  assert.equal(g.status().hp,5)
  g.advance(at+2.4)
  assert.equal(g.status().wave,2)
  assert.equal(g.status().hp,id==='amazon'?6:5)
  g.advance(at+2.61)
  assert.equal(g.status().hp,id==='amazon'?6:5)
 }
})

test('crescent blade shortens the dodge cooldown from .8 to .6 seconds',()=>{
 for(const id of ['desert','moon']){
  const g=equip(id)
  assert.ok(g.dodge())
  g.advance(.59);assert.equal(g.dodge(),false)
  g.advance(.61);assert.equal(g.dodge(),id==='desert')
  g.advance(.81);assert.equal(g.dodge(),id==='moon')
 }
})

test('acorn spear grants two real health points on each difficulty and never affects a sword',()=>{
 for(const [level,{life}] of Object.entries(tiers)){
  const g=equip('squirrel',level)
  assert.equal(g.status().maxHp,life+2)
  assert.equal(g.status().hp,life+2)
  g.advance(4)
  assert.ok(g.status().hp<life+2)
  assert.equal(g.status().maxHp,life+2)
  const wrong=fieldDuel('lava','sword',level,'squirrel')
  assert.equal(wrong.status().maxHp,life)
 }
})

test('all variants share only the equipped item, keep the other slot, and stack once with outdoor upgrades',()=>{
 const stock=supplyForge({...settlement(null),wood:100,miles:4000,gear:[0,1,0],forged:['sword','spear']})
 for(const [id,{type}] of Object.entries(rarePlans)){
  const other=type==='sword'?'spear':'sword'
  const before=chosenRare(stock,other)
  assert.equal(forgeRare(stock,id,forgeRecipe(id).wins),'')
  assert.equal(chosenRare(stock,other),before)
  assert.equal(fieldPower(stock,type),4)
  const packet=publicPose({role:3,zone:'lava',seed:1,x:1,y:.5,z:2,yaw:0,wave:false,
   tool:type,action:type,age:.28,relic:chosenRare(stock,type),relics:stock.relics})
  const received=readPose(JSON.parse(JSON.stringify(packet)),0)
  assert.equal(received?.relic,id)
  assert.ok(!Object.hasOwn(received,'relics'))
  assert.ok(selectRare(stock,type,null))
  assert.equal(fieldPower(stock,type),3)
  assert.equal(chosenRare(stock,other),before)
  assert.ok(selectRare(stock,type,id))
 }
})

test('a full rack, both equipped slots, and switching back to a standard blade survive validated saves',async()=>{
 for(const role of [0,1]){
  let row={revision:0}
  const request=async msg=>{
   if(msg.op==='load')return structuredClone(row)
   row={revision:msg.revision+1,state:JSON.parse(JSON.stringify(msg.state))}
   return {revision:row.revision}
  }
  const reload=()=>openProfile(role,request,{getItem:()=>null,setItem(){}},()=>{})
  const profile=await reload()
  const home=profile.state.home
  home.wood=100;home.miles=4000;supplyForge(home)
  for(const id of Object.keys(rarePlans))assert.equal(forgeRare(home,id,forgeRecipe(id).wins),'')
  profile.state.tool='sword'
  assert.ok(selectRare(home,'sword','moon'))
  assert.ok(selectRare(home,'spear','ice'))
  profile.change()
  await profile.flush()
  assert.ok(validProfile(row.state,role))
  const restored=await reload()
  assert.deepEqual(restored.state.home.relics,home.relics)
  assert.equal(chosenRare(restored.state.home,restored.state.tool),'moon')
  assert.ok(selectRare(restored.state.home,'sword',null))
  restored.change()
  await restored.flush()
  assert.ok(validProfile(row.state,role))
  const {state}=await reload()
  assert.equal(chosenRare(state.home,state.tool),undefined)
  assert.equal(chosenRare(state.home,'spear'),'ice')
  assert.equal(state.home.relics.owned.length,8)
  assert.equal(row.revision,2)
 }
})
