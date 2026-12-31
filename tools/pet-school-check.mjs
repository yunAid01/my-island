// A school run of the pets, in the built game: satchels on, the bus, the yard of
// the kindergarten and home again. Run `npm run build` first.
//   node tools/pet-school-check.mjs home|bus|school|back [role]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {besideBus,schoolRoad} from '../src/world/pet-home/school-road.ts'
import {capeTreeBlocked} from '../src/world/homestead/cape-trees.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {onFloor,petSpot} from '../src/world/pet-home/spot.ts'
import {cycle,shift} from '../src/world/pet-home/school-run.ts'
const placeOf=role=>petSpot(role,(x,z)=>walkingGround('home',0,x,z),(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z))
const part=process.argv[2]??'home',me=Number(process.argv[3]??2),wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const road=schoolRoad(me),bus=besideBus(road,-1,-3.2,0),stop={x:bus.x,z:bus.z+4.6},spot=placeOf(me)
const view={home:{at:onFloor(spot,1.2,4.2),shots:[-2,1,3,5,7,9,11,13]},bus:{at:stop,shots:[12,14,15,17,18,19,20,22,25]},school:{at:{x:-14.5,z:64.6},shots:[70,78,84,89,92,95,100,108,118]},back:{at:stop,shots:[166,170,174,180,186]}}[part]
await mkdir('.local-only',{recursive:true})
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const seat=async role=>{const {state}=await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{});state.spot={zone:'home',seed:0,yaw:Math.PI,x:view.at.x,z:view.at.z};return {revision:1,state}}
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot),visitor:await seat(slot+2),letters:[],farm:null},1)})
const alarm=setInterval(()=>{if(errors.length){console.log('page errors',errors);process.exit(1)}},500)
const start=Number(process.env.FROM??view.shots[0]-9)
const {p,context}=await open(me,undefined,{viewport:{width:Number(process.env.WIDE??1100),height:Math.round(Number(process.env.WIDE??1100)*.62)}},async page=>{
 await page.addInitScript(({me,start,cycle,shift})=>{
  localStorage.setItem('kkuik.menu.pinned','0')
  const real=Date.now,noon=Math.ceil((real()/1000-4*3600)/86400)*86400+4*3600
  // Kept still until everything has arrived, then set to the moment of the run.
  const run=Math.ceil((noon-me*shift)/cycle)*cycle+me*shift
  for(const k of ['kkuik.visitor.'+me+'.','kkuik.visitor.'+me+'.kkuik.',''])localStorage.setItem(k+'kkuik.petlife.v1.'+me%2,String(run-20))
  let base=(run+start-45)*1000,from=real()
  Date.now=()=>base+real()-from
  window.runClock=()=>Date.now()/1000-run;window.setRun=s=>{base=(run+s)*1000;from=real()}
 },{me,start,cycle,shift})
})
try{
 await wait(16000)
 await p.evaluate(s=>window.setRun(s),start)
 for(const s of view.shots){
  await p.waitForFunction(s=>window.runClock()>=s,s,{timeout:60000,polling:100})
  await p.screenshot({path:`.local-only/school-${part}${me===2?'':me}-${s}.png`})
 }
 assert.deepEqual(errors,[]);console.log('PASS school run',part,me)
}finally{clearInterval(alarm);await context.close();await close()}
