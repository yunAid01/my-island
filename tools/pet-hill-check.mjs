// The school run of the house on the hill, as the fifth member of a world, over
// the real SQL and handlers. Run `npm run build` first.
//   PGLITE=<pglite dist/index.js> node tools/pet-hill-check.mjs [bus]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {localIsland} from './four-worlds/browser.mjs'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
import {cycle,shift} from '../src/world/pet-home/school-run.ts'
const me=4,bus=process.argv.includes('bus'),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),shots=bus?[12,20,22.4,22.7,24,176,181,186]:[-8,4,9]
const [world,{label,members}]=Object.entries(fourWorlds).find(([,w])=>w.members.length===5)
await mkdir('.local-only',{recursive:true})
const isle=await localIsland()
try{
 const {p}=await isle.join(label,members[me],{size:{width:900,height:600},setup:page=>page.addInitScript(({key,me,cycle,shift})=>{
  localStorage.setItem('kkuik.menu.pinned','0')
  const real=Date.now,noon=Math.ceil((real()/1000-4*3600)/86400)*86400+4*3600,run=Math.ceil((noon-me*shift)/cycle)*cycle+me*shift
  localStorage.setItem(key,String(run-20))
  let base=(run-60)*1000,from=real()
  Date.now=()=>base+real()-from
  window.runClock=()=>Date.now()/1000-run;window.setRun=s=>{base=(run+s)*1000;from=real()}
 },{key:`kkuik.four.${world}.${members[me]}.kkuik.petlife.v1.${me%2}`,me,cycle,shift})})
 await wait(12000)
 const step=async(keys,ms)=>{for(const k of keys)await p.keyboard.down(k);await wait(ms);for(const k of keys)await p.keyboard.up(k)}
 for(const leg of (process.env.WALK??(bus?'ArrowDown:1500,ArrowRight:5300,ArrowDown:5000,ArrowLeft+ArrowDown:2500':'')).split(',').filter(Boolean)){const [keys,ms]=leg.split(':');await step(keys.split('+'),Number(ms))}
 await p.evaluate(s=>window.setRun(s),shots[0]-8)
 for(const s of shots){
  if(await p.evaluate(()=>window.runClock())<s-20)await p.evaluate(s=>window.setRun(s),s-10)
  await p.waitForFunction(s=>window.runClock()>=s,s,{timeout:60000,polling:100});await p.screenshot({path:`.local-only/pet-hill-${bus?'bus':'home'}-${s}.png`})
 }
 assert.deepEqual(isle.errors.filter(e=>!/console: Failed to load/.test(e)),[]);console.log('PASS hill school run')
}finally{await isle.close()}
