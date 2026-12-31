import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {town,townDoor} from '../src/world/plaza/new-town.ts'
import {interior} from '../src/world/shops/shop-interiors.ts'
// The exchange, the mine and its shop, the pet shop: walk in, use the real buttons, look.
// `node tools/new-town-check.mjs 1280` or `390` runs one screen size.
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook=`window.review={tailor,seat:()=>active,place(x,z,yaw=0){const a=players[active].root,y=walkingGround('home',0,x,z);if(y===null)throw Error('invalid fixture');a.position.set(x,y,z);a.rotation.y=yaw;target.copy(a.position);reset()},
stand(x,z){players[active].root.position.set(x,0,z)},home:()=>studio.state(),town:()=>!!newTown.ready(),pet:id=>companions.closets[active].current(id),packet:()=>companions.packet(active),worn:()=>{let n=0;scene.traverse(o=>{if(o.name==='pet-coat')n++});return n},trail:()=>{const m=scene.getObjectByName('pet-trail-0');return m?.count??0}}; renderer.setAnimationLoop(frame)`
assert.ok(src.includes('renderer.setAnimationLoop(frame)'))
const {outputFiles}=await build({stdin:{contents:src.replace('renderer.setAnimationLoop(frame)',hook),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
await mkdir('.local-only',{recursive:true})
async function visit(browser,width,height){
 const page=await browser.newPage({viewport:{width,height}}),errors=[]
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:9000,isles:{'hammer.sky':1},mine:{ores:[0,0,0,0,0,4],picks:[0],pick:0,lamp:false,veins:[],swings:0}})))
 await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000});await page.waitForFunction(()=>!!window.review)
 const home=()=>page.evaluate(()=>JSON.parse(JSON.stringify(window.review.home())))
 const shot=name=>page.screenshot({path:'.local-only/town-'+name+'-'+width+'.png'})
 const use=label=>page.waitForFunction(label=>{const u=document.querySelector('#use');return !u.hidden&&u.textContent.includes(label)},label)
 const enter=async key=>{
  const door=townDoor(key);await page.evaluate(({x,z})=>window.review.place(x,z,Math.PI),door);await use(town[key].enter)
  await page.waitForTimeout(700);await shot('out-'+key)
  await page.click('#use');await page.waitForSelector('#game.shop-open[data-shop='+key+']');await page.waitForTimeout(500);await shot('in-'+key)
 }
 const front=async(key,id)=>{const s=interior(key).stands.find(s=>s.id===id);await page.evaluate(([x,z])=>window.review.stand(x,z),[s.x,s.z+s.d+.55]);await use(s.label);await page.click('#use')}
 const leave=async()=>{await page.click('#shopExit');assert.equal(await page.locator('#game.shop-open').count(),0)}

 let s
 if(process.env.ONLY!=='pets'){
 // 뿅뿅 망치 가게: buy one, swap back to the free one, take it up again.
 // Whoever bought at the opening price is paid the difference on opening the counter.
 await enter('hammers');const paid=(await home()).miles;await front('hammers','hammer8');await page.waitForSelector('#hammerMenu[open]')
 for(const [i,wait] of [900,2200,1500].entries()){await page.waitForTimeout(wait);await shot('hammer-menu-'+i)}
 const hammer=kind=>page.locator('#hammerMenu [data-kind="'+kind+'"] button')
 const before=(await home()).miles;assert.equal(before-paid,1200);await hammer(5).click()
 {const s=await home();assert.deepEqual([before-s.miles,s.isles['hammer.deep'],s.isles['hammer.held']],[300,2,5])}
 assert.equal(await hammer(5).innerText(),'들고 있어');await hammer(0).click();assert.equal((await home()).isles['hammer.held'],undefined)
 await hammer(5).click();assert.equal((await home()).isles['hammer.held'],5)
 await hammer(12).click();assert.equal(before-(await home()).miles,800);await page.waitForTimeout(2600);await shot('hammer-special')
 await page.click('#hammerMenu [data-close]');await page.evaluate(()=>window.review.stand(0,2.9));await page.waitForTimeout(400);await shot('hammer-room');await leave()
 if(process.env.ONLY==='hammers'){assert.deepEqual(errors,[]);return page.close()}

 await enter('exchange');await front('exchange','keeper');await page.waitForSelector('#exchangeMenu[open]')
 for(let i=0;i<4;i++)await page.click('#exchangeMenu [data-step="1"]')
 await page.click('#exchangeMenu [data-buy]')
 s=await home();assert.equal(s.shares.held[0],5);assert.ok(s.miles<9000)
 await page.click('#exchangeMenu [data-span="1"]');await page.hover('#exchangeMenu canvas');await shot('exchange-menu')
 await page.click('#exchangeMenu [data-sell]');s=await home();assert.equal(s.shares.held[0],0);assert.ok(s.miles<9000,'a quick round trip costs the fee')
 await page.click('#exchangeMenu [data-close]');await leave()

 await enter('mineshop');await front('mineshop','pick1');await page.waitForSelector('#mineMenu[open]')
 await page.click('#mineMenu [data-pick="1"]');await page.click('#mineMenu [data-lamp]');s=await home();assert.deepEqual([s.mine.pick,s.mine.lamp],[1,true])
 await shot('mine-menu');await page.click('#mineMenu [data-close]');await leave()

 // The pickaxe is in everyone's belt without buying anything.
 await page.click('#handTools');await page.waitForSelector('#toolBelt[open]');await page.waitForTimeout(500);await shot('belt');await page.click('#toolBelt [data-tool="pick"]')
 assert.match(await page.locator('#handTools').textContent(),/곡괭이/);await page.waitForTimeout(400);await shot('pick-in-hand')
 await enter('mine');await front('mine','vein8');await page.waitForTimeout(750);await shot('mining');await page.waitForTimeout(330);await shot('mining2')
 await page.waitForFunction(()=>window.review.home().mine.veins[8]>0);await page.waitForTimeout(350);await shot('found')
 s=await home();assert.ok(s.mine.ores.reduce((a,b)=>a+b)>=1)
 await page.waitForTimeout(400);await page.click('#use');await page.waitForFunction(()=>document.querySelector('#shopHint').textContent.includes('다시 반짝'))
 await leave();assert.ok(await page.locator('#mineBag').isHidden())

 // Ore turns into miles at the counter.
 const had=await home();await enter('mineshop');await front('mineshop','keeper');await page.waitForSelector('#mineMenu[open]')
 const kind=had.mine.ores.findIndex((n,i)=>n&&i<5);if(kind>=0){await page.click('#mineMenu [data-all="'+kind+'"]');assert.ok((await home()).miles>had.miles)}
 await page.click('#mineMenu [data-close]');await leave()

 // The ruby rail at the boutique: rubies buy the moving dress.
 await page.evaluate(()=>{window.review.home().mine.ores[5]=14;window.review.tailor.show(false,118)});await page.waitForSelector('#tailorMenu[open]');await page.waitForTimeout(400)
 assert.match(await page.textContent('#tailorMenu .price'),/루비 14 \/ 10/);await page.click('#tailorWear');await page.click('#tailorWear')
 assert.equal(await page.evaluate(()=>window.review.tailor.wearing(window.review.seat())),118);assert.equal((await home()).mine.ores[5],4);await page.waitForTimeout(400);await shot('ruby-menu')
 await page.click('#tailorMenu [data-close]');await page.waitForTimeout(500);await shot('ruby-walk')
 }
 // The pet shop: a set for miles, a ruby trail, both seen on the real pets.
 await enter('pets');await front('pets','keeper');await page.waitForSelector('#petMenu[open]')
 await page.click('#petMenu [data-tab="0"]');await page.waitForFunction(()=>!document.querySelector('#petMenu .shelf i'));await page.click('#petMenu [data-n="0"]')
 // The shelf slides under a mouse drag, and the drag picks nothing.
 {const shelf=await page.locator('#petMenu .shelf').boundingBox(),x=shelf.x+shelf.width/2,y=shelf.y+shelf.height-25,look=()=>page.evaluate(()=>{const s=document.querySelector('#petMenu .shelf');return [s.scrollHeight-s.clientHeight,s.scrollTop,s.querySelector('[aria-pressed=true]')?.dataset.n]})
 const [room]=await look();assert.ok(room>10,'a long shelf');await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y-100,{steps:6});await page.waitForTimeout(150);await page.mouse.up()
 const [,top,n]=await look();assert.ok(top>=Math.min(room,80)-1);assert.equal(n,'0')}
 const purse=(await home()).miles;await page.click('#petMenu [data-deal]');s=await home();assert.deepEqual(s.petRack.owned,[0]);assert.ok(s.miles<purse)
 assert.equal(await page.evaluate(()=>window.review.pet('boksul')),'shop-0');await page.waitForTimeout(300);await shot('pet-menu')
 await page.click('#petMenu [data-deal]');assert.equal((await home()).petRack.wearing.boksul,undefined);await page.click('#petMenu [data-deal]')
 await page.click('#petMenu [data-tab="4"]');await page.waitForFunction(()=>!document.querySelector('#petMenu .shelf i'));await page.click('#petMenu [data-n="42"]');await page.waitForTimeout(250);await shot('pet-ruby')
 assert.ok(!await page.isDisabled('#petMenu [data-deal]'));await page.click('#petMenu [data-tab="5"]');await page.click('#petMenu [data-n="0"]');await page.waitForTimeout(900);await shot('pet-trail')
 await page.click('#petMenu [data-deal]');s=await home();assert.equal(s.mine.ores[5],3);assert.equal(s.petRack.trail,0)
 assert.deepEqual(await page.evaluate(()=>window.review.packet().companionWear),{boksul:0});assert.equal(await page.evaluate(()=>window.review.packet().companionTrail),0)
 await page.click('#petMenu [data-tab="6"]');await page.waitForFunction(()=>!document.querySelector('#petMenu .shelf i'));await page.click('#petMenu [data-n="47"]');await page.click('#petMenu [data-deal]')
 assert.deepEqual((await home()).petRack.jewels,{boksul:47});assert.deepEqual((await page.evaluate(()=>window.review.packet())).companionJewels,{boksul:47});await page.waitForTimeout(400);await shot('pet-charm')
 // The T1 kits have a tab of their own; each one goes on and stays on for the walk home.
 await page.click('#petMenu [data-tab="8"]');await page.waitForFunction(()=>!document.querySelector('#petMenu .shelf i'))
 for(const n of [58,59,60]){await page.click(`#petMenu [data-n="${n}"]`);await page.click('#petMenu [data-deal]');assert.equal(await page.evaluate(()=>window.review.pet('boksul')),'shop-'+n)}
 await page.waitForTimeout(400);await shot('pet-team')
 assert.ok(await page.evaluate(()=>{const m=document.querySelector('#petMenu');return m.scrollWidth<=m.clientWidth&&[...m.querySelectorAll('nav button:not([hidden])')].every(b=>b.getBoundingClientRect().right<=m.getBoundingClientRect().right)}),'every tab fits')
 await page.click('#petMenu [data-close]');await leave();assert.ok(await page.evaluate(()=>window.review.worn())>=1)
 await page.keyboard.down('ArrowDown');await page.waitForFunction(()=>window.review.trail()>5);await page.waitForTimeout(500);await shot('pet-walk');await page.keyboard.up('ArrowDown')
 assert.deepEqual(errors,[]);await page.close();console.log(width+'x'+height+' ok')
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const only=process.argv[2]
 await Promise.all([[1280,720],[390,844]].filter(([w])=>!only||String(w)===only).map(v=>visit(browser,...v)))
}finally{await browser.close();server.close()}
