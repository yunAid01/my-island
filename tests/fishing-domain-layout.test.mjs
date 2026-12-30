import test from 'node:test'
import assert from 'node:assert/strict'
import {fish as oldFish,Cast as OldCast} from '../src/world/fishing/catalog/fishing.ts'
import {fish,Cast} from '../src/world/fishing/catalog/fishing.ts'
import {tackle as oldTackle} from '../src/world/fishing/gear/fishing-kit.js'
import {tackle} from '../src/world/fishing/gear/fishing-kit.js'
import {selectFiles} from '../tools/repo-map.mjs'

test('fishing feature is discoverable by its folder and old imports share implementations',()=>{
 assert.equal(oldFish,fish)
 assert.equal(OldCast,Cast)
 assert.equal(oldTackle,tackle)
 const paths=selectFiles('fishing')
 for(const canonical of ['src/world/fishing/catalog/fishing.ts','src/world/fishing/gear/bait.ts','src/world/fishing/encounter/fishing-challenge.ts','src/render/fishing/angling/fishing.ts','src/render/fishing/market/fish-market.ts','src/render/fishing/catalog/fish-journal.ts','src/render/fishing/aquarium/aquarium-view.ts']){
  assert.ok(paths.includes(canonical),canonical)
 }
})
