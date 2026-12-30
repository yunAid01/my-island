import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {join} from 'node:path'

// Exercise the actual dialog, rules and public presence codec in isolated tabs.
// A local relay replaces transport, and a test clock advances bot and turn delays.
export async function checkFair(browser,output='.'){
 const {outputFiles}=await build({stdin:{contents:`
  import {fairTable} from './src/render/fair/fair-table.ts'
  import {readPose,publicPose} from './src/world/talk/pair.ts'
  window.sit=role=>{
   let clock=Date.now()
   Date.now=()=>clock
   Math.random=()=>.999
   const table=fairTable(role)
   table.open()
   window.pose=()=>publicPose({role,table:table.packet(),zone:'travel',park:true,seed:0,x:5,y:0,z:4,yaw:0,action:'',age:0,wave:false})
   window.advance=({peers=[],ms=0})=>{
    clock+=ms
    table.tick(peers.map(p=>readPose(p,role)).filter(Boolean))
   }
  }
 `,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
 const css=(await readFile('web/index.html','utf8')).match(/<style>[\s\S]*?<\/style>/)?.[0]??''
 const screens=[[390,844],[1280,720],[320,568],[667,375]],pages=[],errors=[]
 const select=(page,key)=>page.locator('#fairTable [data-'+key+']')
 const press=(page,key)=>select(page,key).click()
 const status=page=>page.locator('#fairTable output').innerText()
 const snap=(page,name)=>page.screenshot({path:join(output,'screen-fair-'+name+'.jpg'),animations:'disabled'})
 async function fit(page){
  const excess=await page.locator('#fairTable').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
  assert.deepEqual(excess,[0,0])
 }
 async function relay(clients,ms=0){
  const peers=await Promise.all(clients.map(p=>p.evaluate(()=>window.pose())))
  await Promise.all(clients.map(p=>p.evaluate(data=>window.advance(data),{peers,ms})))
 }
 async function begin(clients,game){
  const [host,...others]=clients
  await press(host,'game='+game)
  await press(host,'host')
  await relay(clients)
  await Promise.all(others.map(p=>press(p,'join="0"')))
  await relay(clients)
  await press(host,'start')
  await relay(clients)
  await Promise.all(clients.map(fit))
 }
 try{
  await Promise.all(screens.map(async([width,height],role)=>{
   const page=pages[role]=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   page.setDefaultTimeout(3500)
   page.on('pageerror',err=>errors.push(err.message))
   await page.setContent('<!doctype html><html lang="ko"><meta charset="utf-8">'+css+'<body></body></html>')
   await page.addScriptTag({content:outputFiles[0].text})
   await page.evaluate(i=>window.sit(i),role)
  }))
  const [mobile,desktop]=pages
  await press(mobile,'count="1"')
  await press(mobile,'local')
  await press(mobile,'flip="0"')
  await press(mobile,'flip="1"')
  assert.equal(await select(mobile,'open=true').count(),2)
  await mobile.evaluate(()=>window.advance({ms:1350}))
  assert.equal(await select(mobile,'open=true').count(),0)
  await mobile.evaluate(()=>window.advance({ms:1250}))
  assert.equal(await select(mobile,'open=true').count(),1)
  assert.equal(await mobile.evaluate(()=>window.pose().table),undefined)
  await mobile.keyboard.press('Escape')
  await press(mobile,'confirm')
  await press(mobile,'count="4"')
  await press(mobile,'local')
  await press(mobile,'flip="0"')
  await press(mobile,'flip="8"')
  assert.equal(await select(mobile,'paired=true').count(),2)
  await press(mobile,'viewpoint')
  await snap(mobile,'first')
  await press(mobile,'viewpoint')
  await press(mobile,'leave')
  await press(mobile,'confirm')

  const pair=pages.slice(0,2)
  await begin(pair,'race')
  assert.ok(await select(desktop,'roll').isDisabled())
  for(const actor of pair){
   await press(actor,'roll')
   await relay(pair)
   await relay(pair,1350)
   await relay(pair)
  }
  for(const page of pair)assert.deepEqual(await page.locator('#fairTable .fa-seat small').allTextContents(),['6칸','6칸'])
  await snap(desktop,'race')
  await press(desktop,'leave')
  await press(desktop,'confirm')
  await relay(pair)
  assert.match(await mobile.locator('#fairTable .fa-notice').innerText(),/떠나/)

  await begin(pages,'four')
  for(let i=0;i<13;i++){
   const seat=i%4
   await press(pages[seat],'drop="'+seat+'"')
   await relay(pages)
   await relay(pages,950)
   await relay(pages)
  }
  for(const p of pages){
   assert.match(await status(p),/윤꾸익 승리/)
   assert.equal(await p.locator('#fairTable [data-slot].fa-line').count(),4)
  }
  await snap(mobile,'four')
  assert.deepEqual(errors,[])
  console.log('fair tables passed on mobile and desktop, bot, two and four seats')
 }finally{
  await Promise.all(pages.map(p=>p.close()))
 }
}
