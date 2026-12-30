import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {settlement,upgradeCost} from '../../src/world/land/settlement.ts'
import {houseDuration} from '../../src/world/construction/catalog.ts'
import {planHouse,homeTimers,houseWorksite} from '../../src/app/local-home-upgrades.ts'
import {mainHomes} from '../../src/world/homes/main-homes.ts'
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}}
test('native house level IDs and actual legacy price retained; exact 30m, 2h, 24h timers survive reload and cannot duplicate charges',()=>{
 const s=settlement(null);s.miles=10000;s.wood=150;let now=1000,seat=0
 const shared=memory(),options={storage:shared,purse:()=>s,save:()=>true,active:()=>seat,now:()=>now,notice:()=>{}}
 for(const index of [0,1,2]){
  const c=upgradeCost(index),prior={wood:s.wood,miles:s.miles},timer=homeTimers(options)
  assert.equal(timer.start(1),false);assert.equal(timer.start(0),true);assert.equal(timer.start(0),false)
  assert.equal(s.levels[0],index);assert.equal(s.wood,prior.wood-c.wood);assert.equal(s.miles,prior.miles-c.miles)
  assert.equal(timer.remaining(0),houseDuration[index+1])
  now+=houseDuration[index+1]-1
  const reload=homeTimers(options);reload.tick();assert.equal(s.levels[0],index);assert.equal(reload.remaining(0),1)
  now++;reload.tick();reload.tick();assert.equal(s.levels[0],index+1);assert.equal(reload.job(0),undefined);assert.equal(s.levels[1],0)
 }
 assert.equal(planHouse(s,0,now),null)
})
test('native save failures and timer write failures roll back debits; level retry remains idempotent',()=>{
 const s=settlement(null);s.wood=8;let now=1000,fail=true
 const storage=memory(),opts={storage,purse:()=>s,save:()=>!fail,active:()=>0,now:()=>now,notice:()=>{}}
 const timers=homeTimers(opts);assert.equal(timers.start(0),false);assert.equal(s.miles,130);assert.equal(s.wood,8)
 fail=false;const failing=homeTimers({...opts,storage:{...storage,setItem:()=>{throw Error('full')}}})
 assert.equal(failing.start(0),false);assert.equal(s.miles,130);assert.equal(s.wood,8)
 assert.equal(timers.start(0),true);now+=houseDuration[1];fail=true;timers.tick();assert.equal(s.levels[0],0)
 fail=false;timers.tick();assert.equal(s.levels[0],1);assert.equal(s.miles,70)
})
test('actual house worksite attached to correct home coordinates and retained while pending',()=>{
 const s=settlement(null);s.wood=10;const timers=homeTimers({storage:memory(),purse:()=>s,save:()=>true,active:()=>0,now:()=>1000,notice:()=>{}})
 const layer=new T.Group(),tick=houseWorksite(layer,timers);assert.equal(timers.start(0),true);tick(1)
 const site=layer.getObjectByName('construction');assert.ok(site?.visible);assert.equal(site.position.x,mainHomes[0].x);assert.equal(site.position.z,mainHomes[0].z)
 tick(3);assert.ok(site.visible)
})