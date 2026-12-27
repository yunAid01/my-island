import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {createServer} from 'node:http'
import {chromium} from 'playwright'
import {randomUUID} from 'node:crypto'
import {createAdmission,syntheticRegistry} from './admission.mjs'
import {publicCatalog} from './catalog.mjs'
import {memoryRateLimit} from './rate-limit.mjs'

// Actual public index, loader and CSS, with synthetic account credentials and
// a fixture adapter for the opt-in /api/world account interface only.
const out=process.env.CHECK_DIR??'.local-only/account-entry-client';await mkdir(out,{recursive:true})
const fixture=await syntheticRegistry(),admission=await createAdmission({records:fixture.records,limiter:memoryRateLimit({accountMax:30,clientMax:40})}),issued=new Map()
let enabled=true,gameRequests=0,released=0
let html=await readFile('web/index.html','utf8')
for(const f of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){const asset=await readFile('web/'+f,'utf8');html=html.replace('<!--'+f+'-->',()=>f.endsWith('.css')?'<style>'+asset+'</style>':asset)}
const loader=await readFile('web/island-loader.js','utf8');html=html.replace('/*island-loader.js*/',()=>loader)
const server=createServer(async(req,res)=>{
 const json=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
 if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end(html)}
 if(req.url==='/api/world'&&req.method==='GET')return json(200,enabled?{pilot:false,accounts:{available:true,gameReady:false,worlds:publicCatalog()}}:{pilot:false})
 if(req.url==='/api/world'&&req.method==='POST'){
  let body='';for await(const c of req)body+=c
  const input=JSON.parse(body)
  if(input.op==='account-release'){
   const token=req.headers.authorization?.slice(7);if(!issued.delete(token))return json(401,{ok:false})
   released++;return json(200,{ok:true})
  }
  if(input.op!=='account-login')return json(400,{ok:false})
  const r=await admission.login({worldId:input.worldId,accountId:input.loginId,password:input.password},'client-fixture')
  if(r.status!==200)return json(r.status,{ok:false})
  const token='aw1.'+randomUUID();issued.set(token,r.token)
  // Real synthetic account validation, not a real server token/lease.
  return json(200,{ok:true,token,worldId:r.worldId,role:r.role,expires:Date.now()+10000,generation:1,gameReady:false})
 }
 if(req.url==='/api/game'){gameRequests++;return json(200,{group:'owners'})}
 return json(404,{ok:false})
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']})
try{for(const [name,width,height] of [['pc',1280,720],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url);const cards=page.locator('#accountWorlds button');await cards.first().waitFor()
 assert.deepEqual(await cards.allTextContents(),['DKRC 월드','장호원 월드','힐링 월드','복슬 월드'])
 assert.equal(await page.locator('#pass').isVisible(),false);assert.equal(await page.locator('#accountLoginPassword').isVisible(),false)
 await page.screenshot({path:out+'/worlds-'+name+'.png'})
 for(const [i,id] of ['seoyeon','hyoseon','jinju','jiwon'].entries()){
  await cards.nth(i).click();await page.locator('#accountLoginId').fill(id);await page.locator('#accountLoginPassword').fill(fixture.passwords.get(id))
  await page.getByRole('button',{name:'입장 정보 확인'}).click();await page.getByText(/계정 확인 완료/).waitFor()
  assert.equal(await page.locator('#accountLoginPassword').inputValue(),'');assert.equal(await page.locator('#accountLoginId').inputValue(),'')
  assert.equal(await page.locator('#game').isVisible(),false);assert.equal(gameRequests,0)
  if(i===0)await page.screenshot({path:out+'/gate-'+name+'.png'})
  await page.getByRole('button',{name:'월드 다시 고르기'}).click()
 }
 await cards.last().click();await page.locator('#accountLoginId').fill('seoyeon');await page.locator('#accountLoginPassword').fill(fixture.passwords.get('seoyeon'))
 await page.getByRole('button',{name:'입장 정보 확인'}).click();await page.getByText('아이디·월드 또는 개인 암호를 다시 확인해 주세요.').waitFor()
 assert.equal(await page.locator('#accountLoginPassword').inputValue(),'');assert.equal(gameRequests,0)
 await page.getByRole('button',{name:'기존 섬 입장'}).click();assert.ok(await page.locator('#pass').isVisible());assert.equal(await page.locator('#accountEntry').isVisible(),false)
 assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);assert.deepEqual(errors,[]);await page.close()
 }
 assert.equal(released,8);assert.equal(issued.size,0)
 enabled=false;const page=await browser.newPage();await page.goto(url);assert.ok(await page.locator('#pass').isVisible());assert.equal(await page.locator('#accountEntry').count(),0);await page.close()
 console.log('PASS actual public admission PC/mobile: four worlds, eight synthetic valid accounts, nonmember denial, lease release, old admission preserved, no game load')
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
