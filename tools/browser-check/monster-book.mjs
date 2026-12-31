import assert from 'node:assert/strict'

import {defeat} from '../../src/world/monsters/monster-book.ts'

// Seed only the solo browser's disposable inventory, before entering the game.
export async function seedBestiary(page){
 const home={}
 defeat(home,0,'ice',2)
 defeat(home,0,'deep',5)
 await page.evaluate(data=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(data)),home)
}

export async function checkBestiary(page,width){
 const book=page.locator('#monsterBook')
 await page.click('#monsterGuide')
 await book.locator('aside button').last().waitFor()
 assert.match(await book.locator('#total').innerText(),/2 \/ 128/)
 await book.locator('nav button').nth(0).click()
 assert.equal(await book.locator('h2').innerText(),'미발견')
 assert.equal(await book.locator('aside .unknown').count(),12)
 assert.ok(await book.locator('#veil').isVisible())
 assert.ok(await book.locator('#view').isHidden())
 assert.ok(await book.locator('#hit').isHidden())
 assert.ok(!(await book.innerText()).includes('숯불도깨비'))
 await page.screenshot({path:'screen-monster-locked-'+width+'.jpg'})
 assert.equal(await book.locator('nav button').count(),8)
 assert.equal(await book.locator('aside button').count(),12)
 await book.locator('nav button').nth(width===390?2:4).click()
 await book.locator('aside button').nth(width===390?3:4).click()
 assert.equal(await book.locator('h2').innerText(),width===390?'오로라 여왕여우':'등불아귀')
 assert.ok(await book.locator('#view').isVisible())
 assert.equal(await book.locator('aside .unknown').count(),11)
 await book.locator('#pause').click()
 assert.ok(await book.evaluate(b=>b.scrollWidth<=b.clientWidth+2))
 await page.screenshot({path:'screen-monster-book-'+width+'.jpg'})
 await book.locator('#hit').click()
 await book.locator('#turn').click()
 await book.locator('#front').click()
 assert.equal(await book.locator('#turn').getAttribute('aria-pressed'),'false')
 await page.keyboard.press('Escape')
 await book.waitFor({state:'detached'})
 assert.ok(await page.isVisible('#fishBook[open]'))
 await page.click('#fishBook [data-view=guide]')
 await page.click('#monsterGuide')
 await book.locator('#close').click()
 await book.waitFor({state:'detached'})
 assert.ok(await page.isVisible('#fishBook #fishSearch'))
}
