// Turning new beds, in the built game: the marked square, a held key that goes on
// down the row, no seed box in between, and a tap that names the square. Beside a
// bed, sowing and clearing are offered too, clearing only by a long press. Say
// keys (lawn), meadow (southern field) or tap (phone). Run `npm run build` first.
// No outside service is contacted.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack,unpack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {savedIn} from '../src/world/homestead/isle-frame.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {farmCenters,farmSoil} from '../src/world/farming/farm-beds.ts'
import {before} from '../src/world/farming/till-aim.ts'
import {bedSites} from '../src/world/farming/meadow.ts'
import {settlement} from '../src/world/land/settlement.ts'
const part=process.argv[2]??'keys',role=2,h=homeSites[role],bare=settlement(null)
const out=process.env.CHECK_DIR??'.local-only/till';await mkdir(out,{recursive:true})
const soil=(x,z)=>{const p=savedIn('home',{x,z});return !!p&&canTill(bare,'home',0,p)}
let lawn
for(let r=9;r<60&&!lawn;r+=2)for(let a=0;a<6.28&&!lawn;a+=.3){
 const x=Math.round((h.x+r*Math.cos(a))/3)*3,z=Math.round((h.z+r*Math.sin(a))/3)*3
 if([-3,0,3].every(i=>[-9,-6,-3,0,3].every(j=>soil(x+i,z+j))))lawn={x,z}
}
assert.ok(lawn,'open lawn')
// Not neatly in line: half a metre off, as a player stands.
const at=part==='meadow'?{x:bedSites[9].x+.5,z:bedSites[9].z+1.9}:{x:lawn.x+.6,z:lawn.z+1.8}
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const state=async seat=>{
 const {state}=await openProfile(seat%2,null,{getItem:()=>null,setItem(){}},()=>{})
 Object.assign(state.home,{can:true,miles:900,seeds:[3,2,2,1]});state.tool='shovel'
 state.spot={zone:'home',seed:0,...at,yaw:Math.PI};return {revision:1,state}
}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null},1)})
const home=()=>unpack(role%2,rows.get(role%2)).visitor.state.home
const beds=()=>part==='meadow'?farmSoil(home()).flatMap((b,i)=>b?.dug?[{x:farmCenters[i][0],z:farmCenters[i][1]}]:[]):home().freePlots??[]
try{
 const phone=part==='tap',screen=phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}}
 const {p}=await open(role,undefined,screen,async page=>page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','standard')))
 await p.evaluate(()=>{localStorage.setItem('kkuik.menu.pinned','0');const c=globalThis.islandClimate,now=c.now,late=((15-new Date(now()+9*36e5).getUTCHours())+24)%24;c.now=()=>now()+late*36e5})
 const shut=p.locator('button:visible').filter({hasText:/^\s*닫기\s*$/});if(await shut.count())await shut.first().click()
 await wait(5000)
 const shot=name=>p.screenshot({path:out+'/'+part+'-'+name+'.png'})
 const until=async(ok,what,s=45)=>{for(let i=0;i<s*4;i++){if(ok())return;await wait(250)}await shot('stuck');throw Error(what+' '+JSON.stringify(beds()))}
 const quick=p.locator('#quick').filter({hasText:'밭 일구기'})
 await quick.waitFor({timeout:20000});await shot('marker')
 if(phone){
  // The marked square, then one to its side: named by the first tap, dug by the second.
  const [x,y]=(process.env.TAP??'195,360').split(',').map(Number)
  await p.touchscreen.tap(x,y);await wait(900);await shot('tapped')
  if(!beds().length)await p.touchscreen.tap(x,y)
  await until(()=>beds().length===1,'dug by tap',15)
  await quick.waitFor();const b=await quick.boundingBox(),client=await p.context().newCDPSession(p)
  const touchPoints=[{x:b.x+b.width/2,y:b.y+b.height/2}]
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});await until(()=>beds().length>=3,'button held')
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }else{
  if(part==='keys')at.want=before({...at,yaw:Math.PI})
  await p.keyboard.down('KeyF');let asked=false
  for(let i=0;i<120&&beds().length<3;i++){await p.keyboard.down('KeyF');asked||=await p.locator('#seedTalk[open]').count()>0;if(i===30)await shot('digging');await wait(250)}
  await p.keyboard.up('KeyF');assert.ok(beds().length>=3,'three beds with one held key: '+JSON.stringify(beds())+await p.locator('#quick').innerText());assert.ok(!asked,'no seed question while digging')
 }
 await wait(4500);await shot('row')
 const list=beds();console.log(JSON.stringify(list.map(b=>[b.x,b.z])))
 if(at.want){const f=savedIn('home',at.want);assert.ok(Math.hypot(list[0].x-f.x,list[0].z-f.z)<=.75,'the first bed lies before the feet')}
 const pitch=part==='meadow'?2.9:3.1
 assert.ok(list.every(a=>list.some(b=>a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<pitch)),'every bed touches another')
 if(part==='keys'){
  await p.locator('#use').filter({hasText:'Space · 씨앗 심기'}).waitFor({timeout:5000})
  await quick.waitFor({timeout:5000})
  const n=beds().length
  await p.keyboard.press('KeyU');await wait(1500);assert.equal(beds().length,n,'a tap clears nothing')
  await p.keyboard.down('KeyU');await wait(500);await shot('clearing');await until(()=>beds().length===n-1,'cleared by holding U',15);await p.keyboard.up('KeyU')
  await wait(5000);await shot('cleared');assert.equal(beds().length,n-1,'one bed for one press')
 }else if(phone){
  await p.locator('#use').filter({hasText:'씨앗 심기'}).waitFor({timeout:5000})
  const n=beds().length,button=p.locator('#clearBed');await button.tap();await wait(1500);assert.equal(beds().length,n,'a tap clears nothing')
  const b=await button.boundingBox(),client=await p.context().newCDPSession(p)
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await wait(500);await shot('clearing')
  await until(()=>beds().length===n-1,'cleared by holding',15);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }else assert.ok(await p.locator('#clearBed').isHidden(),'the farm keeps its own beds')
 assert.deepEqual(errors,[]);console.log('PASS tilling',part)
}finally{await close()}
