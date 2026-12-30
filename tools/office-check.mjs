// 업무 모드 in the built game: farm by pressing cells, the plain sheet, sound, drawing,
// and the way back. With PGLITE set, two members also swap a note and a letter.
// Run `npm run build` first. CHROMIUM_PATH picks the browser.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {settlement} from '../src/world/land/settlement.ts'
const out='.local-only/office/';await mkdir(out,{recursive:true})
const farm=now=>{
 const s=settlement(null);s.can=true;s.miles=640;s.stock=[12,7,3,5];s.harvested=31;s.seeds=[2,0,1]
 for(const [i,crop,ago] of [[0,-1,0],[1,0,-1],[2,1,9e5],[3,2,1e4],[4,3,9e5],[5,3,2e4]])s.plots[i]={crop,watered:ago<0||crop<0?-1:now-ago,dug:true}
 s.meadow={beds:Array.from({length:24},(_,i)=>i<3?{crop:i===1?2:-1,watered:i===1?now-7e4:-1,dug:true}:null),rails:[]}
 return JSON.stringify(s)
}
async function solo(width,height){
 const html=await readFile('dist/index.html','utf8'),bundle=await readFile('private/game.txt','utf8')
 const server=createServer((req,res)=>{
  if(req.url==='/api/game'){
   const pick=req.headers['x-island-role']==='choose'
   res.setHeader('Content-Type',pick?'application/json':'text/plain');res.end(pick?JSON.stringify({group:'owners'}):bundle)
  }else{res.setHeader('Content-Type','text/html');res.end(html)}
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const base='http://127.0.0.1:'+server.address().port,phone=width<500
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone}),errors=[],shot=n=>page.screenshot({path:out+n+'-'+width+'.png'})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>/^(blob|data):/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.addInitScript(home=>{localStorage.setItem('kkuik.homestead.v1',home)
   window.draws=0
   for(const kind of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const was=WebGL2RenderingContext.prototype[kind];WebGL2RenderingContext.prototype[kind]=function(...a){window.draws++;return was.apply(this,a)}}
  },farm(Date.now()))
  await page.goto(base+'/?office=1');await page.fill('#pass','office-local');await page.click('#login button[type=submit]')
  await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:100000});await page.waitForSelector('#deskMode',{state:'attached'})
  const title=await page.title(),sheet=page.locator('#office')
  await page.click('#hudMore');await page.waitForTimeout(700);await shot('1-tray')
  await page.click('#deskMode');await sheet.waitFor()
  const cell=(r,c)=>sheet.locator(`td[data-at="${r}/${c}"]`),text=(r,c)=>cell(r,c).innerText()
  const rows=async()=>Promise.all([4,5,6,7,8,9].map(r=>text(r,4)))
  assert.deepEqual(await rows(),['발주 대기','검수 필요','출고 가능','진행 중','출고 가능','진행 중'])
  assert.doesNotMatch(await page.title(),/죽전|숲|꾸익/)
  await page.waitForTimeout(500);await shot('2-stock')
  // Nothing is drawn while the sheet is up.
  const before=await page.evaluate(()=>window.draws);await page.waitForTimeout(1500)
  assert.equal(await page.evaluate(()=>window.draws),before)
  // Three jobs in a row: water, harvest, plant.
  await cell(5,4).click();await cell(6,4).click();await cell(4,4).click()
  await sheet.locator('.list button').first().waitFor();await shot('3-order')
  await sheet.locator('.list button').first().click()
  await page.waitForTimeout(300);await shot('4-working')
  await page.waitForFunction(()=>{const at=r=>document.querySelector(`#office td[data-at="${r}/4"]`).textContent;return at(5)==='진행 중'&&at(6)==='등록 전'&&at(4)==='검수 필요'},null,{timeout:60000})
  // The arrow keys move the cell, not the player.
  await cell(4,0).click();await page.keyboard.press('ArrowDown');assert.equal(await sheet.locator('.fx output').innerText(),'A6')
  for(const key of phone?[null]:['Escape','`']){
   if(key)await page.keyboard.press(key);else await sheet.getByText('보기 전환').click()
   assert.match(await sheet.innerText(),/비품 관리 대장/);assert.doesNotMatch(await sheet.innerText(),/재고 현황|문의|메모|문서 닫기|꾸익/)
   await shot('5-plain')
   if(key)await page.keyboard.press(key);else await sheet.getByText('보기 전환').click()
   assert.match(await sheet.innerText(),/재고 현황/)
  }
  await sheet.getByText('문의 접수').click();await page.waitForTimeout(200);assert.match(await sheet.innerText(),/접수 내역이 없습니다/)
  await sheet.getByText('문서 닫기').click();await sheet.waitFor({state:'hidden'})
  await page.waitForFunction(was=>document.title===was,title,{timeout:5000})
  const after=await page.evaluate(()=>window.draws);await page.waitForTimeout(1500)
  assert.ok(await page.evaluate(()=>window.draws)>after,'the island is drawn again');await shot('6-back')
  // The key works over an open menu too.
  if(!phone){await page.keyboard.press('g');await page.waitForTimeout(400);await page.keyboard.press('`');await sheet.waitFor();await sheet.getByText('문서 닫기').click()}
  assert.deepEqual(errors,[]);console.log('PASS office',width,height)
 }finally{await browser.close();server.close()}
}
async function together(){
 const {localIsland}=await import('./four-worlds/browser.mjs'),isle=await localIsland()
 try{
  // Alone at home, then a friend writes from another computer.
  const [a,b]=await Promise.all([isle.join('DKRC','jiwon',{size:{width:1280,height:760},fps:8}),isle.join('DKRC','yejin',{fps:4})])
  await a.p.waitForFunction(()=>/2 \/ /.test(document.getElementById('linkState').textContent),null,{timeout:60000})
  await a.p.keyboard.press('`');const sheet=a.p.locator('#office');await sheet.waitFor()
  const tell=async words=>{await b.p.evaluate(()=>document.getElementById('chatToggle').click());await b.p.fill('#chatPanel input',words);await b.p.keyboard.press('Enter');await b.p.keyboard.press('Escape')}
  await tell('오늘 저녁에 낚시하러 갈래?')
  await sheet.locator('.pop:not([hidden])').waitFor({timeout:20000});await a.p.waitForTimeout(500);await a.p.screenshot({path:out+'7-note.png'})
  await sheet.locator('.pop').click();await sheet.locator('.notes input').fill('좋아 7시에 보자');await a.p.keyboard.press('Enter')
  await b.p.waitForFunction(()=>document.querySelector('#chatPanel ol').textContent.includes('7시에 보자'),null,{timeout:20000})
  await a.p.screenshot({path:out+'8-notes.png'})
  // A note that lands on the plain sheet stays out of sight until it is put away.
  await a.p.keyboard.press('Escape');await tell('나 먼저 가 있을게');await a.p.waitForTimeout(2500)
  assert.doesNotMatch(await sheet.innerText(),/먼저|메모/);assert.equal(await sheet.locator('.pop').isVisible(),false)
  await a.p.keyboard.press('Escape');assert.match(await sheet.innerText(),/메모 \(1\)/)
  await sheet.getByText('문의 접수').click()
  await sheet.getByText('작성',{exact:true}).first().click();await a.p.keyboard.type('물고기 고마워!');await a.p.keyboard.press('Enter')
  await sheet.getByText('발송 완료').waitFor({timeout:20000});await a.p.screenshot({path:out+'9-letters.png'})
  assert.deepEqual(isle.errors.filter(e=>!/404/.test(e)),[],String(isle.requests.filter(r=>r[2]>=400)));console.log('PASS office together',isle.requests.filter(r=>r[2]>=400).join(' '))
 }finally{await isle.close()}
}
const jobs=[()=>solo(1280,760),()=>solo(390,844),...(process.env.PGLITE?[together]:[])]
const done=await Promise.allSettled(jobs.map(run=>run()))
for(const r of done)if(r.status==='rejected')console.error(r.reason)
process.exit(done.some(r=>r.status==='rejected')?1:0)
