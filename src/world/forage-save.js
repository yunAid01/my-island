// Shared by the browser and the profile endpoint. Keys are indices in the
// seeded home habitat, before scenery overlaps are culled by the renderer.
export const habitatLimit=505
const record=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const natural=v=>Number.isSafeInteger(v)&&v>=0
export function validForage(v){
 return record(v)&&Object.keys(v).length===4&&natural(v.flower)&&natural(v.mushroom)&&
  Array.isArray(v.timber)&&v.timber.length===8&&Object.keys(v.timber).length===8&&v.timber.every(natural)&&
  record(v.picked)&&Object.entries(v.picked).every(([i,t])=>natural(+i)&&String(+i)===i&&+i<habitatLimit&&natural(t))
}
const six=v=>Array.isArray(v)&&v.length===6&&Object.keys(v).length===6&&v.every(natural)
export function validInsects(v){
 return record(v)&&Object.keys(v).length===4&&six(v.counts)&&six(v.total)&&six(v.ready)&&
  Array.isArray(v.donated)&&v.donated.length<=6&&new Set(v.donated).size===v.donated.length&&
  v.donated.every(i=>natural(i)&&i<6)&&v.total.every((n,i)=>n===v.counts[i]+Number(v.donated.includes(i)))
}
