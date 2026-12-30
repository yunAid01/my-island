import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {furnishings} from '../src/world/furniture/furniture.ts'

const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
await mkdir('.local-only',{recursive:true})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html)}
 else{res.statusCode=404;res.end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
async function login(page){
 await page.fill('#pass','local-showroom-review');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
}
const stock=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')??'{}'))
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width===390}),errors=[]
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.goto(url);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:10000})));await login(page)
  await page.keyboard.press('KeyM');await page.locator('[data-walk="furniture"]').click()
  await page.waitForFunction(()=>document.querySelector('#use')?.textContent.includes('나뭇결 가구점')&&!document.querySelector('#game').classList.contains('walking'),undefined,{timeout:120000})
  await page.click('#use');await page.waitForSelector('#game[data-shop=furniture]')
  assert.equal(await page.locator('#highStreet[open]').count(),0)
  await page.screenshot({path:'.local-only/showroom-'+width+'.png'})
  await page.keyboard.down('ArrowUp')
  try{await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('또각'),undefined,{timeout:30000})}finally{await page.keyboard.up('ArrowUp')}
  await page.keyboard.down('ArrowRight')
  try{await page.waitForFunction(()=>!document.querySelector('#use').hidden&&document.querySelector('#use').textContent.includes('딸기 스툴'),undefined,{timeout:30000})}
  finally{await page.keyboard.up('ArrowRight')}
  const prompt=await page.locator('#use').textContent()
  await page.screenshot({path:'.local-only/showroom-selected-'+width+'.png'})
  if(width===390)await page.locator('#use').tap();else await page.click('#use')
  const dialog=page.locator('#highStreet[open]');await dialog.waitFor()
  const index=Number(await dialog.locator('select').inputValue()),item=furnishings[index]
  assert.equal(await dialog.locator('[data-recommended]').count(),6)
  assert.ok(prompt.includes(item.name))
  assert.equal((await stock(page)).miles,10000)
  await dialog.locator('.buy').evaluate(btn=>{btn.click();btn.click();document.querySelector('#highStreet .buy').click()})
  assert.equal((await stock(page)).miles,10000-item.price)
  assert.deepEqual((await stock(page)).furniture,[index])
  await dialog.getByRole('button',{name:'닫기'}).click()
  await page.click('#shopExit');assert.equal(await page.locator('#game[data-shop]').count(),0)
  // The existing personal home and ledger must accept the same SKU bought in the showroom.
  await page.keyboard.press('KeyM');await page.locator('[data-walk="myHome"]').click()
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&!document.querySelector('#use').hidden,undefined,{timeout:120000})
  await page.click('#use');await page.waitForSelector('#openRoomDecor:visible',{timeout:30000})
  await page.click('#openRoomDecor');await page.locator('#roomDecor [data-part=furniture]').click()
  await page.locator('#roomDecor [data-piece="'+index+'"]').click()
  await page.waitForSelector('#roomDecor [data-placed]')
  await page.click('#saveRoomDecor')
  const after=await stock(page)
  assert.ok(Object.values(after.furnitureRooms??{}).flat().some(p=>p.index===index),'placed furniture persisted')
  await page.reload();await login(page)
  const restored=await stock(page);assert.deepEqual(restored.furniture,after.furniture);assert.deepEqual(restored.furnitureRooms,after.furnitureRooms);assert.equal(restored.miles,after.miles)
  assert.deepEqual(errors,[])
  console.log('PASS real map walk, walk-in shop SKU, one debit, home placement and reload',width,height,item.name)
  await page.close()
 }
}finally{await browser.close();server.close()}
