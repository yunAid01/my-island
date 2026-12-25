import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {chromium} from 'playwright'
import {issueProfile} from '../../../server/profile-token.js'
import {issueVisitor} from '../../../server/guest-ticket.js'
import {localFarmStore} from './store.mjs'
import {localFarmServer} from './http.mjs'

// Synthetic test keys are process-local and never loaded from a real environment.
if(process.env.VERCEL_ENV==='production')throw Error('Pilot forbidden')
process.env.VERCEL_ENV='test'
process.env.ISLAND_PASS=randomBytes(24).toString('hex')
const key=randomBytes(32).toString('hex')
process.env.ISLAND_SAVE_PREVIEW_KEY=key
process.env.ISLAND_GUEST_PASS=randomBytes(24).toString('hex')
const tokens=[issueProfile('0'),issueProfile('1')],guest=issueVisitor('2')
assert(tokens.every(Boolean)&&guest)
let now=1
const store=localFarmStore(join(mkdtempSync(join(tmpdir(),'farm-browser-')),'test.sqlite'))
const server=await localFarmServer(store,key,()=>now)
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const a=await browser.newPage({viewport:{width:1280,height:720}}),b=await browser.newPage({viewport:{width:390,height:844},isMobile:true})
 const errors=[];for(const page of [a,b])page.on('pageerror',e=>errors.push(e.message))
 await Promise.all([a,b].map((page,i)=>page.goto(server.url+'/#'+tokens[i])))
 const expectText=(page,selector,value)=>page.waitForFunction(({selector,value})=>document.querySelector(selector)?.textContent.includes(value),{selector,value})
 for(const page of [a,b])await expectText(page,'#status','연결됨')
 await a.click('[data-op=dig]')
 await expectText(b,'#plots','빈 밭')
 await b.selectOption('#crop','3');await b.click('[data-op=plant]')
 await expectText(a,'#plots','쌀 · 물 필요')
 await a.click('[data-op=water]')
 await expectText(b,'#plots','자라는 중')
 now=151000
 await Promise.all([a,b].map(page=>expectText(page,'#plots','수확 가능')))
 await b.click('[data-op=harvest]')
 await expectText(a,'#plots','빈 밭');await expectText(b,'#balance','수확: 1')
 await b.reload()
 await expectText(b,'#balance','수확: 1')
 await Promise.all([a,b].map(page=>page.click('#private')))
 await expectText(a,'#privatePlots','감자');await expectText(b,'#privatePlots','토마토')
 const stranger=await fetch(server.url+'/field',{method:'POST',headers:{Authorization:'Bearer '+guest,'Content-Type':'application/json'},body:JSON.stringify({op:'read'})})
 assert.equal(stranger.status,200);assert.equal((await stranger.json()).plots[0].crop,-1)
 assert.deepEqual(errors,[])
 console.log('PASS: desktop/mobile two independent browser sessions, shared growth and one harvest, reload and legacy crops, guest common field membership.')
}finally{await browser.close();await server.close();store.close()}
