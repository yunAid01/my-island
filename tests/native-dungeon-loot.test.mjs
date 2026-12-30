import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dungeon} from '../src/world/gear-dungeon/routes.ts'
import {createRun} from '../src/world/gear-dungeon/run.ts'
import {nativeRouteMove,nativeRouteResponse,routePrompt,routeReady,nativeDungeonPace} from '../src/world/gear-dungeon/native-route.ts'
import {fieldDuel} from '../src/world/monsters/field-duel.ts'
import {lootItems,rollBonusLoot,lootOdds} from '../src/world/monsters/monster-bonus-loot.ts'
import {grantLoot,readLoot,claimLocalReward} from '../src/world/monsters/local-monster-loot.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {yardBook} from '../src/render/homes/yard-book.ts'
import {bonusLootView} from '../src/render/monsters/monster-loot-view.ts'
import {dungeonModel} from '../src/render/gear-dungeon/dungeon-model.ts'
const islands=['lava','sky','ice','amazon','deep','desert','squirrel','moon']
const actor='owner',go=(r,node,level='중')=>nativeRouteMove(r,actor,node,level)
function walkTo(run,goal,level){
 const queue=[[run,[]]],seen=new Set([run.positions[actor]])
 while(queue.length){const [r,route]=queue.shift();if(r.positions[actor]===goal)return r;const node=dungeon(r.island).nodes.find(n=>n.id===r.positions[actor]);for(const id of node.neighbors){if(seen.has(id))continue;const next=go(r,id,level);if(next){seen.add(id);queue.push([next,[...route,id]])}}}
 throw Error('Unreachable '+goal+' for '+run.island)
}
for(const id of islands)test(id+' native route has connected clues, gated hard difficulty, distinct guardian and no premature exit',()=>{
 let r=createRun('local',id,[actor]);r=go(r,'fork','상');assert(r);assert(!go(r,'gate','상'));assert(!go(r,'exit','상'))
 for(const node of ['sun','moon','secret']){
  r=walkTo(r,node,'상');const prompt=routePrompt(r,actor);assert(prompt)
  assert.equal(nativeRouteResponse(r,actor,prompt.answer==='wait'?'step':'wait'),null)
  r=nativeRouteResponse(r,actor,prompt.answer);assert(r);assert.equal(routePrompt(r,actor),null)
 }
 r=walkTo(r,'boss','상');assert(!routeReady(r,actor,'상'));assert(!go(r,'exit','상'))
 for(const cue of dungeon(id).cues){const prompt=routePrompt(r,actor);assert.equal(prompt.answer,cue.response);r=nativeRouteResponse(r,actor,cue.response);assert(r)}
 assert(routeReady(r,actor,'상'));assert(!r.complete);assert(!go(r,'exit','상'))
 const old=fieldDuel(id,'sword','중'),hard=fieldDuel(id,'sword','중',undefined,true)
 assert(hard.status().maxFoe>=old.status().maxFoe);assert(nativeDungeonPace(id,'상').extraHp>=nativeDungeonPace(id,'하').extraHp)
})
test('8 native battle profiles differ and actual move/attack can complete the tougher local fight',()=>{
 const signatures=islands.map(id=>JSON.stringify(nativeDungeonPace(id,'중')));assert.equal(new Set(signatures).size,8)
 for(const id of islands){
  const game=fieldDuel(id,'spear','하',undefined,true)
  for(let t=.05;t<180&&game.status().result==='play';t+=.05){const {hero,foe,reach}=game.pose,dx=foe.x-hero.x,dz=foe.z-hero.z,gap=Math.hypot(dx,dz),until=game.sample().until
   if(until>=0&&until<.3){game.move(-dz,dx);game.dodge()}
   else if(gap>reach-.25){game.move(dx,dz)}else{game.move(0,0);game.attack()}
   game.advance(t)
  }
  assert.equal(game.status().result,'win',id)
 }
})
test('each island drops four different regional physical loot families; chiefs have higher rare/material odds',()=>{
 for(const id of islands){
  const rows=Object.values(lootItems).filter(v=>v.region===id);assert.equal(rows.length,4)
  for(const tier of ['normal','heavy','chief']){
   let seen=new Set();for(let i=0;i<1000;i++){const d=rollBonusLoot(id,tier,i/1000,.99);if(d)seen.add(d.id)}assert.equal(seen.size,4)
  }
  assert.equal(rollBonusLoot(id,'chief',0,.99).quantity,5)
 }
 assert(lootOdds.chief[3]>lootOdds.normal[3]);assert.equal(rollBonusLoot('home','chief',0,0),null)
})
test('local loot and existing mileage/gear are one transaction, no double pay or cross-island claim and failed save rolls back',()=>{
 const home=settlement(null),book=yardBook(null),drop=rollBonusLoot('lava','heavy',0,.2),before=home.miles
 const initial=book.loot(0)
 assert(!claimLocalReward(home,initial,'lava','bad-write',drop,1,()=>false,1,20));assert.equal(home.miles,before);assert.equal(home.gear[1],0)
 assert(claimLocalReward(home,initial,'lava','valid-claim',drop,1,next=>{book.setLoot(0,next);return true},1,20));assert.equal(home.miles,before+20);assert.equal(home.gear[1],1)
 assert(!claimLocalReward(home,book.loot(0),'lava','valid-claim',drop,1,()=>true,1,20));assert.equal(home.miles,before+20)
 assert.equal(grantLoot(book.loot(0),'ice','forged',drop),null)
 assert.deepEqual(book.loot(1).counts,{})
 const raw=book.encode(home),reload=yardBook(null);reload.restore(raw)
 assert.deepEqual(reload.loot(0),book.loot(0));assert(!Object.hasOwn(settlement(raw),'localMonsterLoot'))
 assert.deepEqual(readLoot({counts:{fake:8,[drop.id]:-4},claims:[]}).counts,{})
})
test('native dungeon uses connected terrain and native guardian meshes; bonus items have finite distinct physical models',()=>{
 for(const id of ['lava','deep']){const root=new T.Group(),d=dungeonModel(root,id,true);d.sync(createRun('local',id,[actor]));d.tick(1);const native=root.getObjectByName('native-dungeon-guardian');assert(native);assert(new T.Box3().setFromObject(native).getSize(new T.Vector3()).length()>0)}
 const sizes=[];for(const item of Object.values(lootItems)){const root=new T.Group();bonusLootView(root,{id:item.id,quantity:1});const size=new T.Box3().setFromObject(root).getSize(new T.Vector3());assert(size.length()>0&&size.toArray().every(Number.isFinite));sizes.push(size.toArray().map(x=>x.toFixed(2)).join('/'))}assert(new Set(sizes).size>=4)
})
