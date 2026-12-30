import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {plotCenters} from '../src/world/farming/fields.ts'
import {trees} from '../src/world/land/walk.ts'
import {span,harbor} from '../src/world/harbor/harbor.ts'

const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
// Test-only positioning and observability. The actual app, actions, rendering
// and local inventory are used; this bundle is never written to production.
const hook=`
 window.review={
  place(x,z,yaw){
   const a=players[active].root,y=walkingGround('home',0,x,z)
   if(y===null)throw Error('invalid fixture ground')
   a.position.set(x,y,z);a.rotation.y=yaw
   target.copy(a.position);reset()
  },
  pose(){
   const a=players[active].root,eye=walkLens.position
   return {x:a.position.x,z:a.position.z,yaw:a.rotation.y,camera:Math.atan2(eye.x-a.position.x,eye.z-a.position.z),working:studio.working(),fishing:angler.casting(),mix:frameCamera.workViewMix()}
  },
  axe(){studio.state().axe=true;studio.state().worms=5},
  room(){studio.state().furniture=[0,0];room.enter(players[active].root,0,0)}
 };
 renderer.setAnimationLoop(frame)`
const compiled=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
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
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const place=([x,z,yaw])=>page.evaluate(([x,z,yaw])=>window.review.place(x,z,yaw),[x,z,yaw])
 const pose=()=>page.evaluate(()=>window.review.pose())
 for(const [i,yaw] of [[0,0],[1,-Math.PI/2]]){
  const [x,z]=plotCenters[i],pos=[x-1.34*Math.sin(yaw),z-1.34*Math.cos(yaw),yaw]
  await place(pos)
  await page.click('#tools');await page.click('#studio [data-job=tab0]');await page.click('#studio [data-job=dig'+i+']')
  await page.waitForFunction(()=>window.review.pose().working)
  await page.waitForTimeout(1100)
  const p=await pose()
  assert.ok(Math.hypot(p.x-pos[0],p.z-pos[1])<.13,'work moved the nearby farmer')
  assert.ok(Math.cos(p.yaw-yaw)>.99,'wrong worker heading')
  assert.ok(Math.cos(p.camera-p.yaw)>.05,JSON.stringify(p))
  await page.screenshot({path:'.local-only/work-side-'+i+'.png'})
  await page.waitForFunction(()=>!window.review.pose().working,{},{timeout:15000})
 }
 await page.evaluate(()=>window.review.axe())
 const [tx,tz]=trees[0].map(v=>v*span)
 const tree=[tx+2.04,tz,-Math.PI/2]
 await place(tree)
 await page.click('#tools');await page.click('#studio [data-job=tab1]');await page.locator('#studio [data-job=away-chop]').click()
 await page.waitForFunction(()=>window.review.pose().working)
 const wood=await pose()
 assert.ok(Math.hypot(wood.x-tree[0],wood.z-tree[1])<.13)
 await page.waitForFunction(()=>!window.review.pose().working,{},{timeout:15000})
 const p=harbor('home',0),f=[p.x,p.end-1.34,Math.PI/2]
 await place(f)
 await page.click('#fish')
 await page.waitForFunction(()=>window.review.pose().fishing)
 const fishing=await pose()
 assert.ok(Math.cos(fishing.yaw-f[2])>.99)
 await page.screenshot({path:'.local-only/fishing-side.png'})
 await page.keyboard.press('Escape')
 await page.evaluate(()=>window.review.room())
 await page.waitForSelector('#openRoomDecor:visible')
 await page.click('#openRoomDecor');await page.locator('#roomDecor [data-part=furniture]').click()
 const item=page.locator('#roomDecor [data-piece="0"]')
 await item.click();assert.match(await item.innerText(),/1/)
 await item.click();assert.equal(await item.count(),0)
 assert.equal(await page.locator('#roomDecor [data-placed]').count(),2)
 await page.locator('#roomDecor [data-move=store]').click();assert.match(await item.innerText(),/1/)
 await page.screenshot({path:'.local-only/furniture-shelf.png'})
 await page.click('#cancelRoomDecor')
 assert.deepEqual(errors,[])
 console.log('PASS actual game browser: two nearby farming directions, tree side, pier cast heading, furniture inventory and stow')
}finally{await browser?.close();server.close()}
