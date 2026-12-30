import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {browserFixture,enterIsland} from './browser-check/fixture.mjs'
import {notebooks} from '../src/world/quests/island-tale.ts'

const out='.local-only/supper'
await mkdir(out,{recursive:true})
const {outputFiles}=await build({stdin:{contents:`
import {taleBook} from './src/render/quests/tale-book.ts'
import {clueFor} from './src/world/quests/island-tale.ts'
import {landmarkEpisodes} from './src/world/quests/landmark-episodes.ts'
import {landmarkOffer} from './src/render/quests/landmark-interaction.ts'
import {landmarkApproach} from './src/world/quests/landmark-episodes.ts'
let place='home'
const book=taleBook(()=>0,()=>{}, {profile:null,where:()=>place})
window.hear=(id,n)=>{place=id; book.talk(clueFor(id,n))}
window.visit=id=>{place=id; book.landmark(landmarkEpisodes[id])}
window.tree=()=>{place='home'; const offer=landmarkOffer('home',0,()=>landmarkApproach('home',0),()=>true,book);offer?.run();return offer?.label}
window.browse=book.browse
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const {close,server}=browserFixture(0)
if(!server.listening)await new Promise(resolve=>server.once('listening',resolve))
const url='http://127.0.0.1:'+server.address().port+'/'
try{
 for(const [width,height] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const modal=page.locator('#islandTale')
  const shut=()=>modal.locator('.heading button').click()
  const launch=async()=>{
   await page.goto(url)
   await page.addScriptTag({content:outputFiles[0].text})
  }
  const fits=async()=>assert.ok(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth))
  const tab=()=>modal.locator('[data-island=supper]').click()
  const chart=()=>modal.locator('[data-island=chart]').click()
  const act=n=>modal.locator('.chart-action').nth(n).click()
  const choose=async n=>{
   await modal.locator('.supper-answer').nth(n).click()
   await modal.getByText('이렇게 할게',{exact:true}).click()
   await fits()
  }
  await launch()
  await page.evaluate(()=>window.browse())
  assert.equal(await modal.locator('[data-island=supper]').count(),1)
  assert.equal(await modal.locator('[data-island=chart]').count(),1)
  await chart();await act(0)
  assert.match(await modal.innerText(),/루나/)
  assert.equal(await modal.locator('.chart-action').count(),0)
  await shut()
  await page.evaluate(()=>window.browse())
  await tab()
  assert.equal(await modal.locator('[data-supper]').count(),8)
  await fits()
  await shut()
  for(const [i,{id}] of notebooks.entries()){
   for(let j=0;j<4;j++){
    await page.evaluate(([id,j])=>window.hear(id,j),[id,j])
    await shut()
   }
   await page.evaluate(id=>window.visit(id),id)
   await modal.locator('.supper-link').click()
   assert.equal(await modal.locator('.supper-answer').count(),2)
   await choose(i%2)
   assert.equal(await modal.locator('.supper-answer').count(),0)
   await shut()
  }
  await page.evaluate(()=>window.browse())
  await tab()
  assert.match(await modal.innerText(),/광장 나무/)
  assert.doesNotMatch(await modal.innerText(),/뱃사공/)
  await shut()
  await page.evaluate(()=>window.hear('ice',3))
  assert.match(await modal.innerText(),/그날 이후 · 빙수/)
  assert.match(await modal.innerText(),/저녁마다 의자가 서쪽을 보게/)
  await shut()
  await launch()
  assert.match(await page.evaluate(()=>window.tree()),/마지막 이야기/)
  assert.match(await modal.innerText(),/뱃사공/)
  await shut()
  assert.match(await page.evaluate(()=>window.tree()),/마지막 이야기/)
  await choose(width===390?1:0)
  assert.match(await modal.innerText(),/천천히 불어 먹을/)
  await shut()
  assert.equal(await page.evaluate(()=>window.tree()),undefined)
  await page.reload()
  await enterIsland(page,'-1')
  await page.waitForSelector('#game',{timeout:60000})
  if(!await page.isVisible('#quests'))await page.click('#hudMore')
  await page.click('#quests')
  const book=page.locator('#questPages')
  const paperFits=async()=>assert.ok(await book.evaluate(el=>[el,...el.querySelectorAll('.sheets,.questIndex')].every(node=>node.scrollWidth<=node.clientWidth+1)))
  await paperFits()
  await page.screenshot({path:out+'/quests-'+width+'.jpg',quality:88})
  for(const part of ['life-evaluation','life-journey','first']){
   await book.locator('[data-part="'+part+'"]').click()
   assert.equal(await book.locator('.sheets > :visible').count(),1)
   assert.ok(await book.locator('.sheets > .'+part).first().isVisible())
   await paperFits()
   if(part==='life-journey')await page.screenshot({path:out+'/life-'+width+'.jpg',quality:88})
  }
  await page.click('#questTales')
  await modal.locator('[data-island=chart]:enabled').waitFor()
  await page.screenshot({path:out+'/tabs-'+width+'.jpg',quality:88})
  await tab()
  await fits()
  await page.screenshot({path:out+'/map-'+width+'.jpg',quality:86})
  await modal.locator('[data-supper=ice]').click()
  await fits()
  await page.screenshot({path:out+'/ice-'+width+'.jpg',quality:86})
  assert.match(await modal.innerText(),/손님|의자/)
  await modal.getByText('‹ 수첩',{exact:true}).click()
  await chart();await fits()
  await page.screenshot({path:out+'/chart-'+width+'.jpg',quality:88})
  await act(0)
  assert.match(await modal.innerText(),/가위가 창 일곱/)
  for(const n of [1,0,1,1,0,1,0,0])await act(n)
  assert.match(await modal.innerText(),/영점의 왕/)
  await fits()
  await page.screenshot({path:out+'/boss-'+width+'.jpg',quality:88})
  for(const n of [1,0,1])await act(n)
  assert.match(await modal.innerText(),/내일의 항해사/)
  await fits()
  await shut()
  await launch()
  await page.evaluate(()=>window.browse())
  await chart()
  assert.match(await modal.innerText(),/열세 번째 밤/)
  assert.deepEqual(errors,[])
  await page.close()
  console.log('PASS',width,'eight decisions, tree, eight chapters, three gates and ending on reload')
 }
}finally{await browser.close();await close()}
