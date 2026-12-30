// Looks at all the islands from the atlas, round after round. What the graphics
// card holds may grow while things are first seen, but not from round to round.
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/online/profile.ts'
import {pack} from '../server/village-rows.js'
import {watchFrames} from './frame-cost/watch.mjs'
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const seat=async role=>({revision:1,state:(await openProfile(role%2,null,{getItem:()=>null,setItem(){}},()=>{})).state})
for(const slot of [0,1])rows.set(slot,{revision:1,state:pack(slot,{owner:await seat(slot),visitor:await seat(slot+2),letters:[],farm:null},1)})
try{
 const {p,context}=await open(2,undefined,{viewport:{width:700,height:500}},page=>page.addInitScript(watchFrames)),cdp=await context.newCDPSession(p)
 await p.waitForTimeout(5000);await p.press('#openAtlas','Enter')
 const rounds=[]
 for(let round=0;round<Number(process.env.ROUNDS??5);round++){
  for(let i=0;i<8;i++){await p.press('#next','Enter');await p.waitForTimeout(Number(process.env.STAY)||350)}
  await cdp.send('HeapProfiler.collectGarbage')
  const {geometries,textures,bufferMB,heapMB,shaders}=await p.evaluate(()=>window.frameCost.take(5))
  if(process.env.LOST){const all={};for(const n of await p.evaluate(()=>window.frameCost.pictures().map(x=>x.join('x'))))all[n]=(all[n]??0)+1;console.log(JSON.stringify(Object.fromEntries(Object.entries(all).filter(([n,c])=>c>2&&Number(n.split('x')[0])>99))))}
  rounds.push({geometries,textures,bufferMB,heapMB,shaders});console.log(round+1,JSON.stringify(rounds.at(-1)))
 }
 if(process.env.LOST){const all={};for(const n of await p.evaluate(()=>window.frameCost.lost()))all[n]=(all[n]??0)+1;for(const [n,c] of Object.entries(all).sort((a,b)=>b[1]*b[0].split(' v')[1]-a[1]*a[0].split(' v')[1]).slice(0,60))console.log(c,n)}
 const [a,b]=rounds.slice(-2)
 // Before the buildings of a left island were let go, this was 100 shapes and 48 MB.
 assert.ok(b.geometries-a.geometries<=25&&b.textures-a.textures<=12&&b.bufferMB-a.bufferMB<6,'nothing is left behind')
 assert.deepEqual(errors,[])
}finally{await close()}
