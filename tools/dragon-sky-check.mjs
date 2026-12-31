// Measures everything that stands on each island in the running game and holds it
// against the flying height of 왕용용이. Run `npm run build` first; CHROMIUM_PATH as
// in the other browser checks. Islands may be named: `... dragon-sky-check.mjs home ice`
import assert from 'node:assert/strict'
import {pack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {landing} from '../src/world/travel/journey.ts'
import {altitude} from '../src/world/vehicles/dragon-flight.ts'
import {ids} from '../src/world/land/terrain.ts'
import {watchFrames} from './frame-cost/watch.mjs'
const {open,rows,close}=await import('./seats-harness.mjs')
const zones=process.argv.length>2?process.argv.slice(2):ids
let hits=0
async function measure(zone,i){
 const spot=zone==='home'?{x:0,z:4}:{...landing(zone,0,0)[0],route:2}
 const seat=async()=>{const {state}=await openProfile(i,null,{getItem:()=>null,setItem(){}},()=>{});state.spot={zone,seed:0,yaw:0,x:spot.x,z:spot.z,...spot.route?{route:2}:{}};return {revision:1,state}}
 rows.set(i,{revision:1,state:pack(i,{owner:await seat(),visitor:await seat(),letters:[],farm:null},1)})
 const {p,context}=await open(i,undefined,{viewport:{width:400,height:300}},p=>p.addInitScript(watchFrames))
 await p.evaluate(()=>window.frameCost.mute(false))
 if(zone==='home')await p.waitForFunction(()=>[...window.frameCost.scenes].some(s=>s.getObjectByName('sea-lighthouse')),undefined,{timeout:60000})
 await p.waitForTimeout(8000)
 const tops=await p.evaluate(()=>{
  const cells={}
  for(const scene of window.frameCost.scenes)scene.traverse(o=>{
   // Snow, rays of light and living things are no obstacle.
   if(!o.isMesh||!o.geometry?.attributes.position||/Basic|Shader/.test(o.material.type??''))return
   for(let q=o;q;q=q.parent)if(!q.visible||q.name.startsWith('monster'))return
   const g=o.geometry,v=o.position.clone(),each=o.matrixWorld.clone(),name=o.name||o.parent?.name||''
   const add=()=>{const k=Math.round(v.x/3)*3+','+Math.round(v.z/3)*3;if(!(cells[k]?.[0]>v.y))cells[k]=[v.y,name]}
   if(o.isInstancedMesh){
    if(!g.boundingBox)g.computeBoundingBox()
    for(let n=0;n<o.count;n++){o.getMatrixAt(n,each);each.premultiply(o.matrixWorld);const b=g.boundingBox.clone().applyMatrix4(each);b.getCenter(v);v.y=b.max.y;add()}
   }else for(let n=0;n<g.attributes.position.count;n++){v.fromBufferAttribute(g.attributes.position,n).applyMatrix4(each);add()}
  })
  return Object.entries(cells)
 })
 await context.close()
 const over=tops.map(([k,[y,name]])=>{const [x,z]=k.split(',').map(Number);return {x,z,y,name,room:altitude(zone,x,z)-y}}).sort((a,b)=>a.room-b.room)
 console.log(zone,'tallest',Math.max(...over.map(o=>o.y)).toFixed(1),'least room',over[0].room.toFixed(2),'at',over[0].x,over[0].z,over[0].name)
 for(const o of over.filter(o=>o.room<.5).slice(0,8)){hits++;console.log('  in the way:',o.x,o.z,o.y.toFixed(1),o.name)}
}
const queue=[...zones]
try{await Promise.all([0,1].map(async i=>{while(queue.length)await measure(queue.shift(),i)}));assert.equal(hits,0);console.log('dragon sky ok')}finally{await close()}
