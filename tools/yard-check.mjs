import assert from 'node:assert/strict'

// The normal bag entry and real presses on both sizes. Only a welcome item and
// free pieces are used, and all go back, so the shop budget never changes.
export async function checkYard(page,width){
 await page.click('#satchel')
 await page.click('#openYard')
 await page.waitForSelector('#isleBuild[open]',{timeout:60000})
 const table=page.locator('#isleBuild'),act=name=>table.locator('[data-act='+name+']').click()
 const count=async()=>Number((await table.locator('.bTitle small').innerText()).split('/')[0])
 const [x,y]=width<700?[120,360]:[420,330],began=await count()
 await table.locator('[data-tab=prop]').click()
 const items=await table.locator('.bStrip button').count()
 // The pet house comes first, but it needs a large clear plot and never leaves the list.
 await table.locator('.bStrip button:not([data-code="448"])').first().click()
 await page.mouse.click(x,y)
 assert.equal(await count(),began+1)
 assert.equal(await table.locator('.bStrip button').count(),items-1,'a placed ornament leaves the bag')
 await act('left');await act('remove')
 assert.equal(await count(),began)
 assert.equal(await table.locator('.bStrip button').count(),items,'and comes back')
 await table.locator('[data-tab=fence]').click()
 await table.locator('[data-code="0"]').click()
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+width*.25,y+20,{steps:6});await page.mouse.up()
 assert.ok(await count()>began+1,'a drag lays a row')
 assert.ok(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
 await page.screenshot({path:'screen-yard-'+width+'.jpg'})
 await act('undo')
 assert.equal(await count(),began)
 for(let i=0;i<3&&await table.isVisible();i++)await page.keyboard.press('Escape')
 assert.equal(await table.isVisible(),false)
}
