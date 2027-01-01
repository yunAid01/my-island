// Pets left at the house beside a home, in the built game: the window that
// picks them, free play, and calling one of them back. Run `npm run build` first.
//   node tools/pet-home-check.mjs [role] [phone]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {onFloor,petSpot} from '../src/world/pet-home/spot.ts'
const placeOf=role=>petSpot(role,(x,z)=>walkingGround('home',0,x,z),(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z))
const me=Number(process.argv[2]??2),phone=process.argv.includes('phone'),shots=(process.env.SHOTS??'5,12,17,26,34').split(',').map(Number)
await mkdir('.local-only',{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),spot=placeOf(me),at=onFloor(spot,Number(process.env.U??0),Number(process.env.V??2.9))
const seat=async role=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 state.spot={zone:'home',seed:0,yaw:Math.PI,x:at.x,z:at.z}
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot),visitor:await seat(slot+2),letters:[],farm:null},1)})
const alarm=setInterval(()=>{if(errors.length){console.log('page errors',errors);process.exit(1)}},500)
const {p,context}=await open(me,undefined,phone?{viewport:{width:390,height:844},hasTouch:true}:{viewport:{width:1100,height:680}},async page=>{
 await page.addInitScript(()=>localStorage.setItem('kkuik.menu.pinned','0'))
 // Broad daylight, whatever the hour of the check.
 await page.addInitScript(hour=>{const real=Date.now,ahead=((hour-9-new Date(real()).getUTCHours()+48)%24)*3600000;let more=0;Date.now=()=>real()+ahead+more;window.skip=s=>{more+=s*1000}},Number(process.env.HOUR??13))
})
const shot=name=>p.screenshot({path:`.local-only/pet-home-${phone?'phone-':''}${name}.png`})
try{
 const use=p.locator('#use')
 await p.waitForFunction(()=>/펫 고르기/.test(document.querySelector('#use')?.textContent??''),null,{timeout:90000})
 await wait(4000);await shot('before')
 const side=name=>p.$$eval(`#petStay [data-side=${name}] [data-pet]`,all=>all.map(b=>b.dataset.pet)),kept=()=>p.evaluate(seat=>{const k=Object.keys(localStorage).find(k=>k.endsWith('kkuik.petlife.v2.'+seat));return k&&JSON.parse(localStorage.getItem(k)).stay},me%2)
 await use.click();await p.waitForSelector('#petStay[open]');const first=await side('home'),[one,two]=await side('along');await wait(300);await shot('window')
 for(const id of [one,two])await p.click(`#petStay [data-pet=${id}]`)
 assert.deepEqual(await side('home'),[...first,one,two]);await wait(300);await shot('chosen')
 assert.ok(await p.evaluate(()=>{const d=document.querySelector('#petStay'),r=d.getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&[...d.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth+1)}),'the window fits')
 await p.click('#petStay [data-done]');const from=Date.now()
 await p.waitForFunction(()=>!document.querySelector('#petStay[open]'));assert.deepEqual((await kept()).sort(),[...first,one,two].sort())
 const step=async(key,ms)=>{await p.keyboard.down(key);await wait(ms);await p.keyboard.up(key)}
 await step('ArrowDown',900)
 for(const s of shots){await wait(Math.max(0,from+s*1000-Date.now()));await shot('loose-'+s)}
 await step('ArrowUp',1100);await use.click();await p.waitForSelector('#petStay[open]');await p.click(`#petStay [data-pet=${one}]`);await p.click('#petStay [data-done]');await wait(900);await shot('called');await wait(3500);await shot('back')
 assert.deepEqual((await kept()).sort(),[...first,two].sort())
 assert.deepEqual(errors,[]);console.log('PASS pet home',me)
}finally{clearInterval(alarm);await shot('last').catch(()=>{});await context.close();await close()}
