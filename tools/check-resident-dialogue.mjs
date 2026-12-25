import assert from 'node:assert/strict'
import {residents} from '../src/world/residents/roster/neighbors.ts'

// Verify the exact correct wardrobe-specific greeting, not one stale phrase.
export async function expectResidentLine(page,id,outfit,line=0){
 const variants=residents.find(v=>v[0].id===id)
 const expected=variants?.[outfit]?.lines[line]
 assert.ok(expected,'Missing expected resident dialogue')
 assert.equal(await page.locator('.neighborLine .said').textContent(),expected)
}
export async function changeNeighborOutfit(actor,observer,id,outfit){
 const variants=residents.find(v=>v[0].id===id)
 assert.ok(variants?.[outfit])
 await actor.click('#neighborPanel .outfit')
 await observer.waitForSelector(`#neighborPanel .outfit:has-text("${outfit+1}/${variants.length}")`)
 await expectResidentLine(observer,id,outfit)
}
