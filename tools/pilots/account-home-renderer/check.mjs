import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {batchRendererAuthority} from '../account-batch-renderer/authority.mjs'
import {hillHamletHomes} from '../../../src/world/residents/club/hill-hamlet.ts'
if(process.env.VERCEL_ENV==='production')throw Error('Local-only private preview')
const fixture=await passwordFixture(process.argv[2],{checkpointPilot:true,rosterPilot:true}),authority=batchRendererAuthority(fixture,{homeNavigation:true})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-home-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:authority,rosterPilot:true})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
let browser,ticket,page
const goal=hillHamletHomes[0].door,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
try{
 assert.equal((await go('/private-entry.js')).status,401)
 assert.equal((await go('/api/movement',null,{op:'start'})).status,401)
 // Healing-only member cannot obtain DKRC membership.
 const wrong=fixture.credentials[7],denied=await go('/api/world',null,{op:'account-login',worldId:'dkrc',loginId:wrong.login,password:wrong.password})
 assert.equal(denied.status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:960,height:640}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url);const credentials=fixture.credentials[2]
 await page.getByLabel('아이디').fill(credentials.login);await page.getByLabel('암호').fill(credentials.password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click();ticket=await (await logged).json()
 assert.equal(ticket.role,2);assert.equal(ticket.gameReady,false)
 await page.getByText('서버 이동 검수 · 1 / 5명 표시').waitFor({timeout:45000})
 await page.waitForFunction(()=>window.homeRoster?.lots.some(p=>p.name==='account-home-taeyoung'&&p.lot===4&&p.role===2),null,{timeout:30000})
 const before=await fixture.rpc('read',{p_nonce:fixture.verify('Bearer '+ticket.token).nonce})
 assert.equal((await go('/api/movement',ticket.token,{op:'move',sequence:1,dx:0,dz:-1,x:goal.x,z:goal.z})).status,400)
 await page.getByRole('button',{name:'내 집으로',exact:true}).click()
 await page.getByRole('button',{name:'집 앞 도착!',exact:true}).waitFor({timeout:180000})
 await page.waitForFunction(g=>{const p=window.batchFrames.at(-1);return p&&Math.hypot(p.confirmed.x-g.x,p.confirmed.z-g.z)<.12&&Math.hypot(p.drawn.x-p.confirmed.x,p.drawn.z-p.confirmed.z)<.15},goal,{timeout:20000})
 const confirmed=(await page.evaluate(()=>window.batchFrames.at(-1))).confirmed
 const nonce=fixture.verify('Bearer '+ticket.token).nonce,latest=authority.history.get(nonce).at(-1)
 assert.ok(dist(confirmed,latest)<.00001&&dist(latest,goal)<.12)
 assert.deepEqual(await fixture.rpc('read',{p_nonce:nonce}),before)
 if(process.env.HOME_SCREENSHOT)await page.screenshot({path:process.env.HOME_SCREENSHOT})
 await page.getByRole('button',{name:'나가기',exact:true}).click();await page.locator('.account-preview-runtime').waitFor({state:'detached'})
 assert.equal((await go('/private-entry.js',ticket.token)).status,401);ticket=null
 assert.deepEqual(errors,[]);await context.close()
 console.log('PASS actual password-admitted desktop WebGL route to Taeyoung named hill home, confirmed checkpoint and publication, nonmember denied, unchanged save')
}catch(error){
 if(page)console.log('Home route failure diagnostic',JSON.stringify({status:await page.locator('[role=status]').innerText().catch(()=>''),frames:await page.evaluate(()=>window.batchFrames?.slice(-2)).catch(()=>[]),commands:authority.commands.slice(-8)}))
 throw error
}finally{
 await browser?.close()
 if(ticket)await go('/api/world',ticket.token,{op:'account-release'}).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await fixture.close()
}
