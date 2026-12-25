import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {shops} from '../src/world/high-street.ts'
import {settlement} from '../src/world/settlement.ts'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},metrics(){return {...renderer.info.render}},stock(){return {miles:studio.state().miles,furniture:studio.state().furniture}}};renderer.setAnimationLoop(frame)`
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
const base='http://127.0.0.1:'+server.address().port,phase=process.argv[2]??'after'
await mkdir('.local-only',{recursive:true})
let browser
let sharedRecommendations
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base)
  await page.evaluate(home=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(home)),{...settlement(null),miles:1000})
  await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  for(let i=0;i<2;i++){
   const shop=shops[i]
   await page.evaluate(({x,z})=>window.review.place(x,z,Math.PI),shop.door)
   await page.waitForFunction(label=>document.querySelector('#use')?.textContent.includes(label)&&!document.querySelector('#use').hidden,shop.name,{timeout:30000})
   await page.waitForTimeout(1200)
   const m=await page.evaluate(()=>window.review.metrics())
   await page.screenshot({path:'.local-only/retail-'+phase+'-'+i+'-'+width+'.png'})
   console.log(JSON.stringify({phase,width,shop:shop.id,calls:m.calls,triangles:m.triangles}))
   await page.click('#use')
   if(i){
    await page.waitForSelector('#game[data-retail="furniture-store"]')
    await page.keyboard.down('ArrowUp')
    try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('철수'),undefined,{timeout:30000})}finally{await page.keyboard.up('ArrowUp')}
    await page.click('#use')
   }
   const dialog=page.locator('#highStreet[open]')
   await dialog.waitFor()
   await page.screenshot({path:'.local-only/retail-dialog-'+phase+'-'+i+'-'+width+'.png'})
   const prev=await page.evaluate(()=>window.review.stock())
   if(!i){await dialog.locator('.shelves button').first().click();await dialog.waitFor({state:'hidden'});assert.equal((await page.evaluate(()=>window.review.stock())).miles,prev.miles-5);await page.waitForTimeout(3500)}
   else{
    const recommended=dialog.locator('[data-recommended]')
    const picks=await recommended.evaluateAll(list=>list.map(el=>({id:el.dataset.recommended,label:el.textContent})))
    assert.equal(picks.length,6)
    if(sharedRecommendations)assert.deepEqual(picks,sharedRecommendations)
    else sharedRecommendations=picks
    await recommended.first().click()
    assert.equal(await dialog.locator('select').inputValue(),picks[0].id)
    assert.deepEqual(await page.evaluate(()=>window.review.stock()),prev)
    await dialog.locator('select').selectOption('1')
    await dialog.locator('.buy').evaluate(button=>{button.click();button.click();document.querySelector('#highStreet .buy').click()})
    const result=await page.evaluate(()=>window.review.stock())
    assert.equal(result.miles,prev.miles-65);assert.equal(result.furniture.filter(n=>n===1).length,(prev.furniture??[]).filter(n=>n===1).length+1)
    await page.evaluate(()=>document.querySelector('#highStreet').close())
    await page.click('#fishingStoreExit')
    await page.reload()
    await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
    assert.deepEqual(await page.evaluate(()=>window.review.stock()),result)
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' cafe purchase and furniture selection/purchase')
  await page.close()
 }
}finally{await browser?.close();server.close()}
