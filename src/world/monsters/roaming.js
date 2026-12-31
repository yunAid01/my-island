// Where each wild monster stands. Nothing about it is sent: the browser of every
// friend and the server work out the same place from the same clock and the same life.
import {spotRows} from './roaming-spots.js'
/** Seconds a monster keeps its place. Every slot moves at its own moment. */
export const stay=720
const hash=n=>{n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0}
const regions=Object.keys(spotRows)
export const eraOf=(slot,seconds)=>Math.floor((seconds+slot*211)/stay)
/** Seconds since the last move and until the next one. */
export function sinceMove(slot,seconds){const past=(seconds+slot*211)-eraOf(slot,seconds)*stay;return {past,left:stay-past}}
// Rounds through all the places of a slot, each round in an order of its own.
function round(seed,n,block){
 const order=Array.from({length:n},(_,i)=>i)
 for(let i=n-1;i>0;i--){const j=hash(seed*1000003+block*8191+i*131)%(i+1);[order[i],order[j]]=[order[j],order[i]]}
 return order
}
/** Life `generation` of the monster on `slot`. Whether time passed or it was beaten, it goes one place on, never to the one it left. */
export function roamingSpot(region,slot,generation,seconds){
 const rows=spotRows[region]?.[slot];if(!rows)return undefined
 const n=rows.length/3,seed=regions.indexOf(region)*64+slot,step=eraOf(slot,seconds)+generation,block=Math.floor(step/n),order=round(seed,n,block)
 // Two rounds may meet at the same place; then the second one starts with its second.
 if(n>2&&order[0]===round(seed,n,block-1)[n-1])[order[0],order[1]]=[order[1],order[0]]
 const i=order[step-block*n]
 return {x:rows[i*3]/10,z:rows[i*3+1]/10,patrol:rows[i*3+2]/100}
}
/** Every place a strike may count from now: near a move the clocks of two machines need not agree. */
export function likelySpots(region,slot,generation,seconds,slack=20){
 const now=roamingSpot(region,slot,generation,seconds),{past,left}=sinceMove(slot,seconds)
 return [now,past<slack?roamingSpot(region,slot,generation,seconds-slack):undefined,left<slack?roamingSpot(region,slot,generation,seconds+slack):undefined].filter(Boolean)
}
