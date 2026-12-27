import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
import {buyParkPass} from './travel-pass.mjs'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
const [html,bundle]=await Promise.all([readFile('dist/index.html','utf8'),readFile('private/game.txt','utf8')])
const server=createServer((req,res)=>{
 if(req.url==='/api/game'){
  const choose=req.headers['x-island-role']==='choose'
  res.setHeader('Content-Type',choose?'application/json':'text/plain')
  res.end(choose?JSON.stringify({group:'owners'}):bundle)
 }else{res.setHeader('Content-Type','text/html');res.end(html)}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
const browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
await mkdir('.local-only',{recursive:true})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  try{
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
   await page.goto(base);await page.fill('#pass','qa-only')
   await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
   await page.waitForSelector('#game:visible',{timeout:120000})
   await page.click('#play');await page.click('[data-play-page=outings]');await page.click('#visitPark')
   await page.waitForSelector('#funfair[data-mode=walk]',{timeout:120000})
   await buyParkPass(page)
   await page.click('[data-park-go="18"]')
   await page.waitForSelector('#funfair .act:has-text("걷기 중지")',{timeout:15000})
   await page.waitForSelector('#parkCard [data-garden-watch]',{timeout:180000})
   await page.screenshot({path:'.local-only/garden-arrival-'+width+'.png'})
   await page.click('#parkCard [data-garden-watch]')
   await page.waitForSelector('#funfair .act:has-text("전망 감상 마치기")')
   await page.screenshot({path:'.local-only/garden-outlook-'+width+'.png'})
   await page.click('#funfair .act')
   await page.click('[data-park-go="4"]')
   await page.waitForSelector('#funfair .act:has-text("걷기 중지")',{timeout:15000})
   await page.waitForSelector('#parkCard [data-race]',{timeout:180000})
   assert.deepEqual(errors,[])
   console.log('PASS '+width+' synthetic login → ferry → district continuous auto-walk → lookout → plaza return')
  }finally{await page.close()}
 }
}finally{await browser.close();server.close()}