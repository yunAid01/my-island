// Every page of the tool panel (텃밭, 벌목, 건축, 상점 and their inner pages) at PC,
// phone and lying phone sizes: nothing may run out of the panel, lie on something
// else or be squeezed to a letter a line. Say farm, field or shop.
// Run `npm run build` first. No outside service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {savedIn} from '../src/world/homestead/isle-frame.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {mileageShopDoor} from '../src/world/shops/mileage-shop.ts'
import {bedSites} from '../src/world/farming/meadow.ts'
import {settlement} from '../src/world/land/settlement.ts'
const part=process.argv[2]??'farm',role=2,h=homeSites[role],bare=settlement(null)
const out=process.env.CHECK_DIR??'.local-only/studio-layout';await mkdir(out,{recursive:true})
let bed
for(let r=6;r<60&&!bed;r+=2)for(let a=0;a<6.28&&!bed;a+=.3){
 const x=Math.round((h.x+r*Math.cos(a))/3)*3,z=Math.round((h.z+r*Math.sin(a))/3)*3,p=savedIn('home',{x,z})
 if(p&&canTill(bare,'home',0,p)&&[3,6].every(d=>{const q=savedIn('home',{x,z:z+d});return q&&canTill(bare,'home',0,q)}))bed={x,z,saved:p}
}
const at={farm:{x:bed.x,z:bed.z+1.4},field:{x:bedSites[5].x,z:bedSites[5].z+1.4},shop:{x:mileageShopDoor.x,z:mileageShopDoor.z}}[part]
assert.ok(at,'farm, field or shop')
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const state=async seat=>{
 const {state}=await openProfile(seat%2,null,{getItem:()=>null,setItem(){}},()=>{})
 Object.assign(state.home,{can:true,axe:true,miles:12345,wood:210,seeds:[23,12,12,12]})
 state.home.meadow={beds:bedSites.map((_,i)=>i<12?{crop:-1,watered:-1,dug:true}:null),rails:[]}
 if(seat===role)state.home.freePlots=[{region:'home',seed:0,...bed.saved,crop:-1,watered:-1,dug:true}]
 state.tool='shovel';state.spot={zone:'home',seed:0,...at,yaw:Math.PI}
 assert.ok(validProfile(state,seat%2),'the server accepts the save')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
// What a player would call broken, measured on what is drawn.
const faults=()=>{
 const panel=document.querySelector('#studio'),box=panel.getBoundingClientRect(),bad=[],name=e=>(e.dataset?.job??e.tagName)+' "'+e.textContent.trim().slice(0,18)+'"'
 if(panel.scrollWidth>panel.clientWidth+1)bad.push('the panel scrolls sideways')
 const all=[...panel.querySelectorAll('button,p,h3,small,b,span')].filter(e=>e.offsetWidth&&e.textContent.trim())
 for(const e of all){
  const r=e.getBoundingClientRect(),size=parseFloat(getComputedStyle(e).fontSize)
  if(r.left<box.left||r.right>box.right+1)bad.push(name(e)+' runs out')
  if(e.scrollWidth>e.clientWidth+2&&e.tagName==='BUTTON')bad.push(name(e)+' overfull')
  if(e.textContent.trim().length>3&&r.width<size*1.9&&r.height>size*3)bad.push(name(e)+' squeezed')
 }
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
  const a=all[i],b=all[j];if(a.contains(b)||b.contains(a))continue
  const p=a.getBoundingClientRect(),q=b.getBoundingClientRect()
  if(getComputedStyle(a).display==='inline'||getComputedStyle(b).display==='inline')continue
  if(Math.min(p.right,q.right)-Math.max(p.left,q.left)>3&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>3)bad.push(name(a)+' lies on '+name(b))
 }
 return bad
}
try{
 const {p}=await open(role,undefined,{viewport:{width:1280,height:900}})
 await p.evaluate(()=>localStorage.setItem('kkuik.menu.pinned','0'))
 const shut=p.locator('button:visible').filter({hasText:/^\s*닫기\s*$/});if(await shut.count())await shut.first().click()
 await wait(5000)
 let broken=0
 const look=async name=>{
  for(const [kind,width,height] of [['pc',1280,900],['phone',390,844],['wide',844,390]]){
   await p.setViewportSize({width,height});await wait(350)
   const bad=await p.evaluate(faults);broken+=bad.length
   console.log(bad.length?'FAIL':'ok',name,kind,bad.slice(0,6).join(' | '))
   if(kind!=='wide'||bad.length)await p.screenshot({path:out+'/'+name+'-'+kind+'.png'})
  }
  await p.setViewportSize({width:1280,height:900})
 }
 const tap=job=>p.locator('#studio [data-job="'+job+'"]').first().click({timeout:30000})
 const tools=async()=>{await p.keyboard.press('Escape');await wait(300);await p.keyboard.press('KeyT');await p.locator('#studio[open]').waitFor()}
 if(part==='farm'){
  await p.keyboard.press('Space');await p.locator('#seedTalk[open]').waitFor({timeout:20000});await p.locator('#seedTalk [data-seed=care]').click()
  await p.locator('[data-job=freeplant]').waitFor();await look('free')
  await tools();await look('tools');await tap('tab0');await look('field-shared');await tap('patch1');await look('field-own')
 }else if(part==='field'){
  await tools();await tap('tab0');await tap('meadow');await look('meadow');await tap('area1');await look('meadow-east')
  await tools();await tap('tab1');await look('wood');await tap('orchard-open');await look('orchard');await tap('orchard-create');await look('orchard-own')
 }else{
  await tools();await tap('tab2');await look('build');await tap('bench');await look('bench')
  await tools();await tap('tab3');await p.locator('[data-job=bait0]').waitFor({timeout:40000});await look('shop')
 }
 assert.deepEqual(errors,[]);assert.equal(broken,0,'broken spots');console.log('PASS tool panel',part)
}finally{await close()}
