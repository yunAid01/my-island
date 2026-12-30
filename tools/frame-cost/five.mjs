// All five members of one world and their pets together, over the real SQL
// and handlers: PGLITE=<pglite dist/index.js> node tools/frame-cost/five.mjs [phone|pc]
// Everybody starts at their own door, so the others gather there. For another spot,
// change startSpot in a throwaway build and name the same spot as AT=x,z.
// Four of them are sent as messages, so that one page is all this computer draws.
import {watchFrames} from './watch.mjs'
import {localIsland} from '../four-worlds/browser.mjs'
import {mainHomes} from '../../src/world/homes/main-homes.ts'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
const phone=!process.argv.includes('pc'),size=phone?{width:390,height:844}:{width:1280,height:720},wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const door=mainHomes[2].door,[ax,az]=(process.env.AT??[door.x,door.z+3].join()).split(',').map(Number)
const [world,{label:name,members}]=Object.entries(fourWorlds).find(([,w])=>w.members.length===5),me=2
const isle=await localIsland()
let timer
try{
 const {p}=await isle.join(name,members[me],{size,setup:async page=>{await page.addInitScript(()=>localStorage.setItem('kkuik.graphics-quality.v1','standard'));await page.addInitScript(watchFrames)}})
 const start=Date.now();let serial=0
 timer=setInterval(()=>{for(const role of members.keys()){
  if(role===me)continue
  const a=(Date.now()-start)/2600+role*1.3,r=2.2+role*.3
  const pose={role,zone:'home',seed:0,x:ax+Math.cos(a)*r,y:0,z:az+Math.sin(a)*r,yaw:-a,wave:false,action:'',age:0,session:'synthetic-'+role,revision:0,serial:++serial,companionLooks:role%2?{park:'bunny'}:{tiger:'star'}}
  for(const [topic,all] of isle.topics)for(const ws of all)try{ws.send(JSON.stringify({event:'broadcast',topic,payload:{event:'pose',payload:pose}}))}catch{}
 }},150)
 await wait(3000)
 console.log(world,members.length,'members; label:',await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.textContent).find(t=>/친구 \d/.test(t))))
 await wait(17000)
 console.log(phone?'phone':'pc',JSON.stringify(await p.evaluate(()=>window.frameCost.take(400))))
 await p.evaluate(()=>window.frameCost.mute(false));await wait(8000);await p.screenshot({path:'.local-only/frame-cost/five-'+(phone?'phone':'pc')+'.png'})
 if(isle.errors.length)console.log('page errors',isle.errors.slice(0,5))
}finally{clearInterval(timer);await isle.close()}
