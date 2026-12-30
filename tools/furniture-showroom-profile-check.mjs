// Exercise the actual authenticated profile API without real credentials,
// cloud writes, or live owner data. Only the revisioned database is replaced.
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import game from '../api/game.js'
import profile from '../api/profile.js'
import {furnishings} from '../src/world/furniture/furniture.ts'
import {settlement} from '../src/world/land/settlement.ts'

process.env.VERCEL_ENV='preview'
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
const saves=new Map()
const fetchBefore=globalThis.fetch
globalThis.fetch=async(url,opts)=>{
 if(!String(url).endsWith('/rest/v1/rpc/island_profile_v1'))throw Error('External database forbidden in showroom fixture')
 const {player,expected_revision,new_state}=JSON.parse(opts.body)
 const row=saves.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 saves.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const html=await readFile('dist/index.html')
const server=createServer(async(req,res)=>{
 if(req.url==='/api/game'||req.url==='/api/profile'){
  let body='';for await(const part of req)body+=part;req.body=body
  res.status=n=>{res.statusCode=n;return res}
  return req.url==='/api/game'?game(req,res):profile(req,res)
 }
 if(req.url?.startsWith('/api/')){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type','text/html');res.end(html)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const fixed=Date.UTC(2026,11,29,5),sku=3,price=furnishings[sku].price
await mkdir('.local-only',{recursive:true})
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
async function admit(role,width,height,seed=false){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width===390})
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.clock.setFixedTime(fixed)
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base)
 if(seed)await page.evaluate(home=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(home)),{...settlement(null),miles:10000})
 await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]');await page.selectOption('#mode',String(role));await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const pin=page.locator('#pinTray')
 if(!await page.isVisible('#graphicsQuality')){await page.click('#hudMore')}
 await page.click('#graphicsQuality')
 if(await pin.getAttribute('aria-pressed')!=='true')await pin.click()
 await page.keyboard.press('Escape')
 return {page,context,errors}
}
async function saved(page){await page.waitForSelector('#saveState[data-status=saved]',{state:'attached',timeout:30000})}
async function walk(page,key,name){
 await page.keyboard.press('KeyM');await page.locator('[data-walk="'+key+'"]').click()
 await page.waitForFunction(name=>!document.querySelector('#game').classList.contains('walking')&&!document.querySelector('#use').hidden&&(!name||document.querySelector('#use').textContent.includes(name)),name,{timeout:120000})
 await page.click('#use')
}
async function choose(page){
 await walk(page,'furniture','나뭇결 가구점');await page.waitForSelector('#game[data-shop=furniture]')
 await page.keyboard.down('ArrowUp')
 try{await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('또각'),undefined,{timeout:30000})}finally{await page.keyboard.up('ArrowUp')}
 await page.keyboard.down('ArrowRight')
 try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('딸기 스툴'),undefined,{timeout:30000})}
 finally{await page.keyboard.up('ArrowRight')}
 assert.match(await page.locator('#use').textContent(),/딸기 스툴/)
 await page.click('#use');const dialog=page.locator('#highStreet[open]');await dialog.waitFor()
 assert.equal(await dialog.locator('select').inputValue(),String(sku))
 await dialog.getByRole('button',{name:'돌려 보기'}).click()
 return dialog
}
async function buy(dialog){
 await dialog.locator('.buy').evaluate(btn=>{btn.click();btn.click();document.querySelector('#highStreet .buy').click()})
 await dialog.getByRole('button',{name:'닫기'}).click()
}
try{
 const a=await admit(0,1280,720,true)
 await saved(a.page);assert.equal(saves.get(0).state.home.miles,10000)
 const dialog=await choose(a.page)
 assert.equal(saves.get(0).state.home.miles,10000)
 await buy(dialog);await saved(a.page)
 assert.equal(saves.get(0).state.home.miles,10000-price)
 assert.deepEqual(saves.get(0).state.home.furniture,[sku])
 await a.page.click('#shopExit');await walk(a.page,'myHome')
 await a.page.waitForSelector('#openRoomDecor:visible')
 await a.page.click('#openRoomDecor');await a.page.locator('#roomDecor [data-part=furniture]').click()
 await a.page.locator('#roomDecor [data-piece="'+sku+'"]').click()
 await a.page.waitForSelector('#roomDecor [data-placed]')
 await a.page.locator('#roomDecor [data-move="rotate"]').click()
 await a.page.click('#saveRoomDecor');await saved(a.page)
 const home=structuredClone(saves.get(0).state.home)
 assert.ok(Object.values(home.furnitureRooms??{}).flat().some(p=>p.index===sku&&p.turn===1))
 assert.deepEqual(a.errors,[]);await a.context.close()
 // New context: no cache, no legacy migration, actual same authenticated seat.
 const restored=await admit(0,390,844)
 await saved(restored.page)
 await walk(restored.page,'myHome');await restored.page.waitForSelector('#openRoomDecor:visible')
 await restored.page.click('#openRoomDecor');await restored.page.locator('#roomDecor [data-part=furniture]').click()
 assert.equal(await restored.page.locator('#roomDecor [data-placed]').count(),1)
 assert.equal(await restored.page.locator('#roomDecor [data-piece="'+sku+'"]').count(),0)
 assert.deepEqual(saves.get(0).state.home.furnitureRooms,home.furnitureRooms)
 assert.equal(saves.get(0).state.home.miles,10000-price)
 await restored.page.screenshot({path:'.local-only/showroom-profile-restored.png'})
 await restored.page.click('#cancelRoomDecor')
 // Approach the stool with the actual room controls; stop at the first seat prompt.
 await restored.page.keyboard.down('ArrowLeft');await restored.page.keyboard.down('ArrowUp')
 try{await restored.page.waitForFunction(()=>Array.from(document.querySelectorAll('#game button')).some(el=>!el.hidden&&el.textContent.includes('스툴')&&el.textContent.includes('앉')),undefined,{timeout:30000})}
 finally{await restored.page.keyboard.up('ArrowLeft');await restored.page.keyboard.up('ArrowUp')}
 await restored.page.getByRole('button',{name:/스툴.*앉/}).click()
 await restored.page.waitForFunction(()=>Array.from(document.querySelectorAll('#game button')).some(el=>!el.hidden&&el.textContent.includes('일어나기')))
 assert.deepEqual(restored.errors,[]);await restored.context.close()
 const b=await admit(1,390,844,true)
 await saved(b.page);assert.equal(saves.get(1).state.home.miles,10000)
 await buy(await choose(b.page));await saved(b.page)
 assert.equal(saves.get(1).state.home.miles,10000-price);assert.deepEqual(saves.get(1).state.home.furniture,[sku])
 assert.equal(saves.get(0).state.home.miles,10000-price);assert.deepEqual(saves.get(0).state.home.furnitureRooms,home.furnitureRooms)
 assert.deepEqual(b.errors,[]);await b.context.close()
 console.log('PASS authenticated synthetic profiles: same stocked stool, one debit per seat, rotation and fresh-context restore, seat use, independent wallets')
}finally{await browser.close();server.close();globalThis.fetch=fetchBefore}
