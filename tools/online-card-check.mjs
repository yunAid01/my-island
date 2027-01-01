import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {buyParkPass} from './travel-pass.mjs'
import {randomUUID} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import game from '../api/game.js'
import profile from '../api/profile.js'
import cards from '../api/cards.js'
import garden from '../api/garden.js'
import {guestPassword} from '../server/guest-ticket.js'
import {settlement} from '../src/world/land/settlement.ts'
process.env.ISLAND_PASS=randomUUID();process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2);process.env.VERCEL_ENV='test'
const saves=new Map(),field=settlement(null);let gardenRev=0
const receipts=[0,0,0]
const originalFetch=globalThis.fetch
globalThis.fetch=async(url,opts)=>{
 const {player,expected_revision,new_state,command}=JSON.parse(opts.body)
 if(String(url).endsWith('/rpc/island_garden_v1')){
  if(command.op==='seed'&&!gardenRev){field.plots=command.plots;gardenRev++}
  return Response.json({revision:gardenRev,now:Date.now(),plots:gardenRev?field.plots:null,changed:command.op==='seed'&&gardenRev===1,receipts})
 }
 assert.ok(String(url).endsWith('/rpc/island_profile_v1'))
 const row=saves.get(player)??{revision:0,state:null}
 if(expected_revision===null)return Response.json(row)
 if(expected_revision!==row.revision)return Response.json({conflict:true})
 saves.set(player,{revision:row.revision+1,state:new_state});return Response.json({revision:row.revision+1})
}
const handlers={'/api/game':game,'/api/profile':profile,'/api/garden':garden,'/api/cards':cards}
const server=createServer(async(req,res)=>{
 const handler=handlers[req.url]
 if(handler){let body='';for await(const chunk of req)body+=chunk;req.body=body;res.status=n=>{res.statusCode=n;return res};return handler(req,res)}
 res.setHeader('Content-Type','text/html');res.end(await readFile('dist/index.html'))
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
const errors=[],pages=[],responses=[[],[]]
await mkdir('.local-only',{recursive:true})
const oc=(p,s)=>p.locator('#onlineCardRoom '+s)
const action=(p,s)=>oc(p,'[data-oc="'+s+'"]')
const dialog=p=>p.locator('#onlineCardRoom')
const waitText=(p,txt)=>oc(p,'.oc-message').filter({hasText:txt}).first().waitFor({timeout:25000})
try{
 for(const [i,[width,height]] of [[1280,720],[390,844]].entries()){
  const page=await browser.newPage({viewport:{width,height},hasTouch:i===1});pages.push(page)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',d=>d.accept())
  page.on('console',msg=>{if(msg.type()==='error'&&/WebGLProgram|shader|GL_INVALID|linkProgram/i.test(msg.text()))errors.push(msg.text())})
  page.on('response',async r=>{if(r.url()===base+'/api/cards'&&r.ok())try{responses[i].push(await r.json())}catch{}})
  await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort())
  await page.routeWebSocket('**',ws=>{ws.onMessage(()=>{})})
 }
 await Promise.all(pages.map(async(page,i)=>{
  await page.goto(base);await page.fill('#pass',process.env.ISLAND_PASS);await page.click('#login button[type=submit]');await page.selectOption('#mode',String(i));await page.click('#login button[type=submit]');await page.waitForSelector('#game:visible',{timeout:120000})
  await page.click('#play');await page.click('[data-play-page=outings]');await page.click('#visitPark');await page.waitForSelector('#funfair[data-mode=walk]',{timeout:120000});await buyParkPass(page)
  await page.click('[data-park-go="7"]');await page.waitForSelector('#fairTable:visible',{timeout:180000});await page.click('#fairTable [data-cards]');await dialog(page).waitFor({timeout:30000})
 }))
 const [host,guest]=pages
 async function begin(mode){
  // Two friends, no pets: the smallest table, for fun.
  await action(host,mode).click();if(await action(host,'seats-2').count())await action(host,'seats-2').click();await action(host,'host').click();await action(guest,'join-0').click({timeout:25000});await oc(host,'.oc-seat').filter({hasText:'박꾸익'}).waitFor({timeout:25000});await action(host,'start').click({timeout:25000});await waitText(host,'내 차례');await waitText(guest,'윤꾸익 차례')
 }
 async function leave(){
  // End a live table explicitly. The remote guest then sees the lobby.
  await oc(host,'[data-tr=exit]').click();if(await oc(host,'.tr-leave').count())await oc(host,'.tr-leave').click();await action(guest,'one').waitFor({timeout:25000})
 }
 await begin('one')
 const own=responses.map(replies=>replies.findLast(r=>r.room?.game)?.room.game)
 for(const g of own){assert.equal(g.hand.length,7);assert.equal(g.hands,undefined);assert.equal(g.stock,undefined);assert.equal(g.revealedHands,undefined)}
 assert.notDeepEqual(own[0].hand,own[1].hand)
 await host.screenshot({path:'.local-only/online-cards-PC.png'});await guest.screenshot({path:'.local-only/online-cards-mobile.png'})
 assert.ok(await action(host,'draw').evaluate(e=>{const b=e.getBoundingClientRect(),d=e.closest('dialog').getBoundingClientRect();return b.top>=d.top&&b.bottom<=d.bottom+1}), 'draw action visible without scrolling')
 for(const page of pages)assert.deepEqual(await dialog(page).evaluate(e=>{
  const box=n=>{const r=n.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)},hand=[...e.querySelectorAll('.ct-keys [data-index]')].map(box),bar=[...e.querySelectorAll('.tr-bottom button')].map(box),[l,t,r,b]=box(e)
  const bad=hand.filter(h=>h[0]<-1||h[2]>innerWidth+1||h[3]>innerHeight+1||bar.some(k=>h[2]>k[0]+12&&h[0]<k[2]-12&&h[3]>k[1]+12&&h[1]<k[3]-12))
  return {cards:hand.length,bad,full:l===0&&t===0&&r===innerWidth&&b===innerHeight||[l,t,r,b]}
 }),{cards:7,bad:[],full:true},'seven cards of my own stay on screen and clear of the buttons')
 // Nothing on the page may name a card the other player holds.
 for(const [i,page] of pages.entries()){
  const names=await oc(page,'.ct-keys button').allInnerTexts(),text=c=>c.suit==='J'?'조커':({1:'A',11:'J',12:'Q',13:'K'}[c.rank]??c.rank)+({S:'♠',H:'♥',D:'♦',C:'♣'})[c.suit]
  for(const c of own[1-i].hand)if(c.suit!=='J'&&!own[i].hand.some(m=>m.suit===c.suit&&m.rank===c.rank))assert.ok(!names.includes(text(c)),'hidden card named on the other screen')
 }
 assert.equal(await action(guest,'draw').count(),0,'no moves while it is not my turn')
 await action(host,'draw').click();await waitText(guest,'내 차례');assert.equal(await oc(guest,'.oc-seat').first().innerText(),'윤꾸익 · 8장')
 await action(guest,'draw').tap();await waitText(host,'내 차례');assert.match(await oc(host,'.oc-seat').last().innerText(),/박꾸익 · 8장/)
 await leave()
 if(!process.argv.includes('--layout-only')){
 await begin('hula');await action(host,'draw').click();await oc(host,'.ct-keys [data-index][aria-pressed]').first().click({position:{x:9,y:14}});await action(host,'discard').click();await waitText(guest,'내 차례');await leave()
 await begin('doubt');await oc(host,'.ct-keys [data-index][aria-pressed]').first().click({position:{x:9,y:14}});await action(host,'play').click();await waitText(guest,'내 차례');await action(guest,'challenge').click();await leave()
 await begin('poker');await action(host,'swap').click();await waitText(guest,'내 차례');await action(guest,'swap').click();await oc(host,'.oc-message').filter({hasText:/승리|이겼어요|비겼어요/}).first().waitFor({timeout:25000});await leave()
 await begin('blackjack');await action(host,'stand').click();await waitText(guest,'내 차례');await action(guest,'stand').click();await oc(host,'.oc-message').filter({hasText:/승리|이겼어요|비겼어요/}).first().waitFor({timeout:25000});await leave()
 await begin('joker');await oc(host,'.ct-keys [data-take]').first().click({position:{x:9,y:14}});await oc(guest,'.oc-message').filter({hasText:/내 차례|승리|이겼어요|도둑/}).first().waitFor({timeout:25000});await leave()
 await begin('matgo');await oc(host,'.ct-keys [data-play]:not([aria-disabled=true])').first().click({position:{x:9,y:14}});await oc(host,'.ct canvas').waitFor();await leave()
 // A third independently signed-in guest joins the three-seat game.
 const third=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});pages.push(third)
 third.setDefaultTimeout(120000);third.on('pageerror',e=>errors.push(e.message));third.on('dialog',d=>d.accept())
 await third.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort())
 await third.routeWebSocket('**',ws=>{ws.onMessage(()=>{})})
 await third.goto(base);await third.fill('#pass',guestPassword());await third.click('#login button[type=submit]');await third.selectOption('#mode','2');await third.click('#login button[type=submit]');await third.waitForSelector('#game:visible',{timeout:300000})
 for(const s of ['#play','[data-play-page=outings]','#visitPark']){await third.waitForSelector(s,{state:'attached'});await third.evaluate(q=>document.querySelector(q).click(),s);await third.waitForTimeout(600)};await third.waitForSelector('#funfair[data-mode=walk]',{timeout:300000});await buyParkPass(third);await third.click('[data-park-go="7"]');await third.waitForSelector('#fairTable:visible',{timeout:300000});await third.click('#fairTable [data-cards]')
 await action(host,'gostop').click();await action(host,'host').click();await action(guest,'join-0').click({timeout:25000});await action(third,'join-0').click({timeout:25000});await oc(host,'.oc-seat').filter({hasText:'효선'}).waitFor({timeout:25000});await action(host,'start').click({timeout:25000});await waitText(host,'내 차례');await waitText(guest,'윤꾸익 차례');await waitText(third,'윤꾸익 차례')
 for(const p of pages){assert.equal(await oc(p,'.oc-seat').count(),3);assert.equal(await oc(p,'.oc-seat.current').count(),1)}
 assert.equal(await oc(guest,'.ct-keys [data-play]:not([aria-disabled=true])').count(),0);assert.equal(await oc(third,'.ct-keys [data-play]:not([aria-disabled=true])').count(),0)
 await third.screenshot({path:'.local-only/online-gostop-three.png'})
 await oc(host,'.ct-keys [data-play]:not([aria-disabled=true])').first().click({position:{x:9,y:14}});await leave();await action(third,'one').waitFor({timeout:25000})
 }
 assert.deepEqual(errors,[])
 for(const page of pages)assert.ok(await dialog(page).evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 console.log(process.argv.includes('--layout-only')?'PASS final actual PC/mobile entry, visible hands/actions, two-device turn exchange':'PASS actual two-device admission → park → online rooms: one, hula, doubt, poker, blackjack, joker, matgo, three-seat gostop; shared turn and private own hand; local authenticated API + mocked storage only')
}finally{await browser.close();server.close();globalThis.fetch=originalFetch}
