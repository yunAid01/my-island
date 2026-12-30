import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {accountHousePilot} from '../../../server/account-house/adapter.mjs'
import {accountHouseEditor} from '../../../server/account-house/editor.mjs'
import {housePlan} from '../../../src/world/homes/house-plan.ts'
import {firstSpace} from '../../../src/world/furniture/furniture.ts'
if(process.env.VERCEL_ENV==='production')throw Error('Local only')
const fixture=await passwordFixture(process.argv[2],{housePilot:true}),env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_HOUSE_PILOT:'1'}
const editor=accountHouseEditor({verify:fixture.verify,rpc:fixture.rpc,env}),view=accountHousePilot({verify:fixture.verify,rpc:fixture.houseRpc,key:randomBytes(32).toString('hex'),env})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-house-renderer/page.ts'],bundle:true,write:false,format:'esm',platform:'browser',logLevel:'warning'})
const {server}=localPrivateEntry({fixture,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,domainPilot:{houseObservation:true,edit:editor,view}})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const go=(path,token,data)=>fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store'})
const sent=async(t,path,c)=>{const r=await go(path,t,c);return {status:r.status,data:await r.json()}}
let browser,page,owner,visitor,foreign
async function login(i,worldId){
 const {login,password}=fixture.credentials[i],r=await go('/api/world',null,{op:'account-login',loginId:login,password,worldId});assert.equal(r.status,200)
 const t=await r.json();assert.equal((await go('/private-entry.js',t.token)).status,200);return t.token
}
const row=t=>fixture.rpc('read',{p_nonce:fixture.verify('Bearer '+t).nonce})
const finish={wall:1,floor:1,quilt:1,rug:1,bedside:1,cabinet:1,desk:1}
try{
 assert.equal((await go('/api/house-view',null,{op:'read',grant:'fake',after:0})).status,401)
 owner=await login(4,'dkrc');foreign=await login(7,'healing')
 const o=await row(owner),estate=structuredClone(o.estate.state)
 // Disposable fixture owns exactly one already-purchased lamp; no purchase or
 // debit occurs in this placement proof. Preserve identity and inventory.
 estate.home.levels[0]=1;estate.home.furniture=[2];estate.home.furnitureRooms={'0.0':[]};estate.home.roomFinishes={0:finish}
 const seeded=await fixture.rpc('commit',{p_nonce:fixture.verify('Bearer '+owner).nonce,p_operation:randomUUID(),p_asset_rev:null,p_assets:null,
 p_estate_rev:o.estate.revision,p_estate:estate,p_world_rev:null,p_world:null});assert.equal(seeded.estateRevision,o.estate.revision+1)
 const beforeO=await row(owner),beforeF=await row(foreign)
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const context=await browser.newContext({viewport:{width:880,height:650}})
 await context.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 page=await context.newPage();const errors=[],visitorEdits=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url()===url+'/api/house-edit')visitorEdits.push(r.url())})
 await page.goto(url);const c=fixture.credentials[1]
 await page.getByLabel('아이디').fill(c.login);await page.getByLabel('암호').fill(c.password)
 const logged=page.waitForResponse(r=>r.url()===url+'/api/world'&&r.status()===200&&r.request().method()==='POST')
 await page.getByRole('button',{name:'검수 입장'}).click();visitor=(await (await logged).json()).token
 await page.getByRole('button',{name:'집 방문 허락 요청'}).waitFor({timeout:30000})
 for(const op of ['publish','events','ack','snapshot'])assert.equal((await go('/pilot',visitor,{op})).status,404)
 await page.getByLabel('방문할 좌석').selectOption('4')
 const requested=page.waitForResponse(r=>r.url()===url+'/api/house-view'&&r.request().postData()?.includes('"challenge"'))
 await page.getByRole('button',{name:'집 방문 허락 요청'}).click()
 const challenge=(await (await requested).json()).challenge;assert(challenge)
 assert.equal((await sent(visitor,'/api/house-view',{op:'approve',challenge})).status,403)
 assert.equal((await sent(foreign,'/api/house-view',{op:'approve',challenge})).status,403)
 const approved=await sent(owner,'/api/house-view',{op:'approve',challenge});assert.equal(approved.status,200)
 const grant=approved.data.grant
 assert.equal((await sent(foreign,'/api/house-view',{op:'read',grant,after:0})).status,403)
 await page.getByLabel('승인 코드').fill(grant);await page.getByRole('button',{name:'승인받은 집 관람'}).click()
 await page.getByText('승인된 집 · 안방 · 갱신 '+beforeO.estate.revision).waitFor({timeout:45000})
 assert.deepEqual(await page.evaluate(()=>window.roomFrames.at(-1).pieces),[])
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length),0)
 if(process.env.HOUSE_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.HOUSE_SCREENSHOT_PREFIX+'-before.png'})
 const beforeV=await row(visitor),draft=await sent(owner,'/api/house-edit',{op:'load',room:0});assert.equal(draft.status,200)
 const piece=firstSpace(housePlan(1,0),[],2);assert(piece)
 const command={op:'edit',room:0,revision:draft.data.revision,finish,pieces:[piece]}
 assert.equal((await sent(visitor,'/api/house-edit',{...command,owner:4})).status,400)
 assert.equal((await sent(owner,'/api/house-edit',{...command,pieces:[piece,piece]})).status,409)
 const edited=await sent(owner,'/api/house-edit',command);assert.equal(edited.status,200);assert.equal(edited.data.replayed,false)
 assert.equal((await sent(owner,'/api/house-edit',command)).data.replayed,true)
 const revision=edited.data.revision
 await page.getByText('승인된 집 · 안방 · 갱신 '+revision).waitFor({timeout:15000})
 assert.deepEqual(await page.evaluate(()=>window.roomFrames.at(-1).pieces),[piece])
 if(process.env.HOUSE_SCREENSHOT_PREFIX)await page.screenshot({path:process.env.HOUSE_SCREENSHOT_PREFIX+'-after.png'})
 const after=await row(owner);assert.equal(after.estate.revision,beforeO.estate.revision+1);assert.deepEqual(after.estate.state.home.furniture,[2])
 assert.deepEqual(after.assets.state,beforeO.assets.state);assert.deepEqual(after.world,beforeO.world)
 assert.deepEqual(await row(visitor),beforeV);assert.deepEqual(await row(foreign),beforeF);assert.deepEqual(visitorEdits,[])
 assert.equal((await go('/api/world',owner,{op:'account-release'})).status,200)
 await page.getByText('관람 승인이 필요해요.').waitFor({timeout:10000})
 assert.equal(await page.locator('canvas').isVisible(),false)
 assert.deepEqual(errors,[])
 await page.getByRole('button',{name:'나가기',exact:true}).click();await page.locator('[aria-label="승인된 집 관람"]').waitFor({state:'detached'})
 console.log('PASS local password-admitted actual 3D visitor room: owner approved, one owned lamp placement, real revision/model refresh, replay once/no debit, foreign denied, grant revoked and hidden')
}catch(e){if(page)console.log('Room render diagnostic',JSON.stringify({status:await page.locator('[role=status]').innerText().catch(()=>''),frames:await page.evaluate(()=>window.roomFrames?.slice(-2)).catch(()=>[])}));throw e}
finally{
 for(const t of [owner,visitor,foreign])if(t)await go('/api/world',t,{op:'account-release'}).catch(()=>{})
 await browser?.close();await new Promise(resolve=>server.close(resolve));await fixture.close()
}
