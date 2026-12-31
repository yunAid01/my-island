import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
// Disposable single-device guest only. Serve the actual built game, never visit production.
const out='.local-only/fishing-pattern-review';await mkdir(out,{recursive:true})
const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choice=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choice?'application/json':'text/plain')
  res.end(choice?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.locator('#pass').fill('local-fishing-review')
  await page.locator('#login button[type=submit]').click()
  await page.locator('#mode').selectOption('-1')
  await page.locator('#login button[type=submit]').click()
  await page.waitForSelector('#game:visible',{timeout:120000})
  // Catalogue UI must show the 482 canonical species and the 66/13 home filter counts.
  await page.click('#satchel');await page.getByRole('button',{name:/도감 ·/}).click()
  assert.equal(await page.locator('#fishBook article').count(),482)
  await page.fill('#fishSearch','102')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),1)
  await page.fill('#fishSearch','')
  await page.selectOption('#fishFilter','home')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),66)
  await page.selectOption('#fishPeriod','rare')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),13)
  await page.keyboard.press('Escape')
  const stock=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'))
  const caught=async()=>Number((await stock()).caught??0)
  const idle=()=>page.waitForFunction(()=>!document.querySelector('#game').classList.contains('fishing'))
  const cast=async()=>{await page.click('#fish');await page.waitForSelector('#game.fishing')}
  const bite=async()=>{await page.waitForSelector('#fish.bite',{timeout:18000});await page.keyboard.press('Space');await page.waitForSelector('.fishing-rhythm:visible')}
  await page.click('#fish')
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기',undefined,{timeout:120000})
  await page.click('#fish');await page.waitForSelector('#baitShop[open]')
  assert.equal(await page.locator('#game.fishing').count(),0)
  await page.click('#baitShop [data-bait="5"]');assert.equal((await stock()).worms,5)
  if(width===1280&&!process.argv.includes('--quick')){
   await page.click('#baitShop [data-special-bait="1"]');await page.click('#baitShop [data-select-bait="1"]')
   await page.click('#baitShop [data-close]');await cast();assert.equal((await stock()).bait.stock[0],0);assert.equal((await stock()).worms,5)
   await page.keyboard.press('Escape');await idle();assert.equal((await stock()).bait.stock[0],0);assert.equal(await caught(),0)
   await page.click('#fish');await page.waitForSelector('#baitShop[open]');assert.equal(await page.locator('#game.fishing').count(),0);assert.equal((await stock()).worms,5)
   await page.click('#baitShop [data-select-bait="0"]');await page.click('#baitShop [data-close]')
   await cast();await page.keyboard.press('Space');assert.equal((await stock()).worms,4);await idle();assert.equal(await caught(),0)
   await cast();assert.equal((await stock()).worms,3);await bite()
   const patternState=await page.evaluate(async()=>{
    const states=new Set();let warned=false,dived=false,recovered=false;const start=performance.now()
    await new Promise((resolve,reject)=>{
     function frame(){
      const p=document.querySelector('.fishing-rhythm'),f=document.querySelector('.rhythm-fish')
      if(p.hidden){resolve();return}
      if(performance.now()-start>35000){reject(Error('challenge failed to time out'));return}
      if(f.dataset.phase==='warning')warned=warned||getComputedStyle(f.querySelector('.rhythm-exclamation')).display!=='none'
      if(f.dataset.phase==='react'){states.add(f.dataset.pattern);if(f.dataset.submerged==='true')dived=true}
      if(f.dataset.phase==='recovery')recovered=true
      requestAnimationFrame(frame)
     }
     frame()
    })
    return {states:[...states],warned,dived,recovered}
   })
   assert.deepEqual(patternState.states.sort(),['burst','dive','reverse','stop']);assert.ok(patternState.warned&&patternState.dived&&patternState.recovered)
   await idle();assert.equal((await stock()).worms,3);assert.equal(await caught(),0)
  }else await page.click('#baitShop [data-close]')
  const before=Number((await stock()).worms),beforeCaught=await caught()
  await cast();assert.equal((await stock()).worms,before-1);await bite()
  const rect=await page.locator('.fishing-rhythm').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width);assert.ok(rect.y+rect.height<=height)
  const rows=await Promise.all(['.rhythm-top','.rhythm-target.lit','.rhythm-hit'].map(s=>page.locator(s).first().boundingBox()))
  for(let i=0;i<rows.length;i++){
   const r=rows[i];assert.ok(r.x>=rect.x&&r.x+r.width<=rect.x+rect.width)
   assert.ok(r.y>=rect.y&&r.y+r.height<=rect.y+rect.height)
   if(i)assert.ok(rows[i-1].y+rows[i-1].height<=r.y+1,'gauge, timing lane and button must not overlap')
  }
  await page.screenshot({path:`${out}/course-${width}.png`})
  await page.waitForSelector('.rhythm-fish[data-phase="warning"]',{timeout:6000})
  await page.screenshot({path:`${out}/warning-${width}.png`})
  // One genuine Playwright user input before the frame-timed repetition below.
  // The remaining hits use the DOM's same button to avoid test-driver IPC latency.
  // The button never moves, so find it first: the round trip would eat the hit window.
  const hitRect=await page.locator('.rhythm-hit').boundingBox()
  // Smaller spots pass faster than this software renderer sometimes answers, and
  // a player has three lives too: one of two honest presses has to land.
  let hpBefore=0,hpAfter=0,presses=0
  do{
   hpBefore=Number((await page.locator('.rhythm-count').textContent()).split('/')[0])
   await page.waitForSelector('.rhythm-target.ready',{timeout:7000})
   if(width===1280)await page.keyboard.press('Space')
   else await page.touchscreen.tap(hitRect.x+hitRect.width/2,hitRect.y+hitRect.height/2)
   hpAfter=Number((await page.locator('.rhythm-count').textContent()).split('/')[0])
  }while(++presses<2&&hpAfter===hpBefore)
  assert.ok(hpAfter<hpBefore,'a real keyboard/touch input must hit')
  const result=await page.evaluate(async()=>{
   let hits=0,hadGold=false;const start=performance.now()
   await new Promise((resolve,reject)=>{
    function frame(){
     const panel=document.querySelector('.fishing-rhythm')
     if(panel.hidden){resolve();return}
     if(performance.now()-start>35000){reject(Error('challenge remained open'));return}
     const ready=document.querySelector('.rhythm-target.ready')
     if(ready){hadGold=hadGold||ready.classList.contains('gold');document.querySelector('.rhythm-hit').click();hits++}
     requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
   });return {hits,hadGold}
  })
  assert.ok(result.hits>=1);assert.equal(await page.locator('.fishing-rhythm').isVisible(),false)
  assert.match(await page.locator('#hookHint').textContent(),/cm/);assert.equal(await caught(),beforeCaught+1)
  // Further input during the existing catch-animation lock must not buy/cast/award again.
  await page.keyboard.press('Space');assert.equal(await caught(),beforeCaught+1);assert.equal((await stock()).worms,before-1)
  await idle();await cast();await bite();await page.click('.rhythm-cancel');await idle()
  assert.equal((await stock()).worms,before-2);assert.equal(await caught(),beforeCaught+1)
  assert.deepEqual(errors,[])
  console.log('PASS guest fishing pattern, selected bait & reward',width,height,{...result,actualInput:width===1280?'keyboard':'touch',hpBefore,hpAfter,presses})
  await page.close()
 }
}finally{await browser?.close();server.close()}
