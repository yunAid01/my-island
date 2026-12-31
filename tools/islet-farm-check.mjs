// A farm on one's own home islet in the built game: break ground, sow, water and
// pick with the one button, a full farm of 48 beds, and the building table that
// keeps off the soil. Say work, full, or cost for the draws of a full farm
// (BEDS=0 for the bare lawn). Run `npm run build` first. No outside service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {watchFrames} from './frame-cost/watch.mjs'
import {pack,unpack} from '../server/village-rows.js'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {capes} from '../src/world/homestead/capes.ts'
import {ground} from '../src/world/travel/journey.ts'
import {savedIn} from '../src/world/homestead/isle-frame.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {encode} from '../src/world/build/pieces.ts'
import {line,tryPiece} from '../src/world/build/rules.ts'
import {buildSite} from '../src/world/build/site.ts'
const large=process.argv[2]==='full'||process.argv[2]==='cost',role=2,h=homeSites[role],bare=settlement(null),part=process.argv[2]??'work'
const out=process.env.CHECK_DIR??'.local-only/islet-farm';await mkdir(out,{recursive:true})
const soil=(x,z)=>{const p=savedIn('home',{x,z});return p&&canTill(bare,'home',0,p)?p:undefined}
// The field nearest to the house, 8 beds wide and 6 deep.
const wide=large?8:3,deep=large?6:3,c=capes[role]
let best
for(let z=Math.round((c.z-60)/3)*3;z<c.z+60;z+=3)for(let x=Math.round((c.x-70)/3)*3;x<c.x+60;x+=3){
 const d=Math.hypot(x+wide*1.5-h.x,z+deep*1.5-h.z)
 if(best&&best.d<=d||!soil(x,z)||!soil(x+wide*3-3,z+deep*3-3))continue
 const cells=Array.from({length:wide*deep},(_,i)=>({x:x+i%wide*3,z:z+Math.floor(i/wide)*3}))
 // Open lawn to the south as well, so nothing stands before the camera.
 const south=Array.from({length:wide*4},(_,i)=>[x+i%wide*3,z+(deep+Math.floor(i/wide))*3])
 if(cells.every(q=>soil(q.x,q.z))&&south.every(q=>soil(...q)))best={d,x,z,cells}
}
assert.ok(best,'room for a field');console.log('field',best.x-h.x,best.z-h.z)
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const state=async seat=>{
 const {state}=await openProfile(seat%2,null,{getItem:()=>null,setItem(){}},()=>{})
 Object.assign(state.home,{can:true,axe:true,miles:900,seeds:[20,20,20,20]});state.tool='shovel'
 state.spot={zone:'home',seed:0,x:best.x+3,z:best.z+(large?deep*3+1.5:1.5),yaw:Math.PI}
 if(seat===role&&large){
  const now=Date.now()
  state.home.freePlots=best.cells.slice(0,process.env.BEDS??48).map((q,i)=>{const crop=Math.floor(i/wide)%4,p=savedIn('home',q);return {region:'home',seed:0,...p,crop,watered:i%wide<5?now-9e6:i%wide<7?now-[30000,50000,80000,100000][crop]:-1,dug:true}})
  const floor=(x,z)=>ground('home',0,x,z),site=buildSite(floor),list=[],a=best.x-2,b=best.x+wide*3-1,n=best.z-2,s=best.z+deep*3-1
  const world={role,ground:floor,blocked:()=>false,people:[],beds:(x,z)=>best.cells.some(q=>Math.abs(q.x-x)<1.2&&Math.abs(q.z-z)<1.2)}
  for(const [from,to] of [[[a,n],[b,n]],[[a,n],[a,s]],[[b,n],[b,s]]])for(const p of line(role,site,{code:0,tint:0,x:0,z:0,turn:0},{x:from[0],z:from[1]},{x:to[0],z:to[1]},true))if(!tryPiece(site,world,p).error){site.put(p);list.push(p)}
  state.home.build=encode(role,list);console.log('fence pieces',list.length)
 }
 assert.ok(validProfile(state,seat%2),'the server accepts the save')
 return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const saved=()=>unpack(role%2,rows.get(role%2)).visitor.state.home
try{
 const {p}=await open(role,undefined,{viewport:{width:1280,height:720}},async page=>{
  await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','standard'))
  if(part==='cost')await page.addInitScript(watchFrames)
 })
 // Morning light for the captures; crops grow by the garden's own clock.
 await p.evaluate(()=>{localStorage.setItem('kkuik.menu.pinned','0');const c=globalThis.islandClimate,now=c.now;c.now=()=>now()+10*36e5})
 const close0=p.locator('button:visible').filter({hasText:/^\s*닫기\s*$/});if(await close0.count())await close0.first().click()
 await wait(9000)
 const shot=name=>p.screenshot({path:out+'/'+part+'-'+name+'.png'})
 if(part==='cost')console.log('BEDS='+(process.env.BEDS??48),JSON.stringify(await p.evaluate(()=>window.frameCost.take(120))))
 else if(large){
  await shot('field');await p.keyboard.down('ArrowUp');await wait(3000);await p.keyboard.up('ArrowUp');await wait(1500);await shot('inside')
  await p.setViewportSize({width:390,height:844});await wait(2500);await shot('phone')
  await p.setViewportSize({width:1280,height:720})
  await p.evaluate(()=>{document.querySelector('#satchel').click();document.querySelector('#openYard').click()})
  await p.waitForSelector('#isleBuild[open]',{timeout:40000});await wait(2500);await shot('table')
 }else{
  const press=async(id,text)=>{await p.locator(id).filter({hasText:text}).click({timeout:20000});console.log('pressed',text)}
  const plots=()=>saved().freePlots??[]
  const until=async(ok,what)=>{for(let i=0;i<60;i++){if(ok())return;await wait(500)}throw Error('not saved: '+what+' '+JSON.stringify(plots()))}
  const back={ArrowUp:'ArrowDown',ArrowDown:'ArrowUp',ArrowLeft:'ArrowRight',ArrowRight:'ArrowLeft'}
  const ontoBed=async()=>{
   const asks=p.locator('#use').filter({hasText:'씨앗 심기'})
   for(const way of Object.keys(back)){
    await p.keyboard.down(way);const on=await asks.waitFor({timeout:700}).then(()=>true,()=>false);await p.keyboard.up(way)
    if(on)return
    await p.keyboard.down(back[way]);await wait(700);await p.keyboard.up(back[way])
   }
   throw Error('no step leads onto the bed')
  }
  await shot('lawn')
  await press('#quick','밭 일구기');await until(()=>plots().length===1,'dig');await wait(4500);await shot('dug')
  // With the shovel out the next square comes first; a step onto the soil asks for seeds.
  await ontoBed()
  await press('#use','씨앗 심기');await wait(1000);await shot('choose')
  await p.locator('#seedTalk [data-seed="0"]').click();await until(()=>plots()[0].crop===0,'plant');await wait(1500)
  await press('#use','내 밭 물 주기');await until(()=>plots()[0].watered>0,'water');await wait(1500);await shot('watered')
  await wait(46000)
  await shot('ripe');await press('#use','당근 수확');await until(()=>plots()[0].crop===-1&&saved().stock[0]===1,'harvest');await wait(4500)
  await ontoBed()
  await press('#use','씨앗 심기');await p.locator('#seedTalk[open]').waitFor();await p.keyboard.press('Space');await until(()=>plots()[0].crop===0,'sow again')
  await shot('again')
 }
 assert.deepEqual(errors,[]);console.log('PASS islet farm',part)
}finally{await close()}
