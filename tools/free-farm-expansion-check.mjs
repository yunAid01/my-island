import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const src=await readFile('src/main.ts','utf8')
let html=await readFile('web/index.html','utf8')
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){const art=await readFile('web/'+file,'utf8');html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)}
const hook=`
 window.review={
  ready(){
   const s=studio.state();s.seeds=[1,0,0,0];s.can=true;s.miles=250
   for(let z=-39;z<=45;z+=3)for(let x=-42;x<=42;x+=3){
    const y=walkingGround('home',0,x-1.34,z)
    if(y===null||scenery(x-1.34,z)||!canTill(s,'home',0,{x,z},scenery))continue
    const draft=structuredClone(s);draft.freePlots=[];const p={x,z};tendFree(draft,'home',0,p,'dig',0,0,scenery);if(!expandFree(draft,'home',0,p,'east',scenery)||freeExpansionPlan(draft,'home',0,p,'south',scenery)?.cells.length!==2)continue
    const a=players[active].root;a.position.set(x-1.34,y,z);a.rotation.y=Math.PI/2
    target.copy(a.position);reset();hold('shovel');return {x,z}
   }
   throw Error('No fixture plot')
  },
  state(){return {plots:studio.state().freePlots??[],legacy:studio.state().plots,stock:studio.state().stock,miles:studio.state().miles,working:studio.working(),view:scene.getObjectByName('private-free-farms')?.children.filter(c=>c.visible).length}},
  grow(){studio.state().freePlots[0].watered=Date.now()-46000}
 };
 renderer.setAnimationLoop(frame)`
assert(src.includes('renderer.setAnimationLoop(frame)'))
const compiled=await build({stdin:{contents:"import {canTill,tendFree,expandFree,freeExpansionPlan} from './world/free-farm.ts';\n"+src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const bundle=compiled.outputFiles[0].text
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):bundle)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const read=()=>page.evaluate(()=>window.review.state())
 const expected=await page.evaluate(()=>window.review.ready())
 const legacy=(await read()).legacy
 const done=()=>page.waitForFunction(()=>!window.review.state().working,{},{timeout:20000})
 await page.locator('#quick').filter({hasText:'새 밭 일구기'}).click()
 await page.waitForFunction(()=>window.review.state().plots.length===1&&window.review.state().view===1)
 await done()
 assert.deepEqual({x:(await read()).plots[0].x,z:(await read()).plots[0].z},expected)
 const open=()=>page.locator('#quick').filter({hasText:'내 밭 돌보기'}).click()
 await open();await page.locator('[data-job=freeplant]').click();await done()
 assert.equal((await read()).plots[0].crop,0)
 const crop=structuredClone((await read()).plots[0])
 await open();await page.locator('[data-job=freeexpand-east]').click();await done()
 await page.waitForFunction(()=>window.review.state().plots.length===2&&window.review.state().view===2)
 assert.equal((await read()).miles,235);assert.deepEqual((await read()).plots[0],crop)
 await page.screenshot({path:'.local-only/free-farm-expanded-desktop.png'})
 await page.setViewportSize({width:390,height:844});await open()
 await page.screenshot({path:'.local-only/free-farm-expansion-menu-mobile.png'})
 await page.locator('[data-job=freeexpand-south]').tap();await done()
 await page.waitForFunction(()=>window.review.state().plots.length===4&&window.review.state().view===4)
 assert.equal((await read()).miles,205);assert.deepEqual((await read()).plots[0],crop)
 assert.deepEqual((await read()).legacy,legacy)
 await page.screenshot({path:'.local-only/free-farm-expanded-mobile.png'})
 assert.deepEqual(errors,[])
 console.log('PASS actual guest game desktop and touch: original crop retained, contiguous 1 → 2 → 4 plot expansion, exact mileage')
}finally{await browser?.close();server.close()}
