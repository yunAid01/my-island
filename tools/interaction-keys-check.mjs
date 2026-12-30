import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {ids} from '../src/world/land/terrain.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {fishMarketDoor} from '../src/world/fishing/market/fish-market.ts'
import {shops} from '../src/world/plaza/high-street.ts'
import {interior} from '../src/world/shops/shop-interiors.ts'
// Space talks and enters, F swings what is in the hand: the same on every island.
// Needs `npm run build` first.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={go(zone,x,z){tour.resume({zone,seed:0,x,z,yaw:0,route:2})},hold:tool=>hold(tool),swinging:()=>jobs.attack(clock.elapsedTime)>=0,
stand(x,z){players[active].root.position.set(x,0,z)}};
islandHud();`
assert.ok(src.includes('\nislandHud();'))
const {outputFiles}=await build({stdin:{contents:src.replace('\nislandHud();',()=>'\n'+hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:700}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
 await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const shows=(id,text)=>page.waitForFunction(([id,text])=>{const b=document.querySelector(id);return !b.hidden&&b.textContent.startsWith(text)},[id,text],{timeout:40000}).catch(async e=>{throw Error(id+' should show '+text+', shows '+await page.locator(id).textContent(),{cause:e})})
 const swing=async()=>{
  await page.keyboard.down('KeyF');await page.waitForFunction(()=>window.review.swinging(),undefined,{timeout:20000});await page.keyboard.up('KeyF')
  assert.equal(await page.locator('dialog[open]').count(),0,'F never talks')
  await page.waitForFunction(()=>!window.review.swinging(),undefined,{timeout:20000})
 }
 for(const zone of ids){
  const h=harbor(zone,0)
  await page.evaluate(([zone,x,z])=>{window.review.go(zone,x,z);window.review.hold('sword')},[zone,h.x+.4,h.start+1.77])
  await shows('#use','Space · 안내원');await shows('#quick','F · 휘두르기')
  await swing()
  await shows('#use','Space · 안내원');await page.keyboard.press('Space');await page.waitForSelector('#guideTalk[open]')
  assert.equal(await page.evaluate(()=>window.review.swinging()),false,'Space never swings')
  if(zone==='ice'||zone==='home')await page.screenshot({path:'.local-only/keys-talk-'+zone+'.png'})
  await page.click('#guideTalk button[aria-label=닫기]');await shows('#use','Space · 안내원')
  if(zone==='ice')await page.screenshot({path:'.local-only/keys-ice.png'})
  console.log('ok',zone)
 }
 await page.evaluate(({x,z})=>window.review.go('home',x,z),fishMarketDoor)
 await shows('#use','Space · 수산시장 · 쭌사장에게 말 걸기');await swing();await shows('#use','Space · 수산시장')
 await page.screenshot({path:'.local-only/keys-clerk.png'})
 await page.keyboard.press('Space');await page.waitForSelector('#earTalk[open]');await page.keyboard.press('ArrowRight');await page.click('#earTalk .away');console.log('ok clerk')
 await page.evaluate(({x,z})=>window.review.go('home',x,z),shops[0].door)
 await shows('#use','Space · '+shops[0].name);await page.screenshot({path:'.local-only/keys-door.png'});await page.keyboard.press('Space');await page.waitForSelector('#game.shop-open')
 const keeper=interior('cafe').stands.find(s=>s.id==='keeper')
 await page.evaluate(([x,z])=>window.review.stand(x,z),[keeper.x,keeper.z+keeper.d+.6])
 await shows('#use','Space · 모카에게 말 걸기');await page.keyboard.press('KeyF');await page.waitForTimeout(300);assert.equal(await page.locator('dialog[open]').count(),0)
 await page.keyboard.press('Space');await page.waitForSelector('#highStreet[open]');console.log('ok shop')
 assert.deepEqual(errors,[])
 console.log('interaction keys: all islands, clerk, shop door and keeper passed')
}finally{await browser.close();server.close()}
