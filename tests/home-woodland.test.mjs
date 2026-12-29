import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {homeWoodlandSites,woodlandCuts,nearestWoodland,fellWoodland} from '../src/world/home-woodland.ts'
import {treeHour} from '../src/world/orchard.ts'
import {woodland,woodlandFor} from '../src/render/woodland.ts'
import {ground} from '../src/world/journey.ts'
import {axeReach} from '../src/world/island-trees.ts'
import {townBlocked} from '../src/world/new-town.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {settlement} from '../src/world/settlement.ts'
test('new woodland slots do not change existing fruit-tree identities',()=>{
 assert.equal(homeWoodlandSites.length,47)
 assert.equal(new Set(homeWoodlandSites.map(s=>s.id)).size,47)
 assert.deepEqual(homeWoodlandSites.slice(0,12).map(s=>s.id),Array.from({length:12},(_,i)=>'grove:'+i))
 assert.deepEqual(homeWoodlandSites.slice(12).map(s=>s.id),Array.from({length:35},(_,i)=>'cape:'+i))
 for(const p of homeWoodlandSites)assert(Number.isFinite(p.x+p.y+p.z)&&p.width>=.845&&p.width<=.975)
})
test('axe, single reward, one-hour regrowth, malformed ledger and local save isolation',()=>{
 const now=Date.now(),cuts=woodlandCuts(null,now),home={axe:false,wood:0,miles:0,forage:{}}
 assert(!fellWoodland(home,cuts,0,now))
 home.axe=true
 assert(fellWoodland(home,cuts,0,now))
 assert.equal(cuts[0],now+treeHour)
 assert(!fellWoodland(home,cuts,0,now+treeHour-1))
 assert.deepEqual([home.wood,home.miles],[3,30])
 assert.equal(woodlandCuts([now+treeHour+1],now)[0],0)
 assert.equal(woodlandCuts(cuts,now+treeHour)[0],0)
 const p=homeWoodlandSites[0]
 assert.equal(nearestWoodland(cuts,now,p.x,p.z,0),undefined)
 assert.equal(nearestWoodland(cuts,now+treeHour,p.x,p.z,0)?.index,0)
 assert(fellWoodland(home,cuts,0,now+treeHour))
 assert.deepEqual([home.wood,home.miles],[6,60])
 assert.equal(settlement(JSON.stringify({localWoodlandCuts:cuts})).localWoodlandCuts,undefined)
})
test('actual instanced woodland swaps only cut tree for a stump and regrows',()=>{
 const home=new T.Scene(),root=woodland(home),draw=woodlandFor(home)
 const count=()=>root.children.reduce((n,m)=>n+m.count,0)
 const now=Date.now(),cuts=woodlandCuts(null,now)
 assert.equal(count(),47)
 cuts[0]=now+treeHour
 draw(cuts,-1,Infinity,now)
 assert.equal(count(),46)
 draw(cuts,-1,Infinity,now+treeHour)
 assert.equal(count(),47)
})

test('each new woodland tree has a dry chopping stance',()=>{
 const unreachable=homeWoodlandSites.filter(p=>!Array.from({length:24},(_,i)=>i*Math.PI/12).some(a=>{
  const x=p.x+axeReach*Math.cos(a),z=p.z+axeReach*Math.sin(a)
  return ground('home',0,x,z,false,true)!==null&&!townBlocked(x,z)&&!capeTreeBlocked(x,z)
 })).map(p=>p.id)
 assert.deepEqual(unreachable,[])
})
