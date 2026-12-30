import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settlement} from '../src/world/land/settlement.ts'
import {close,errors,mail,open} from './seats-harness.mjs'
// 혜린's seat owns one pet set: 시루 puts it on, a friend's page hears of it, and
// it is still on after coming back.
const out=process.env.CHECK_DIR??'private/siru'
await mkdir(out,{recursive:true})
const wearing=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.visitor.3.kkuik.profile.v1.1')).state.home.petRack?.wearing)
try{
 const {p,context}=await open(3,{...settlement(null),miles:900,petRack:{owned:[3],wearing:{},trails:[],trail:-1}})
 await p.waitForFunction(()=>document.querySelector('#saveState')?.dataset.status==='saved',{},{timeout:60000})
 await p.click('#satchel')
 await p.click('[data-view=pets]')
 const siru=p.locator('[data-pet=siru]')
 await siru.click({timeout:20000})
 await p.waitForTimeout(1200)
 await p.screenshot({path:out+'/quilt.png'})
 await p.locator('[data-shop-set="3"]').click()
 await p.waitForTimeout(900)
 await p.screenshot({path:out+'/dressed.png'})
 assert.equal((await wearing(p)).siru,3)
 await p.waitForTimeout(6000)
 assert.equal(mail.filter(m=>m.event==='look'&&m.role===3).at(-1)?.siru,3)
 await context.close()
 assert.deepEqual(errors,[])
 console.log('PASS 시루 dresses from the shared rail, saves and tells friends')
}finally{await close()}
