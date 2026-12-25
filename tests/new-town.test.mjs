import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nearTown,town,townDoor,townKeys} from '../src/world/new-town.ts'
import {ground,walkingGround} from '../src/world/journey.ts'
import {marketReserved} from '../src/world/high-street.ts'
import {homePath} from '../src/world/placement.ts'
import {districtLane} from '../src/world/harbor-district.ts'
import {readFileSync} from 'node:fs'
test('isolated room entrances are on existing paved public roads, with no blocked land or old-save edits',()=>{
 for(const k of townKeys){const d=townDoor(k);assert.equal(nearTown(d.x,d.z),k);assert.notEqual(ground('home',0,d.x,d.z),null);assert.ok(homePath(d.x,d.z)&&(k==='pets'?marketReserved(d.x,d.z):districtLane(d.x,d.z)));assert.notEqual(walkingGround('home',0,d.x,d.z),null)}
 assert.deepEqual(townKeys,['pets','exchange','mineshop','mine']);assert.equal(nearTown(town.exchange.x,town.exchange.z+3),undefined)
 for(const name of ['src/world/new-town.ts','src/render/workshop.ts'])assert.doesNotMatch(readFileSync(name,'utf8'),/clearTownGround/)
})

import {settlement,refreshSettlement} from '../src/world/settlement.ts'
import {noShares,trade} from '../src/world/stock-market.ts'
import {emptyBag,breakVein} from '../src/world/mine.ts'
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
