// The game breaks on a friend's screen; the card says so, the owner finds it in 오류함:
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/fault-box-check.mjs [phone]   (after `npm run build`)
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {localIsland} from './four-worlds/browser.mjs'
import {passwords} from './four-worlds/scenario.mjs'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
import {faultWhere} from './fault-where.mjs'
await mkdir('.local-only',{recursive:true})
globalThis.WebSocket??=class{constructor(){setTimeout(()=>this.onopen?.())}close(){}}
const phone=process.argv[2]==='phone',size=phone?{width:390,height:844}:{width:1280,height:720}
const isle=await localIsland(),shot=(p,name)=>p.screenshot({path:`.local-only/fault-box-${name}${phone?'-phone':''}.png`})
const run=(id,branch,conclusion,at,title)=>({id,head_branch:branch,event:branch==='main'?'push':'pull_request',conclusion,status:'completed',created_at:at,updated_at:at,display_title:title,head_sha:'5d3c1a9'+'0'.repeat(33),html_url:'https://github.com/yunAid01/my-island/actions/runs/'+id})
const ago=minutes=>new Date(Date.now()-minutes*60000).toISOString()
const github={'actions/workflows':{workflow_runs:[run(3,'work/motion-studio','failure',ago(25),'새 옷과 낚시 다듬기'),run(2,'main','success',ago(300),'Merge'),run(1,'main','failure',ago(400),'사진첩 넘겨 보기')]},
 'actions/runs/3/jobs':{jobs:[{name:'browser (390-trip)',conclusion:'failure',html_url:'https://github.com/yunAid01/my-island',steps:[{name:'Run node tools/check.mjs 390-trip',conclusion:'failure'}]},{name:'verify',conclusion:'failure'}]},
 'commits/main/status':{sha:'local',statuses:[{context:'Vercel',state:'success'}]},'check-runs':{check_runs:[]},pulls:[{number:96,title:'사진첩 넘겨 보기',merged_at:ago(290),merge_commit_sha:'local',html_url:'https://github.com/yunAid01/my-island/pull/96'}]}
try{
 await isle.db.exec('reset role');for(const n of ['schema','manage','bugs'])await isle.db.exec(await readFile('tools/admin/'+n+'.sql','utf8'));await isle.db.exec('set role anon')
 const {p,context}=await isle.join(fourWorlds.dkrc.label,'seoyeon',{size})
 await p.waitForSelector('#bugReport:visible',{timeout:60000});await p.waitForTimeout(1500)
 // Three broken frames: the card comes, the picture goes on.
 await p.evaluate(()=>{
  const real=globalThis.islandClimate;let left=3;globalThis.breakFrames=n=>{left=n}
  Object.defineProperty(globalThis,'islandClimate',{configurable:true,get(){const inFrame=/drawFrame|requestAnimationFrame|main\.js/.test(Error().stack);if(left>0&&inFrame){left--;const nothing=undefined;return nothing.spot}return real}})
 })
 await p.waitForFunction(()=>/오류 번호 [0-9A-F]{4}/.test(document.querySelector('#faultCard')?.textContent),undefined,{timeout:20000});await shot(p,'card')
 const box=await p.locator('#faultCard').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=size.width)
 const code=await p.getAttribute('#faultCard','data-code')
 const frames=()=>p.evaluate(()=>new Promise(done=>{const a=document.querySelector('#view').getContext('webgl2'),draw=a.drawElements;let n=0;a.drawElements=function(...x){n++;return draw.apply(this,x)};setTimeout(()=>{a.drawElements=draw;done(n)},1500)}))
 assert.ok(await frames()>0,'still drawing')
 await p.click('#faultCard button:has-text("알려 주기")');await p.waitForSelector('#bugBox[open]');assert.equal(await p.inputValue('#bugWords'),`오류 번호 ${code}: `);assert.equal(await p.locator('#faultCard').count(),0);await p.click('#bugBox .shut')
 // Trouble that stays: the picture stops and the card says how to go on.
 await p.evaluate(()=>globalThis.breakFrames(1e9));await p.waitForSelector('#faultCard[data-kind=stopped]',{timeout:60000});await shot(p,'stopped');assert.match(await p.textContent('#faultCard'),/화면이 멈췄어요.*다시 열기/)
 const owner=await (await context.browser().newContext({viewport:size})).newPage()
 await owner.route('https://api.github.com/**',r=>{const hit=Object.keys(github).find(k=>r.request().url().includes(k));return r.fulfill({json:github[hit]??[],headers:{'access-control-allow-origin':'*'}})})
 await owner.goto(isle.base+'/admin');await owner.fill('#login','지원');await owner.fill('#secret',passwords.jiwon);await owner.click('#gate button')
 await owner.waitForSelector('.card.faults li');await shot(owner,'dash');await owner.click('.card.faults h2 button')
 await owner.waitForSelector('.fault.page');const all=await owner.textContent('#errors');for(const part of [/배포 전 검사에서 걸렸어요/,/게임 화면 검사 \(390-trip\)/,/정보가 비어 있었어요/,new RegExp('번호 '+code),/지나간 오류 1개/])assert.match(all,part)
 await owner.click('.fault.page summary');await shot(owner,'owner')
 const place=await owner.locator('.fault.page details code').nth(1).textContent(),found=await faultWhere(place,isle.base);console.log(place,'\n',found.join('\n '));assert.ok(found.some(f=>/src\/.+:\d+$/.test(f)))
 assert.ok(await owner.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await owner.click('#errorKinds button:has-text("게임 화면")');assert.equal(await owner.locator('.fault.ship').count(),0)
 await owner.click('.fault.page button:has-text("해결했어요")');await owner.waitForFunction(()=>/남은 오류가 없어요/.test(document.querySelector('#errors').textContent))
 console.log('PASS: seen on screen, drawn on, found and settled by the owner')
}finally{await isle.close()}
