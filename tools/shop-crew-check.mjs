import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {shops} from '../src/world/high-street.ts'
import {tailorSpot} from '../src/world/tailor-shop.ts'
import {garageSpot} from '../src/world/village-garage.ts'
import {harbor} from '../src/world/harbor.ts'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z,yaw){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()}}; renderer.setAnimationLoop(frame)`
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port,p=harbor('home',0)
const visits=[
 [shops[0].door,'#highStreet','짱구','별콩 커피'],
 [shops[1].door,'#highStreet','철수','나뭇결 가구점'],
 [tailorSpot,'#tailorMenu','유리','바늘꽃 옷집'],
 [{x:p.x,z:p.start+13.3},'#baitShop','맹구','섬 매점'],
 [garageSpot,'#garage','훈이','차고']
]
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  for(const [i,[spot,selector,name,label]] of visits.entries()){
   await page.evaluate(({x,z})=>window.review.place(x,z,Math.PI),spot)
   await page.waitForFunction(label=>document.querySelector('#use')?.textContent.includes(label)&&!document.querySelector('#use').hidden,label,{timeout:30000})
   await page.screenshot({path:'.local-only/keeper-'+i+'-'+width+'.png'})
   await page.click('#use')
   if(i===1){
    await page.waitForSelector('#game[data-retail="furniture-store"]')
    await page.keyboard.down('ArrowUp')
    try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('철수'),undefined,{timeout:30000})}finally{await page.keyboard.up('ArrowUp')}
    await page.click('#use')
   }
   const dialog=page.locator(selector+'[open]')
   await dialog.waitFor({timeout:30000})
   assert.ok((await dialog.innerText()).includes(name+' 점장'))
   await page.screenshot({path:'.local-only/dialog-'+i+'-'+width+'.png'})
   await page.evaluate(sel=>document.querySelector(sel).close(),selector)
   if(i===1)await page.click('#fishingStoreExit')
   await page.waitForTimeout(200)
  }
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' all five shops and unique keeper greetings')
  await page.close()
 }
}finally{await browser?.close();server.close()}
