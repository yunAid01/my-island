// The five presents hidden round the plaza, shared by the server and by local
// play. The server's clock alone decides when a full set may be paid again.
export const presentCount=5,presentMiles=100,presentRest=8*3600000
const seats=5 // the largest world; the old island keeps its four counters
const natural=n=>Number.isSafeInteger(n)&&n>=0
const row=(v,length)=>Array.isArray(v)&&v.length===length&&Object.keys(v).length===length&&v.every(natural)
export const presentOps=['presentRead','presentClaim']
// `paid` counts the sets each seat was paid for, `at` is when the last one was.
export const emptyRounds=(people=4)=>({paid:Array(people).fill(0),at:Array(people).fill(0)})
export const validRounds=v=>v!==null&&typeof v==='object'&&Object.keys(v).length===2&&[4,seats].includes(v.paid?.length)&&row(v.paid,v.paid.length)&&row(v.at,v.paid.length)
export const validPresentCommand=c=>presentOps.includes(c?.op)&&(c.op==='presentRead'?Object.keys(c).length===1:Object.keys(c).length===2&&natural(c.seen))
// `seen` is the last payment already in the finder's own save. While the server
// is ahead of it, an earlier answer got lost: it is repeated, not paid anew.
export function presentCommand(store,player,c,now){
 const left=()=>store.paid[player]?Math.min(presentRest,Math.max(0,store.at[player]+presentRest-now)):0
 const write=c.op==='presentClaim'&&store.paid[player]<=c.seen&&!left()
 if(write){store.paid[player]=c.seen+1;store.at[player]=now}
 return {write,result:{paid:store.paid[player],left:left()}}
}
// Puts an answer into the save. The count and the miles travel in one save, so
// the same answer twice adds nothing. Returns whether miles were added.
export function receivePresent(home,reply){
 const seen=home.presents,due=seen!==undefined&&reply.paid>seen
 if(due&&natural(home.miles+presentMiles))home.miles+=presentMiles
 if(seen===undefined||due)home.presents=reply.paid
 return due
}
export function waitText(ms){
 const minutes=Math.max(1,Math.ceil(ms/60000)),h=Math.floor(minutes/60),m=minutes%60
 return (h?h+'시간'+(m?' ':''):'')+(m?m+'분':'')
}
