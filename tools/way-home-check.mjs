// The way home on a travel island and the island choice under the home map.
// Run `npm run build` first; CHROMIUM_PATH as in the other browser checks.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {skylineSite} from '../src/world/sky/skyline.ts'
import {payFare} from './travel-pass.mjs'
const out='.local-only/way-home';await mkdir(out,{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const site=skylineSite('squirrel',0)
const seat=async(role,spot)=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
 state.spot={seed:0,yaw:0,...spot};state.home.miles=12345
 return {revision:1,state}
}
const far={zone:'squirrel',x:site.goal.x,z:site.goal.z,route:2},near={zone:'home',x:0,z:4}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot,far),visitor:await seat(slot+2,near),letters:[],farm:null},1)})
const sizes={pc:{viewport:{width:1280,height:720}},phone:{viewport:{width:360,height:740},hasTouch:true},wide:{viewport:{width:740,height:360},hasTouch:true}}
const enter=(role,size)=>open(role,undefined,sizes[size],p=>p.addInitScript(()=>localStorage.setItem('kkuik.menu.pinned','0')))
const box=async(p,q)=>{const b=await p.locator(q).boundingBox();assert.ok(b,q+' is not shown');return b}
const apart=(a,b)=>a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y
async function away(role,size,ride){
 const {p}=await enter(role,size)
 await p.waitForTimeout(3000)
 const layout=async name=>{
  const home=await box(p,'#goHome');assert.ok(home.x+home.width<=sizes[size].viewport.width)
  for(const q of ['#milesPurse','#pocketMap','#chatToggle'])if(await p.locator(q).isVisible())assert.ok(apart(home,await box(p,q)),name+': #goHome over '+q)
  await p.screenshot({path:`${out}/${name}.png`})
 }
 await layout('away-'+size)
 if(size==='phone'){await p.setViewportSize(sizes.wide.viewport);await p.waitForTimeout(800);await layout('away-wide');await p.setViewportSize(sizes.phone.viewport)}
 await p.click('#goHome');await p.waitForSelector('#fareTalk[open]')
 await p.screenshot({path:`${out}/ticket-${size}.png`})
 await p.click('#fareTalk [data-fare-close]')
 assert.equal(await p.locator('#game.walking').count(),0)
 if(!ride)return
 await p.click('#goHome');await payFare(p)
 await p.waitForSelector('#game.tour',{timeout:120000})
 assert.equal(await p.isVisible('#goHome'),false)
 await p.waitForSelector('#game:not(.tour)',{timeout:150000})
 assert.equal(await p.innerText('#place'),'꾸익 섬');assert.equal(await p.isVisible('#goHome'),false)
}
async function map(role,size){
 const {p}=await enter(role,size)
 assert.equal(await p.isVisible('#goHome'),false)
 await p.click('#pocketMap [data-open]');await p.waitForSelector('#isleMap[open]')
 assert.equal(await p.locator('#isleTrips [data-trip]').count(),8)
 await p.waitForTimeout(500);await p.screenshot({path:`${out}/map-${size}.png`})
 await p.click('[data-trip=ice]');await p.screenshot({path:`${out}/map-picked-${size}.png`})
 assert.ok(await p.locator('#isleMap').evaluate(e=>e.scrollWidth<=e.clientWidth+2))
 if(size==='phone'){await p.setViewportSize(sizes.wide.viewport);await p.waitForTimeout(400);await p.screenshot({path:`${out}/map-wide.png`});await p.setViewportSize(sizes.phone.viewport)}
 await p.click('#isleTrips [data-alone]');await p.waitForSelector('#fareTalk[open]')
 await p.click('#fareTalk [data-fare-close]')
 assert.equal(await p.locator('#game:is(.tour,.walking)').count(),0,'declining stays on the walk')
 await p.waitForSelector('#pocketMap:visible',{timeout:15000})
 await p.click('#pocketMap [data-open]');assert.equal(await p.isVisible('#isleTrips .leave'),false)
 await p.click('[data-trip=ice]');await p.click('#isleTrips [data-alone]');await payFare(p)
 await p.waitForSelector('#game.walking',{timeout:30000})
}
try{
 const done=await Promise.allSettled([away(0,'pc',true),away(1,'phone',false),map(2,'pc'),map(3,'phone')])
 const bad=done.filter(r=>r.status==='rejected');bad.forEach(r=>console.error(r.reason))
 assert.deepEqual(errors,[]);assert.equal(bad.length,0);console.log('way home ok')
}finally{await close()}
