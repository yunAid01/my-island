import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {pinMenu} from './pinned-menu.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {shops} from '../src/world/plaza/high-street.ts'
import {tailorSpot} from '../src/world/shops/tailor-shop.ts'
import {garageSpot} from '../src/world/vehicles/village-garage.ts'
import {watercraftSite} from '../src/world/boats/watercraft-site.ts'
import {fishingStoreDoor} from '../src/world/fishing/market/fishing-store.ts'
import {flowerDoor} from '../src/world/shops/flower-shop.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {clothes} from '../src/world/wardrobe/player-clothes.ts'
import {interior,interiors} from '../src/world/shops/shop-interiors.ts'
// Walks into every shop, stands in front of goods and the keeper, and buys.
// `node tools/shop-crew-check.mjs 1280` or `390` runs one screen size.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={place(x,z){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);target.copy(a.position);reset()},
stand(x,z){players[active].root.position.set(x,0,z)},spot(){const p=players[active].root.position;return [p.x,p.z]},home:()=>studio.state(),wearing:()=>tailor.wearing(active),riding:()=>rides.current(),calls:()=>renderer.info.render.calls};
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
const base='http://127.0.0.1:'+server.address().port,p=harbor('home',0)
const visits=[
 ['cafe',shops[0].door,'#highStreet','모카'],['furniture',shops[1].door,'#highStreet','또각'],['tailor',tailorSpot,'#tailorMenu','바늘이'],
 ['supplies',{x:p.x,z:p.start+13.3},'#baitShop','도토'],['fishing',fishingStoreDoor,'#baitShop','모래'],['flowers',flowerDoor,'#marketMenu','송이'],
 ['boats',watercraftSite,'#watercraftShop',''],['garage',garageSpot,'#garage','고글']
]
let browser
await mkdir('.local-only',{recursive:true})
async function visit(width,height){
 const page=await browser.newPage({viewport:{width,height}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:5000})))
 await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const use=label=>page.waitForFunction(label=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(label)},label,{timeout:30000})
 const front=async(key,id,label)=>{const s=interior(key).stands.find(s=>s.id===id);await page.evaluate(([x,z])=>window.review.stand(x,z),[s.x,s.z+s.d+.6]);await use(label??s.label)}
 const miles=()=>page.evaluate(()=>window.review.home().miles)
 for(const [key,door,selector,name] of visits){
  await page.evaluate(({x,z})=>window.review.place(x,z),door)
  await use(key==='garage'?'탈것 구매점':interiors[key].name);await page.keyboard.press('Space');await page.waitForSelector('#game.shop-open[data-shop='+key+']')
  await page.waitForTimeout(500)
  await page.screenshot({path:'.local-only/inside-'+key+'-'+width+'.png'})
  assert.equal(await page.locator('dialog[open]').count(),0,'you look round before any menu opens')
  const before=await miles(),dialog=page.locator(selector+'[open]')
  if(key==='cafe'){await front(key,'tea');await page.click('#use');assert.equal(await miles(),before-5);await page.waitForTimeout(600);await page.screenshot({path:'.local-only/inside-cafe-sip-'+width+'.png'});await page.waitForFunction(()=>!document.querySelector('#use').hidden,undefined,{timeout:30000})}
  if(key==='furniture'){await front(key,'0');await page.click('#use');await dialog.waitFor();assert.equal(await dialog.locator('select').inputValue(),'0');await dialog.locator('.buy').click();assert.equal(await miles(),before-230);await page.evaluate(()=>document.querySelector('#highStreet').close())}
  if(key==='tailor'){const look=interior(key).stands.find(s=>s.cost&&s.z<-3&&!clothes[Number(s.id)].wood);await front(key,look.id);await page.click('#use');await dialog.waitFor();await page.waitForFunction(()=>[...document.querySelectorAll('#tailorMenu [data-look]:not([hidden]) i')].every(i=>i.firstChild));await page.screenshot({path:'.local-only/tailor-menu-'+width+'.png'});await page.click('#tailorWear');await page.click('#tailorWear');assert.equal(await page.evaluate(()=>window.review.wearing()),Number(look.id));assert.equal(await miles(),before-look.cost);await page.evaluate(()=>document.querySelector('#tailorMenu').close())}
  if(key==='supplies'){await front(key,'peach');await page.click('#use');await dialog.waitFor();const b=page.locator('#baitShop [data-buy=peach]');assert.ok(await b.isVisible());await b.click();assert.ok(await miles()<before);await page.click('#baitShop [data-close]')}
  await front(key,'keeper');await page.click('#use');await dialog.waitFor({timeout:30000})
  if(name)assert.ok((await dialog.innerText()).includes(name))
  if(key==='flowers'){await dialog.locator('[data-offer=flower-tulipbed]').click();assert.equal(await miles(),before-45);assert.ok(await page.evaluate(()=>window.review.home().decor.some(x=>x[0]==='tulipbed'&&x.length===1)))}
  await page.screenshot({path:'.local-only/dialog-'+key+'-'+width+'.png'})
  await page.evaluate(sel=>document.querySelector(sel).close(),selector)
  if(key==='garage'){
   await front(key,'motorbike');await page.click('#use');await page.click('#garage [data-confirm=motorbike]')
   assert.equal(await page.evaluate(()=>window.review.riding()),'motorbike');assert.equal(await miles(),before-600)
  }
  else{
   // Space at the mat goes out again, just as it came in.
   const room=interiors[key];await page.evaluate(z=>window.review.stand(0,z),room.z-1.05);await use('밖으로 나가기');await page.keyboard.press('Space')
  }
  assert.equal(await page.locator('#game.shop-open').count(),0)
  const back=await page.evaluate(()=>window.review.spot());assert.ok(Math.hypot(back[0]-door.x,back[1]-door.z)<.6,'you come out where you went in')
 }
 assert.deepEqual(errors,[])
 console.log('PASS '+width+' walked into all eight shops, bought from the shelves, met each keeper and left')
 await page.close()
}
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [w,h] of [[1280,720],[390,844]])if(!process.argv[2]||Number(process.argv[2])===w)await visit(w,h)
}finally{await browser?.close();server.close()}
