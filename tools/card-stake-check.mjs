// A stake left on an online table comes back only after the server says the
// round is gone, never while the answer is still on its way.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const made=await build({stdin:{contents:"import {onlineCardRoom} from './src/render/cards/rooms/online-card-room.ts';window.cardRoom=onlineCardRoom",resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 for(const [name,answer,after] of [['no answer',null,100],['round gone',{room:null,offers:[],changed:false,error:''},130]]){
  const page=await browser.newPage()
  await page.route('**/*',r=>r.request().url().endsWith('/api/cards')?r.fulfill(answer?{json:answer}:{status:503,body:''}):r.fulfill({contentType:'text/html',body:'<body></body>'}))
  await page.goto('http://table.test/');await page.addScriptTag({content:made.outputFiles[0].text})
  const miles=await page.evaluate(async()=>{
   localStorage.setItem('kkuik-card-stakes-0',JSON.stringify({open:{round:30},day:'',won:0}))
   const purse={miles:100},room=window.cardRoom({token:'test',role:0,purse:{state:()=>purse,save(){},locked:()=>false}})
   room.open();const first=purse.miles
   await new Promise(ok=>setTimeout(ok,700));return [first,purse.miles]
  })
  assert.deepEqual(miles,[100,after],name);await page.close()
 }
 console.log('PASS: card stakes wait for the table')
}finally{await browser.close()}
