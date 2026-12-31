// Choosing what to sow, in the built game. Say islet (keyboard, one's own
// islet), village (mouse, one of the first beds on the farm), meadow (touch on a
// phone), shared (free seeds, no rice), empty (nothing in the bag: sown seeds are
// paid for on the spot) or moved (a private bed and an ornament where the farm is).
// Run `npm run build` first. No outside service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack,unpack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {savedIn} from '../src/world/homestead/isle-frame.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {onFarm,plotCenters} from '../src/world/farming/fields.ts'
import {bedSites} from '../src/world/farming/meadow.ts'
import {settlement} from '../src/world/land/settlement.ts'
const part=process.argv[2]??'islet',role=2,h=homeSites[role],bare=settlement(null)
const out=process.env.CHECK_DIR??'.local-only/seed-picker';await mkdir(out,{recursive:true})
let bed
for(let r=6;r<60&&!bed;r+=2)for(let a=0;a<6.28&&!bed;a+=.3){
 const x=Math.round((h.x+r*Math.cos(a))/3)*3,z=Math.round((h.z+r*Math.sin(a))/3)*3,p=savedIn('home',{x,z})
 if(p&&canTill(bare,'home',0,p)&&[3,6].every(d=>{const q=savedIn('home',{x,z:z+d});return q&&canTill(bare,'home',0,q)}))bed={x,z,saved:p}
}
assert.ok(bed,'room for a bed')
const at={islet:bed,empty:bed,moved:{x:plotCenters[8][0],z:plotCenters[8][1]},shared:{x:plotCenters[2][0],z:plotCenters[2][1]},village:{x:plotCenters[8][0],z:plotCenters[8][1]},meadow:bedSites[5]}[part]
assert.ok(at,'islet, village, meadow, shared, empty or moved')
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const state=async seat=>{
 const {state}=await openProfile(seat%2,null,{getItem:()=>null,setItem(){}},()=>{})
 Object.assign(state.home,{can:true,miles:900,seeds:part==='empty'?[0,0,0]:[3,0,2,1]})
 state.home.plots=state.home.plots.map(()=>({crop:-1,watered:-1,dug:true}))
 state.home.meadow={beds:bedSites.map((_,i)=>i<12?{crop:-1,watered:-1,dug:true}:null),rails:[]}
 if(seat===role)state.home.freePlots=[{region:'home',seed:0,...bed.saved,crop:-1,watered:-1,dug:true}]
 if(part==='moved'){state.home.freePlots=[{region:'home',seed:0,x:-27,z:18,crop:2,watered:0,dug:true}];state.home.decor=[['bench',-24,20,1]]}
 state.tool='can';state.spot={zone:'home',seed:0,x:at.x,z:at.z+1.4,yaw:Math.PI}
 assert.ok(validProfile(state,seat%2),'the server accepts the save')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const home=()=>unpack(role%2,rows.get(role%2)).visitor.state.home
try{
 const phone=part==='meadow',screen=phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}}
 const {p}=await open(role,undefined,screen)
 await p.evaluate(()=>{localStorage.setItem('kkuik.menu.pinned','0');const c=globalThis.islandClimate,now=c.now,shift=(26-new Date().getUTCHours())%24;c.now=()=>now()+shift*36e5})
 const shut=p.locator('button:visible').filter({hasText:/^\s*닫기\s*$/});if(await shut.count())await shut.first().click()
 await wait(5000)
 const box=p.locator('#seedTalk[open]'),shot=name=>p.screenshot({path:out+'/'+part+'-'+name+'.png'})
 const until=async(ok,what)=>{for(let i=0;i<60;i++){if(ok(home()))return;await wait(400)}await shot('stuck');throw Error('not saved: '+what+' '+JSON.stringify([home().seeds,home().freePlots])+' '+await p.locator('#note').innerText().catch(()=>''))}
 const cards=()=>box.locator('.seedRow button').allInnerTexts().then(l=>l.map(t=>t.replace(/^\d\s*/,'').replace(/\s+/g,' ').trim()))
 const use=p.locator('#use').filter({hasText:'씨앗 심기'})
 await use.waitFor({timeout:20000}).catch(async e=>{await shot('lost');throw Error('button says '+await p.locator('#use').innerText().catch(()=>'')+' '+e.message)})
 if(part==='islet'){
  // The key held a little long opens the box and chooses nothing.
  await p.keyboard.down('Space');await box.waitFor();await p.keyboard.down('Space');await p.keyboard.up('Space')
  assert.ok(await box.isVisible(),'still asking')
  assert.deepEqual(await cards(),['당근 3개','토마토 8마일','호박 2개','벼 1개']);await wait(1200);await shot('choose')
  await p.keyboard.press('Escape');await box.waitFor({state:'detached'});assert.equal(home().freePlots[0].crop,-1)
  await p.keyboard.press('KeyF');await box.waitFor();await p.keyboard.press('Digit3')
  await until(s=>s.freePlots[0].crop===2&&s.seeds[2]===1,'pumpkin');await wait(2500);await shot('sown')
 }else if(part==='empty'){
  await p.keyboard.press('Space');await box.waitFor();await wait(1500);await shot('choose')
  assert.deepEqual(await cards(),['당근 5마일','토마토 8마일','호박 10마일','벼 12마일'])
  await p.keyboard.press('Digit2')
  await until(s=>s.freePlots[0].crop===1&&s.miles===892&&!s.seeds[1],'tomato bought and sown')
 }else if(part==='shared'){
  await use.click();await box.waitFor();await wait(900);await shot('choose');assert.deepEqual(await cards(),['당근 무료','토마토 무료','호박 무료'])
  await p.keyboard.press('Escape')
 }else if(part==='moved'){
  await wait(1500);await shot('farm');await use.click();await box.waitFor();await box.locator('[data-seed="0"]').click()
  await until(s=>s.plots[8].crop===0,'carrot')
  const [b]=home().freePlots,[d]=home().decor;console.log('bed now at',b.x,b.z,'ornament',JSON.stringify(d))
  assert.ok(b.crop===2&&b.watered===0&&!onFarm(b.x,b.z,1.2));assert.deepEqual(d,['bench'])
 }else if(part==='village'){
  await use.click();await box.waitFor()
  assert.deepEqual(await cards(),['당근 3개','토마토 8마일','호박 2개','벼 1개']);await wait(1200);await shot('choose')
  await box.locator('[data-seed="1"]').click()
  await until(s=>s.plots[8].crop===1&&s.miles===892,'tomato');assert.deepEqual(home().seeds,[3,0,2,1])
  await wait(4500);await p.locator('#use').filter({hasText:'물 주기'}).waitFor();await p.keyboard.press('Space');await until(s=>s.plots[8].watered>0,'water');await wait(3000);await shot('watered')
 }else{
  await use.tap();await box.waitFor();await wait(1200);await shot('choose')
  const wide=await box.locator('button').evaluateAll(l=>l.every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=40}))
  assert.ok(wide,'every button fits the phone')
  await box.locator('.seedClose').tap();await box.waitFor({state:'detached'});await use.tap();await box.waitFor();await box.locator('[data-seed="3"]').tap()
  await until(s=>s.meadow.beds[5]?.crop===3&&s.seeds[3]===0,'rice')
 }
 assert.deepEqual(errors,[]);console.log('PASS seed picker',part)
}finally{await close()}
