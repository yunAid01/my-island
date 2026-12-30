import {build} from 'esbuild'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

// Janggi and chess between two separate browsers, a PC and a phone. The actual
// dialog, rules and public presence codec run; only the transport is local.
const {outputFiles}=await build({stdin:{contents:`
 import {fairTable} from './src/render/fair/fair-table.ts'
 import {readPose,publicPose} from './src/world/talk/pair.ts'
 window.sit=role=>{
  const table=fairTable(role);let peers=[]
  table.open()
  window.pose=()=>publicPose({role,table:table.packet(),zone:'travel',park:true,seed:0,x:5,y:0,z:4,yaw:0,action:'',age:0,wave:false})
  window.hear=list=>{peers=list.map(p=>readPose(p,role)).filter(Boolean)}
  const loop=()=>{table.tick(peers);requestAnimationFrame(loop)};loop()
 }`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const css=(await readFile('web/index.html','utf8')).match(/<style>[\s\S]*?<\/style>/)?.[0]??''
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const errors=[],began=Date.now();await mkdir('.local-only',{recursive:true})
try{
 const pages=await Promise.all([[1280,720],[390,844]].map(async([width,height],role)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:role===1,reducedMotion:'reduce'});page.setDefaultTimeout(20000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<!doctype html><html lang="ko"><meta charset="utf-8">'+css+'<body></body></html>')
  await page.addScriptTag({content:outputFiles[0].text});await page.evaluate(i=>window.sit(i),role)
  await page.click('#fairTable [data-strategy]');await page.waitForSelector('#strategyRoom[open]');return page
 }))
 let live=true
 const relay=(async()=>{while(live){const all=await Promise.all(pages.map(p=>p.evaluate(()=>window.pose())));await Promise.all(pages.map(p=>p.evaluate(l=>window.hear(l),all)));await new Promise(ok=>setTimeout(ok,60))}})().catch(e=>{if(live)errors.push(String(e))})
 const [host,guest]=pages,st=(p,k)=>p.locator('#strategyRoom [data-st="'+k+'"]'),say=p=>p.locator('#strategyRoom .tr-say')
 const turn=p=>say(p).filter({hasText:'내 차례'}).waitFor()
 // The same keys a player without a pointer would use.
 const walk=async(p,keys)=>{await p.locator('#strategyRoom .st-stage').focus();for(const k of keys)await p.keyboard.press(k)}
 for(const kind of ['chess','janggi']){
  await st(host,kind).click();await st(guest,kind).click();await st(host,'online').click();await st(guest,'online').click()
  await st(host,'side1').click();if(kind==='janggi')await st(host,'mine1').click()
  await st(host,'host').click();await st(guest,'join-0').click()
  await turn(host);await say(guest).filter({hasText:'윤꾸익 차례'}).waitFor()
  // King's pawn, or the soldier in the middle, one step forward by keyboard.
  await walk(host,kind==='chess'?['ArrowUp','ArrowUp','Enter','ArrowUp','ArrowUp','Enter']:['ArrowUp','ArrowUp','ArrowUp','Enter','ArrowUp','Enter'])
  if(kind==='chess')assert.match(await host.locator('#strategyRoom .tr-quietly').innerText(),/e4/)
  await turn(guest);assert.match(await say(guest).innerText(),kind==='chess'?/폰을 움직였어요/:/졸을 움직였어요/)
  await walk(guest,kind==='chess'?['ArrowUp','ArrowUp','Enter','ArrowUp','ArrowUp','Enter']:['ArrowUp','ArrowUp','ArrowUp','Enter','ArrowUp','Enter'])
  await turn(host)
  for(const [i,p] of pages.entries()){
   await p.waitForTimeout(400);await p.screenshot({path:'.local-only/strategy-'+kind+'-'+i+'.png'})
   assert.ok(await p.locator('#strategyRoom').evaluate(e=>[...e.querySelectorAll('.tr-room button,.tr-say')].filter(b=>b.offsetWidth).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1})),'controls stay on the screen')
  }
  await st(guest,'resign').click();await guest.locator('#strategyRoom .tr-leave').click()
  await say(host).filter({hasText:'내가 이겼어요'}).waitFor();await say(guest).filter({hasText:'윤꾸익 승리'}).waitFor()
  await st(host,'again').click();await st(guest,'again').click();await st(host,'cancel').waitFor({state:'detached'})
 }
 live=false;await relay;assert.deepEqual(errors,[])
 console.log('PASS janggi and chess between two devices, by keyboard and touch, '+Math.round((Date.now()-began)/1000)+' s')
}finally{await browser.close()}
