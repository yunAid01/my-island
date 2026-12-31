import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {interior} from '../src/world/shops/shop-interiors.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
// Every button of every window can be reached with the arrow keys alone, the
// character stands still meanwhile, and the key strip covers no button.
// Needs `npm run build` first. `menus`, `books`, `shops` or `talk` runs one part.
const part=process.argv[2],runs=name=>!part||part===name
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={go(zone,x,z){tour.resume({zone,seed:0,x,z,yaw:0,route:2})},shop(key){enterShop(key)},stand(x,z){players[active].root.position.set(x,0,z)},
at:()=>players[active].root.position.toArray()};
islandHud();`
assert.ok(src.includes('\nislandHud();'))
const {outputFiles}=await build({stdin:{contents:src.replace('\nislandHud();',()=>'\n'+hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,failures=[]
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}))
// Runs in the page: follows all four arrows from every item and reports what was never reached.
function sweep(){
 const front=[...document.querySelectorAll('dialog:modal')].at(-1);if(!front)return {error:'no window'}
 const name=e=>(e.getAttribute('aria-label')||e.textContent||e.id||e.tagName).trim().replace(/\s+/g,' ').slice(0,24)
 const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k,bubbles:true,cancelable:true}))
 const all=[...front.querySelectorAll('button,a[href],input,select,textarea,summary')].filter(e=>!e.matches(':disabled')&&!e.closest('[inert]')&&e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width>2)
 const began=document.activeElement;key('ArrowDown')
 const start=front.contains(document.activeElement)?document.activeElement:null
 const seen=new Set(start?[start]:[]),queue=[...seen],presses=start&&!start.matches('textarea')?12:0
 for(const from of queue.length?queue:[])if(seen.size<140)for(const k of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){
  from.focus()
  for(let i=0;i<presses&&document.activeElement===from;i++)key(k)
  const to=document.activeElement;if(to&&front.contains(to)&&!seen.has(to)){seen.add(to);queue.push(to)}
 }
 // A page of hundreds is followed for a while; the rest is the same grid.
 const strip=document.getElementById('keyLegend').getBoundingClientRect(),covered=all.filter(e=>{const r=e.getBoundingClientRect();return strip.height&&r.bottom>strip.top+3&&r.top<strip.bottom&&r.right>strip.left&&r.left<strip.right&&r.top<innerHeight&&e.contains(document.elementFromPoint(r.left+r.width/2,strip.top+4))})
 began?.focus?.()
 return {id:front.id,count:all.length,lost:seen.size>=140?[]:all.filter(e=>!seen.has(e)).map(name),covered:covered.map(name),first:start&&name(start)}
}
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
 await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForTimeout(1500)
 const shot=name=>page.screenshot({path:'.local-only/arrow-'+name+'.png'})
 async function check(name){
  await page.waitForFunction(()=>document.querySelector('dialog:modal'),undefined,{timeout:15000}).catch(()=>{});await page.waitForTimeout(500)
  const before=await page.evaluate(()=>window.review.at())
  await page.keyboard.press('ArrowDown');await page.waitForTimeout(150);await shot(name)
  const r=await page.evaluate(sweep)
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight')
  const after=await page.evaluate(()=>window.review.at()),walked=Math.hypot(after[0]-before[0],after[2]-before[2])>.02
  console.log(name,JSON.stringify(r),walked?'WALKED':'')
  if(r.error||r.lost.length||r.covered.length||walked)failures.push(name)
 }
 const shut=async()=>{for(let i=0;i<4&&await page.locator('dialog:modal').count();i++){await page.keyboard.press('Escape');await page.waitForTimeout(150)}await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()))}
 if(runs('menus')){
  await shot('walk')
  const strip=await page.evaluate(()=>{const s=document.getElementById('keyLegend').getBoundingClientRect();return {s:s.toJSON(),hit:[...document.querySelectorAll('#game button,#pad')].filter(e=>e.checkVisibility()).filter(e=>{const r=e.getBoundingClientRect();return r.bottom>s.top&&r.top<s.bottom&&r.right>s.left&&r.left<s.right}).map(e=>e.id)}})
  assert.ok(strip.s.height>10);assert.deepEqual(strip.hit,[],'the key strip covers nothing');assert.ok(strip.s.left>=0&&strip.s.right<=1280)
  await page.keyboard.press('KeyK');assert.equal(await page.evaluate(()=>document.activeElement.id),'openIsleMap')
  await page.keyboard.press('ArrowRight');assert.notEqual(await page.evaluate(()=>document.activeElement.id),'openIsleMap');await shot('drawer')
  // The button groups beside the drawer are reached from it, and a group folded out keeps the place.
  const lone=await page.evaluate(()=>{
   const all=[...document.querySelectorAll('#game>footer button')].filter(b=>b.checkVisibility()&&!b.disabled),seen=new Set([document.activeElement]),queue=[document.activeElement]
   while(queue.length){const from=queue.shift()
    for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){from.focus();from.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));const to=document.activeElement;if(!seen.has(to)){seen.add(to);queue.push(to)}}}
   return {count:all.length,lost:all.filter(b=>!seen.has(b)).map(b=>b.id||b.textContent)}
  });console.log('footer',JSON.stringify(lone));assert.deepEqual(lone.lost,[])
  const title=()=>page.evaluate(()=>{const b=document.querySelector('#petOrders .title');return {open:b.getAttribute('aria-expanded'),here:document.activeElement===b}})
  await page.evaluate(()=>document.querySelector('#petOrders .title').focus());const was=(await title()).open
  await page.keyboard.press('Enter');if(was==='true'){await page.keyboard.press('KeyK');await page.evaluate(()=>document.querySelector('#petOrders .title').focus());await page.keyboard.press('Enter')}
  assert.deepEqual(await title(),{open:'true',here:true});await shot('pets')
  await page.keyboard.press('KeyK')
  // Back on the island the arrows walk again.
  const from=await page.evaluate(()=>window.review.at());await page.keyboard.down('ArrowDown');await page.waitForTimeout(900);await page.keyboard.up('ArrowDown')
  const to=await page.evaluate(()=>window.review.at());assert.ok(Math.hypot(to[0]-from[0],to[2]-from[2])>.2,'arrows walk outside the menu')
  for(const [name,key] of [['studio','KeyT'],['bag','KeyB'],['belt','KeyG'],['quests','KeyJ'],['map','KeyM'],['play','KeyP']]){await page.keyboard.press(key);await check(name);await shut()}
  for(const id of ['mapBtn','residents','graphicsQuality']){await page.evaluate(id=>document.getElementById(id).click(),id);await check(id);await shut()}
 }
 if(runs('books')){
  await page.keyboard.press('KeyB');await page.waitForTimeout(400)
  for(const tab of await page.evaluate(()=>[...document.querySelectorAll('#fishBook nav button')].map((b,i)=>i))){
   await page.evaluate(i=>document.querySelectorAll('#fishBook nav button')[i]?.click(),tab);await check('book'+tab)
  }
  await shut()
  await page.keyboard.press('KeyT');await page.waitForTimeout(400)
  for(const sel of ['tab0','tab1','tab2','tab3']){await page.evaluate(s=>document.querySelector('#studio [data-job='+s+']')?.click(),sel);await check('studio-'+sel)}
  await shut()
 }
 if(runs('shops'))for(const key of ['cafe','furniture','tailor','supplies','fishing','flowers','garage','boats','exchange','pets','mineshop','market','hammer','garden','insectarium','aquarium','studio']){
  let s;try{s=interior(key).stands.find(s=>s.id==='keeper')}catch{continue}
  if(!s)continue
  await page.evaluate(k=>window.review.shop(k),key);await page.waitForSelector('#game.shop-open')
  await page.evaluate(([x,z])=>window.review.stand(x,z),[s.x,s.z+s.d+.6]);await page.waitForTimeout(500)
  await page.keyboard.press('Space');await check('shop-'+key);await shut()
  await page.click('#shopExit')
 }
 if(runs('talk')){
  const h=harbor('home',0);await page.evaluate(([x,z])=>window.review.go('home',x,z),[h.x+.4,h.start+1.77])
  await page.waitForFunction(()=>document.querySelector('#use').textContent.includes('안내원'));await page.keyboard.press('Space');await check('guide');await shut()
  await page.evaluate(()=>document.getElementById('residents').click());await page.waitForTimeout(400)
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await check('resident');await shut()
  // Typing keeps its own keys.
  await page.keyboard.press('KeyC');await page.waitForSelector('#chatPanel:modal');await page.keyboard.type('ab');await page.keyboard.press('ArrowLeft');await page.keyboard.type('c d')
  assert.equal(await page.evaluate(()=>document.activeElement.value),'ac db');await shot('chat');await shut()
 }
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[],'every button is reachable, nothing is covered, nobody walks')
 console.log('arrow keys passed: '+(part??'menus, shops, talk'))
}finally{await browser.close();server.close()}
