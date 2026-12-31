// The owner opens the building table, drags the pet house and finds it there
// again after a reload, in the built game. Run `npm run build` first.
//   node tools/pet-home-move.mjs [role] [phone]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {onFloor,petSpot} from '../src/world/pet-home/spot.ts'
const me=Number(process.argv[2]??2),phone=process.argv.includes('phone'),wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const spot=petSpot(me,(x,z)=>walkingGround('home',0,x,z),(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z)),at=onFloor(spot,0,2.9)
await mkdir('.local-only',{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const seat=async role=>{const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{});state.spot={zone:'home',seed:0,yaw:Math.PI,x:at.x,z:at.z};return {revision:1,state}}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot),visitor:await seat(slot+2),letters:[],farm:null},1)})
const {p,context}=await open(me,undefined,phone?{viewport:{width:390,height:844},hasTouch:true}:{viewport:{width:1100,height:680}},async page=>{
 await page.addInitScript(()=>{localStorage.setItem('kkuik.menu.pinned','0');const real=Date.now,ahead=((13-9-new Date(real()).getUTCHours()+48)%24)*3600000;Date.now=()=>real()+ahead})
})
const table=p.locator('#isleBuild'),shot=async name=>{await wait(1500);await p.screenshot({path:`.local-only/pet-move-${phone?'phone-':''}${name}.png`})}
const tidy=async()=>{await p.waitForFunction(()=>/펫 풀어두기/.test(document.querySelector('#use')?.textContent??''),null,{timeout:90000});await wait(2500)}
const enter=async()=>{await p.evaluate(()=>{for(const id of ['satchel','openYard'])document.getElementById(id).click()});await p.waitForSelector('#isleBuild[open]',{timeout:60000});await wait(1500)}
try{
 await tidy();await shot('before');await enter()
 await table.locator('nav [data-tab=prop]').click();await table.locator('.bStrip [data-code="448"]').click();await shot('table')
 const mid=await p.evaluate(()=>{const a=document.querySelector('.bTop').getBoundingClientRect().bottom,b=document.querySelector('.bDock').getBoundingClientRect().top;return [innerWidth/2,(a+b)/2]})
 const [x,y]=process.env.AT?process.env.AT.split(',').map(Number):[mid[0],mid[1]-14],[dx,dy]=(process.env.BY??'-120,40').split(',').map(Number)
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx/2,y+dy/2,{steps:4});await p.mouse.move(x+dx,y+dy,{steps:4});await shot('carried');await p.mouse.up()
 await shot('set');const kept=()=>table.locator('output').textContent();console.log('message',await kept(),'| hand',await table.locator('.bHand strong').textContent())
 assert.equal(await table.locator('.bHand strong').textContent(),'펫 집')
 await table.locator('[data-act=close]').click();await shot('after')
 assert.deepEqual(errors,[]);console.log('PASS pet house moved',me)
}finally{await shot('last').catch(()=>{});await context.close();await close()}
