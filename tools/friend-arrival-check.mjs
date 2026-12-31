// How long the page stands still when friends come to the island one by one, and
// how evenly a walking friend moves on the screen.
// PGLITE=<pglite dist/index.js> node tools/friend-arrival-check.mjs
import {watchFrames} from './frame-cost/watch.mjs'
import {localIsland} from './four-worlds/browser.mjs'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
import {mainHomes} from '../src/world/homes/main-homes.ts'
const world=fourWorlds.dkrc,wait=ms=>new Promise(ok=>setTimeout(ok,ms)),door=mainHomes[0].door
const isle=await localIsland()
let timer
try{
 const {p}=await isle.join(world.label,world.members[0],{size:{width:1000,height:620},setup:async page=>{await page.addInitScript(watchFrames)}})
 await p.evaluate(()=>{const raf=window.requestAnimationFrame.bind(window),long=window.longFrames=[];window.requestAnimationFrame=f=>raf(now=>{const a=performance.now();f(now);const ms=performance.now()-a;long.push([Math.round(a),Math.round(ms)])})})
 await wait(15000)
 const here=new Map();let serial=0,start=Date.now()
 timer=setInterval(()=>{for(const [role,from] of here){
  const a=(Date.now()-from)/1500,pose={role,zone:'home',seed:0,x:door.x+role*1.6-4+Math.sin(a)*2,y:0,z:door.z+4+Math.cos(a)*.6,yaw:a,wave:false,action:'',age:0,...(role>1?{avatar:world.members[role]}:{}),session:'synthetic-'+role,revision:0,serial:++serial}
  for(const [topic,all] of isle.topics)for(const ws of all)try{ws.send(JSON.stringify({event:'broadcast',topic,payload:{event:'pose',payload:pose}}))}catch{}
 }},400)
 for(const role of [undefined,1,2,3,4]){
  await p.evaluate(()=>{window.longFrames.length=0})
  if(role)here.set(role,Date.now())
  await wait(4000)
  const f=(await p.evaluate(()=>window.longFrames)).map(x=>x[1]).sort((a,b)=>b-a)
  console.log(role?world.members[role]+' arrives':'before','frames',f.length,'longest',f.slice(0,4).join(' '),'ms, middle',f[f.length>>1])
 }
 await p.evaluate(()=>window.frameCost.mute(false));await wait(5000);await p.screenshot({path:process.argv[2]??'.local-only/friend-arrival.png'})
 if(isle.errors.length)console.log('page errors',isle.errors.slice(0,5))
}finally{clearInterval(timer);await isle.close()}
