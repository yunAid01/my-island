import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {mapGuides,mainHomeGuide,compactMapMarkers} from '../src/render/isle-map.ts'
import {ids} from '../src/world/terrain.ts'

const baseline=process.argv.includes('--before')
const root=baseline?'../dot-five-branch-rules/':''
const [html,bundle]=await Promise.all([readFile(root+'dist/index.html','utf8'),readFile(root+'private/game.txt','utf8')])
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort())
  await page.routeWebSocket('**',ws=>ws.onMessage(()=>{}))
  await page.goto(base);await page.fill('#pass','local-qa')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#openIsleMap')
  if((await page.locator('#isleTitle').textContent()).includes('마을'))await page.click('#isleScale')
  const map=page.locator('#isleMap')
  const suffix=(baseline?'before':'after')+'-'+width
  assert.equal(await map.locator('[data-walk]').count(),15)
  await map.screenshot({path:'.local-only/home-map-'+suffix+'.png'})
  if(!baseline){
   assert.equal(await map.locator('.mapGroup').count(),3)
   const canvas=map.locator('canvas'),dims=await canvas.boundingBox()
   const marker=compactMapMarkers('home',[...mapGuides('home',0),mainHomeGuide(0)]).find(m=>m.guide.key==='station')
   await canvas.click({position:{x:marker.u/360*dims.width,y:marker.v/360*dims.height}})
   assert.equal(await map.locator('#islePicked span').textContent(),'꾸익역')
   assert.equal(await map.locator('#islePicked button').isEnabled(),true)
   await page.click('#isleScale')
   assert.equal(await map.locator('[data-walk]').count(),15)
   assert.ok(await map.evaluate(e=>e.scrollWidth<=e.clientWidth+2))
   await page.click('#isleScale')
   await map.locator('#islePicked button').click()
   await map.waitFor({state:'hidden'})
  }else await page.click('#isleClose')
  await page.click('#openAtlas')
  await page.waitForSelector('#atlas:visible')
  await page.click('#atlasMap')
  const chart=page.locator('#chart')
  await chart.waitFor({state:'visible'})
  assert.equal(await chart.locator('.routes button[data-id]').count(),ids.length)
  await chart.screenshot({path:'.local-only/route-map-'+suffix+'.png'})
  await chart.locator('[data-id=ice]').click()
  assert.equal(await chart.locator('[data-id=ice]').getAttribute('aria-pressed'),'true')
  assert.ok(await chart.locator('#board').isEnabled())
  await chart.locator('#look').click()
  await chart.waitFor({state:'hidden'})
  await page.waitForSelector('#atlas:visible')
  assert.deepEqual(errors,[])
  console.log('PASS '+suffix+' home map, zoom, all links and travel chart selection')
  await page.close()
 }
}finally{await browser?.close();server.close()}