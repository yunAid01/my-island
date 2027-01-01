// The three newcomers leave the pet house and walk along, in the built game. Run `npm run build` first.
//   node tools/newcomer-walk-check.mjs [role] [phone]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {newcomers} from '../src/world/pets/pet-looks.ts'
import {onFloor,petSpot} from '../src/world/pet-home/spot.ts'
const placeOf=role=>petSpot(role,(x,z)=>walkingGround('home',0,x,z),(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z))
const me=Number(process.argv[2]??2),phone=process.argv.includes('phone')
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
const shot=name=>p.screenshot({path:`.local-only/newcomer-walk-${phone?'phone-':''}${name}.png`})
try{
 const use=p.locator('#use')
 await p.waitForFunction(()=>/펫 고르기/.test(document.querySelector('#use')?.textContent??''),null,{timeout:90000})
 await wait(4000);await shot('before')
 const side=name=>p.$$eval(`#petStay [data-side=${name}] [data-pet]`,all=>all.map(b=>b.dataset.pet))
 await use.click();await p.waitForSelector('#petStay[open]');await wait(500);await shot('window')
 for(const id of (await side('along')).slice(0,me%2?2:3))await p.click(`#petStay [data-pet=${id}]`)
 for(const id of newcomers)await p.click(`#petStay [data-pet=${id}]`)
 assert.equal((await side('along')).filter(id=>newcomers.includes(id)).length,3);await wait(300);await shot('chosen')
 await p.click('#petStay [data-done]');await p.waitForFunction(()=>!document.querySelector('#petStay[open]'))
 const step=async(key,ms,name)=>{await p.keyboard.down(key);await wait(ms);if(name)await shot(name);await p.keyboard.up(key)}
 await step('ArrowDown',1600,'down');await wait(700);await shot('rest')
 await step('ArrowLeft',1500,'left');await step('ArrowRight',2200,'right');await wait(2500);await shot('still')
 assert.deepEqual(errors,[]);console.log('PASS newcomers walk along',me)
}finally{clearInterval(alarm);await shot('last').catch(()=>{});await context.close();await close()}
