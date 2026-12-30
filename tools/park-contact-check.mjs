import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {themePark} from './src/render/theme-park/theme-park.ts'
 import {selectGuestStorage} from './src/render/online/island-storage.ts'
 import {passInPage} from './tools/travel-pass.mjs'
 import {settlement} from './src/world/land/settlement.ts'
 import {parkClear,parkGoal,readPark} from './src/world/park/theme-park.ts'
 selectGuestStorage(0)
 let clock=1e8,scene,camera
 const none=()=>{},inventory=settlement(null)
 const park=themePark({online:false,seat:()=>0,now:()=>clock,wearing:()=>0,avatar:none,inventory:()=>inventory,
  reset:none,begin:none,leave:none,save:none,locked:()=>false,openBait:none,openBoard:none})
 const renderer={render(s,c){scene=s;camera=c}},root=document.querySelector('#funfair')
 park.enter();root.querySelector('.act').click()
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.setSize(innerWidth,innerHeight)
 function step(dt=.05){clock+=dt*1000;park.frame(renderer,dt,[])}
 step();passInPage(step)
 window.advance=(n,dt)=>{for(let i=0;i<n;i++)step(dt);return park.point().position.toArray()}
 window.pos=()=>park.point().position.toArray()
 window.goUntilDialog=(id)=>{
  root.querySelector('[data-park-go="'+id+'"]').click()
  let frames=0;while(!document.querySelector('#parkCard[open]')&&frames++<1000)step()
  if(frames>=1000)throw Error('did not arrive '+id)
  return {frames,p:park.point().position.toArray()}
 }
 window.photo=()=>{gl.render(scene,camera);return gl.domElement.toDataURL('image/png').split(',')[1]}
 window.untilDialog=()=>{
  let frames=0;while(!document.querySelector('#parkCard[open]')&&frames++<1000)step()
  if(frames>=1000)throw Error('did not reach card')
  return park.point().position.toArray()
 }
 window.crossGate=()=>{
  root.querySelector('[data-park-go="18"]').click()
  let frames=0,bridge,px=0
  while(!document.querySelector('#parkCard[open]')&&frames++<1000){
   const a=park.point().position.clone();step();const p=park.point().position
   px=Math.max(px,Math.abs(a.x-p.x))
   if(!bridge&&p.x>=64.28){gl.render(scene,camera);bridge={p:p.toArray(),capture:gl.domElement.toDataURL('image/png').split(',')[1]}}
  }
  if(frames>=1000||!bridge)throw Error('gate unreachable')
  return {bridge,p:park.point().position.toArray(),frames,px}
 }
`,loader:'ts',resolveDir:process.cwd()},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  try{
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|GL_INVALID/i.test(m.text()))errors.push(m.text())})
   await page.setContent('<body></body>');await page.addScriptTag({content:outputFiles[0].text})
   const arrival=await page.evaluate(()=>window.goUntilDialog(0))
   assert.ok(Math.hypot(arrival.p[0]+12,arrival.p[2]+.5)<.03)
   await page.locator('#parkCard [data-park-close]').click()
   // The closing card drops held keys on its own event; start after it.
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>setTimeout(done))))
   // Walk into empty plot using the actual keyboard/joystick input with
   // long 250ms frames; stop against the actual round planter, not its plot.
   let stopped
   if(width===1280){
    await page.keyboard.down('w');stopped=await page.evaluate(()=>window.advance(7,.25));await page.keyboard.up('w')
   }else{
    const stick=await page.locator('#funfair .stick').boundingBox()
    await page.mouse.move(stick.x+stick.width/2,stick.y+stick.height/2);await page.mouse.down()
    await page.mouse.move(stick.x+stick.width/2,stick.y+4)
    stopped=await page.evaluate(()=>window.advance(7,.25));await page.mouse.up()
   }
   assert.ok(stopped[2]<-2.7&&stopped[2]>-3.35,JSON.stringify(stopped))
   assert.ok(Math.abs(stopped[0]+12)<.04)
   await writeFile('.local-only/park-contact-pot-'+width+'.png',Buffer.from(await page.evaluate(()=>window.photo()),'base64'))
   // Clicking build from inside cannot construct a solid ride around the
   // visitor: walk back out to the approach first and re-open the dialog.
   await page.locator('#funfair .act').click();await page.locator('#parkCard [data-build=wheel]').click()
   assert.equal(await page.locator('#funfair').getAttribute('data-mode'),'walk')
   const returned=await page.evaluate(()=>window.untilDialog())
   assert.ok(Math.hypot(returned[0]+12,returned[2]+.5)<.03)
   await page.locator('#parkCard [data-park-close]').click()
   const crossed=await page.evaluate(()=>window.crossGate())
   assert.ok(crossed.bridge.p[0]>=64.28&&Math.abs(crossed.bridge.p[2])<3)
   assert.ok(Math.hypot(crossed.p[0]-103,crossed.p[2]+5)<.03)
   await writeFile('.local-only/park-contact-gate-'+width+'.png',Buffer.from(crossed.bridge.capture,'base64'))
   delete crossed.bridge.capture
   await page.locator('#parkCard [data-park-close]').click()
   const menu=page.locator('[data-park-menu]')
   await menu.click()
   assert.equal(await menu.getAttribute('aria-expanded'),'false')
   await menu.click()
   assert.equal(await menu.getAttribute('aria-expanded'),'true')
   const zoo=await page.evaluate(()=>window.goUntilDialog(16))
   assert.ok(Math.hypot(zoo.p[0]+49.3,zoo.p[2]-4.8)<.05,JSON.stringify(zoo))
   assert.match(await page.locator('#parkCard').innerText(),/꾸버 동물원/)
   await writeFile('.local-only/park-zoo-'+width+'.png',Buffer.from(await page.evaluate(()=>window.photo()),'base64'))
   await page.locator('#parkCard [data-park-close]').click()
   const flowers=await page.evaluate(()=>window.goUntilDialog(17))
   assert.ok(Math.hypot(flowers.p[0]-56.3,flowers.p[2]-8.8)<.05,JSON.stringify(flowers))
   assert.match(await page.locator('#parkCard').innerText(),/꽃 축제/)
   await writeFile('.local-only/park-flowers-'+width+'.png',Buffer.from(await page.evaluate(()=>window.photo()),'base64'))
   console.log(width,JSON.stringify({zoo,flowers}))
   assert.deepEqual(errors,[])
   console.log(width,JSON.stringify({arrival,stopped,returned,crossed}))
  }finally{await page.close()}
 }
}finally{await browser.close()}