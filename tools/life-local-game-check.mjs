import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import {commonPond,trapInterval} from '../src/world/fishing/pond-trap.ts'
import {groupRunTiming} from '../src/world/residents/club/group-run.ts'
import {clubStay} from '../src/world/residents/club/days.ts'
const out='.local-only/life-game-check'
await mkdir(out,{recursive:true})
// The staged clock creeps on: neighbours plan their walks a little per tick.
const source=await readFile('src/main.ts','utf8'),src=source.replace('live?sharedSeconds:undefined,here,','(window.reviewRunSeconds===undefined?(live?sharedSeconds:undefined):(window.reviewRunSeconds+=.0005)),here,').replace('seconds:live?sharedSeconds:t,visibleRunners','seconds:window.reviewRunSeconds??(live?sharedSeconds:t),visibleRunners')
const hook=`window.reviewLife={place(x,z){const p=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid dry fixture');p.position.set(x,y,z);target.copy(p.position);hold('');reset()},spot(){return players[active].root.position.toArray()},purse(){return studio.state().miles},fish(){return structuredClone(angler.book())},crew(){return residents.runningCrew()},flag(){return !!players[active].root.getObjectByName('dkrc-player-blue-flag')?.visible},trap(){return !!scene.getObjectByName('local-pond-traps')?.children.some(a=>a.children[0]?.visible)},nearRunner(){const seconds=window.reviewRunSeconds??clock.elapsedTime,a=clubAtCheck('beomjin',seconds);for(const d of [2.5,-2.5,3.2,-3.2]){const x=a.x+d*Math.cos(a.yaw),z=a.z-d*Math.sin(a.yaw);if(walkingGround('home',0,x,z)!==null){this.place(x,z);return seconds}}throw Error('no runner fixture')}};renderer.setAnimationLoop(frame)`
const result=await build({stdin:{contents:"import {clubAt as clubAtCheck} from './world/residents/club/days.ts';\n"+src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
let html=await readFile('web/index.html','utf8')
const face=await readFile('web/Jua-Regular.woff2'),theme=await readFile('web/paper.css','utf8')
html=html.replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+theme+'</style>').replace('Jua-Regular.woff2',()=> 'data:font/woff2;base64,'+face.toString('base64'))
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css','campus.css','campus.html']){
 const content=await readFile('web/'+file,'utf8')
 html=html.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+content+'</style>':content)
}
const clock=await build({entryPoints:['src/app/arrival-clock.ts'],write:false,bundle:true,minify:true,format:'iife'})
const loader=await readFile('web/island-loader.js','utf8')
html=html.replace('/*arrival-clock*/',()=>clock.outputFiles[0].text).replace('/*island-loader.js*/',()=>loader)
const server=createServer((req,res)=>{
 if(req.url.startsWith('/api/game')){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):result.outputFiles[0].text)}
 else if(req.url.startsWith('/?')||req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)}else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--no-sandbox']}))
 const page=await browser.newPage({viewport:{width:980,height:650},deviceScaleFactor:1}),errors=[]
 await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 const initial=Date.UTC(2026,11,29,1,30)
 await page.clock.setFixedTime(initial)
 await page.goto(url+'/?hillHamlet=4')
 await page.evaluate(()=>localStorage.setItem('kkuik.pilot.hill-hamlet.4.kkuik.homestead.v1',JSON.stringify({miles:200})))
 await page.fill('#pass','fixture-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:90000});await page.waitForFunction(()=>!!window.reviewLife,undefined,{timeout:90000})
 const site=commonPond('dkrc')
 await page.evaluate(p=>window.reviewLife.place(p.x,p.z),site.bank)
 await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('연못 통발 관리하기'),undefined,{timeout:30000})
 await page.click('#use');await page.waitForSelector('#pondTrapPilot[open]')
 const before=await page.evaluate(()=>window.reviewLife.purse())
 await page.click('#pondTrapPilot [data-buy]');assert.equal(await page.evaluate(()=>window.reviewLife.purse()),before-35)
 await page.click('#pondTrapPilot [data-place]')
 await page.clock.setFixedTime(initial+2*trapInterval+1000)
 await page.waitForFunction(()=>document.querySelector('#pondTrapPilot [data-status]')?.textContent.includes('포획 2/3'),undefined,{timeout:15000})
 await page.screenshot({path:out+'/pond-progress.png'})
 await page.click('#pondTrapPilot [data-close]');await page.waitForFunction(()=>window.reviewLife.trap())
 await page.screenshot({path:out+'/pond-game.png'})
 await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('연못 통발 관리하기'))
 await page.click('#use');await page.click('#pondTrapPilot [data-retrieve]')
 assert.equal(await page.evaluate(()=>Object.values(window.reviewLife.fish()).reduce((a,v)=>a+v.count,0)),2)
 await page.click('#pondTrapPilot [data-close]')
 // Running actual entry: move the synthetic local calendar to a valid group run.
 const timing=groupRunTiming(clubStay*3)
 await page.evaluate(t=>{window.reviewRunSeconds=t;window.reviewLife.nearRunner()},timing.run+13)
 await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('DKRC 러닝 합류하기'),undefined,{timeout:30000})
 assert.equal((await page.evaluate(()=>window.reviewLife.crew())).length,3);await page.screenshot({path:out+'/running-prompt.png'})
 await page.click('#use');await page.waitForFunction(()=>window.reviewLife.flag(),undefined,{timeout:10000})
 await page.screenshot({path:out+'/running-joined.png'})
 assert.deepEqual(errors,[]);console.log('PASS actual local game pond purchase/place/offline progress/redeem and group join')
 await page.close()
}finally{await browser?.close();server.close()}