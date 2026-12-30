import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settlement} from '../src/world/land/settlement.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {close,errors,mail,open,rows} from './seats-harness.mjs'
import {flatPieces} from '../src/world/homes/house-visit.ts'
// Two real pages: an owner's seat knocks at the first guest's door, is let in,
// looks round and leaves. The guest's room must come through unchanged.
const out=process.env.CHECK_DIR??'private/house-visit'
await mkdir(out,{recursive:true})
const use=async(p,label)=>{await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},label,{timeout:30000}).catch(async e=>{await p.screenshot({path:out+'/stuck.png'});console.log(await p.evaluate(()=>[document.querySelector('#use').textContent,document.querySelector('#crew')?.textContent]),[...rows].map(([k,r])=>[k,r.state?.spot]));throw e});await p.evaluate(()=>document.querySelector('#use').click())}
try{
 const first=await open(0)
 for(let i=0;i<120&&!rows.get(0)?.state;i++)await first.p.waitForTimeout(500)
 await first.context.close()
 const row=rows.get(0),{door}=mainHomes[2]
 assert.ok(row?.state,'owner profile saved')
 row.state.spot={...row.state.spot,zone:'home',seed:0,x:door.x,z:door.z,yaw:Math.PI}
 const pieces=[{index:0,x:0,z:1,turn:0},{index:3,x:3,z:1,turn:0}]
 const host=await open(2,{...settlement(null),levels:[1,0],furniture:[0,3],furnitureRooms:{'0.0':pieces}})
 const guest=await open(0)
 await use(guest.p,'의 집 방문하기')
 await guest.p.waitForSelector('.visitCard[data-kind=door]')
 await guest.p.screenshot({path:out+'/door.png'})
 await guest.p.click('.visitCard [data-yes]')
 const ask=host.p.locator('.visitCard[data-kind=ask]')
 await ask.waitFor({timeout:60000})
 await host.p.screenshot({path:out+'/ask.png'})
 assert.match(await ask.innerText(),/허용할까요/)
 assert.equal(await guest.p.locator('#game.indoors').count(),0,'waits outside')
 await ask.locator('[data-yes]').click()
 await guest.p.waitForSelector('#game.indoors',{state:'attached',timeout:60000})
 assert.equal(await ask.count(),0)
 await guest.p.waitForTimeout(2500)
 await guest.p.screenshot({path:out+'/inside.png'})
 assert.equal(await guest.p.locator('#openRoomDecor').isVisible(),false,'nothing to decorate')
 assert.equal(await guest.p.locator('#roomControls select option').count(),2)
 assert.equal(await guest.p.evaluate(()=>document.querySelector('#game').dataset.roomKey),'house:2')
 assert.deepEqual(mail.filter(m=>m.event==='visit'&&m.mail.kind==='room'&&m.mail.room===0).at(-1).mail.pieces,flatPieces(pieces))
 await guest.p.click('#roomLeave')
 await guest.p.waitForFunction(()=>!document.querySelector('#game').classList.contains('indoors'))
 await guest.p.waitForTimeout(3000)
 const kept=await host.p.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.visitor.2.kkuik.profile.v1.0')).state.home.furnitureRooms)
 assert.deepEqual(kept,{'0.0':pieces},'the owner finds every piece where it was')
 assert.deepEqual(errors,[])
 console.log('PASS knock, consent, a look-only visit and the way out')
}finally{await close()}
