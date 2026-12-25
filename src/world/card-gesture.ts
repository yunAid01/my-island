// What a hand of cards looks like from across the table. Only positions are
// public: which places in the fan are raised, how often it has been mixed and,
// for the drawing game, the order of the (already server-shuffled) backs.
// A card's face must never enter this packet: the park channel is public.
export type CardGesture={cards:string,rev:number,lift:number[],mix:number,order:number[]}
const most=54
const place=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<most
const places=(v:unknown):v is number[]=>Array.isArray(v)&&v.length<=most&&Object.keys(v).length===v.length&&v.every(place)&&new Set(v).size===v.length
export function validGesture(v:unknown):v is CardGesture{
 if(!v||typeof v!=='object'||Object.getPrototypeOf(v)!==Object.prototype)return false
 const g=v as CardGesture
 return Object.keys(g).length===5&&typeof g.cards==='string'&&/^[a-z0-9-]{16,64}$/.test(g.cards)&&
  Number.isSafeInteger(g.rev)&&g.rev>=0&&Number.isSafeInteger(g.mix)&&g.mix>=0&&g.mix<1e6&&places(g.lift)&&places(g.order)&&
  (!g.order.length||g.order.every(i=>i<g.order.length))
}
// Keep my own arrangement as cards leave and arrive; new ones join at the end.
export function arrange<K>(kept:readonly K[],hand:readonly K[]):K[]{
 const now=new Set(hand),old=new Set(kept)
 return [...kept.filter(k=>now.has(k)),...hand.filter(k=>!old.has(k))]
}
export function mixed<K>(hand:readonly K[],rand:()=>number=Math.random):K[]{
 const next=hand.slice()
 for(let i=next.length-1;i>0;i--){const j=Math.min(i,Math.floor(rand()*(i+1)));[next[i],next[j]]=[next[j]!,next[i]!]}
 // A deliberate shuffle that changes nothing would look broken.
 if(next.length>1&&new Set(hand).size>1&&next.every((k,i)=>k===hand[i]))next.push(next.shift()!)
 return next
}
export function moved<K>(hand:readonly K[],key:K,to:number):K[]{
 if(!hand.includes(key))return hand.slice()
 const rest=hand.filter(k=>k!==key)
 rest.splice(Math.max(0,Math.min(rest.length,to)),0,key)
 return rest
}
// The backs across the table, in the order their owner holds them.
export function seenOrder(count:number,g?:Pick<CardGesture,'order'>):number[]{
 return g?.order.length===count?g.order.slice():Array.from({length:count},(_,i)=>i)
}
