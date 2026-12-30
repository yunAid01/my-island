import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {homeWoodlandSites,woodlandCuts,nearestWoodland,fellWoodland} from '../src/world/homes/home-woodland.ts'
import {treeHour} from '../src/world/farming/orchard.ts'
import {homeStand} from '../src/render/timber/stand.ts'
import {ground} from '../src/world/travel/journey.ts'
import {axeReach} from '../src/world/land/island-trees.ts'
import {townBlocked} from '../src/world/plaza/new-town.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {settlement} from '../src/world/land/settlement.ts'
test('new woodland slots do not change existing fruit-tree identities',()=>{
 // Preserve all 47 original slots. The 41 trees added by #68 append after them.
 assert.equal(homeWoodlandSites.length,88)
 assert.equal(homeWoodlandSites.slice(0,47).length,47)
 const now=1700000000000,old=Array.from({length:47},(_,i)=>now+i+1)
 assert.deepEqual(woodlandCuts(old,now),[...old,...Array(41).fill(0)])
 assert.deepEqual(homeWoodlandSites.slice(42,47).map(p=>[p.x,p.z]),[[96,4],[100,10],[111,-6],[110,14],[90,-19]])
 assert.equal(new Set(homeWoodlandSites.map(s=>s.id)).size,88)
 assert.deepEqual(homeWoodlandSites.slice(0,12).map(s=>s.id),Array.from({length:12},(_,i)=>'grove:'+i))
 assert.deepEqual(homeWoodlandSites.slice(12,47).map(s=>s.id),Array.from({length:35},(_,i)=>'cape:'+i))
 assert.deepEqual(homeWoodlandSites.slice(47).map(s=>s.id),Array.from({length:41},(_,i)=>'cape:'+(35+i)))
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
 const {root,spots,draw}=homeStand(new T.Scene())
 const count=()=>root.children.filter(m=>m.isInstancedMesh).reduce((n,m)=>n+m.count,0)
 const stumps=root.getObjectByName('woodland-stumps')
 const now=Date.now(),grove={cut:i=>i===0?now+treeHour:0,picked:()=>0}
 assert.ok(spots.length>=88)
 assert.equal(count(),spots.length)
 draw(grove,now,1)
 assert.deepEqual([count(),stumps.count],[spots.length-1,1])
 draw(grove,now+treeHour,2)
 assert.deepEqual([count(),stumps.count],[spots.length,0])
})

test('each new woodland tree has a dry chopping stance',()=>{
 const unreachable=homeWoodlandSites.filter(p=>!Array.from({length:24},(_,i)=>i*Math.PI/12).some(a=>{
  const x=p.x+axeReach*Math.cos(a),z=p.z+axeReach*Math.sin(a)
  return ground('home',0,x,z,false,true)!==null&&!townBlocked(x,z)&&!capeTreeBlocked(x,z)
 })).map(p=>p.id)
 assert.deepEqual(unreachable,[])
})
