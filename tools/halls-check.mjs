// Two players on one simulated relay use the ornament stalls, their own
// greenhouse and insect house, and look at each other's. Pictures land in
// CHECK_DIR. No outside service is contacted.
//   node tools/halls-check.mjs [place|visit|shots]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {stalls} from '../src/world/halls/stalls.ts'
import {counter} from '../src/world/shops/port-shops.ts'
import {town} from '../src/world/plaza/new-town.ts'
import {bugsFrom} from '../src/world/halls/save.js'
import {plant,given} from './halls-sample.mjs'
const mode=process.argv[2]??'place'
const out=process.env.CHECK_DIR??'.local-only/halls';await mkdir(out,{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const state=async role=>{
 const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{}),s=stalls[role%2]??stalls[0],dx=Math.sin(s.turn),dz=Math.cos(s.turn)
 state.spot={zone:'home',seed:0,x:s.x+2.3*dx,z:s.z+2.3*dz,yaw:s.turn+Math.PI};if(mode==='shots'){if(role===1){const c=counter('lava',0);state.spot={zone:'lava',seed:0,x:c.x,z:c.z-1.3,yaw:0}}}else if(role===1)Object.assign(state.spot,{x:town.insectarium.x,z:town.insectarium.z+town.insectarium.d+1,yaw:Math.PI});state.home.miles=20000
 state.home.insects=given()
 if(role<2)plant(state.home);if(role===0)state.home.halls.bugs=''
 assert.ok(validProfile(state,role%2),'the server accepts the save');return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const label=p=>p.locator('#use').innerText().catch(()=>'')
const walk=async(p,key,until,most=420)=>{await p.keyboard.down(key);try{for(let i=0;i<most;i++){if((await label(p)).includes(until))return;await p.waitForTimeout(90)}}finally{await p.keyboard.up(key)}throw new Error('never reached '+until+', at '+await label(p))}
const space=async p=>{await p.keyboard.press('Space');await p.waitForTimeout(500)}
const shot=(p,name)=>p.screenshot({path:out+'/'+name+'.png'})
// Only the scene itself, without buttons.
const scene=async(p,name)=>{const tag=await p.addStyleTag({content:'#game>:not(canvas){visibility:hidden!important}'});await p.waitForTimeout(250);await shot(p,name);await tag.evaluate(e=>e.remove())}
const ready=(p,text)=>p.waitForFunction(t=>document.querySelector('#use')?.innerText.includes(t),text,{timeout:45000})
const tab=(p,id)=>p.click('#gardenBook nav [data-tab='+id+']')
const shut=p=>p.click('#gardenBook [data-close]')
const count=async p=>{const h=await p.waitForFunction(()=>document.querySelector('#shopHint')?.innerText.match(/· (\d+) \//)?.[1],undefined,{timeout:20000});return Number(await h.jsonValue())}
// From the front door of a public hall, along the front and up to its inner door.
async function inner(p,door,name){
 const hold=async(key,ms)=>{await p.keyboard.down(key);await p.waitForTimeout(ms);await p.keyboard.up(key);await p.waitForTimeout(250)}
 // Software drawing is slow, so feel the way along: right, up, and look at the label.
 for(let i=0;i<16&&!(await label(p)).includes(door);i++)await hold(i>4&&i%4?'ArrowUp':'ArrowRight',i>4&&i%4?700:2600)
 assert.ok((await label(p)).includes(door),'found the inner door, not '+await label(p));await scene(p,'door-'+name);await space(p);await p.waitForFunction(()=>['greenhouse','bughouse'].includes(document.querySelector('#game').dataset.shop),undefined,{timeout:20000});await p.waitForTimeout(1800);await scene(p,name+'-front')
}
async function place(p,kind){
 const before=await count(p);await walk(p,'ArrowLeft','수첩');await space(p);await p.waitForSelector('#gardenBook[open]');await tab(p,'bag');await shot(p,'bag-'+kind);await p.click('.seedCard[data-kind="'+kind+'"] button')
 for(const key of ['ArrowRight','ArrowUp','ArrowRight','ArrowDown','ArrowRight','ArrowUp']){await p.waitForTimeout(500);if(/(놓기|심기)$/.test(await label(p)))break;await p.keyboard.down(key);await p.waitForTimeout(700);await p.keyboard.up(key)}
 await shot(p,'ghost-'+kind);await space(p);await p.waitForTimeout(3600);assert.equal(await count(p),before+1,'one more thing stands in the hall');if(await p.isVisible('.gardenStop'))await p.locator('.gardenStop:visible').click()
}
// The friend stays outside by their own hall; their garden has come over the wire.
async function visit(p){
 await walk(p,'ArrowLeft','수첩');await space(p);await p.waitForSelector('#gardenBook[open]');await tab(p,'friends');await shot(p,'friends');await p.click('.seedCard.friend button');await p.waitForTimeout(4500)
 assert.match(await p.innerText('#shopHint'),/의 온실/);await scene(p,'visit');await p.waitForTimeout(300)
 const n=await p.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('kkuik.halls.v1.')).map(([k,v])=>[k.at(-1),v.length]));console.log('copies kept',JSON.stringify(n))
 await walk(p,'ArrowLeft','수첩');await space(p);await tab(p,'friends');await p.click('.seedCard.friend button');await p.waitForTimeout(4500);assert.match(await p.innerText('#shopHint'),/나의 온실/)
}
async function garden(p){
 if(mode==='place'){
  await ready(p,'매대');await p.waitForTimeout(3500);await scene(p,'stall-garden');await space(p);await p.waitForSelector('#gardenBook[open]');await shot(p,'shop-garden')
 await p.click('.seedCard[data-kind="512"] button');assert.match(await p.innerText('#gardenBook .keeper'),/징검돌/);await p.click('.seedCard[data-kind="0"] button');await shut(p)
 }else await ready(p,'매대')
 await walk(p,'ArrowRight','식물원 들어가기');await space(p);await p.waitForSelector('#shopExit:visible');await p.waitForTimeout(1200)
 await inner(p,'나의 온실로 가기','greenhouse')
 if(mode==='place')return place(p,0)
 await visit(p)
}
async function bugs(p){
 await ready(p,'곤충원 들어가기');await space(p);await p.waitForSelector('#shopExit:visible');await p.waitForTimeout(1200)
 await inner(p,'나의 곤충관으로 가기','bughouse')
 await walk(p,'ArrowLeft','수첩');await space(p);await p.waitForSelector('#gardenBook[open]');await tab(p,'guide');const give=p.locator('.guideCell button',{hasText:'기증하기'}),n=await give.count();assert.ok(n>0);await give.first().click();assert.equal(await give.count(),n-1);await shot(p,'guide-bugs');await shut(p)
 await place(p,bugsFrom+20)
}
// Large pictures of a stall and of a harbour stall on the lava island.
async function port(p){
 await ready(p,'Space');await p.waitForTimeout(1500);await scene(p,'port');
 for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])if(!(await label(p)).includes('대장간'))await walk(p,key,'대장간',45).catch(e=>console.log(key,e.message));await space(p)
 await p.waitForSelector('.portSeeds .seedCard',{timeout:30000});const s=p.locator('.portSeeds');await s.scrollIntoViewIfNeeded();await p.waitForTimeout(500);await shot(p,'port-seeds')
 const miles=()=>p.innerText('.portTitle strong'),was=await miles(),buy=s.locator('button:enabled').first();await buy.click();await p.waitForTimeout(400);assert.notEqual(await miles(),was);assert.match(await s.innerText(),/가방에 1개/)
}
async function stall(p){await ready(p,'매대');await p.waitForTimeout(6000);await p.mouse.wheel(0,-600);await p.waitForTimeout(1500);await scene(p,'stall-large')}
const fail=p=>e=>shot(p,'failed-'+(p.viewportSize().width)).then(()=>{throw e})
try{
 const [a,b]=await Promise.all([open(0,undefined,{viewport:mode==='shots'?{width:1100,height:620}:{width:560,height:340}}),open(1,undefined,{viewport:{width:390,height:640}})])
 const done=await Promise.allSettled([(mode==='shots'?stall:garden)(a.p).catch(fail(a.p)),(mode==='place'?bugs(b.p):mode==='shots'?port(b.p):Promise.resolve()).catch(fail(b.p))])
 for(const d of done)if(d.reason)console.error(d.reason.message)
 if(done.every(d=>!d.reason)){
  // The first player looks at the friend's insect house, from the greenhouse's own book.
  console.log(mode,'done')
 }
 assert.deepEqual(errors,[]);assert.ok(done.every(d=>!d.reason))
}finally{console.log('page errors',errors);await close()}
