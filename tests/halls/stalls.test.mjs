import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nearStall,stalls,stallsReserved} from '../../src/world/halls/stalls.ts'
import {homeHeight} from '../../src/world/homes/home.ts'
import {span} from '../../src/world/land/scale.ts'
import {homeTrees} from '../../src/world/timber/home-trees.ts'
import {town,townBlocked} from '../../src/world/plaza/new-town.ts'
import {interiorClear,stepInterior,nearestStand} from '../../src/world/shops/shop-interiors.ts'

const sites=JSON.parse(readFileSync(new URL('../../server/resource-catalog-v1.json',import.meta.url),'utf8')).sites.filter(s=>s.region==='home')
test('both ornament stalls are solid, open in front, on level ground and off every tree and forage spot',()=>{
 for(const s of stalls){
  const front=d=>[s.x+d*Math.sin(s.turn),s.z+d*Math.cos(s.turn)]
  assert.ok(townBlocked(s.x,s.z));assert.ok(!townBlocked(...front(2)));assert.equal(nearStall(...front(2)),s);assert.equal(nearStall(...front(-2)),undefined)
  assert.ok(Math.abs(homeHeight(s.x/span,s.z/span))<.05)
  assert.ok(!homeTrees().some(t=>stallsReserved(t.x,t.z))&&!sites.some(t=>stallsReserved(t.x,t.z)))
  const hall=town[s.hall==='garden'?'garden':'insectarium'];assert.ok(Math.abs(s.x-hall.x)>hall.w+1.55,'clear of the hall itself')
 }
})
test('the inner door of each public hall can be walked to, and its own hall has room to stand',()=>{
 for(const key of ['garden','insectarium']){
  let p={x:0,z:14.95};for(let i=0;i<300;i++)p=stepInterior(key,p.x,p.z,.05,0);for(let i=0;i<70;i++)p=stepInterior(key,p.x,p.z,0,-.05)
  assert.equal(nearestStand(key,p.x,p.z)?.id,'wing')
 }
 for(const key of ['greenhouse','bughouse']){assert.ok(interiorClear(key,0,7.95));assert.ok(!interiorClear(key,-3.6,7.7))}
 assert.ok(interiorClear('garden',14.72-1.05,9.85)&&interiorClear('insectarium',14.72-1.05,9.85),'the way back lands on free floor')
})
