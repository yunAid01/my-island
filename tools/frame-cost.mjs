// What one frame costs in the built game, at phone and PC size: draw calls,
// triangles, uploads, memory and script time. Run `npm run build` first.
//   node tools/frame-cost.mjs [plaza|islet|hunt|<island>] [phone|pc] [--who] [--shot name]
// The cloud has no graphics card, so script time is taken with drawing switched
// off. It compares two builds on one machine; it is not the frame rate of a phone.
import {mkdir,writeFile} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {islands} from '../src/world/land/islands.ts'
import {landing,walkingGround} from '../src/world/travel/journey.ts'
import {skylineSite} from '../src/world/sky/skyline.ts'
import {iceBridge} from '../src/world/expedition/ice-bridge.ts'
import {castle} from './frame-cost/castle.mjs'
import {watchFrames} from './frame-cost/watch.mjs'
const args=process.argv.slice(2),pick=(all)=>all.filter(n=>args.includes(n)),shot=args.includes('--shot')?args[args.indexOf('--shot')+1]:''
const far=Object.keys(islands)
const places=pick(['plaza','islet','hunt',...far]),screens=pick(['phone','pc'])
const sizes={phone:{viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true},pc:{viewport:{width:1280,height:720}}}
// On an island: at the pier looking inland, with SPOT=middle in the open country, with
// SPOT=landmark in front of the big landmark, or with SPOT=bridge on the ice bridge.
function farSpot(id){
 const pier=landing(id,0)[0],facing=(x,z)=>Math.atan2(-x,-z)
 if(process.env.SPOT==='landmark'){const s=skylineSite(id,0);return {x:s.goal.x,z:s.goal.z,yaw:Math.atan2(s.x-s.goal.x,s.z-s.goal.z)}}
 if(process.env.SPOT==='bridge'){const b=iceBridge(0);return {x:b.west+6,z:b.z,yaw:Math.PI/2}}
 if(process.env.SPOT!=='middle')return {x:pier.x,z:pier.z,yaw:facing(pier.x,pier.z)}
 for(let r=14;r<40;r+=2)for(let a=0;a<6.2;a+=.4){const x=Math.cos(a)*r,z=Math.sin(a)*r;if([[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([u,v])=>walkingGround(id,0,x+u,z+v)!==null))return {x,z,yaw:facing(x,z)}}
 return pier
}
const me=2,h=homeSites[me]
const spots={plaza:{zone:'home',x:0,z:4},islet:{zone:'home',x:h.x+1.2,z:h.z+20.5},hunt:{zone:'lava',x:0,z:0},...Object.fromEntries(far.map(zone=>[zone,{zone,...farSpot(zone)}]))}
await mkdir('.local-only/frame-cost',{recursive:true})
const {open,rows,topics,errors,close}=await import('./seats-harness.mjs')
const weight=([k,n])=>{const [w,h]=k.split('x');return w*h*n}
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
// The other three seats walk in circles around the first one, with their pets.
function walkers(place,at){
 let serial=0
 const zone=spots[place].zone,start=Date.now()
 return setInterval(()=>{
  for(const role of [0,1,3]){
   const a=(Date.now()-start)/2600+role*2.1,r=2.2+role*.35
   const pose={role,zone,seed:0,x:at.x+Math.cos(a)*r,y:0,z:at.z+Math.sin(a)*r,yaw:-a,wave:false,action:'',age:0,session:'synthetic-'+role,revision:0,serial:++serial,companionLooks:role%2?{park:'bunny'}:{tiger:'star'}}
   for(const [topic,all] of topics)for(const ws of all)try{ws.send(JSON.stringify({event:'broadcast',topic,payload:{event:'pose',payload:pose}}))}catch{}
  }
 },150)
}
async function measure(place,size){
 const seat=async role=>{
  const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})
  state.spot={seed:0,yaw:Math.PI,...spots[place],...(spots[place].zone==='home'?{}:{route:2})}
  if(place==='hunt')state.tool='sword'
  if(role===me||process.env.EVERYONE)state.home.build=castle(role)
  return {revision:1,state}
 }
 for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot),visitor:await seat(slot+2),letters:[],farm:null},1)})
 const began=performance.now(),{p,context}=await open(me,undefined,sizes[size],async page=>{
  await page.addInitScript(folded=>{localStorage.setItem('kkuik.graphics-quality.v1','standard');if(folded)localStorage.setItem('kkuik.menu.pinned','0')},!!shot)
  await page.addInitScript(watchFrames)
 })
 console.log('island up after',Math.round(performance.now()-began),'ms')
 const walking=walkers(place,spots[place])
 try{
  // Everything that arrives after the start has to be standing before counting.
  await wait(Number(process.env.SETTLE)||20000)
  const cdp=await context.newCDPSession(p)
  const slower=Number(process.env.SLOWER)||1
  if(slower>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:slower})
  const cost=await p.evaluate(()=>window.frameCost.take(400))
  if(slower>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  const who=args.includes('--who')?await p.evaluate(()=>window.frameCost.who()):undefined
  if(args.includes('--profile')){
   await cdp.send('Profiler.enable');await cdp.send('Profiler.start')
   await p.evaluate(()=>window.frameCost.take(200))
   await writeFile(`.local-only/frame-cost/${place}-${size}.cpuprofile`,JSON.stringify((await cdp.send('Profiler.stop')).profile))
  }
  if(shot){await p.evaluate(()=>window.frameCost.mute(false));await wait(Number(process.env.SHOT_WAIT)||9000);await p.screenshot({path:`.local-only/frame-cost/${shot}-${place}-${size}.png`})}
  console.log(place,size,process.env.SPOT??'',JSON.stringify(cost))
  if(args.includes('--pictures')){const m={};for(const one of await p.evaluate(()=>window.frameCost.pictures().map(x=>x.join('x'))))m[one]=(m[one]??0)+1;console.table(Object.entries(m).sort((a,b)=>weight(b)-weight(a)).slice(0,25))}
  if(who)await writeFile(`.local-only/frame-cost/${shot||'who'}-${place}-${size}.json`,JSON.stringify(who))
 }finally{clearInterval(walking);await context.close()}
}
try{
 for(const place of places.length?places:['plaza','islet','hunt'])for(const size of screens.length?screens:Object.keys(sizes))await measure(place,size)
 if(errors.length)console.log('page errors',errors)
}finally{await close()}
