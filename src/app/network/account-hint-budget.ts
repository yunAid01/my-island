// Per-admitted-session client guard, not provider billing or a server cap.
// Limits are supplied by the authenticated private control plane.
export type HintLimits={reads:number,grants:number,renewals:number,messages:number,received:number,reconnects:number}
const maxima:HintLimits={reads:1200,grants:120,renewals:60,messages:6000,received:2400,reconnects:3}
export function hintBudget(limits:HintLimits){
 const keys=Object.keys(maxima) as (keyof HintLimits)[]
 if(!limits||Object.keys(limits).length!==keys.length||keys.some(k=>!Number.isSafeInteger(limits[k])||limits[k]<1||limits[k]>maxima[k]))throw Error('Invalid hint quota')
 const used=Object.fromEntries(keys.map(k=>[k,0])) as HintLimits
 return {spend(k:keyof HintLimits,n=1){if(!Number.isSafeInteger(n)||n<1||used[k]+n>limits[k])return false;used[k]+=n;return true},used:()=>({...used})}
}
