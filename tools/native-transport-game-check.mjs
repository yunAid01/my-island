import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {garageSpot} from '../src/world/vehicles/village-garage.ts'
import {watercraftSite} from '../src/world/boats/watercraft-site.ts'
const src=await readFile('src/main.ts','utf8')
const hook="window.transportReview={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},garage(){rides.show()},boats(){boats.show()}};renderer.setAnimationLoop(frame)"
const bundle=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
// Build self-contained admission fixture only, not production bundle or API.
let html=await readFile('web/index.html','utf8')
const face=await readFile('web/Jua-Regular.woff2'),theme=await readFile('web/paper.css','utf8')
html=html.replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+theme+'</style>').replace('Jua-Regular.woff2','data:font/woff2;base64,'+face.toString('base64'))
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css','campus.css','campus.html']){
 const art=await readFile('web/'+file,'utf8');html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)
}
const clock=await build({entryPoints:['src/app/arrival-clock.ts'],write:false,bundle:true,format:'iife'})
html=html.replace('/*arrival-clock*/',()=>clock.outputFiles[0].text)
const loader=await readFile('web/island-loader.js','utf8')
html=html.replace('/*island-loader.js*/',()=>loader)
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):bundle.outputFiles[0].text)}
 else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true});let browser
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1100,height:750},deviceScaleFactor:1}),errors=[]
 await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url);await page.fill('#pass','synthetic-transport-review');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
 await page.waitForFunction(()=>window.transportReview,undefined,{timeout:120000})
 await page.evaluate(p=>{window.transportReview.place(p.x,p.z);window.transportReview.garage()},garageSpot)
 await page.waitForSelector('#garage[open]');await page.locator('#garage [data-art]').click()
 await page.waitForSelector('#nativeArtShowcase canvas',{timeout:30000})
 assert.equal(await page.locator('#nativeArtShowcase select option').count(),15)
 await page.locator('#nativeArtShowcase select').selectOption('sport-car')
 await page.locator('#nativeArtShowcase').screenshot({path:'.local-only/native-garage-art.png'})
 await page.locator('#nativeArtShowcase [data-use]').click();await page.waitForSelector('#garage',{state:'hidden'})
 await page.evaluate(p=>window.transportReview.place(p.x,p.z),watercraftSite)
 await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('보트 클럽 들어가기'),undefined,{timeout:60000})
 await page.evaluate(()=>window.transportReview.boats());await page.waitForSelector('#watercraftShop[open]')
 await page.locator('#watercraftShop [data-art]').click();await page.waitForSelector('#nativeArtShowcase canvas',{timeout:30000})
 assert.equal(await page.locator('#nativeArtShowcase select option').count(),10)
 await page.locator('#nativeArtShowcase select').selectOption('cruise')
 await page.locator('#nativeArtShowcase').screenshot({path:'.local-only/native-boat-art.png'})
 assert.deepEqual(errors,[])
 console.log('PASS native local mock game boot, garage design gallery and boat menu')
 await page.close()
}finally{await browser?.close();server.close()}