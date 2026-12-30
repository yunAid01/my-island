import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const {outputFiles}=await build({stdin:{contents:`
 import {furnitureExtras} from './src/render/furniture/furniture-extras.ts'
 import {settlement} from './src/world/land/settlement.ts'
 const s=settlement(null);s.stock=[12,5,0,3];let saves=0
 const panel=furnitureExtras({stock:()=>s,save:()=>{saves++;return true},locked:()=>false,dress(){},notice(){},taste(){}})
 window.k={s,get saves(){return saves}};panel.useExtra(16,true)
`,resolveDir:process.cwd()},bundle:true,write:false,platform:'browser',format:'iife'})
await mkdir('.local-only',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const [name,width,height] of [['desktop',1024,720],['mobile',390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<html><body style="background:#d4e7ca;margin:0;font-family:Arial,sans-serif"></body></html>')
  await page.addScriptTag({content:outputFiles[0].text})
  const selects=page.locator('.cook-quantity'),buttons=page.locator('.cook-action')
  assert.equal(await selects.count(),4);assert.equal(await selects.nth(0).locator('option').count(),10)
  assert.equal(await buttons.nth(2).isDisabled(),true)
  await selects.nth(0).selectOption('10');assert.match(await buttons.nth(0).innerText(),/10/)
  await page.screenshot({path:`.local-only/pantry-batch-${name}.png`})
  await buttons.nth(0).click()
  assert.deepEqual(await page.evaluate(()=>[window.k.s.stock,window.k.s.dishes,window.k.saves]),[[2,5,0,3],[10,0,0,0],1])
  assert.equal(await selects.nth(0).locator('option').count(),2);assert.equal(await selects.nth(0).inputValue(),'1')
  const overflow=await page.evaluate(()=>{const d=document.querySelector('#pantry');return d.scrollWidth>d.clientWidth})
  assert.equal(overflow,false);assert.deepEqual(errors,[])
  await page.close();console.log(name,'batch success, no overflow/errors')
 }
}finally{await browser.close()}
