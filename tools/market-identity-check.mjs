import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pinMenu} from './pinned-menu.mjs'
import {fishMarketDoor} from '../src/world/fishing/market/fish-market.ts'
import {produceDoor,orchardDoor} from '../src/world/farming/produce-market.ts'
import {flowerDoor} from '../src/world/shops/flower-shop.ts'
import {fish} from '../src/world/fishing/catalog/fishing.ts'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);a.rotation.y=Math.PI;target.copy(a.position);reset()},home:()=>studio.state()}; renderer.setAnimationLoop(frame)`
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
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  if(process.argv[2]&&width!==Number(process.argv[2]))continue
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.evaluate(name=>{
   localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000,fruit:[0,4,2,1,3,1,1,2]}))
   localStorage.setItem('kkuik.fishing.v1.yun',JSON.stringify({[name]:{count:2,total:7,best:38,donated:true}}))
  },fish[0].name)
  await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  const place=({x,z})=>page.evaluate(({x,z})=>window.review.place(x,z),{x,z})
  const use=async(label)=>{await page.waitForFunction(label=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes(label),label,{timeout:45000});await page.click('#use')}
  const shot=tag=>page.screenshot({path:'.local-only/market-'+tag+'-'+width+'.png'})
  const home=()=>page.evaluate(()=>window.review.home())
  await place(fishMarketDoor);await use('수산시장');await page.getByRole('button',{name:'생선 팔래',exact:true}).click();await page.waitForSelector('#fishBook[open]')
  assert.equal(await page.locator('#game.shop-open').count(),0);assert.equal(await page.locator('#fishBook nav button').count(),1)
  await shot('fish')
  await page.locator('.sellBar button').first().click();await page.click('#sellFish')
  await page.locator('#closeBag').click()
  for(const [door,label,buy,offer] of [[produceDoor,'농산물 시장','작물·씨앗 볼래','crop-buy-0'],[orchardDoor,'과수원 시장','과일 사고팔기','fruit-0']]){
   await place(door);await use(label);await page.getByRole('button',{name:buy,exact:true}).click()
   await page.waitForSelector('#marketMenu[open]');await shot(offer)
   const prev=await home()
   await page.locator('#marketMenu [data-offer="'+offer+'"]').click()
   const next=await home();assert.ok(next.miles<prev.miles)
   if(offer.startsWith('fruit'))assert.equal(next.fruit[0],(prev.fruit?.[0]??0)+1)
   else assert.equal(next.stock[0],prev.stock[0]+1)
   if(offer.startsWith('fruit')){
    await page.locator('#marketMenu [data-offer="fruit-0"]').click()
    await page.locator('#marketMenu [data-offer="fruit-sell-0-all"]').scrollIntoViewIfNeeded();await shot('fruit-sell')
    await page.locator('#marketMenu [data-offer="fruit-sell-0-all"]').click()
    const sold=await home();assert.equal(sold.fruit[0],0);assert.equal(sold.miles,prev.miles)
    assert.equal(await page.locator('#marketMenu [data-offer="fruit-sell-0"]').isDisabled(),true)
   }
   await page.locator('#marketMenu button[aria-label="시장 닫기"]').click()
  }
  // The mile shop in the tools panel sells the same bag.
  await page.keyboard.press('KeyT');await page.waitForSelector('#studio[open]');await page.locator('#studio [data-job=tab3]').click()
  const bag=await home();await page.locator('#studio [data-job=orchard-sellall]').scrollIntoViewIfNeeded();await shot('fruit-mile-shop')
  await page.locator('#studio [data-job=orchard-sell1]').click();assert.equal((await home()).miles,bag.miles+30)
  await page.locator('#studio [data-job=orchard-sellall]').click()
  const empty=await home();assert.ok(empty.fruit.every(n=>n===0));assert.equal(empty.miles,bag.miles+4*30+2*40+40+3*50+30+30+2*40)
  await page.keyboard.press('Escape')
  await place(flowerDoor);await use('송이송이 꽃집');await page.waitForSelector('#game[data-shop=flowers]')
  await shot('florist-room')
  await page.keyboard.down('ArrowUp')
  try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('송이에게 말 걸기'),undefined,{timeout:30000})}finally{await page.keyboard.up('ArrowUp')}
  await page.click('#use');await page.waitForSelector('#marketMenu[open]');await shot('flowers')
  const prev=await home();await page.locator('#marketMenu [data-offer=flower-tulipbed]').click()
  const next=await home();assert.equal(next.miles,prev.miles-45);assert.ok(next.decor.some(x=>x.length===1&&x[0]==='tulipbed'))
  await page.locator('#marketMenu button[aria-label="시장 닫기"]').click();await page.click('#shopExit')
  assert.equal(await page.locator('#game.shop-open').count(),0);assert.deepEqual(errors,[])
  console.log('PASS '+width+' seafood sale outside, crop and fruit purchases, florist keeper and flower ownership')
  await page.close()
 }
}finally{await browser?.close();server.close()}
