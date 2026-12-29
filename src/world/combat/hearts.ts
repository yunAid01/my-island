/** The five hearts of whoever goes hunting. They live only as long as the visit:
 *  nothing here is saved, and losing them never costs miles, things or clothes. */
export const heartRules={full:5,safe:1.4,calm:6,refill:1.6,snack:.8,dizzy:10,help:1.7,least:1.2,after:3,wakeSafe:3} as const
export type Hearts={left:number,safeUntil:number,quietFrom:number,nextAt:number,downAt:number}
export const newHearts=():Hearts=>({left:heartRules.full,safeUntil:-Infinity,quietFrom:-Infinity,nextAt:0,downAt:-Infinity})
export const dizzyLeft=(h:Hearts,t:number)=>h.left>0?0:Math.max(0,h.downAt+heartRules.dizzy-t)
/** Any blow given or taken keeps the fight going, and the hearts wait for it to end. */
export function fighting(h:Hearts,t:number){h.quietFrom=t}
/** One blow costs one heart, unless the last one is still fresh. */
export function hurt(h:Hearts,t:number):'safe'|'hit'|'down'{
 if(h.left<=0||t<h.safeUntil)return 'safe'
 h.left--;h.safeUntil=t+heartRules.safe;h.quietFrom=t;h.nextAt=t+heartRules.calm
 if(h.left>0)return 'hit'
 h.downAt=t
 return 'down'
}
/** Hearts come back once it has been quiet for a while, faster over a snack. Somebody
 *  sitting dizzy gets up after ten seconds, or as soon as a friend stands beside them. */
export function mend(h:Hearts,t:number,{friend=Infinity,eating=false}:{friend?:number,eating?:boolean}={}):'up'|'helped'|'heart'|undefined{
 if(h.left<=0){
  const helped=friend<=heartRules.help&&t-h.downAt>=heartRules.least
  if(!helped&&t-h.downAt<heartRules.dizzy)return
  h.left=helped?heartRules.full:heartRules.after;h.safeUntil=t+heartRules.wakeSafe;h.quietFrom=t;h.nextAt=t+heartRules.calm
  return helped?'helped':'up'
 }
 if(h.left>=heartRules.full){return}
 if(eating)h.nextAt=Math.min(h.nextAt,t+heartRules.snack)
 if(t<(eating?h.nextAt:Math.max(h.nextAt,h.quietFrom+heartRules.calm)))return
 h.left++;h.nextAt=t+(eating?heartRules.snack:heartRules.refill)
 return 'heart'
}
