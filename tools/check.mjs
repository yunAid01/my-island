import {pinMenu} from './pinned-menu.mjs'
import {checkVillageTour} from './village-tour-check.mjs'
import {checkYard} from './yard-check.mjs'
import {capture} from './motion-capture.mjs'
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {perform,settlement} from '../src/world/settlement.ts'
import {expectResidentLine,changeNeighborOutfit} from './check-resident-dialogue.mjs'
import assert from 'node:assert/strict'
import {payFare} from './travel-pass.mjs'
import {randomUUID} from 'node:crypto'
import {browserParts} from './check-parts.mjs'
const part=process.argv[2],port=4173+Math.max(0,browserParts.indexOf(part)) // no part runs all in turn
assert.ok(!part||browserParts.includes(part),'Unknown part '+part)
process.env.ISLAND_PASS=randomUUID()
process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
// Replace only the database transport. No cloud keys or real player data in CI.
const saves=new Map()
const field=settlement(null)
field.can=true
field.plots=field.plots.slice(0,4)
const collected=[[0,0,0],[0,0,0]]
let gardenRevision=0
const originalFetch=globalThis.fetch
globalThis.fetch=async(url,opts)=>{
 if(String(url).endsWith('/rest/v1/rpc/island_garden_v1')){
  const {command,player}=JSON.parse(opts.body)
  const now=Date.now()
  let changed=false
  if(command.op==='seed'&&!gardenRevision){field.plots=command.plots;changed=true}
  if(command.index!==undefined&&JSON.stringify(field.plots[command.index])===JSON.stringify(command.expected)){
   changed=perform(field,{type:command.op,i:command.index,crop:command.crop},now+(command.op==='water'?900:0))
   if(changed&&command.op==='harvest')collected[player][command.expected.crop]++
  }
  if(changed)gardenRevision++
  return Response.json({revision:gardenRevision,receipts:collected[player],now,plots:gardenRevision?field.plots:null,changed})
 }
 if(!String(url).endsWith('/rest/v1/rpc/island_profile_v1'))return originalFetch(url,opts)
 const {player,expected_revision,new_state}=JSON.parse(opts.body)
 const row=saves.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 saves.set(player,{revision:row.revision+1,state:new_state})
 return Response.json({revision:row.revision+1})
}
const server=createServer(async(req,res)=>{
 if(req.url==='/api/game'||req.url==='/api/profile'||req.url==='/api/garden'){
  let body=''
  for await(const part of req)body+=part
  req.body=body
  res.status=n=>{res.statusCode=n;return res}
  return req.url==='/api/game'?game(req,res):req.url==='/api/garden'?garden(req,res):profile(req,res)
 }
 res.setHeader('Content-Type','text/html')
 res.end(await readFile('dist/index.html'))
}).listen(port,'127.0.0.1')
async function enterIsland(page,role){
 await page.fill('#pass',process.env.ISLAND_PASS)
 await page.click('#login button[type=submit]')
 await page.selectOption('#mode',role)
 await page.click('#login button[type=submit]')
}
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
try{
 if(!part||part==='shows')await shows()
 if(!part||part==='together')await together()
 for(const [w,h] of [[1280,800],[390,844]]){
  if(!part||part===String(w))await alone(w,h)
  if(!part||part===w+'-village')await village(w,h)
 }
}finally{await browser.close();server.close()}
async function shows(){
 await (await import('./fair-check.mjs')).checkFair(browser)
 const portals=await import('./portal-check.mjs')
 await portals.checkVoyage(browser)
 await portals.checkPortal(browser)
 await (await import('./ride-check.mjs')).checkRides(browser,true)
 await capture(browser)
 await capture(browser,true)
}
async function together(){
 const clients=await Promise.all([0,1].map(async role=>{
  const page=await browser.newPage({viewport:{width:480,height:680}})
  await page.goto('http://127.0.0.1:'+port+'/')
  if(role)await page.evaluate(home=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(home)),{...settlement(null),can:true})
  await enterIsland(page,String(role))
  return page
 }))
 try{
  await Promise.all(clients.map(async (page,i)=>{
   await page.waitForFunction(name=>document.querySelector('#linkState')?.textContent.includes(name+' · 함께 산책 중'),i?'윤꾸익':'박꾸익',{timeout:75000})
   assert.equal(await page.isVisible('#switch'),false)
  }))
  console.log('paired sessions exchanged positions')
  const [host,guest]=clients
  await host.click('#chatToggle')
  await host.fill('#chatPanel input','같이 얼음섬 갈까?')
  await host.press('#chatPanel input','Enter')
  await guest.waitForFunction(()=>document.querySelector('.speech.role0 span')?.textContent==='같이 얼음섬 갈까?')
  await host.waitForFunction(()=>document.querySelector('#chatPanel em')?.textContent==='전달됨')
  await host.keyboard.press('Escape')
  await guest.click('#chatToggle')
  assert.equal(await guest.locator('#chatPanel li.role0 span').innerText(),'같이 얼음섬 갈까?')
  await guest.fill('#chatPanel input','응! 같이 가자 🐾')
  await guest.click('#chatPanel button[type=submit]')
  await host.waitForSelector('#chatToggle:text("대화 1")')
  await host.click('#chatToggle')
  await host.waitForSelector('#chatPanel li.role1 span:visible')
  assert.deepEqual(await host.locator('#chatPanel li.role1 span').allInnerTexts(),['응! 같이 가자 🐾'])
  await guest.waitForFunction(()=>document.querySelector('#chatPanel em')?.textContent==='전달됨')
  await host.screenshot({path:'screen-chat-reply.jpg'})
  await Promise.all(clients.map(p=>p.keyboard.press('Escape')))
  await Promise.all(clients.map(async p=>{
   await p.click('#residents')
   await p.locator('[data-neighbor=park-pup] .visit').click()
   await p.waitForSelector('#neighborPanel .outfit:has-text("1/3")',{timeout:60000})
   assert.equal(await p.innerText('#neighborName'),'수빈')
  }))
  await changeNeighborOutfit(host,guest,'park-pup',1)
  await changeNeighborOutfit(guest,host,'park-pup',2)
  await Promise.all(clients.map(p=>p.waitForSelector('#saveState[data-status=saved]',{state:'attached'})))
  assert.equal(saves.get(0)?.state.looks[2],1)
  assert.equal(saves.get(1)?.state.looks[2],2)
  await Promise.all(clients.map(async (p,i)=>{
   await p.screenshot({path:'screen-wardrobe-'+i+'.jpg'})
   await p.click('.houseVisit')
   await p.waitForSelector('#game[data-roommates="'+(i^1)+'"]',{state:'attached',timeout:60000})
   await p.setViewportSize(i?{width:390,height:844}:{width:1280,height:800})
   await p.waitForSelector('#cottageTitle')
   await p.screenshot({path:'screen-roommates-'+(i?'phone':'desktop')+'.jpg'})
  }))
  await guest.click('.leaveHouse')
  await host.waitForSelector('#game[data-roommates=""]',{state:'attached'})
  await host.click('.leaveHouse')
  await Promise.all(clients.map(p=>p.setViewportSize({width:480,height:680})))
  console.log('both clients share the last outfit and preserve their separate saves')
  await host.click('#satchel')
  await host.click('#openAvatars')
  await host.click('#avatarPicker [data-avatar=hyoseon]')
  await host.click('#avatarPicker [data-choose-avatar]')
  await guest.waitForSelector('#linkState[data-avatar=hyoseon]',{state:'attached',timeout:60000})
  await host.click('#satchel')
  await host.click('[data-view=pets]')
  await host.click('[data-outfit=base]')
  await guest.waitForSelector('#linkState[data-boksul=pajamas]')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.equal(saves.get(0)?.state.boksul,'pajamas')
  assert.equal(saves.get(1)?.state.boksul,undefined)
  await host.click('[data-pet=tiger]')
  await host.click('[data-outfit=bunny]')
  await guest.waitForFunction(()=>JSON.parse(document.querySelector('#linkState').dataset.outfits).tiger==='bunny')
  await host.click('[data-pet=dragon]')
  await host.click('[data-outfit=star]')
  await guest.waitForFunction(()=>JSON.parse(document.querySelector('#linkState').dataset.outfits).dragon==='star')
  await host.click('[data-care=play]')
  assert.match(await host.innerText('.dragonCare output'),/뛰어/)
  await guest.click('#satchel')
  await guest.click('[data-view=pets]')
  assert.equal(await guest.locator('[data-pet=tiger]').count(),0)
  await guest.click('[data-pet=dragon]')
  for(const look of ['acorn','star']){
   await guest.click('[data-outfit='+look+']')
   await host.waitForFunction(look=>JSON.parse(document.querySelector('#linkState').dataset.outfits).dragon===look,look)
  }
  for(const action of ['pet','snack','play'])await guest.click('[data-care='+action+']')
  assert.match(await guest.innerText('.dragonCare output'),/뛰어/)
  await guest.screenshot({path:'screen-dragon.jpg'})
  await guest.click('[data-outfit=sheep]')
  await host.waitForFunction(()=>JSON.parse(document.querySelector('#linkState').dataset.outfits).dragon==='sheep')
  await Promise.all(clients.map(p=>p.waitForSelector('#saveState[data-status=saved]',{state:'attached'})))
  assert.equal(saves.get(0).state.petOutfits.tiger,'bunny')
  assert.equal(saves.get(0).state.petOutfits.dragon,'star')
  assert.deepEqual(saves.get(1).state.petOutfits,{dragon:'sheep'})
  await guest.click('#closeBag')
  await host.click('[data-view=bag]')
  await host.click('#fishBook [data-tool="net"]')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.equal(saves.get(0)?.state.tool,'net')
  await guest.waitForSelector('#linkState[data-tool="net"]')
  const controlBounds=()=>host.locator('#tools,#satchel').evaluateAll(buttons=>buttons.map(button=>{
   const {x,y,width,height}=button.getBoundingClientRect()
   return [x,y,width,height]
  }))
  const beforePlay=await controlBounds()
  assert.equal(beforePlay.length,2)
  await host.click('#play')
  await host.click('[data-game=swing]')
  await guest.waitForFunction(()=>document.querySelector('#linkState').textContent.includes('그네'))
  assert.deepEqual(await controlBounds(),beforePlay,'swing must not move the gear controls')
  await host.click('#play')
  assert.deepEqual(await controlBounds(),beforePlay,'ending a swing must keep the controls in place')
  for(const game of ['dance','twirl','disco']){
   await Promise.all(clients.map(async p=>{await p.click('#play');await p.click('[data-game='+game+']')}))
   await Promise.all(clients.map(p=>p.waitForSelector('#linkState[data-action='+game+']')))
   await Promise.all(clients.map(p=>p.click('#play')))
  }
  const openField=async p=>{
   await p.click('#tools')
   await p.click('[data-job="tab0"]')
  }
  const doJob=async (actor,observer,job)=>{
   console.log('two players, job',job)
   const seen=observer.waitForFunction(action=>{
    const peer=document.querySelector('#linkState').dataset
    return peer.action===action&&peer.plot==='0'&&Math.abs(Number(peer.x)+17.5)<.15&&Math.abs(Number(peer.z)-12.94)<.15
   },job,{timeout:90000,polling:'raf'})
   await Promise.all([seen,actor.click('[data-job="'+job+'0"]')])
   if(job==='dig'||job==='harvest'){
    await actor.waitForTimeout(1050)
    await actor.screenshot({path:'screen-garden-'+job+'.jpg'})
   }
   await actor.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:60000})
  }
  await openField(host)
  await doJob(host,guest,'dig')
  await openField(host)
  await doJob(host,guest,'plant')
  await openField(guest)
  await guest.waitForSelector('#studio article:has-text("당근 씨앗")')
  await guest.screenshot({path:'screen-shared-garden.jpg'})
  await doJob(guest,host,'water')
  assert.ok(field.plots[0].watered>0)
  await Promise.all(clients.map(openField))
  await Promise.all(clients.map(p=>p.waitForSelector('#studio article:has-text("자라는 중")')))
  const seconds=await Promise.all(clients.map(p=>p.locator('#studio article span').first().innerText()))
  const counts=seconds.map(s=>Number(s.match(/(\d+)초/)?.[1]))
  assert.ok(Math.abs(counts[0]-counts[1])<=2,'growth timer mismatch '+seconds.join(' / '))
  console.log('both players growing the same carrot',seconds)
  await Promise.all(clients.map(p=>p.waitForSelector('[data-job="harvest0"]',{timeout:70000})))
  await guest.keyboard.press('Escape')
  await doJob(host,guest,'harvest')
  await openField(guest)
  await guest.waitForSelector('[data-job="dig0"]')
  await guest.keyboard.press('Escape')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.deepEqual(saves.get(0).state.receipts,[1,0,0])
  assert.deepEqual(saves.get(0).state.home.stock,[1,0,0])
  assert.deepEqual(saves.get(1).state.home.stock,[0,0,0])
  console.log('both clients saw plot 1 and partner actions, exactly one harvest')
  await openField(host)
  for(const [patch,index] of [[1,7],[2,11]]){
   await host.click('[data-job=patch'+patch+']')
   await host.waitForSelector('[data-job=dig'+index+']')
  }
  await host.screenshot({path:'screen-gardens.jpg'})
  await host.keyboard.press('Escape')
  await host.click('#mapBtn')
  await host.click('#chart [data-id=ice]')
  await host.click('#board');await payFare(host)
  await guest.waitForSelector('#together[open]')
  assert.match(await guest.innerText('#together'),/얼음섬/)
  await guest.click('#together button:first-of-type')
  try{
   await Promise.all(clients.map(page=>page.waitForFunction(()=>document.querySelector('#place').textContent==='얼음섬',null,{timeout:130000})))
  }catch(error){
   // Record both clients on failure without accepting a failed trip.
   for(const [role,page] of clients.entries()){
    console.error('joint voyage failure',role,await page.evaluate(()=>({
     place:document.querySelector('#place')?.textContent,route:document.querySelector('#route')?.hidden?'':document.querySelector('#route')?.textContent,
     walking:document.querySelector('#game')?.classList.contains('walking'),
     dialogue:document.querySelector('#together')?.open?document.querySelector('#together')?.textContent:'',
     note:document.querySelector('#note')?.textContent,peer:{...document.querySelector('#linkState')?.dataset}
    })).catch(()=>null))
    await page.screenshot({path:'screen-voyage-failure-'+role+'.jpg'}).catch(()=>{})
   }
   throw error
  }
  await clients[0].screenshot({path:'screen-pair.jpg'})
  await host.click('#leave')
  await host.waitForSelector('#login:visible')
  assert.equal(saves.get(0)?.state.spot.zone,'ice')
  const phone=await browser.newPage({viewport:{width:390,height:844}})
  try{
   await phone.goto('http://127.0.0.1:'+port+'/')
   await enterIsland(phone,'0')
   await phone.waitForSelector('#game:visible',{timeout:60000})
   assert.equal(await phone.innerText('#place'),'얼음섬')
   await phone.waitForSelector('#linkState[data-zone=ice]')
   await guest.waitForSelector('#linkState[data-zone=ice][data-tool=net]')
   await phone.waitForFunction(()=>JSON.parse(localStorage.getItem('kkuik.profile.v1.0'))?.state.home.stock[0]===1)
   assert.equal(await phone.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.profile.v1.0')).state.looks[2]),1)
   await phone.click('#satchel')
   assert.equal(await phone.getAttribute('#fishBook [data-tool="net"]','aria-pressed'),'true')
   assert.equal(await phone.getAttribute('#fishBook [data-item=carrot]','data-count'),'1')
   await phone.screenshot({path:'screen-profile-resume.jpg'})
   await phone.click('[data-view=pets]')
   assert.equal(await phone.getAttribute('[data-outfit=base]','aria-pressed'),'true')
   await phone.click('[data-pet=tiger]')
   assert.equal(await phone.getAttribute('[data-outfit=bunny]','aria-pressed'),'true')
   console.log('chat delivered in both directions, inventory and island restored on a fresh client')
  }finally{await phone.close()}
 }finally{await Promise.all(clients.map(p=>p.close()))}
}
async function open(width,height){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('http://127.0.0.1:'+port+'/')
  return {page,errors}
}
async function village(width,height){
  const {page,errors}=await open(width,height)
  await enterIsland(page,'-1')
  await page.waitForSelector('#game',{timeout:60000})
  await page.click('#switch')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  await checkVillageTour(page,width)
  assert.deepEqual(errors,[])
  await page.close()
}
async function alone(width,height){
  const {page,errors}=await open(width,height)
  await page.waitForSelector('#arrival-art')
  await page.screenshot({path:'screen-winter-'+width+'.jpg'})
  await enterIsland(page,'-1')
  await page.waitForSelector('#game',{timeout:60000})
  await page.screenshot({path:'screen-stickers-'+width+'.jpg'})
  await page.click('#quests')
  await page.waitForSelector('#questPages[open]')
  await page.screenshot({path:'screen-quests-'+width+'.jpg'})
  await page.click('#questTales')
  await page.waitForSelector('#islandTale[open]')
  await page.screenshot({path:'screen-lanterns-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  await page.click('#play')
  await page.waitForSelector('#visitBarbecue')
  await page.screenshot({path:'screen-picnic-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  await page.click('#residents')
  assert.deepEqual(await page.locator('.neighborList strong').allTextContents(),['효선','혜린','수빈','경민','서영'])
  await page.screenshot({path:'screen-residents-'+width+'.jpg'})
  await page.locator('[data-neighbor=kang] .visit').click()
  await page.waitForSelector('#neighborPanel .letter')
  assert.equal(await page.innerText('#neighborName'),'경민')
  assert.equal(await page.innerText('#neighborPanel .letter'),'부탁 받기')
  await page.waitForSelector('#neighborPanel .outfit')
  await page.waitForTimeout(900)
  await page.screenshot({path:'screen-cake-'+width+'.jpg'})
  await page.click('#neighborPanel .next')
  await expectResidentLine(page,'kang',0,1)
  await page.click('#neighborPanel .outfit')
  await expectResidentLine(page,'kang',1,0)
  assert.equal(await page.innerText('#neighborPanel .next'),'다음 이야기')
  await page.waitForTimeout(750)
  await page.screenshot({path:'screen-neighbor-'+width+'.jpg'})
  await page.click('#neighborPanel .letter')
  await page.waitForSelector('#use:has-text("경민 · 인사하기")')
  await page.click('#use')
  await page.waitForSelector('#neighborPanel[open]')
  assert.equal(await page.innerText('#neighborName'),'경민')
  assert.equal(await page.innerText('#neighborPanel .letter'),'부탁 확인')
  assert.equal(await page.getByRole('button',{name:'부탁 받기',exact:true}).count(),0)
  await page.keyboard.press('Escape')
  await page.click('#residents')
  await page.locator('[data-neighbor=park-pup] .visit').click()
  await page.waitForSelector('#neighborPanel .letter')
  assert.equal(await page.innerText('#neighborName'),'수빈')
  assert.equal(await page.innerText('#neighborPanel .letter'),'편지 전달')
  await page.waitForTimeout(750)
  await page.screenshot({path:'screen-park-home-'+width+'.jpg'})
  await page.click('#neighborPanel .letter')
  for(const [i,name] of [[2,'서영'],[3,'효선'],[4,'혜린']]){
   await page.click('#residents')
   await page.locator('.neighborList li').filter({hasText:name}).locator('.visit').click()
   await page.waitForSelector('#neighborPanel .outfit')
   assert.equal(await page.innerText('#neighborName'),name)
   await page.waitForTimeout(750)
   await page.screenshot({path:'screen-home-'+i+'-'+width+'.jpg'})
   await page.click('.houseVisit')
   await page.waitForSelector('#cottageTitle')
   assert.equal(await page.innerText('#cottageTitle'),name+'의 집')
   assert.equal(await page.locator('#neighborPanel').evaluate(el=>getComputedStyle(el,'::backdrop').backdropFilter),'none','keep the resident and the room in focus')
   assert.equal(await page.locator('.partyDock, #openRoomDecor:visible').count(),0)
   await page.waitForSelector('[data-spot=hobby]:visible')
   if(i===3)await page.screenshot({path:'screen-cottage-'+width+'.jpg'})
   await page.click('[data-spot=hobby]')
   await page.waitForSelector('#cottageActivity')
   await page.keyboard.press('Escape')
   await page.waitForSelector('#cottageActivity',{state:'detached'})
   await page.click('.leaveHouse')
   await page.waitForSelector('#neighborPanel',{state:'hidden'})
  }
  await page.click('#residents')
  assert.equal(await page.locator('.bottaNeighbor').count(),4)
  await page.click('.visitBotta:not(.visitSister)')
  await page.waitForSelector('#bottaVisit[open]',{timeout:90000})
  await page.click('#bottaVisit button:has-text("운동부터")')
  assert.match(await page.innerText('#bottaVisit p'),/아령/)
  await page.waitForSelector('#bottaTitle:has-text("김호빈")')
  assert.match(await page.innerText('#bottaVisit p'),/가벼워지는/)
  await page.waitForTimeout(800)
  await page.screenshot({path:'screen-botta-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  console.log('five residents, three home visits, outfit change, letter delivery and food shoot verified',width)
  await checkYard(page,width)
  await page.click('#satchel')
  await page.click('#openTales')
  await page.waitForSelector('#islandTale[open]')
  assert.equal(await page.locator('#islandTale nav button').count(),7)
  await page.click('#islandTale [data-island=squirrel]')
  // Four original resident clues plus three story acts and a paired-island coda.
  const taleArticles=page.locator('#islandTale article')
  assert.equal(await taleArticles.count(),8)
  assert.match(await page.innerText('#islandTale h3'),/0\/4장/)
  assert.match(await taleArticles.nth(0).innerText(),/제1장 · 주민 1명 만나기/)
  assert.match(await taleArticles.nth(1).innerText(),/제2장 · 주민 2명 만나기/)
  assert.match(await taleArticles.nth(2).innerText(),/제3장 · 주민 4명 만나기/)
  assert.match(await taleArticles.nth(3).innerText(),/후일담 · 두 섬의 기억/)
  assert.equal(await page.locator('#islandTale article.unheard').count(),8)
  await page.screenshot({path:'screen-tales-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  await page.click('#satchel')
  assert.ok(await page.isDisabled('[data-tool="axe"]'))
  await page.screenshot({path:'screen-carry-bag-'+width+'.jpg'})
  assert.ok(await page.locator('#fishBook .bagBody').evaluate(b=>b.scrollWidth<=b.clientWidth+2))
  await page.click('[data-view=pets]')
  assert.equal(await page.getAttribute('[data-outfit=sheep]','aria-pressed'),'true')
  await page.waitForSelector('.petStage canvas')
  assert.ok(await page.locator('#fishBook').evaluate(b=>b.scrollWidth<=b.clientWidth+2))
  await page.screenshot({path:'screen-boksul-'+width+'.jpg'})
  await page.click('[data-outfit=base]')
  assert.equal(await page.getAttribute('[data-outfit=base]','aria-pressed'),'true')
  await page.click('[data-outfit=sheep]')
  await page.click('[data-pet=curl]')
  await page.click('[data-outfit=bunny]')
  await page.click('.petStage button:last-of-type')
  assert.equal(await page.getAttribute('[data-outfit=bunny]','aria-pressed'),'true')
  assert.ok(await page.locator('#fishBook .bagBody').evaluate(b=>b.scrollWidth<=b.clientWidth+2))
  await page.screenshot({path:'screen-bunny-'+width+'.jpg'})
  await page.click('[data-pet=boksul]')
  assert.equal(await page.getAttribute('[data-outfit=sheep]','aria-pressed'),'true')
  await page.click('[data-view=bag]')
  // The bag opens on what you own; show the empty slots before picking one.
  await page.click('#fishBook [data-group=all]')
  await page.click('#fishBook [data-item=pumpkin]')
  assert.ok(await page.isVisible('#fishBook [data-item=rice]'))
  assert.match(await page.innerText('.stockHint'),/68마일/)
  assert.equal(await page.getAttribute('[data-item=pumpkin]','aria-pressed'),'true')
  await page.click('#fishBook [data-group=most]')
  assert.equal(await page.getAttribute('#fishBook [data-group=most]','aria-pressed'),'true')
  assert.equal(await page.locator('#fishBook [data-count="0"]').count(),0)
  await page.waitForSelector('.stampPage .stamp')
  assert.equal(await page.locator('.stampPage .stamp').count(),9)
  await page.click('[data-tool="rod"]')
  await page.keyboard.down('ArrowDown')
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>0)
  await page.keyboard.up('ArrowDown')
  await page.screenshot({path:'screen-walk-tool-'+width+'.jpg'})
  await page.click('#chatToggle')
  await page.fill('#chatPanel input','같이 눈썰매 타러 갈래?')
  await page.press('#chatPanel input','Enter')
  await page.waitForSelector('.speech.role0:visible')
  await page.screenshot({path:'screen-chat-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  await page.click('#switch')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  await page.click('#zoom')
  await page.click('#wave')
  await page.screenshot({path:'screen-'+width+'.jpg'})
  console.log('tools',width)
  await page.click('#tools')
  await page.waitForSelector('#studio[open]')
  await page.screenshot({path:'screen-tools-'+width+'.jpg'})
  await page.click('[data-job="tab3"]')
  try{
   await page.click('[data-job="bait0"]')
  }catch(error){
   console.error('mile shop failure',width,await page.evaluate(()=>({walking:document.querySelector('#game')?.classList.contains('walking'),
    note:document.querySelector('#note')?.textContent,studio:document.querySelector('#studio')?.open})).catch(()=>null))
   await page.screenshot({path:'screen-mile-shop-failure-'+width+'.jpg'}).catch(()=>{})
   throw error
  }
  console.log('mile shop reached and purchased bait',width)
  await page.click('[data-job="axe0"]')
  assert.equal(await page.isDisabled('[data-job="axe0"]'),true)
  await page.click('[data-job="tab0"]')
  await page.click('[data-job="dig0"]')
  await page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'))
  await page.keyboard.press('KeyT')
  await page.click('[data-job="tab0"]')
  await page.waitForSelector('[data-job="plant0"]')
  await page.click('[data-job=seed3]')
  assert.match(await page.innerText('[data-job="plant0"]'),/벼 심기/)
  await page.click('[data-job=seed0]')
  if(width===1280){
   const finish=async selector=>{
    await page.locator(selector).click()
    await page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'))
    await page.keyboard.press('KeyT')
    await page.waitForSelector('#studio[open]')
   }
   console.log('planting',width)
   await finish('[data-job="plant0"]')
   await page.click('[data-job="tab3"]')
   await page.click('[data-job="can0"]')
   await page.click('[data-job="tab0"]')
   await finish('[data-job="water0"]')
   for(let n=0;n<4;n++){
    await page.click('[data-job="tab1"]')
    await finish('[data-job^="chop"]')
   }
   await page.click('[data-job="tab2"]')
   await finish('[data-job="build0"]')
   await page.click('[data-job="tab2"]')
   await page.waitForSelector('[data-job="visit0"]')
   await page.click('[data-job="bench"]')
   assert.ok(await page.isDisabled('[data-job="craft-axe"]'))
   await page.screenshot({path:'screen-workbench.jpg'})
   await page.keyboard.press('Escape')
   await page.waitForSelector('#use:visible')
   await page.keyboard.press('Space')
   await page.waitForSelector('#game.indoors')
   await page.screenshot({path:'screen-annex.jpg'})
   for(const kind of ['cookie','tea']){
    await page.click('#roomSnack')
    await page.click('#snackTray [data-snack='+kind+']')
    await page.waitForTimeout(1350)
    await page.screenshot({path:'screen-snack-'+kind+'.jpg'})
    await page.waitForSelector('#roomSnack:visible')
   }
   await page.click('#openRoomDecor')
   await page.click('#roomDecor [data-part=bedside]')
   assert.equal(await page.locator('#roomDecor').evaluate(el=>getComputedStyle(el,'::backdrop').backdropFilter),'none','preserve the furniture preview')
   await page.click('#roomDecor [data-choice="1"]')
   await page.click('#saveRoomDecor')
   await page.click('#openRoomDecor')
   await page.click('#roomDecor [data-part=bedside]')
   assert.equal(await page.getAttribute('#roomDecor [data-choice="1"]','aria-pressed'),'true')
   await page.screenshot({path:'screen-room-editor.jpg'})
   await page.keyboard.press('Escape')
   await page.waitForSelector('#roomDecor',{state:'hidden'})
   assert.ok(await page.isVisible('#openRoomDecor'))
  }
  await page.keyboard.press('Escape')
  console.log('bag',width)
  await page.click('#satchel')
  await page.getByRole('button',{name:/도감 ·/}).click()
  assert.equal(await page.locator('#fishBook article').count(),162)
  await page.screenshot({path:'screen-fish-book-'+width+'.jpg'})
  await page.fill('#fishSearch','102')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),1)
  await page.click('#fishBook article:not([hidden]) [data-study]')
  await page.waitForSelector('.studySheet')
  await page.waitForTimeout(450)
  await page.screenshot({path:'screen-study-'+width+'.jpg'})
  await page.keyboard.press('Escape')
  assert.equal(await page.inputValue('#fishSearch'),'102')
  await page.press('#fishSearch','Escape')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),162)
  await page.selectOption('#fishFilter','home')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),18)
  await page.selectOption('#fishPeriod','rare')
  assert.equal(await page.locator('#fishBook article:not([hidden])').count(),5)
  await page.keyboard.press('Escape')
  await page.click('#fish')
  await page.waitForFunction(()=>!document.querySelector('#game').classList.contains('walking')&&document.querySelector('#fish').textContent==='낚싯대 던지기')
  await page.keyboard.press('KeyF')
  await page.waitForSelector('#hookHint')
  await page.keyboard.press('Escape')
  await page.click('#mapBtn')
  await page.click('[data-id="ice"]')
  assert.equal(await page.getAttribute('[data-id="lava"]','class'),'rival')
  await page.screenshot({path:'screen-map-'+width+'.jpg'})
  await page.click('#fold')
  await page.press('#openAtlas','Enter')
  await page.screenshot({path:'screen-home-'+width+'.jpg'})
  for(const name of ['용암섬','하늘섬','얼음섬','아마존섬','심해섬','사막섬','다람쥐섬']){
    console.log('review',width,name)
    await page.press('#next','Enter')
    assert.equal(await page.innerText('#region'),name)
    if(width===1280) await page.screenshot({path:'screen-'+name+'.jpg'})
    else if(name==='하늘섬'){
     await page.screenshot({path:'screen-sky-mobile.jpg'})
     break
    }
  }
  assert.equal(await page.isVisible('#shuffle'),false)
  await page.press('#magnify','Enter')
  if(width===390){
   await page.click('#solo');await payFare(page)
   await page.waitForFunction(()=>document.querySelector('#route').textContent.includes('구름 사이로'),{},{timeout:110000})
   await page.screenshot({path:'screen-sky-passage.jpg'})
   await page.waitForFunction(()=>document.querySelector('#openAtlas').textContent==='본섬 복귀',{},{timeout:60000})
   assert.equal(await page.innerText('#place'),'하늘섬')
   assert.equal(await page.isVisible('#switch'),false)
   await page.keyboard.press('KeyQ')
   assert.match(await page.innerText('#switch'),/박꾸익/)
   await page.screenshot({path:'screen-sky-arrival.jpg'})
   await page.press('#openAtlas','Enter');await payFare(page)
   await page.waitForFunction(()=>document.querySelector('#openAtlas').textContent==='섬 둘러보기',{},{timeout:60000})
   assert.equal(await page.innerText('#place'),'꾸익 섬')
   assert.equal(await page.isVisible('#switch'),true)
  }else await page.press('#back','Enter')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  assert.deepEqual(errors,[])
  await page.close()
}
