// The far islands draw small parts together while somebody walks there. At every
// named place that picture has to match the one drawn part by part.
// Use: npm run build && node tools/islands-draw-check.mjs dankook [width]
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import {pickLine,needsLine} from './travel-pass.mjs'
import game from '../api/game.js'
import islands from '../api/islands.js'
const id=process.argv[2]??'dankook',width=Number(process.argv[3]??390),dir='.local-only/islands-draw';await mkdir(dir,{recursive:true})
needsLine(id)
process.env.ISLAND_PASS='local-check-password'
const page0=await readFile('dist/index.html')
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');res.status=n=>{res.statusCode=n;return res};req.query=Object.fromEntries(url.searchParams)
 if(url.pathname==='/api/islands')return islands(req,res)
 if(url.pathname==='/api/game'){req.body='';for await(const c of req)req.body+=c;return game(req,res)}
 if(url.pathname==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(page0)
 res.status(404).end()
}).listen(0)
await new Promise(ok=>server.once('listening',ok))
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
// Both pictures in one breath, so that nothing moves in between.
const compare=()=>{
 const {renderer,scene,picture}=window.campus||window.park||window.city,gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const read=()=>{const a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
 const calls=draw=>{const was=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();draw();renderer.info.autoReset=was;return renderer.info.render.calls}
 const after=calls(()=>picture.draw()),a=read(),shotA=renderer.domElement.toDataURL()
 // The same passes, with every part on its own.
 const parts=[];scene.traverse(o=>{if(o.isMesh&&!Object.hasOwn(o,'onAfterShadow')){o.onAfterShadow=()=>{};parts.push(o)}})
 const before=calls(()=>picture.draw()),b=read(),shotB=renderer.domElement.toDataURL()
 for(const o of parts)delete o.onAfterShadow
 let off=0;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>12)off++
 return {before,after,share:off/(w*h),shots:[shotA,shotB]}
}
try{
 const phone=width<600,page=await browser.newPage({viewport:{width,height:phone?844:720},hasTouch:phone,isMobile:phone}),errors=[],bad=[];page.setDefaultTimeout(90000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://localhost:'+server.address().port)
 await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible');await page.keyboard.press('KeyM');await page.click('#isleMap [data-walk=station]')
 await page.waitForSelector('#use:has-text("꾸버랜드행 기차 타기")');await page.click('#use');await page.waitForSelector('#stationChoice[open]')
 await pickLine(page,id);await page.click('[data-trip-skip]');await page.waitForSelector('#islandTrip .wait',{state:'hidden'})
 const isle=page.frames().find(f=>f!==page.mainFrame());await page.waitForTimeout(1500);await isle.click('#explore .skip')
 const names=await isle.evaluate(()=>(window.campus||window.park||window.city).places)
 for(const name of [undefined,...names.slice(0,Number(process.env.PLACES??5))]){
  if(name)await isle.evaluate(n=>{const w=window.campus||window.park||window.city;w.go(n);w.mode(true)},name)
  // Twenty frames until a surface gets its pool, and some more to fill it.
  // Nobody has to see those, so they are counted but not painted.
  await isle.evaluate(()=>new Promise(ok=>{const {renderer}=window.campus||window.park||window.city,render=renderer.render;renderer.render=()=>{};let n=0;const next=()=>{if(++n<60)requestAnimationFrame(next);else{renderer.render=render;ok()}};next()}))
  const {shots,...r}=await isle.evaluate(compare);console.log(name??'walker',JSON.stringify(r))
  for(const [i,s] of shots.entries())await writeFile(`${dir}/${id}-${name??'walker'}-${i?'alone':'together'}.png`,Buffer.from(s.split(',')[1],'base64'))
  if(r.share>.003)bad.push(name??'walker')
 }
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[],'the pictures match');console.log('PASS '+id+' '+width)
}finally{await browser.close();server.close()}
