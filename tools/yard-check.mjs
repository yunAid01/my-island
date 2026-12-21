import assert from 'node:assert/strict'

// Use the normal inventory entry and actual screen coordinates on both sizes.
// Only the three welcome items are used, so this never changes the shop budget.
export async function checkYard(page,width){
 await page.click('#satchel')
 await page.click('#openYard')
 const editor=page.locator('#yardEditor')
 const slot=i=>editor.locator('[data-slot="'+i+'"]')
 const tile=(col,row)=>editor.locator('[data-cell="'+col+'-'+row+'"]')
 await slot(0).click()
 await tile(4,0).click()
 assert.ok(await page.isDisabled('#yardPlace'))
 await tile(2,1).click()
 await page.click('#yardTurn')
 await page.click('#yardPlace')
 for(const i of [1,2]){
  await slot(i).click()
  await page.click('#yardPlace')
 }
 assert.equal(await editor.locator('.filled').count(),3)
 await slot(0).click()
 await tile(2,2).click()
 await page.click('#yardPlace')
 assert.equal(await tile(2,1).getAttribute('aria-label'),'3열 2행 빈칸')
 assert.ok(await editor.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
 await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))))
 await page.screenshot({path:'screen-yard-'+width+'.jpg'})
 await page.click('#yardReturn')
 assert.equal(await slot(0).getAttribute('data-state'),'가방')
 await page.keyboard.press('Escape')
 assert.equal(await editor.isVisible(),false)
}
