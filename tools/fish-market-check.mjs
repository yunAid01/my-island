import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fish} from '../src/world/fishing.ts'
import {fishMarketDoor} from '../src/world/fish-market.ts'
import {barbecueSpot} from '../src/world/barbecue.ts'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);a.rotation.y=Math.PI;target.copy(a.position);reset()}}; renderer.setAnimationLoop(frame)`
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,key='kkuik.fishing.v1.yun',name=fish[0].name
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base)
  await page.evaluate(({key,name})=>localStorage.setItem(key,JSON.stringify({[name]:{count:2,total:7,best:38,donated:true}})),{key,name})
  await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  const place=({x,z})=>page.evaluate(({x,z})=>window.review.place(x,z),{x,z})
  const read=()=>page.evaluate(({key,name})=>JSON.parse(localStorage.getItem(key))[name],{key,name})
  const use=async(selector)=>{
   await page.locator('#use:visible').waitFor({timeout:30000})
   await page.click('#use');await page.locator(selector+'[open]').waitFor({timeout:30000})
  }
  await place(fishMarketDoor);await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('수산시장'))
  // Walk in, up to the counter, and ask the keeper.
  const market=async()=>{
   await page.locator('#use:visible').waitFor();await page.click('#use');await page.waitForSelector('#game[data-shop=market]')
   await page.keyboard.down('ArrowUp')
   try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('생선 팔기'))}finally{await page.keyboard.up('ArrowUp')}
   await use('#fishBook')
  }
  await page.screenshot({path:'.local-only/fish-market-'+width+'.png'})
  await market();assert.ok(await page.locator('#sellFish').isVisible())
  await page.screenshot({path:'.local-only/fish-market-cart-'+width+'.png'})
  await page.evaluate(()=>document.querySelector('#fishBook').close())
  await page.click('#shopExit');await place(barbecueSpot);await use('#barbecueMenu')
  assert.equal(await page.locator('#grillFishSelect').inputValue(),name)
  await page.screenshot({path:'.local-only/fish-grill-choice-'+width+'.png'})
  await page.click('#grillFish')
  await page.click('#barbecueMenu .close')
  assert.equal((await read()).count,2)
  await use('#barbecueMenu');await page.click('#grillFish')
  await page.waitForTimeout(400);await page.screenshot({path:'.local-only/fish-grill-'+width+'.png'})
  // The fish is only just right for a moment, so act in the page the instant it is.
  for(const label of ['뒤집기','먹기'])await page.waitForFunction(label=>{
   const b=document.querySelector('#grillAction')
   if(b?.getAttribute('aria-disabled')!=='false'||!b.textContent.includes(label))return false
   b.click();return true
  },label)
  await page.waitForFunction(()=>!document.querySelector('#barbecueMenu').open)
  assert.deepEqual(await read(),{count:1,total:7,best:38,donated:true})
  await page.waitForTimeout(3500)
  await place(fishMarketDoor);await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('수산시장'));await market()
  await page.locator('.sellBar button').first().click()
  await page.click('#sellFish')
  assert.deepEqual(await read(),{count:0,total:7,best:38,donated:true})
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' market cart, cancellation, fish grill and sale')
  await page.close()
 }
}finally{await browser?.close();server.close()}
