import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
const f=await passwordFixture(process.argv[2],{rosterPilot:true})
const {outputFiles}=await build({entryPoints:['tools/pilots/account-roster/scene.ts'],bundle:true,write:false,format:'esm',platform:'browser'})
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:outputFiles[0].contents,rosterPilot:true})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port,out='.local-only/account-roster'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const login=async(i,worldId)=>{
 const {login,password}=f.credentials[i],r=await f.adapter.login({op:'account-login',loginId:login,password,worldId},'127.0.0.1')
 assert.equal(r.status,200);return 'Bearer '+r.data.token
}
const release=async h=>assert.equal((await f.adapter.session({op:'account-release'},h)).status,200)
async function enter(i,world){
 const p=await browser.newPage({viewport:{width:900,height:640}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith(url+'/')||r.request().url().startsWith('blob:'+url)?r.continue():r.abort())
 await p.goto(url);await p.locator('select').selectOption(world)
 await p.getByLabel('아이디').fill(f.credentials[i].login);await p.getByLabel('암호').fill(f.credentials[i].password)
 await p.getByRole('button',{name:'검수 입장'}).click()
 await p.waitForFunction(()=>window.rosterView?.lots.length>0,{},{timeout:60000})
 return {p,errors}
}
const get=p=>p.evaluate(()=>window.rosterView)
try{
 const {p,errors}=await enter(1,'dkrc')
 let s=await get(p);assert.equal(s.group,true);assert.ok(s.names.includes('account-understudy-seoyeon'))
 assert.deepEqual(s.lots.map(x=>[x.name,x.lot,x.role]),[['account-home-jiwon',0,0],['account-home-yejin',1,1],['account-home-seoyeon',2,4],['account-home-beomjin',3,3],['account-home-taeyoung',4,2]])
 await p.screenshot({path:out+'/dkrc-before.png'})
 const h=await login(4,'dkrc')
 await p.waitForFunction(()=>!window.rosterView.group&&!window.rosterView.names.includes('account-understudy-seoyeon'),{},{timeout:25000})
 await p.screenshot({path:out+'/dkrc-member-online.png'})
 await release(h);await p.waitForFunction(()=>window.rosterView.group&&window.rosterView.names.includes('account-understudy-seoyeon'),{},{timeout:25000})
 await p.getByRole('button',{name:'나가기'}).click();assert.deepEqual(errors,[]);await p.close()
 const heal=await enter(7,'healing');s=await get(heal.p)
 assert.equal(s.group,false);assert.ok(s.names.every(x=>!/(beomjin|taeyoung|seoyeon)/.test(x)))
 assert.deepEqual(s.lots.map(x=>[x.name,x.lot,x.role]),[['account-home-jiwon',0,0],['account-home-yejin',1,1],['account-home-kyungmin',2,2],['account-home-jinju',3,3]])
 await heal.p.screenshot({path:out+'/healing.png'})
 await heal.p.getByRole('button',{name:'나가기'}).click();assert.deepEqual(heal.errors,[]);await heal.p.close()
 console.log('PASS actual private browser account roster, offline understudy, same-world member login/logout suppression, DKRC group gate and Healing physical lot mapping')
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));await f.close()}
