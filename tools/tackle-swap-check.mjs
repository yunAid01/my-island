import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
// Bait and float are changed at the water's edge: one press opens the box, one press chooses.
// Needs `npm run build` first.  node tools/tackle-swap-check.mjs [1280|390]
const width=Number(process.argv[2]??1280),height=width>600?720:844
const src=await readFile('src/main.ts','utf8'),html=await readFile('dist/index.html','utf8')
const hook='window.review={go(x,z,yaw=0){tour.resume({zone:"home",seed:0,x,z,yaw,route:2});players[active].root.rotation.y=yaw},home:()=>studio.state()};'
const bag={miles:900,worms:3,bait:{selected:0,stock:[0,1,0]},isleBait:{on:['krill','cornball'],stock:{krill:2,cornball:1}},fishingKit:{float:{owned:['leaf','lantern'],equipped:'basic'},reel:{owned:[],equipped:'basic'},net:{owned:[],equipped:'basic'}}}
const {outputFiles}=await build({stdin:{contents:src.replace('\nislandHud();',()=>'\n'+hook+'islandHud();'),resolveDir:resolve('src'),loader:'ts'},bundle:true,write:false,format:'esm'})
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){const choose=req.headers['x-island-role']==='choose';res.setHeader('Content-Type',choose?'application/json':'text/plain');res.end(choose?JSON.stringify({group:'owners'}):outputFiles[0].text)}
 else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
await mkdir('.local-only',{recursive:true})
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>/^blob:/.test(r.request().url())||r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await page.goto(base);await page.evaluate(bag=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(bag)),bag)
 await page.fill('#pass','qa-only');await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
 await page.waitForSelector('#game:visible',{timeout:120000})
 const shot=name=>page.waitForTimeout(350).then(()=>page.screenshot({path:'.local-only/swap-'+name+'-'+width+'.png'}))
 const phone=width<600,swap=page.locator('#tackleSwap'),box=page.locator('#tackleBox')
 const says=text=>page.waitForFunction(text=>{const b=document.querySelector('#tackleSwap');return !b.hidden&&b.textContent.includes(text)},text,{timeout:30000}).catch(async()=>{throw Error('should show '+text+', shows '+await swap.textContent()+' hidden '+await swap.isHidden())})
 const open=async()=>{await(phone?swap.tap():page.keyboard.press('KeyL'));await box.waitFor({state:'visible'})}
 const settled=()=>page.waitForFunction(()=>!document.querySelector('#game').classList.contains('fishing'),undefined,{timeout:40000})
 const home=()=>page.evaluate(()=>window.review.home())
 // Away from the water, and with nothing in hand, there is no button in the way.
 assert.ok(await swap.isHidden())
 await page.evaluate(()=>window.review.go(.5,140.6,0));await page.waitForTimeout(600);assert.ok(await swap.isHidden(),'no rod in hand yet')
 await page.click('#handTools');await page.waitForSelector('#toolBelt[open]');await page.click('#toolBelt [data-tool="rod"]')
 if(await page.locator('#toolBelt[open]').count())await page.keyboard.press('Escape')
 await says('크릴 새우 2');await shot('button')
 // One press opens it, one press chooses, and it closes by itself.
 await open();await shot('box')
 const fits=await box.evaluate(d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth&&[...d.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44)})
 assert.ok(fits,'inside the screen, targets big enough')
 assert.equal(await box.locator('[data-isle=cornball]').count(),0,'fresh-water bait is not offered at sea')
 await(phone?box.locator('[data-bait=shrimp]').tap():page.keyboard.press('Digit3'));await box.waitFor({state:'hidden'});await says('새우')
 await open();await box.locator('[data-float=lantern]').click();await box.waitFor({state:'hidden'})
 assert.equal((await home()).fishingKit.float.equipped,'lantern')
 if(!phone){await open();await page.keyboard.press('KeyL');await box.waitFor({state:'hidden'})}
 // The next cast takes the new bait; the button steps aside while the line is out.
 const before=(await home()).bait.stock[1]
 await page.locator('#fish').evaluate(b=>b.click());await page.waitForFunction(()=>document.querySelector('#game').classList.contains('fishing'));await page.waitForTimeout(200)
 assert.ok(await swap.isHidden());assert.equal((await home()).bait.stock[1],before-1);await shot('cast')
 await settled()
 // Run dry: the box opens with what is left instead of the shop.
 await says('0');await page.locator('#fish').evaluate(b=>b.click());await box.waitFor({state:'visible'});await shot('dry')
 assert.equal(await page.locator('#baitShop[open]').count(),0)
 await box.locator('[data-bait=worm]').click();await says('지렁이')
 await open();await box.locator('.boxShop').click();await page.waitForSelector('#baitShop[open]')
 assert.deepEqual(errors,[]);console.log('tackle swap',width,'passed')
}finally{await browser.close();server.close()}
