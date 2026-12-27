import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from './db.mjs'
import {localPrivateEntry} from './server.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
const fixture=await passwordFixture(process.argv[2])
const {outputFiles}=await build({entryPoints:['tools/pilots/account-private-entry/scene.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('index.html',import.meta.url)),module:outputFiles[0].contents})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,{method='POST',token,data}={})=>fetch(url+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const login=(i,world,password=fixture.credentials[i].password)=>go('/api/world',{data:{op:'account-login',worldId:world,loginId:fixture.credentials[i].login,password}})
const release=token=>go('/api/world',{token,data:{op:'account-release'}})
const code=token=>go('/private-entry.js',{token})
let browser
try{
 const status=await go('/api/world',{method:'GET'}),catalog=(await status.json()).accounts
 assert.equal(catalog.available,true);assert.equal(catalog.gameReady,false);assert.equal(catalog.worlds.length,4)
 assert.ok(!JSON.stringify(catalog).includes(fixture.credentials[4].login))
 assert.equal((await go('/private-entry.js',{method:'GET'})).status,405)
 assert.equal((await code()).status,401)
 assert.equal((await login(4,'boksul')).status,401)
 assert.equal((await login(3,'dkrc','synthetic-wrong-password')).status,401)
 const owner=(await (await login(0,'dkrc')).json())
 assert.equal(owner.role,0)
 assert.equal((await code(owner.token)).status,409,'legacy absent assets must block entry')
 assert.equal((await code(owner.token)).status,401,'failed private entry releases lease')
 assert.deepEqual(await fixture.counts(),{leases:0,assets:8,estates:0})
 const fourth=await (await login(3,'dkrc')).json()
 assert.equal(fourth.role,3);assert.equal((await go('/api/game',{token:fourth.token})).status,404)
 const forged=fourth.token.slice(0,-1)+(fourth.token.endsWith('A')?'B':'A')
 assert.equal((await code(forged)).status,401)
 const fourthCode=await code(fourth.token)
 assert.equal(fourthCode.status,200);assert.match(fourthCode.headers.get('cache-control'),/no-store/)
 assert.equal((await fourthCode.arrayBuffer()).byteLength,outputFiles[0].contents.byteLength)
 assert.equal((await release(fourth.token)).status,200)
 assert.equal((await code(fourth.token)).status,401)
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:390,height:720}})
 await context.route('**/*',route=>route.request().url().startsWith(url+'/')||route.request().url().startsWith('blob:'+url)?route.continue():route.abort())
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url)
 const credentials=fixture.credentials[4]
 await page.getByLabel('아이디').fill(credentials.login)
 await page.getByLabel('암호').fill(credentials.password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.request().method()==='POST'&&r.status()===200)
 await page.getByRole('button',{name:'검수 입장'}).click()
 const ticket=await (await logged).json()
 assert.equal(ticket.role,4);assert.equal(ticket.worldId,'dkrc');assert.equal(ticket.gameReady,false)
 await page.getByText('읽기 전용 검수 · 1 / 5명 표시').waitFor({timeout:45000})
 assert.equal(await page.locator('main canvas').count(),1)
 assert.equal(await page.getByLabel('암호').inputValue(),'')
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
 assert.ok(!(await page.locator('body').innerText()).includes(ticket.token))
 const leaseBefore=await fixture.counts()
 assert.deepEqual(leaseBefore,{leases:1,assets:8,estates:2})
 assert.equal((await login(4,'dkrc')).status,409,'same account cannot claim duplicate lease')
 // Scene route is read-only: no direct save or legacy main game payload.
 assert.equal((await go('/api/profile',{token:ticket.token,data:{op:'save'}})).status,404)
 const released=page.waitForResponse(r=>r.url()===url+'/pilot'&&r.request().postData()?.includes('"release"'))
 await page.getByRole('button',{name:'나가기',exact:true}).click()
 await page.locator('.account-preview-runtime').waitFor({state:'detached'})
 assert.equal((await released).status(),200)
 assert.equal((await code(ticket.token)).status,401,'released token cannot fetch protected scene')
 assert.deepEqual(await fixture.counts(),{leases:0,assets:8,estates:2})
 assert.deepEqual(errors,[])
 await context.close()
 console.log('PASS real password/SQL admission to protected single-actor browser scene with fifth seat, forged/released/duplicate/nonmember denial, legacy missing-save safe rejection, no browser persistence or live writes')
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fixture.close()}
