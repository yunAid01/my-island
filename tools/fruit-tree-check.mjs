import {pinMenu} from './pinned-menu.mjs'
import assert from 'node:assert/strict'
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
let browser
await mkdir('.local-only',{recursive:true})
try{
 browser=pinMenu(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']}))
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|compile|linkProgram/i.test(m.text()))errors.push(m.text())})
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  await page.goto(base);await page.evaluate(()=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify({miles:200,axe:true})));await page.fill('#pass','qa-only')
  await page.click('#login button[type=submit]');await page.selectOption('#mode','-1');await page.click('#login button[type=submit]')
  await page.waitForSelector('#game:visible',{timeout:120000})
  const home=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.homestead.v1')))
  const settle=()=>page.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:90000})
  await page.click('#satchel');await page.click('[data-tool="axe"]')
  if(await page.locator('#pocket[open]').count())await page.keyboard.press('Escape')
  const ask=async()=>{await page.waitForTimeout(500);await page.keyboard.press('KeyF');await page.waitForSelector('#treeTalk[open]')}
  await ask()
  await page.screenshot({path:'.local-only/tree-choice-'+width+'.png'})
  assert.match(await page.innerText('[data-tree=pick]'),/만 따기/)
  assert.match(await page.innerText('[data-tree=fell]'),/나무 베기/)
  await page.click('[data-tree=pick]')
  await page.waitForSelector('#game.working',{timeout:90000});await page.waitForTimeout(900)
  await page.screenshot({path:'.local-only/tree-pick-'+width+'.png'})
  await settle()
  const after=await home()
  assert.equal(after.fruit.reduce((a,b)=>a+b),2);assert.ok([...after.cut,...Object.values(after.woods?.cut??{})].every(t=>t===0),'picking keeps every tree standing')
  await page.waitForTimeout(600);await page.keyboard.press('Space')
  await page.waitForSelector('#treeTalk[open]')
  assert.ok(await page.isDisabled('[data-tree=pick]'),'the same tree has to bear again first')
  await page.click('[data-tree=fell]')
  await page.waitForSelector('#game.working',{timeout:90000});await settle()
  const felled=await home()
  assert.equal(felled.wood,3);assert.equal([...felled.cut,...Object.values(felled.woods?.cut??{})].filter(t=>t>0).length,1);assert.equal(felled.fruit.reduce((a,b)=>a+b),2)
  assert.deepEqual(errors,[])
  console.log('PASS '+width+' fruit picked from a standing tree, then the tree felled')
  await page.close()
 }
}finally{await browser?.close();server.close()}