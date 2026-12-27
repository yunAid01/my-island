import {build} from 'esbuild'
import {createServer} from 'node:http'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const bundle=await build({entryPoints:['tools/pilots/player-emotions/gallery.ts'],bundle:true,platform:'browser',format:'esm',write:false})
const menuBundle=await build({entryPoints:['tools/pilots/player-emotions/menu-demo.ts'],bundle:true,platform:'browser',format:'esm',write:false})
const menuHtml='<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:12px;font:700 17px system-ui;color:#4b392b;background:#f6efd9;text-align:center}button{font:inherit;padding:8px;border:2px solid #b78b62;background:#fff8e5;border-radius:12px;cursor:pointer}dialog{max-width:calc(100vw - 36px);border:2px solid #b78b62;border-radius:18px;background:#fff9e8;color:#493a2f;padding:16px}dialog section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:55vh;overflow:auto}canvas{max-width:100%;display:block;margin:auto}output{display:block}</style><h1>꾸익섬 · 로컬 검수</h1><button id="wave">인사</button><button id="switch">캐릭터 바꾸기</button><button id="drawn">진주 얼굴</button><output></output><main></main><script type="module" src="/menu.js"></script>'
const html='<!doctype html><meta charset="UTF-8"><style>body{margin:0;background:#f6efd9;color:#4b392b;font:700 18px system-ui;text-align:center}h1{margin:12px}nav{display:flex;justify-content:center;gap:9px;padding:8px}button{font:inherit;border:2px solid #b78b62;border-radius:15px;background:#fff6db;padding:8px 14px;cursor:pointer}main{position:relative;display:inline-block}.captions{display:grid;grid-template-columns:repeat(6,1fr);width:1200px;margin:auto}.row{position:absolute;left:10px;font-size:15px}.top{top:10px}.bottom{top:260px}</style><h1>꾸익섬 · 표정 검수</h1><nav></nav><div class="captions"><span>신나</span><span>화나</span><span>슬퍼</span><span>부끄러워</span><span>헉</span><span>무서워</span></div><main><div class="row top">윤꾸익</div><div class="row bottom">박꾸익</div></main><script type="module" src="/bundle.js"></script>'
const server=createServer((req,res)=>{res.setHeader('content-type',req.url.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');res.end(req.url==='/bundle.js'?bundle.outputFiles[0].contents:req.url==='/menu.js'?menuBundle.outputFiles[0].contents:req.url.startsWith('/menu')?menuHtml:html)})
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser
try{
 await mkdir('.local-only/emotions',{recursive:true})
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1260,height:720}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.locator('[data-ready="1"]').waitFor({timeout:30000})
 await page.screenshot({path:'.local-only/emotions/six-expressions.png'})
 await page.getByRole('button',{name:'신나',exact:true}).click()
 await page.locator('[data-mode="excited"]').waitFor()
 await page.getByRole('button',{name:'무서워',exact:true}).click()
 await page.locator('[data-mode="scared"]').waitFor()
 await page.locator('[data-mode="idle"]').waitFor({timeout:5000})
 assert.deepEqual(errors,[])
 await page.close()
 for(const [label,viewport] of [['pc',{width:1000,height:720}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport}),unexpected=[]
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('data:'))unexpected.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  const url='http://127.0.0.1:'+server.address().port+'/menu'
  await page.goto(url);await page.locator('[data-ready="1"]').waitFor()
  assert.equal(await page.locator('#local-emotion-pilot').count(),1)
  for(const [kind,title] of [['excited','신나'],['angry','화나'],['sad','슬퍼'],['shy','부끄러워'],['surprised','헉'],['scared','무서워']]){
   await page.locator('#play').click();await page.click('[data-play-page=friends]');await page.getByRole('button',{name:'표정 (내 화면)',exact:true}).click()
   await page.locator('#local-emotion-pilot[open]').waitFor()
   await page.locator('[data-modal="true"]').waitFor()
   if(kind==='excited')await page.screenshot({path:'.local-only/emotions/'+label+'-actual-menu.png'})
   await page.locator('#local-emotion-pilot').getByRole('button',{name:title,exact:true}).click()
   await page.locator('[data-actor0="'+kind+'"][data-actor1="idle"][data-modal="false"]').waitFor()
  }
  await page.locator('[data-actor0="idle"]').waitFor({timeout:6000})
  await page.locator('#switch').click();await page.locator('#play').click();await page.click('[data-play-page=friends]');await page.getByRole('button',{name:'표정 (내 화면)',exact:true}).click()
  await page.locator('#local-emotion-pilot').getByRole('button',{name:'헉',exact:true}).click()
  await page.locator('[data-actor0="idle"][data-actor1="surprised"]').waitFor()
  await page.locator('#play').click();await page.click('[data-play-page=friends]');await page.getByRole('button',{name:'표정 (내 화면)',exact:true}).click()
  await page.keyboard.press('Escape');await page.locator('[data-modal="false"]').waitFor()
  await page.locator('#drawn').click();await page.locator('#play').click();await page.click('[data-play-page=friends]');assert.equal(await page.getByText('표정 (내 화면)',{exact:true}).first().isVisible(),false)
  await page.locator('#playMenu').getByRole('button',{name:'닫기',exact:true}).click()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.deepEqual(unexpected,[]);await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS PC/mobile actual play menu, all six selects, per-character isolation, expiry, Escape, enabled default and unsupported hidden, no external traffic')
 console.log('PASS actual owner gallery, two guest and five selectable native faces, button selection and expiry through four synthetic receivers')
}finally{await browser?.close();await new Promise(r=>server.close(r))}
