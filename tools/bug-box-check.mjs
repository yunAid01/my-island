// A player writes a bug report in the real game and the owner answers it in 관리실:
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/bug-box-check.mjs   (after `npm run build`)
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {localIsland} from './four-worlds/browser.mjs'
import {passwords} from './four-worlds/scenario.mjs'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
await mkdir('.local-only',{recursive:true})
globalThis.WebSocket??=class{constructor(){setTimeout(()=>this.onopen?.())}close(){}}
const isle=await localIsland(),shot=(p,name)=>p.screenshot({path:'.local-only/bug-box-'+name+'.png'})
try{
 const {p,context}=await isle.join(fourWorlds.dkrc.label,'seoyeon',{size:process.argv[2]==='phone'?{width:390,height:844}:{width:1280,height:720}})
 await p.waitForSelector('#bugReport:visible',{timeout:60000});await p.waitForTimeout(1500);await shot(p,'menu')
 const open=()=>p.evaluate(()=>document.querySelector('#bugReport').click()),said=text=>p.waitForFunction(t=>document.querySelector('#bugBox .answer')?.textContent.includes(t),text)
 await open();await p.waitForSelector('#bugBox[open]')
 await p.click('#bugBox fieldset label:has-text("놀이")');await p.click('#bugWords');await p.keyboard.type('fishing stops  here. ')
 await p.fill('#bugWords','낚시하다가 화면이 멈췄어요. 다시 들어가니까 괜찮아졌어요.')
 // Before the install nothing is lost.
 await p.click('#bugBox .send');await said('준비하는 중');assert.match(await p.inputValue('#bugWords'),/낚시/)
 await isle.db.exec('reset role');for(const n of ['schema','manage','bugs'])await isle.db.exec(await readFile('tools/admin/'+n+'.sql','utf8'));await isle.db.exec('set role anon')
 await p.click('#bugBox .send');await said('잘 받았어요');await p.waitForSelector('#bugBox li');assert.equal(await p.textContent('#bugBox li b'),'새 신고')
 assert.ok(await p.locator('#bugBox').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await shot(p,'sent')
 const owner=await context.browser().newPage({viewport:{width:1280,height:720}})
 await owner.route('https://api.github.com/**',r=>r.abort())
 await owner.goto(isle.base+'/admin');await owner.fill('#login','지원');await owner.fill('#secret',passwords.jiwon);await owner.click('#gate button')
 await owner.waitForSelector('.card.bugs li');await shot(owner,'dash');await owner.click('.card.bugs h2 button')
 const note=await owner.textContent('.bug');assert.match(note,/낚시하다가/);assert.match(note,/DKRC 월드 · \S/);console.log(note.slice(0,160))
 await shot(owner,'owner');await owner.selectOption('.bug select','fixed');await owner.waitForSelector('.bug',{state:'detached'})
 await p.click('#bugBox .shut');await open();await p.waitForSelector('#bugBox li b[data-state=fixed]')
 assert.deepEqual(isle.errors.filter(e=>!/50[13]|status of 4/.test(e)),[]);console.log('PASS: sent from the game, seen and answered by the owner')
}finally{await isle.close()}
