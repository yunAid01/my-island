import {walk} from './ground.mjs'
export const batchSlotMs=250,batchLimit=12
const pair=v=>Array.isArray(v)&&v.length===2&&Object.keys(v).length===2&&v.every(n=>Number.isInteger(n)&&n>=-127&&n<=127)
export const batchOK=c=>c!==null&&typeof c==='object'&&Object.getPrototypeOf(c)===Object.prototype&&
 Object.keys(c).length===3&&c.op==='batch'&&Number.isSafeInteger(c.sequence)&&c.sequence>0&&Number.isSafeInteger(c.sequence+1)&&
 Array.isArray(c.steps)&&c.steps.length>0&&c.steps.length<=batchLimit&&Object.keys(c.steps).length===c.steps.length&&c.steps.every(pair)&&
 (c.steps.length===1||c.steps.some(v=>v[0]||v[1]))
// Fixed signed-byte encoding is bounded and injective, even for max safe
// sequence and twelve analogue pairs. No client-provided time or position.
export const batchKey=c=>'b:'+c.sequence+':'+Buffer.from(c.steps.flat().map(n=>n+127)).toString('hex')
export function applyBatch(s,c,now,world){
 if(!batchOK(c)||now-s.at<c.steps.length*batchSlotMs)return null
 let p=s.p
 // One direction sample consumes a fixed server-defined 250ms. Unused
 // elapsed time is discarded, never carried to a later command.
 for(const [x,z] of c.steps){
  const scale=Math.max(127,Math.hypot(x,z))
  p=walk(p,x/scale,z/scale,batchSlotMs,world)
 }
 return {...s,p,at:now,sequence:c.sequence,last:batchKey(c)}
}
