import {pinMenu} from './pinned-menu.mjs'
import {capture} from './motion-capture.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {browserParts} from './check-parts.mjs'
import {browserFixture} from './browser-check/fixture.mjs'
import {together} from './browser-check/paired.mjs'
import {alone,village} from './browser-check/solo.mjs'
const part=process.argv[2],port=4173+Math.max(0,browserParts.indexOf(part)) // no part runs all in turn
assert.ok(!part||browserParts.includes(part),'Unknown part '+part)
const {close,saves,field}=browserFixture(port)
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 if(!part||part==='shows')await shows()
 if(!part||part==='together')await together(browser,port,saves,field)
 for(const [w,h] of [[1280,800],[390,844]]){
  if(!part||part===String(w))await alone(browser,port,w,h)
  if(!part||part===w+'-village')await village(browser,port,w,h)
 }
}finally{try{await browser?.close()}finally{await close()}}
async function shows(){
 await (await import('./fair-check.mjs')).checkFair(browser)
 const portals=await import('./portal-check.mjs')
 await portals.checkVoyage(browser)
 await portals.checkPortal(browser)
 await (await import('./ride-check.mjs')).checkRides(browser,true)
 await capture(browser)
 await capture(browser,true)
}
