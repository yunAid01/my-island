import assert from 'node:assert/strict'
import {residents} from '../src/world/residents/roster/neighbors.ts'

// Verify the exact correct wardrobe-specific greeting, not one stale phrase.
export async function expectResidentLine(page,id,outfit,line=0){
 const variants=residents.find(v=>v[0].id===id)
 const expected=variants?.[outfit]?.lines[line]
 assert.ok(expected,'Missing expected resident dialogue')
 assert.equal(await page.locator('.neighborLine .said').textContent(),expected)
}
// Residents keep their own day and may stroll off to tea between the prompt and
// the press. Walk back to them then; the greeting itself must still open.
export async function greetAgain(page,id,name){
 const open=page.locator('#neighborPanel[open] #neighborName',{hasText:name})
 for(let i=0;i<4;i++){
  try{
   await page.click(`#use:has-text("${name} · 인사하기")`,{timeout:9000})
   await open.waitFor({timeout:6000});return
  }catch(e){if(i===3)throw e}
  // The prompt may turn into a friends' chat under the finger; leave that first.
  const chat=page.locator('#earTalk[open] .away')
  if(await chat.count())await chat.click()
  await page.click('#residents')
  await page.locator(`.neighborList li[data-neighbor=${id}] .visit`).click()
  await open.waitFor({timeout:90000})
  await page.keyboard.press('Escape')
 }
}
export async function changeNeighborOutfit(actor,observer,id,outfit){
 const variants=residents.find(v=>v[0].id===id)
 assert.ok(variants?.[outfit])
 await actor.click('#neighborPanel .outfit')
 await observer.waitForSelector(`#neighborPanel .outfit:has-text("${outfit+1}/${variants.length}")`)
 await expectResidentLine(observer,id,outfit)
}
