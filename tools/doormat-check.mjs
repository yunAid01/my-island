import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {pinMenu} from './pinned-menu.mjs'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {interior,interiorKeys,isOwnRoom} from '../src/world/shops/shop-interiors.ts'
import {ownRooms} from '../src/world/halls/own-rooms.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
// Indoors, Space leaves from the doormat and from nowhere else: homes, a
// resident's cottage and every shop. Needs `npm run build` first.
// `node tools/doormat-check.mjs homes`, `shops` or `cottage` runs one part,
// `shops greenhouse,bughouse` only the shops named.
const part=process.argv[2],only=process.argv[3]?.split(','),runs=name=>!part||part===name
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={home(level){room.enter(players[active].root,0,level)},shop(key){enterShop(key)},stand(x,z){players[active].root.position.set(x,0,z)},
inside:()=>!!gearShop.inside()||room.inside(),z:()=>players[active].root.position.z};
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
const out='밖으로 나가기',base='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}))
try{
 const page=await browser.newPage({viewport:{width:1100,height:700}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.fill('#pass','qa-only')
 await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const offered=(id,want)=>page.waitForFunction(([id,want,out])=>{const b=document.querySelector(id);return want===(!b.hidden&&b.textContent.includes(out))},[id,want,out],{timeout:30000})
 const frames=()=>page.evaluate(()=>new Promise(ok=>{let n=0;const f=()=>++n>5?ok():requestAnimationFrame(f);f()}))
 const stand=(x,z)=>page.evaluate(([x,z])=>window.review.stand(x,z),[x,z])
 const shot=name=>page.screenshot({path:'.local-only/doormat-'+name+'.png'})
 // A player's own greenhouse and insect house open into the public hall, not outdoors.
 async function room(name,front,hall){
  await frames();await offered('#use',false)
  await page.keyboard.press('Space');await frames()
  assert.ok(await page.evaluate(()=>window.review.inside()),name+': Space just inside the door does not leave')
  await shot(name+'-off')
  // Walk onto the mat instead of being put there.
  await page.keyboard.down('KeyS');await offered('#use',true);await page.waitForTimeout(700);await page.keyboard.up('KeyS');await frames()
  const z=await page.evaluate(()=>window.review.z());assert.ok(z>front-.5&&z<=front+.11,name+' stops on the mat, at '+(z-front))
  await offered('#use',true);await shot(name+'-on')
  await stand(1.25,front-.9);await frames();await offered('#use',false)
  await stand(0,front-.3);await offered('#use',true)
  await page.keyboard.press('Space');await page.waitForFunction(hall=>hall?document.querySelector('#game').dataset.shop===hall:!window.review.inside(),hall,{timeout:20000})
  console.log('ok',name)
 }
 if(runs('homes'))for(const level of [0,3]){await page.evaluate(l=>window.review.home(l),level);await room('home'+level,housePlan(level).depth/2)}
 if(runs('shops'))for(const key of only??interiorKeys){await page.evaluate(k=>window.review.shop(k),key);await page.waitForSelector('#game.shop-open[data-shop='+key+']');
  const hall=isOwnRoom(key)?Object.values(ownRooms).find(r=>r.room===key).from:undefined
  await room(key,interior(key).z,hall)
  if(hall){await frames();await offered('#use',false);await stand(0,interior(hall).z-.3);await offered('#use',true);await page.keyboard.press('Space');await page.waitForFunction(()=>!window.review.inside(),undefined,{timeout:20000});console.log('ok',key,'then out through',hall)}
 }
 if(runs('cottage')){
  await page.click('#residents');await page.locator('.neighborList [data-neighbor="hyoseon"] .visit').click()
  await page.waitForSelector('.houseVisit:visible',{timeout:60000});await page.click('.houseVisit');await page.waitForSelector('#cottageTitle:visible',{timeout:60000})
  const cottage=()=>page.locator('.cottageView').count()
  await page.waitForSelector('[data-spot=hobby]:visible');await offered('.useSpot',false)
  await page.keyboard.press('Space');await frames();assert.equal(await cottage(),1,'Space just inside the cottage does not leave')
  await shot('cottage-off')
  await page.keyboard.down('KeyS');await offered('.useSpot',true);await page.waitForTimeout(700);await page.keyboard.up('KeyS');await shot('cottage-on')
  // Leaving the mat with the button focused must keep the walking keys alive.
  await page.focus('.useSpot');await page.keyboard.down('KeyW');await offered('.useSpot',false);await page.keyboard.up('KeyW')
  await page.keyboard.down('KeyS');await offered('.useSpot',true);await page.keyboard.up('KeyS')
  await page.keyboard.press('Space');await page.waitForSelector('#neighborPanel',{state:'hidden'});console.log('ok cottage')
 }
 assert.deepEqual(errors,[])
 console.log('doormat passed: '+(part??'homes, every shop and a cottage'))
}finally{await browser.close();server.close()}
