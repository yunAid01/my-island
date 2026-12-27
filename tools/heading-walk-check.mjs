import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.headingQA={
 place(){const a=players[active].root
  for(let z=-55;z<=55;z+=5)for(let x=-55;x<=55;x+=5){
   if(Math.hypot(x,z)<15||Math.hypot(x,z)>60)continue
   const y=walkingGround('home',0,x,z)
   if(y===null||Math.abs(y)>.3)continue
   let clear=true
   for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++)if(scenery(x+u,z+v)||walkingGround('home',0,x+u,z+v)===null)clear=false
   if(!clear)continue
   a.position.set(x,y,z);a.rotation.y=Math.PI;target.copy(a.position);reset();orbit.reset();return
  }throw Error('no clearing')
 },
 pose(){const a=players[active].root,d=walkLens.getWorldDirection(new T.Vector3());return {x:a.position.x,z:a.position.z,yaw:a.rotation.y,view:Math.atan2(-d.x,-d.z)}}};
 renderer.setAnimationLoop(frame)`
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
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width===390}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForFunction(()=>!!window.headingQA,{},{timeout:120000})
  await page.evaluate(()=>window.headingQA.place())
  const pose=()=>page.evaluate(()=>window.headingQA.pose())
  const wait=async(fn,a)=>page.waitForFunction(fn,a,{timeout:60000})
  const settled=async()=>wait(()=>{const {yaw,view}=window.headingQA.pose();return Math.abs(Math.atan2(Math.sin(view-yaw-Math.PI),Math.cos(view-yaw-Math.PI)))<.09})
  const face=async()=>{await wait(()=>{const {yaw,view}=window.headingQA.pose();return Math.abs(Math.atan2(Math.sin(view-yaw),Math.cos(view-yaw)))<1.05});await page.waitForTimeout(850);const p=await pose();assert.ok(Math.abs(delta(p.view,p.yaw))<1.06)}
  await page.waitForTimeout(500)
  if(width===1280){
   let a=await pose()
   for(const [key,sign] of [['ArrowLeft',1],['ArrowRight',-1]]){
    await page.keyboard.down(key)
    await wait(({yaw,sign})=>sign*Math.atan2(Math.sin(window.headingQA.pose().yaw-yaw),Math.cos(window.headingQA.pose().yaw-yaw))>.5,{yaw:a.yaw,sign})
    await page.keyboard.up(key);await settled()
    const b=await pose();assert.ok(distance(a,b)<.06,JSON.stringify({key,a,b}));a=b
   }
   await page.keyboard.down('ArrowDown')
   await wait(yaw=>Math.abs(Math.atan2(Math.sin(window.headingQA.pose().yaw-yaw),Math.cos(window.headingQA.pose().yaw-yaw)))>3.08,a.yaw)
   await settled()
   const reversed=await pose()
   await page.waitForTimeout(500);const held=await pose();await page.keyboard.up('ArrowDown')
   assert.ok(distance(a,held)<.06&&Math.abs(delta(held.yaw,reversed.yaw))<.05)
   a=held
   await page.keyboard.down('ArrowUp')
   await wait(a=>Math.hypot(window.headingQA.pose().x-a.x,window.headingQA.pose().z-a.z)>.8,a)
   await page.keyboard.up('ArrowUp');await settled()
   let b=await pose()
   assert.ok((b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw)>.7)
   a=b;await page.keyboard.down('ArrowUp');await page.keyboard.down('ArrowRight')
   await wait(a=>Math.hypot(window.headingQA.pose().x-a.x,window.headingQA.pose().z-a.z)>.7&&Math.abs(Math.atan2(Math.sin(window.headingQA.pose().yaw-a.yaw),Math.cos(window.headingQA.pose().yaw-a.yaw)))>.4,a)
   await page.keyboard.up('ArrowRight');await page.keyboard.up('ArrowUp');await settled()
   b=await pose()
   assert.ok(distance(a,b)>.7&&delta(b.yaw,a.yaw)<-.4)
   await page.screenshot({path:'.local-only/heading-walk-rear.png'})
   await face();const idle=await pose();assert.ok(distance(b,idle)<.08)
   await page.screenshot({path:'.local-only/heading-walk-face.png'})
   await page.keyboard.down('ArrowUp');await settled();await page.keyboard.up('ArrowUp')
   assert.ok(distance(idle,await pose())>.2)
   console.log('PASS PC: left/right in place, down U-turn once, forward, curved forward, rear then idle face and walk again')
  }else{
   const a=await pose(),pad=await page.locator('#pad').boundingBox(),cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pad.x+pad.width*.93,y:pad.y+pad.height/2,id:0}]})
   await wait(a=>Math.hypot(window.headingQA.pose().x-a.x,window.headingQA.pose().z-a.z)>.7,a)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   const b=await pose(),right=(b.x-a.x)*Math.cos(a.view)-(b.z-a.z)*Math.sin(a.view)
   assert.ok(right>.5,JSON.stringify({a,b,right}))
   await face();assert.ok(distance(b,await pose())<.12)
   console.log('PASS mobile: existing screen-relative touch joystick, idle face')
  }
  await page.screenshot({path:'.local-only/heading-walk-'+width+'.png'});assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser?.close();server.close()}
