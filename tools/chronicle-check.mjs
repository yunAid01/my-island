import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const out='.local-only/chronicle-review';await mkdir(out,{recursive:true})
const {outputFiles}=await build({stdin:{contents:`
import {taleBook} from './src/render/quests/tale-book.ts'
import {clueFor} from './src/world/quests/island-tale.ts'
import {settlement} from './src/world/land/settlement.ts'
const s=settlement(null)
const book=taleBook(()=>0,()=>{}, {profile:null,where:()=> 'home',home:()=>s,save:()=>{},celebrate:()=>{}})
window.talk=(id,i)=>book.talk(clueFor(id,i))
window.book=book
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<500})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto('about:blank')
  // Ensure local storage is accessible via an isolated in-memory localhost page.
  await p.route('http://chronicle.test/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="ko"><meta charset="utf-8"><body></body></html>'}))
  await p.goto('http://chronicle.test/')
  await p.addScriptTag({content:outputFiles[0].text})
  const modal=p.locator('#islandTale')
  async function talk(id,i){
   if(await modal.isVisible())await modal.locator('.heading button').click()
   await p.evaluate(([id,i])=>window.talk(id,i),[id,i])
   await modal.getByRole('button',{name:/섬의 기억/}).click()
  }
  await talk('lava',0)
  assert.match(await modal.locator('.pages').innerText(),/식어 버린 화로/)
  assert.doesNotMatch(await modal.locator('.pages').innerText(),/누가 먼저 불을 껐을까/)
  await talk('lava',1)
  assert.match(await modal.locator('.pages').innerText(),/누가 먼저 불을 껐을까/)
  await talk('lava',2);await talk('lava',3)
  assert.match(await modal.locator('.pages').innerText(),/두 사람의 장식/)
  assert.doesNotMatch(await modal.locator('.pages').innerText(),/눈을 녹이지 않는 불/)
  assert.doesNotMatch(await modal.locator('.pages').innerText(),/다시 만난 주민들의 이야기/)
  await talk('ice',0);await talk('ice',1)
  await modal.locator('[data-island="lava"]').click()
  assert.match(await modal.locator('.pages').innerText(),/눈을 녹이지 않는 불/)
  assert.match(await modal.locator('.pages').innerText(),/다시 만난 주민들의 이야기/)
  assert.match(await modal.locator('.pages').innerText(),/친구에게 줄 물건은 서두르기 싫었군|친구에게 줄 물건은 서두르기 싫더군/)
  await modal.locator('.heading button').click()
  await p.evaluate(()=>window.talk('lava',1))
  assert.match(await modal.locator('.pages').innerText(),/다시 만난 뒤/)
  assert.match(await modal.locator('.pages').innerText(),/친구에게 줄 물건은 서두르기 싫더군/)
  await modal.getByRole('button',{name:/섬의 기억/}).click()
  await modal.getByText('후일담 · 눈을 녹이지 않는 불',{exact:true}).scrollIntoViewIfNeeded()
  await p.screenshot({path:out+'/'+width+'.png'})
  assert.deepEqual(errors,[])
  assert.equal(await modal.evaluate(e=>e.scrollWidth-e.clientWidth),0)
  await p.close()
 }
 console.log('PASS actual tale notebook UI, real resident talk calls, 3-act and paired-island coda gate, PC/mobile')
}finally{await browser.close()}