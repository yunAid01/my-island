import test from 'node:test'
import assert from 'node:assert/strict'
import {boatAppearanceSelections} from '../src/world/boats/boat-appearance.ts'
import {buyWatercraft,equipWatercraft,watercraft} from '../src/world/boats/watercraft.js'
test('default art leaves valid legacy ownership and balances untouched and is separate by local seat',()=>{
 const selections=boatAppearanceSelections(),home={miles:9000}
 assert.equal(selections.get(home,0),'raft')
 assert(selections.choose(home,0,'kayak'))
 assert.equal(selections.get(home,0),'kayak')
 assert.equal(selections.get(home,1),'raft')
 assert.deepEqual(home,{miles:9000})
 assert(!selections.choose(home,4,'kayak'));assert(!selections.choose(home,0,'yacht'))
 for(const id of ['banana','motorboat','yacht'])assert(buyWatercraft(home,id))
 const before=structuredClone(home)
 for(const id of ['sailboat','catamaran','yacht'])assert(selections.choose(home,0,id),id)
 assert(!selections.choose(home,0,'cruise'),'the larger cruise hull exceeds legacy yacht clearance')
 assert(!selections.choose(home,0,'kayak'))
 assert.deepEqual(home,before)
 assert(equipWatercraft(home,'raft'));assert.equal(selections.get(home,0),'kayak')
 assert(equipWatercraft(home,'motorboat'));assert(selections.choose(home,0,'skiff'))
 assert.equal(selections.get(home,0),'skiff')
 assert.equal(home.watercraft.equipped,'motorboat')
 assert.equal(watercraft[home.watercraft.equipped].speed,10)
})