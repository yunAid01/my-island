// Trees that stand by themselves on 꾸익섬, shared by the browser and the
// profile endpoint. Keys are places in `homeTrees()`; values are the moment a
// felled tree stands again or picked fruit has regrown.
export const woodLimit=256
const record=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const times=v=>record(v)&&Object.entries(v).every(([i,t])=>/^(0|[1-9]\d{0,2})$/.test(i)&&+i<woodLimit&&Number.isSafeInteger(t)&&t>=0)
export const validWoods=v=>record(v)&&Object.keys(v).length===2&&times(v.cut)&&times(v.picked)
// Fruit kinds only ever grow at the end; old saves hold the first three.
export const fruitKinds=8
export const fruitRow=v=>Array.isArray(v)&&(v.length===3||v.length===fruitKinds)&&Object.keys(v).length===v.length&&v.every(n=>Number.isSafeInteger(n)&&n>=0)
export const wholeRow=v=>Array.from({length:fruitKinds},(_,i)=>v?.[i]??0)
