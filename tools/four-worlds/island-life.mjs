// The fullest save the far islands can produce, taken from the game's own lists.
import assert from 'node:assert/strict'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {isleFish} from '../../src/world/far-isles/life/fish.ts'
import {foes} from '../../src/world/far-isles/life/foes.ts'
import {tackles} from '../../src/world/far-isles/life/gear.ts'
import {meals} from '../../src/world/far-isles/life/meals.ts'
import {memories} from '../../src/world/far-isles/life/memories.ts'
import {quests} from '../../src/world/far-isles/life/quest-list.ts'
import {rides} from '../../src/world/far-isles/life/rides.ts'
import {furnitureKinds} from '../../src/world/furniture/furniture-stock.js'
import {petClothesKinds,petGemKinds,petCharmKinds,petIsleKinds,petTeamKinds} from '../../src/world/plaza/new-town-save.js'
import {fruitKinds} from '../../src/world/timber/woods-save.js'
import {homeTrees,villageCount} from '../../src/world/timber/home-trees.ts'
import {clothes} from '../../src/world/wardrobe/player-clothes.ts'
function islandLife(state){
 const log={'star.all':999,'wear.rod':1,'wear.float':2,'wear.reel':3,'wear.bait':4}
 for(const f of isleFish)for(const k of ['fish','box','worth','best'])log[k+'.'+f.id]=99999
 for(const q of quests){log['done.'+q.id]=20817;log['on.'+q.id]=20817;q.goals.forEach((_,i)=>log['step.'+q.id+'.'+i]=9)}
 for(const [k,list] of Object.entries({foe:foes,gear:tackles,meal:meals,mem:memories,ride:rides}))for(const {id} of list)log[k+'.'+id]=99
 const pets=petClothesKinds+petGemKinds+petCharmKinds+petIsleKinds+petTeamKinds,all=n=>Array.from({length:n},(_,i)=>i)
 state.home.isles=log;state.home.miles=9999999;state.home.furniture=all(furnitureKinds)
 state.home.petRack={owned:all(pets),trails:[0],wearing:{tiger:pets-1},trail:0}
 const felled=Object.fromEntries(all(homeTrees().length-villageCount).map(i=>[i,1.8e12]))
 state.home.woods={cut:felled,picked:felled};state.home.fruit=Array(fruitKinds).fill(9999)
 state.wardrobe={owned:all(clothes.length),wearing:clothes.length-1}
 return state
}
/** It comes back the same in every world, and stays out of the person's other worlds. */
export async function islandStory({join,load,save}){
 for(const [world,{members}] of Object.entries(fourWorlds)){
  const who=members.at(-1),t=await join(world,who),p=await load(t),plain=structuredClone(p)
  islandLife(p.state);assert.ok(Buffer.byteLength(JSON.stringify(p))<48*1024)
  assert.equal((await save(t,p)).code,200,world)
  const again=await join(world,who),back=await load(again)
  assert.deepEqual(back.state,p.state)
  for(const isles of [{'fish.x':-1},{'<b>':1}]){
   const bad=structuredClone(back);bad.state.home.isles=isles;assert.equal((await save(again,bad)).code,400)
  }
  // A bag from before the newer fruits and the felled trees still goes in and comes out.
  back.state=plain.state;back.state.home.fruit=[1,2,3];assert.equal((await save(again,back)).code,200)
  assert.deepEqual((await load(await join(world,who))).state.home.fruit,[1,2,3])
 }
 assert.equal((await load(await join('dkrc','jiwon'))).state.home.isles,undefined)
}
