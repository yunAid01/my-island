import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdir} from 'node:fs/promises'
const local='.local-only/designer';await mkdir(local,{recursive:true})
const bundle=async entry=>(await build({entryPoints:['tools/pilots/designer-fitting/'+entry+'.ts'],bundle:true,platform:'browser',format:'esm',write:false})).outputFiles[0].contents
const [gallery,menu]=await Promise.all([bundle('gallery'),bundle('menu')])
const htmlGallery='<!doctype html><meta charset="UTF-8"><style>body{margin:0;background:#eaf1e9;font:700 15px system-ui;color:#4a584c}.labels{display:grid;grid-template-columns:repeat(11,1fr);text-align:center;padding:8px}</style><div class="labels"><span>DKRC 블루</span><span>복숭아빛 한복</span><span>하늘빛 한복</span><span>DKRC 블랙</span><span>꽃잎 드레스</span><span>별밤 정장</span></div><script type="module" src="/gallery.js"></script>'
const htmlMenu='<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#dce9d8;font:16px system-ui;color:#4f4335}button{font:inherit}</style><button id="shop">바늘꽃 옷집</button><button id="closet">옷장</button><button id="owner">캐릭터 바꾸기</button><script type="module" src="/menu.js"></script>'
const server=createServer((req,res)=>{
 res.setHeader('content-type',req.url.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
 res.end(req.url==='/gallery.js'?gallery:req.url==='/menu.js'?menu:req.url.startsWith('/gallery')?htmlGallery:htmlMenu)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const url='http://127.0.0.1:'+server.address().port
 const galleryPage=await browser.newPage({viewport:{width:1440,height:910}}),errors=[]
 galleryPage.on('pageerror',e=>errors.push(e.message))
 for(const choice of ['before','after']){
  await galleryPage.goto(url+'/gallery?'+choice);await galleryPage.locator('[data-ready="1"]').waitFor({timeout:30000})
  await galleryPage.screenshot({path:local+'/gallery-'+choice+'.png'})
 }
 await galleryPage.close()
 for(const [label,viewport] of [['pc',{width:1280,height:720}],['laptop',{width:900,height:650}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.locator('[data-ready="1"]').waitFor()
  await page.locator('#shop').click();await page.locator('#tailorMenu[open]').waitFor()
  await page.getByRole('button',{name:'꾸익디자이너',exact:true}).click()
  // Every card holds its own picture, name and price; a full shelf scrolls, it never squashes.
  for(const tab of await page.locator('#tailorMenu [data-rack]:visible').all()){await tab.click()
   assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#tailorMenu nav button,#tailorMenu [data-look]')].filter(b=>b.offsetParent&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent)),[])}
  await page.getByRole('button',{name:'꾸익디자이너',exact:true}).click()
  await page.locator('#tailorMenu [data-look="119"]').click()
  await page.locator('#tailorMenu .glass canvas').waitFor()
  assert.equal(await page.locator('#tailorMenu [data-look]:visible').count(),19)
  await page.screenshot({path:local+'/'+label+'-front.png'})
  await page.getByRole('button',{name:'캐릭터 90도 돌리기'}).click();await page.getByRole('button',{name:'캐릭터 90도 돌리기'}).click()
  await page.screenshot({path:local+'/'+label+'-back.png'})
  await page.locator('#tailorWear').click();await page.getByRole('button',{name:'취소',exact:true}).click()
  assert.equal(await page.locator('body').getAttribute('data-miles'),'1000')
  await page.locator('#tailorWear').click();await page.locator('#tailorWear').click()
  assert.equal(await page.locator('body').getAttribute('data-miles'),'820')
  assert.equal(await page.locator('body').getAttribute('data-saves'),'1')
  await page.getByRole('button',{name:'닫기',exact:true}).click()
  await page.locator('#owner').click();await page.locator('#shop').click();await page.getByRole('button',{name:'꾸익디자이너',exact:true}).click()
  await page.locator('#tailorMenu [data-look="122"]').click()
  await page.locator('#tailorWear').click();await page.locator('#tailorWear').click()
  assert.equal(await page.locator('body').getAttribute('data-miles'),'640')
  assert.equal(await page.locator('body').getAttribute('data-saves'),'2')
  await page.getByRole('button',{name:'닫기',exact:true}).click();await page.locator('#closet').click()
  await page.getByRole('button',{name:'꾸익디자이너',exact:true}).click();assert.equal(await page.locator('#tailorMenu [data-look]:visible').count(),1)
  await page.locator('#closetSwitch').click();assert.equal(await page.locator('#tailorMenu [data-rack="6"]').isVisible(),false)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  // Second drop: product art on the card, buy, reload, then change straight from the closet.
  await page.evaluate(()=>localStorage.clear());await page.reload();await page.locator('[data-ready="1"]').waitFor()
  await page.locator('#shop').click();await page.getByRole('button',{name:'꾸익디자이너',exact:true}).click()
  for(const look of [125,126,127,128,129,154,155,156,157,158,159,160,161]){
   const card=page.locator(`#tailorMenu [data-look="${look}"]`)
   // The later ones have no supplied product art: their cards show the model.
   if(look<154||look>158){await card.locator('img').waitFor()
   assert.ok(await card.locator('img').evaluate(async i=>{await i.decode();return i.naturalWidth===i.naturalHeight&&i.naturalWidth>0}))}
   await card.click();await page.locator('#tailorMenu .glass canvas').waitFor()
   await page.screenshot({path:local+'/'+label+'-'+look+'.png'})
  }
  for(const look of [125,127]){
   await page.locator(`#tailorMenu [data-look="${look}"]`).click();await page.locator('#tailorWear').click();await page.locator('#tailorWear').click()
  }
  assert.equal(await page.locator('body').getAttribute('data-miles'),String(1000-180-340))
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.wardrobe.v1.0')))
  assert.deepEqual(await saved(),{owned:[0,125,127],wearing:127})
  // The hat on its own: trying it on changes nothing, buying it keeps the clothes.
  await page.locator('#tailorMenu [data-look="161"]').click();assert.deepEqual(await saved(),{owned:[0,125,127],wearing:127})
  await page.locator('#tailorWear').click();await page.locator('#tailorWear').click();assert.deepEqual(await saved(),{owned:[0,125,127,161],wearing:127,hat:161})
  await page.screenshot({path:local+'/'+label+'-peek-worn.png'})
  await page.reload();await page.locator('[data-ready="1"]').waitFor();await page.locator('#closet').click()
  assert.equal(await page.locator('#tailorMenu [data-look]:visible').count(),3)
  assert.equal(await page.locator('#tailorMenu [data-look="127"] small').textContent(),'입는 중')
  await page.locator('#tailorMenu [data-look="125"]').click();await page.locator('#tailorWear').click()
  assert.deepEqual(await saved(),{owned:[0,125,127,161],wearing:125,hat:161});assert.equal(await page.locator('body').getAttribute('data-miles'),'1000')
  await page.screenshot({path:local+'/'+label+'-closet.png'})
  await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS actual designer shop tab, nineteen cards, front/rear mirror, cancel and buy, independent closets and hat mode on PC/mobile')
}finally{await browser?.close();await new Promise(r=>server.close(r))}
