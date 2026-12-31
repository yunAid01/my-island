import {placeReach} from '../homes/home-bounds.js'
// Private field records are separate from the fixed four-plot shared protocol.
/** @typedef {{region:'home'|'lava'|'sky'|'ice'|'amazon'|'deep'|'desert'|'squirrel'|'moon',seed:number,x:number,z:number,crop:number,watered:number,dug:boolean}} FreePlot */
// A home islet holds more beds than any other place. Which home beds lie on one is
// a matter of the map (home-beds.ts); a save is held to the two limits together.
export const awayLimit=48,isletLimit=48,regionLimit=12,freeLimit=awayLimit+isletLimit,freeGrid=3,freeReach=placeReach
// Beds are freeGrid across and may start on any whole metre. Up to 2026-12-31 only
// multiples of freeGrid were saved; those stay valid, but older code refuses the rest.
export const freeStep=1
const regions=new Set(['home','lava','sky','ice','amazon','deep','desert','squirrel','moon'])
/** @param {unknown} v @returns {v is FreePlot[]} */
export function validFreePlots(v){
 if(!Array.isArray(v)||v.length>freeLimit||Object.keys(v).length!==v.length)return false
 const keys=new Set(),counts=new Map()
 for(const p of v){
  if(!p||typeof p!=='object'||Object.keys(p).length!==7||!regions.has(p.region)||p.region==='home'&&p.seed!==0||
    !Number.isInteger(p.seed)||p.seed<0||p.seed>99||![p.x,p.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=freeReach&&n%freeStep===0)||
    p.dug!==true||![-1,0,1,2,3].includes(p.crop)||p.watered!==-1&&!(p.crop>=0&&Number.isSafeInteger(p.watered)&&p.watered>=0))return false
  const region=p.region+'/'+p.seed,key=region+'/'+p.x+'/'+p.z
  if(keys.has(key))return false
  keys.add(key);counts.set(region,(counts.get(region)??0)+1)
  if(counts.get(region)>regionLimit+(p.region==='home'?isletLimit:0))return false
 }
 return true
}