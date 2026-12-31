// Synthetic legacy accounts and private admission. Never touches hosted saves.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {browserFixture} from './browser-check/fixture.mjs'
import {settlement} from '../src/world/land/settlement.ts'
import {pack,unpack} from '../server/village-rows.js'
import {pinMenu} from './pinned-menu.mjs'
process.env.VERCEL_ENV='preview'
process.env.ISLAND_LEGACY_LAYOUT_PREVIEW='1'
process.env.ISLAND_GUEST_PASS='synthetic-legacy-guest-password'
delete process.env.ISLAND_SAVE_KEY
const port=9361,base='http://127.0.0.1:'+port
const {saves,close}=browserFixture(port)
const home=settlement(null)
const state={version:1,role:0,home,fish:{},gifts:[],tool:'rod',spot:{zone:'home',seed:0,x:40,z:-131.69,yaw:0}}
const record={revision:1,state},data={owner:record,visitor:structuredClone(record),letters:[],farm:null}
saves.set(0,{revision:1,state:pack(0,data,1)})
await mkdir('.local-only',{recursive:true})
let browser
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}))
 for(const [role,width,height] of [[0,1280,800],[2,390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  const admitted=[]
  page.on('response',async r=>{if(r.url().endsWith('/api/game'))admitted.push((await r.allHeaders())['x-island-legacy-layout'])})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.fill('#pass',role===0?process.env.ISLAND_PASS:process.env.ISLAND_GUEST_PASS)
  await page.click('#login button[type=submit]');await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  await page.waitForSelector('#use:has-text("태영의 집 들어가기")',{timeout:90000})
  assert.ok(admitted.includes('legacy-4'))
  await page.screenshot({path:'.local-only/legacy-hill-'+role+'.png'})
  await page.click('#openIsleMap')
  for(const id of ['taeyoung','beomjin','seoyeon','station'])assert.equal(await page.locator('#isleMap [data-walk='+id+']').count(),1)
  await page.screenshot({path:'.local-only/legacy-map-'+role+'.png'})
  assert.deepEqual(errors,[])
  assert.deepEqual(unpack(0,saves.get(0)).owner.state.home.freePlots,home.freePlots)
  assert.deepEqual(unpack(0,saves.get(0)).visitor.state.home.decor,home.decor)
  console.log('PASS role '+role+': private layout admission, actual house door, map routes, original data and no errors')
  await page.close()
 }
}finally{await browser?.close();await close()}
