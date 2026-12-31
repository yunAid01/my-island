import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {basins} from '../src/world/land/basins.ts'
// The light net takes insects and the two-handed one fish; F swaps the wrong one first.
// Needs `npm run build` first.  node tools/two-nets-check.mjs [1280|390]
const width=Number(process.argv[2]??1280),height=width>600?720:844
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={go(x,z,yaw=0){tour.resume({zone:'home',seed:0,x,z,yaw,route:2});players[active].root.rotation.y=yaw},hold:tool=>hold(tool),tool:()=>tools[active],home:()=>studio.state(),
beside(){const now=checkNow(),c={region:'home',seed:0,now,weather:checkWeather()};for(let i=0;i<insects.length;i++){if(!bugAvailable(i,c)||bugAway(studio.state(),i,now))continue;const p=bugAt(i,clock.elapsedTime,c);if(p&&walkingGround('home',0,p.x,p.z+.8)!==null){players[active].root.position.set(p.x,walkingGround('home',0,p.x,p.z+.8),p.z+.8);reset();return insects[i].name}}}};
islandHud();`
assert.ok(src.includes('\nislandHud();'))
// Aliased, because main.ts may import some of these itself.
const extra=`import {bugAvailable,bugAway,bugAt,insects} from './world/nature/insects.ts'
import {islandNow as checkNow,islandWeather as checkWeather} from './island-time.ts'
`
const {outputFiles}=await build({stdin:{contents:extra+src.replace('\nislandHud();',()=>'\n'+hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
 await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const shot=name=>page.screenshot({path:'.local-only/nets-'+name+'-'+width+'.png'})
 const quick=text=>page.waitForFunction(text=>{const b=document.querySelector('#quick');return !b.hidden&&b.textContent.includes(text)},text,{timeout:40000}).catch(async()=>{throw Error('F should offer '+text+', shows '+await page.locator('#quick').textContent())})
 const press=()=>width<600?page.click('#quick'):page.keyboard.press('KeyF')
 const tool=()=>page.evaluate(()=>window.review.tool())
 // The belt offers both.
 await page.click('#handTools');await page.waitForSelector('#toolBelt[open]');await page.waitForTimeout(500);await shot('belt')
 await page.click('#toolBelt [data-tool="bugnet"]');assert.equal(await tool(),'bugnet')
 // In the shallows the light net gives way to the big one.
 const pool=basins.find(b=>b.id==='home'&&b.shallow)
 await page.evaluate(([x,z])=>window.review.go(x,z,Math.PI),[pool.x,pool.z+pool.r*.42])
 await quick('양손 뜰채로 바꾸기');await press();await quick('뜰채로 잡기');assert.equal(await tool(),'net');await shot('scoop-held')
 await press();await page.waitForTimeout(150);await shot('scoop');await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('fishing'),undefined,{timeout:40000})
 // Beside an insect the big net gives way to the light one, which then catches it.
 const found=await page.evaluate(()=>window.review.beside());assert.ok(found,'an insect is out')
 await quick('잠자리채로 바꾸기');await press();assert.equal(await tool(),'bugnet')
 await page.evaluate(()=>window.review.beside());await quick('잠자리채로 잡기');await shot('bug-held');await press()
 await page.waitForFunction(()=>window.review.home().insects?.total.some(n=>n>0),undefined,{timeout:20000});await page.waitForTimeout(150);await shot('bug')
 assert.deepEqual(errors,[]);console.log('two nets',width,'passed with',found)
}finally{await browser.close();server.close()}
