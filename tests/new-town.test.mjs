import test from 'node:test'
import assert from 'node:assert/strict'
import {clearTownGround,nearTown,town,townBlocked,townDoor,townKeys,townReserved} from '../src/world/plaza/new-town.ts'
import {ground} from '../src/world/travel/journey.ts'
import {nearLongLane} from '../src/world/homestead/long-shore.ts'
import {homePath} from '../src/world/plaza/placement.ts'
import {districtLane,districtLanes} from '../src/world/harbor/harbor-district.ts'
import {storeBlocked} from '../src/world/plaza/high-street.ts'
import {tailorBlocked} from '../src/world/shops/tailor-shop.ts'
import {stageBlocked} from '../src/world/plaza/concert.ts'
import {garageCenter} from '../src/world/vehicles/village-garage.ts'
import {toSaved} from '../src/world/homestead/isle-frame.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
test('every new building has dry level ground, a paved door and room to pass',()=>{
 for(const k of townKeys){
  const s=town[k],d=townDoor(k)
  assert.equal(nearTown(d.x,d.z),k);assert.equal(townBlocked(d.x,d.z),false);assert.ok(townBlocked(s.x,s.z));assert.ok(townReserved(s.x,s.z))
  assert.notEqual(ground('home',0,d.x,d.z),null,k+' door');assert.ok(homePath(d.x,d.z,.6)||nearLongLane(d.x,d.z,.3),k+' is on a lane');assertHomeRoute({x:0,z:2},d,k)
  for(const o of townKeys)if(o!==k)assert.ok(Math.abs(s.x-town[o].x)>s.w+town[o].w||Math.abs(s.z-town[o].z)>s.d+town[o].d)
  for(let x=s.x-s.w;x<=s.x+s.w;x+=.4)for(let z=s.z-s.d;z<=s.z+s.d;z+=.4)assert.ok(!storeBlocked(x,z)&&!tailorBlocked(x,z)&&!stageBlocked(x,z)&&!districtLane(x,z,.9),k+' '+x+','+z)
 }
})
test('the whole new lane can be walked, from the fir to the falls',()=>{
 for(const line of districtLanes.filter(l=>[-9,-28.2].includes(l[0][1])))line.slice(1).forEach(([u,v],i)=>{
  const [a,b]=line[i],n=Math.ceil(Math.hypot(u-a,v-b)/.4)
  for(let j=0;j<=n;j++){const x=a+(u-a)*j/n,z=b+(v-b)*j/n;if(z>-11.9)continue;assert.notEqual(ground('home',0,x,z),null,x+','+z);assert.equal(townBlocked(x,z),false)}
 })
})
test('ornaments and beds under the new buildings go back to their owner once',()=>{
 const m=town.mine,s={decor:[[1,m.x,m.z,0],[2,0,-20,0],[3,30,-20,0],[4]],freePlots:[{region:'home',x:town.pets.x,z:town.pets.z,crop:1},{region:'home',x:30,z:-20,crop:0},{region:'sky',x:m.x,z:m.z,crop:0}],seeds:[1,1,1]}
 assert.equal(clearTownGround(s),3);assert.deepEqual(s.decor,[[1],[2],[3,30,-20,0],[4]]);assert.equal(s.freePlots.length,2);assert.deepEqual(s.seeds,[1,2,1]);assert.equal(clearTownGround(s),0)
})
test('whatever stood on the vehicle shop\'s new lot goes back to its owner, and its old lot is free',()=>{
 const spot=toSaved(garageCenter.x,garageCenter.z),old=toSaved(25,58),at=p=>[Math.round(p.x),Math.round(p.z),0]
 const s={decor:[['bench',...at(spot)],['bench',...at(old)]],freePlots:[{region:'home',...spot,crop:0}],seeds:[0,0,0]}
 assert.equal(clearTownGround(s),2);assert.deepEqual(s.decor,[['bench'],['bench',...at(old)]]);assert.deepEqual([s.freePlots,s.seeds],[[],[1,0,0]])
})

import {settlement,refreshSettlement} from '../src/world/land/settlement.ts'
import {noShares,trade} from '../src/world/shops/stock-market.ts'
import {emptyBag,breakVein} from '../src/world/forge/mine.ts'
test('old saves and their land remain unchanged, valid new balances round-trip and invalid data stays outside save schema',()=>{
 const old=settlement(null),copy=structuredClone(old)
 assert.deepEqual(settlement(JSON.stringify(old)),copy)
 old.shares=noShares();old.mine=emptyBag();assert.ok(trade({...old,miles:9000},0,1,Date.UTC(2026,11,26))==='')
 assert.deepEqual(settlement(JSON.stringify(old)).shares,old.shares);assert.deepEqual(settlement(JSON.stringify(old)).mine,old.mine)
 const fresh=settlement(null);refreshSettlement(fresh,old);assert.deepEqual(fresh.shares,old.shares);assert.deepEqual(fresh.mine,old.mine)
 fresh.mine.ores[0]=-1;assert.equal(settlement(JSON.stringify(fresh)).mine,undefined)
})
test('failed or overflow transactions leave both balances and inventories unchanged',()=>{
 const old={miles:0,shares:{held:[1],spent:[25]}},before=structuredClone(old)
 assert.equal(trade(old,1,4,Date.UTC(2026,11,26)),'miles');assert.deepEqual(old,before)
 const large={miles:0,mine:emptyBag()};large.mine.ores.fill(Number.MAX_SAFE_INTEGER);const copy=structuredClone(large);assert.equal(breakVein(large,0,Date.UTC(2026,11,26),()=>.01),undefined);assert.deepEqual(large,copy)
})

import {validProfile} from '../server/profile-state.js'
test('server accepts old and new profile shapes but rejects forged or out-of-range town fields',()=>{
 const profile={version:1,role:0,home:settlement(null),fish:{},gifts:[1,3],tool:'rod',spot:{zone:'home',seed:0,x:-.86,z:1.6,yaw:0}}
 assert.ok(validProfile(profile,0));profile.home.shares=noShares();profile.home.mine=emptyBag();assert.ok(validProfile(profile,0))
 profile.home.shares.held[0]=100;assert.equal(validProfile(profile,0),false);profile.home.shares.held[0]=0
 profile.home.mine.ores[0]=-1;assert.equal(validProfile(profile,0),false)
})
