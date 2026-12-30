import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
const out=process.argv[2]??'.local-only/station-destinations'
await mkdir(out,{recursive:true})
const src=`
import {stationDestinationPicker} from './src/render/city/station-destination-picker.ts'
let ready=true,city=0,campus=0,resets=0,miles=100,offered=0
const route={city:()=>{city++;offered++},ready:()=>ready,reset:()=>{resets++}}
const picker=stationDestinationPicker(route)
document.querySelector('#open').onclick=()=>picker.open(route)
window.qa={
 openCampus:()=>picker.open({...route,campus:()=>{campus++;offered++}}),
 open:()=>picker.open(route),close:()=>picker.close(),setReady:v=>ready=v,
 state:()=>({city,campus,resets,miles,offered,open:picker.opened()})
}
`
const b=await build({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,platform:'browser'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox']})
try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width===390})
  const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.abort())
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#bde7e4;font:16px system-ui;padding:24px"><button id="open">꾸익역 · 행선지 열기</button></body>')
  await p.addScriptTag({content:b.outputFiles[0].text})
  const state=()=>p.evaluate(()=>window.qa.state())
  const choose=p.locator('#stationDestinations'),city=choose.locator('[data-station-city]'),campus=choose.locator('[data-station-campus]')
  const checkLayout=async()=>{
   const rect=await choose.boundingBox()
   assert.ok(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1)
   assert.ok((await city.boundingBox()).height>=48&&(await campus.boundingBox()).height>=48)
   assert.equal(await choose.evaluate(e=>e.scrollWidth<=e.clientWidth),true)
   assert.equal(await choose.getAttribute('aria-labelledby'),'stationDestinationTitle')
  }
  await p.click('#open');await choose.waitFor();assert.equal(await campus.isDisabled(),true)
  await checkLayout();await p.screenshot({path:out+'/default-'+width+'.png'})
  assert.equal(await p.evaluate(()=>window.qa.open()),false,'double open denied')
  await choose.locator('[data-station-close]').click()
  assert.equal((await state()).offered,0)
  await p.click('#open');await p.keyboard.press('Escape');assert.equal((await state()).open,false)
  await p.click('#open');await city.click()
  await city.evaluate(e=>e.click());assert.equal((await state()).city,1,'duplicate callback denied')
  assert.equal((await state()).miles,100,'picker never collects')
  assert.equal(await p.evaluate(()=>window.qa.openCampus()),true);await checkLayout();assert.equal(await campus.isEnabled(),true)
  await p.screenshot({path:out+'/capable-'+width+'.png'})
  if(width===390)await campus.tap();else await campus.click()
  assert.equal((await state()).campus,1);assert.equal((await state()).offered,2);assert.equal((await state()).miles,100)
  await p.evaluate(()=>window.qa.openCampus());await p.evaluate(()=>window.qa.setReady(false));await campus.click()
  assert.equal((await state()).campus,1,'route ready rechecked')
  assert.equal(await p.evaluate(()=>window.qa.open()),false)
  await p.evaluate(()=>window.qa.setReady(true));await p.click('#open');assert.equal(await campus.isDisabled(),true)
  await p.evaluate(()=>window.qa.close());assert.equal((await state()).offered,2)
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'keyboard/touch capability, scope, cancel, duplicate and layout')
  await p.close()
 }
}finally{await browser.close()}
