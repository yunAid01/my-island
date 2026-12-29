import {placeReach} from '../home-bounds.js'
// Private field records are separate from the fixed four-plot shared protocol.
/** @typedef {{region:'home'|'lava'|'sky'|'ice'|'amazon'|'deep'|'desert'|'squirrel'|'moon',seed:number,x:number,z:number,crop:number,watered:number,dug:boolean}} FreePlot */
export const freeLimit=48,regionLimit=12,freeGrid=3,freeReach=placeReach
const regions=new Set(['home','lava','sky','ice','amazon','deep','desert','squirrel','moon'])
/** @param {unknown} v @returns {v is FreePlot[]} */
export function validFreePlots(v){
 if(!Array.isArray(v)||v.length>freeLimit||Object.keys(v).length!==v.length)return false
 const keys=new Set(),counts=new Map()
 for(const p of v){
  if(!p||typeof p!=='object'||Object.keys(p).length!==7||!regions.has(p.region)||p.region==='home'&&p.seed!==0||
    !Number.isInteger(p.seed)||p.seed<0||p.seed>99||![p.x,p.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=freeReach&&n%freeGrid===0)||
    p.dug!==true||![-1,0,1,2,3].includes(p.crop)||p.watered!==-1&&!(p.crop>=0&&Number.isSafeInteger(p.watered)&&p.watered>=0))return false
  const region=p.region+'/'+p.seed,key=region+'/'+p.x+'/'+p.z
  if(keys.has(key))return false
  keys.add(key);counts.set(region,(counts.get(region)??0)+1)
  if(counts.get(region)>regionLimit)return false
 }
 return true
}