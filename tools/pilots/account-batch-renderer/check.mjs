import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {batchRendererAuthority} from './authority.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local-only private preview')
const fixture=await passwordFixture(process.argv[2],{checkpointPilot:true}),authority=batchRendererAuthority(fixture)
const {outputFiles}=await build({entryPoints:['tools/pilots/account-batch-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:authority})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
let browser,ticket
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
try{
 assert.equal((await go('/private-entry.js')).status,401)
 assert.equal((await go('/api/movement',null,{op:'start'})).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url)
 const credentials=fixture.credentials[4]
 await page.getByLabel('아이디').fill(credentials.login);await page.getByLabel('암호').fill(credentials.password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click();ticket=await (await logged).json()
 assert.equal(ticket.role,4);assert.equal(ticket.gameReady,false)
 await page.getByText('서버 이동 검수 · 1 / 5명 표시').waitFor({timeout:45000})
 assert.equal(await page.locator('[aria-label="묶음 서버 이동 검수"] canvas').count(),1)
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
 assert.equal((await go('/api/profile',ticket.token,{op:'save'})).status,404)
 assert.equal((await go('/api/game',ticket.token)).status,404)
 const frames=()=>page.evaluate(()=>window.batchFrames)
 await page.waitForFunction(()=>window.batchFrames?.length>=3)
 const initial=(await frames()).at(-1).confirmed
 assert.ok(authority.published.length>=1)
 // Hold left for ~1s, visual predicted motion should precede server flush.
 await page.keyboard.down('ArrowLeft')
 await page.waitForFunction(()=>window.batchFrames?.some(f=>Math.hypot(f.drawn.x-f.confirmed.x,f.drawn.z-f.confirmed.z)>.35),{},{timeout:12000})
 const preview=await frames()
 assert.ok(preview.some(f=>dist(f.drawn,f.confirmed)>.35))
 assert.ok(preview.every(f=>dist(f.confirmed,initial)<.00001),'not yet flushed')
 assert.ok(authority.published.every(p=>dist(p,initial)<.00001),'public never predicted')
 if(process.env.BATCH_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.BATCH_SCREENSHOT_PREFIX+'-prediction.png'})
 await page.keyboard.up('ArrowLeft')
 await page.waitForFunction((start)=>window.batchFrames?.some(f=>Math.hypot(f.confirmed.x-start.x,f.confirmed.z-start.z)>.25),initial,{timeout:12000})
 await page.waitForFunction(()=>{const f=window.batchFrames?.at(-1);return f&&Math.hypot(f.drawn.x-f.confirmed.x,f.drawn.z-f.confirmed.z)<.08})
 const final=(await frames()).at(-1).confirmed
 assert.ok(dist(initial,final)>.25)
 const nonce=fixture.verify('Bearer '+ticket.token).nonce,latest=authority.history.get(nonce).at(-1)
 assert.ok(dist(final,latest)<.00001)
 if(process.env.BATCH_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.BATCH_SCREENSHOT_PREFIX+'-confirmed.png'})
 const beforeIdle=authority.commands.length
 await page.waitForTimeout(1700)
 assert.equal(authority.commands.length,beforeIdle,'no idle movement request')
 // Greeting explicitly refreshes/flushes a checkpoint, then public wave.
 const batchBefore=authority.commands.filter(c=>c.op==='batch'&&c.status===200).length
 const attempts=[]
 await page.route(url+'/api/movement',async route=>{
  const raw=route.request().postData(),command=JSON.parse(raw)
  if(command.op!=='batch')return route.continue()
  attempts.push(raw)
  if(attempts.length===1){
   const actual=await route.fetch()
   assert.equal(actual.status(),200);assert.equal(authority.published.some(p=>p.wave),false)
   return route.abort()
  }
  return route.continue()
 })
 await page.getByRole('button',{name:'인사',exact:true}).click()
 await page.waitForFunction(()=>window.batchFrames?.length>0)
 const end=Date.now()+10000
 while(!authority.published.some(p=>p.wave)&&Date.now()<end)await new Promise(r=>setTimeout(r,100))
 assert.ok(authority.published.some(p=>p.wave),'confirmed greeting published')
 assert.equal(attempts.length,2);assert.equal(attempts[0],attempts[1]);assert.ok(authority.commands.some(c=>c.replayed))
 assert.ok(authority.commands.filter(c=>c.op==='batch'&&c.status===200).length>batchBefore,'explicit greeting flush')
 assert.ok(authority.published.every(p=>authority.history.get(nonce).some(c=>dist(p,c)<.00001)))
 assert.equal((await go('/pilot',ticket.token,{op:'publish',value:{packet:{serial:999,body:{zone:'home',seed:0,x:999,z:0,y:0,yaw:0,wave:true}}}})).status,503)
 const released=page.waitForResponse(r=>r.url()===url+'/pilot'&&r.request().postData()?.includes('"release"'))
 await page.getByRole('button',{name:'나가기',exact:true}).click();await page.locator('.account-preview-runtime').waitFor({state:'detached'})
 assert.equal((await released).status(),200);assert.equal((await go('/private-entry.js',ticket.token)).status,401)
 ticket=null;assert.deepEqual(errors,[]);await context.close()
 console.log('PASS actual password-admitted 390px WebGL preview, local rendered prediction before ACK, confirmed-only publication, idle zero movement, explicit greeting checkpoint, safe logout')
 console.log('Local movement/publish diagnostic',JSON.stringify({commands:authority.commands.length,publishes:authority.published.length,displacement:dist(initial,final),stats:fixture.stats}))
}finally{
 await browser?.close()
 if(ticket)await go('/api/world',ticket.token,{op:'account-release'}).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await fixture.close()
}
