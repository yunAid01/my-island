import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {mapGuides,mainHomeGuide,compactMapMarkers} from '../src/render/isle-map.ts'
import {ids} from '../src/world/land/terrain.ts'

// Check the actual walk targets in both map scales, including the exchange
// and all five coastal stations. Only the historical fixture has 15 places.
const destinations=[
 'market','florist','works','friends','cafe','mileageShop','furniture','tailor','pets','exchange','mineshop','nursery','myHome',
 'waterpark','hillPark','stage','barbecue','mine','aquarium','garden','insectarium','studio','botta','fir',
 'station','frontPort','fishingStore','boatclub','hillPier','garage','rail-sunset','rail-breakfast','rail-lantern','rail-sparkle','rail-gather'
]
const checkDestinations=async map=>assert.deepEqual(
 await map.locator('[data-walk]').evaluateAll(nodes=>nodes.map(b=>b.dataset.walk)),destinations)
const baseline=process.argv.includes('--before')
const root=baseline?'../dot-five-branch-rules/':''
const [html,bundle]=await Promise.all([readFile(root+'dist/index.html','utf8'),readFile(root+'private/game.txt','utf8')])
const server=createServer((req,res)=>{
 if(req.url==='/api/world'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({pilot:false}))}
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
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500}),errors=[]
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
  if(baseline)assert.equal(await map.locator('[data-walk]').count(),15)
  else await checkDestinations(map)
  await map.screenshot({path:'.local-only/home-map-'+suffix+'.png'})
  if(!baseline){
   assert.equal(await map.locator('.mapGroup').count(),3)
   const canvas=map.locator('canvas'),dims=await canvas.boundingBox()
   const markers=compactMapMarkers('home',[...mapGuides('home',0),mainHomeGuide(0)])
   if(width>500){
    const first=markers.find(m=>m.number===1),second=markers.find(m=>m.number===2)
    const row=map.locator('[data-walk="'+first.guide.key+'"]')
    const sample=async m=>canvas.evaluate((el,p)=>Array.from(el.getContext('2d').getImageData(Math.round(p.u*2),Math.round((p.v-6)*2),1,1).data),{u:m.u,v:m.v})
    const before=await sample(first),unrelated=await sample(second)
    const phase=()=>map.evaluate(el=>el.style.getPropertyValue('--map-glow'))
    await row.hover()
    assert.equal(await canvas.getAttribute('data-highlight'),first.guide.key)
    assert.equal(await row.getAttribute('data-map-highlight'),'true')
    assert.equal(await sample(second).then(v=>JSON.stringify(v)),JSON.stringify(unrelated))
    assert.notDeepEqual(await sample(first),before)
    const start=await phase()
    await page.waitForFunction(s=>document.querySelector('#isleMap').style.getPropertyValue('--map-glow')!==s,start)
    await map.screenshot({path:'.local-only/home-map-hover-'+width+'.png'})
    await page.locator('#isleTitle').hover()
    assert.equal(await row.getAttribute('data-map-highlight'),'false')
    assert.equal(await canvas.getAttribute('data-highlight'),'')
    await row.focus();await page.keyboard.press('Tab')
    const next=map.locator('[data-walk="'+second.guide.key+'"]')
    assert.equal(await next.getAttribute('data-map-highlight'),'true')
    assert.equal(await canvas.getAttribute('data-highlight'),second.guide.key)
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForFunction(()=>document.querySelector('#isleMap').style.getPropertyValue('--map-glow')==='0.600')
    await page.waitForTimeout(240)
    assert.equal(await phase(),'0.600')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.locator('#isleClose').focus()
   }
   const marker=markers.find(m=>m.guide.key==='station')
   const position={x:marker.u/360*dims.width,y:marker.v/360*dims.height}
   if(width<500)await canvas.tap({position})
   else await canvas.click({position})
   assert.equal(await canvas.getAttribute('data-highlight'),'station')
   assert.equal(await map.locator('[data-walk=station]').getAttribute('data-map-highlight'),'true')
   if(width<500)await map.screenshot({path:'.local-only/home-map-touch-'+width+'.png'})
   assert.equal(await map.locator('#islePicked span').textContent(),'언덕항구')
   assert.equal(await map.locator('#islePicked button').isEnabled(),true)
   await page.click('#isleScale')
   await checkDestinations(map)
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
  assert.equal(await chart.locator('.routes button[data-id]').count(),ids.length+1)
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