import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,copyFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as a} from 'node:assert'
const out=resolve('.local-only/construction-prototype')
await mkdir(out,{recursive:true})
await build({entryPoints:['tools/pilots/construction-prototype/page.ts'],bundle:true,format:'iife',outfile:resolve(out,'page.js')})
await copyFile('tools/pilots/construction-prototype/index.html',resolve(out,'index.html'))
let browser
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve(out,'index.html')).href)
 await page.locator('#stage canvas').waitFor()
 await page.locator('#propose').click()
 await page.selectOption('#actor','b');await page.locator('#yes').click()
 await page.selectOption('#actor','c');await page.locator('#yes').click()
 a.match(await page.locator('#phase').textContent(),/펀딩/)
 const count=Number(await page.locator('#stock').getAttribute('data-initial'))
 await page.locator('#place').click()
 a((await page.locator('#stock').textContent()).includes('배치 '+(count+1)+'개'))
 await page.locator('#upgrade').click()
 a.match(await page.locator('#house').textContent(),/30분/)
 await page.locator('#time').click();await page.locator('#finishhouse').click()
 a.match(await page.locator('#house').textContent(),/1단계/)
 await page.locator('#personal').click();a.match(await page.locator('#fish').textContent(),/개인 수족관/)
 await page.locator('#public').click();a.match(await page.locator('#fish').textContent(),/공동 아쿠아리움/)
 await page.locator('aside').evaluate(e=>{e.scrollTop=0});await page.screenshot({path:resolve(out,'desktop.png')})
 await page.locator('#camera').click();await page.locator('aside').evaluate(e=>{e.scrollTop=0});await page.screenshot({path:resolve(out,'reverse.png')})
 for(const [resource,qty] of [['wood',45],['iron',13],['stone',23],['miles',250]]){await page.selectOption('#material',resource);await page.fill('#amount',String(qty));await page.locator('#donate').click()}
 a.match(await page.locator('#phase').textContent(),/공사 중/);await page.locator('aside').evaluate(e=>{e.scrollTop=0});await page.screenshot({path:resolve(out,'building.png')})
 await page.locator('#time').click();await page.locator('#finish').click();a.match(await page.locator('#phase').textContent(),/완공/)
 await page.reload();await page.locator('#stage canvas').waitFor();await page.selectOption('#project','aquarium');await page.screenshot({path:resolve(out,'aquarium.png')})
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300)
 await page.screenshot({path:resolve(out,'mobile.png'),fullPage:true})
 a.deepEqual(errors,[]);console.log('Browser pilot: voting, placement, house timer, aquarium transfer, desktop/mobile and rotation pass')
}finally{await browser?.close()}
