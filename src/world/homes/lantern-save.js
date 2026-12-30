// Shared by the game and the profile endpoint. Positions in both arrays are append-only.
const regions=['lava','sky','ice','desert','amazon','squirrel','moon','deep']
const keys=new Set(regions.flatMap(id=>[0,1,2,3].map(i=>id+'-'+i)))
const record=(v,n)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===n
const natural=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const list=(a,n,max)=>Array.isArray(a)&&a.length===n&&Object.keys(a).length===n&&a.every(i=>natural(i,max))
export function validJourney(v){
 if(!record(v,4)||!natural(v.step,9)||!list(v.counts,6,9999)||!list(v.bonds,9,7))return false
 const t=v.tale
 if(!record(t,3)||typeof t.ending!=='boolean'||!['none','letter','epilogue'].includes(t.oldLetter))return false
 return Array.isArray(t.heard)&&t.heard.length<=keys.size&&new Set(t.heard).size===t.heard.length&&
  t.heard.every(k=>keys.has(k))&&Object.keys(t.heard).length===t.heard.length
}
